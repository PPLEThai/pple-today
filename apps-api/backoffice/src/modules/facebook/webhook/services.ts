import * as crypto from 'node:crypto'

import { InternalErrorCode } from '@pple-today/api-common/dtos'
import {
  WebhookChangesVerb,
  WebhookFeedChanges,
  WebhookFeedType,
} from '@pple-today/api-common/dtos'
import { ElysiaLoggerInstance } from '@pple-today/api-common/plugins'
import { err, getFileName } from '@pple-today/api-common/utils'
import { mapRepositoryError } from '@pple-today/api-common/utils'
import { PostAttachmentType } from '@pple-today/database/prisma'
import { Check } from '@sinclair/typebox/value'
import dayjs from 'dayjs'
import Elysia from 'elysia'
import { ok } from 'neverthrow'

import { HandleFacebookWebhookBody, ValidateFacebookWebhookQuery } from './models'
import { FacebookWebhookRepository, FacebookWebhookRepositoryPlugin } from './repository'

import { ConfigServicePlugin } from '../../../plugins/config'
import { ElysiaLoggerPlugin } from '../../../plugins/log'
import { extractHashtags } from '../../../utils/hashtag'
import { FacebookRepository, FacebookRepositoryPlugin } from '../repository'

export class FacebookWebhookService {
  private debouncePostUpdate: Map<string, number | NodeJS.Timeout> = new Map()
  private postActionQueue: Map<
    string,
    { action: WebhookChangesVerb; body: WebhookFeedChanges; retryCount: number }
  > = new Map()

  private readonly DEBOUNCE_TIMEOUT = 3000
  private readonly RETRY_LIMIT = 3

  constructor(
    private readonly facebookConfig: {
      appSecret: string
      verifyToken: string
    },
    private readonly facebookRepository: FacebookRepository,
    private readonly facebookWebhookRepository: FacebookWebhookRepository,
    private readonly loggerService: ElysiaLoggerInstance
  ) {}

  private enqueuePostFetching(
    body: WebhookFeedChanges,
    action: WebhookChangesVerb,
    retryCount: number = 0
  ) {
    const pageId = body.from.id
    const postId = body.post_id

    const key = body.post_id
    const existingAction = this.postActionQueue.get(key)

    if (this.debouncePostUpdate.has(key)) {
      clearTimeout(this.debouncePostUpdate.get(key)!)
    }

    this.loggerService.info({
      message: `Post action enqueued for post ${postId}`,
      context: {
        pageId,
        postId,
        action,
      },
    })

    if (retryCount >= this.RETRY_LIMIT) {
      this.debouncePostUpdate.delete(key)
      this.postActionQueue.delete(key)
      return ok()
    }

    if (!existingAction) this.postActionQueue.set(key, { action, body, retryCount })
    else if (action === WebhookChangesVerb.ADD)
      this.postActionQueue.set(key, { action, body, retryCount })
    else if (action === WebhookChangesVerb.REMOVE) {
      // NOTE: ADD and REMOVE actions should cancel each other out
      if (existingAction.action === WebhookChangesVerb.ADD) {
        this.debouncePostUpdate.delete(key)
        this.postActionQueue.delete(key)
        return ok()
      }

      this.postActionQueue.set(key, { action, body, retryCount })
    } else if (action === WebhookChangesVerb.EDIT) {
      if (existingAction.action === WebhookChangesVerb.ADD)
        this.postActionQueue.set(key, { action: WebhookChangesVerb.ADD, body, retryCount })
      else this.postActionQueue.set(key, { action, body, retryCount })
    }

    this.debouncePostUpdate.set(
      key,
      setTimeout(async () => {
        this.debouncePostUpdate.delete(key)
        const postAction = this.postActionQueue.get(key)

        if (!postAction) {
          this.loggerService.warn({
            message: `No post action found for post ${postId}`,
            context: {
              pageId,
              postId,
            },
          })
          return
        }

        this.loggerService.info({
          message: `Post action found for post ${postId}`,
          context: {
            pageId,
            postId,
            action: postAction,
          },
        })

        const result =
          postAction.action === WebhookChangesVerb.REMOVE
            ? await this.facebookWebhookRepository.deletePost(postId)
            : await this.upsertPostDetails(postAction.body, postAction.action)

        if (result.isErr()) {
          if (
            result.error.code === 'RECORD_NOT_FOUND' ||
            result.error.code === InternalErrorCode.FEED_ITEM_NOT_FOUND
          ) {
            this.postActionQueue.delete(key)
            return
          }

          this.loggerService.error({
            message: `Failed to upsert post details for post ${postId}. Try again`,
            error: result.error,
          })
          this.enqueuePostFetching(postAction.body, postAction.action, postAction.retryCount + 1)
          return
        }

        this.postActionQueue.delete(key)
      }, this.DEBOUNCE_TIMEOUT)
    )

    return ok()
  }

  private async upsertPostDetails(
    body: WebhookFeedChanges,
    action: Exclude<WebhookChangesVerb, 'remove'> = WebhookChangesVerb.EDIT
  ) {
    const pageId = body.from.id
    const postId = body.post_id

    const existingPost =
      await this.facebookWebhookRepository.getExistingPostByFacebookPostId(postId)
    if (existingPost.isErr()) return mapRepositoryError(existingPost.error)

    const createdAt = dayjs.unix(body.created_time)
    if (
      !existingPost.value &&
      action === WebhookChangesVerb.EDIT &&
      createdAt.isBefore(dayjs().subtract(1, 'day'))
    ) {
      return ok()
    }

    let message: string = ''
    let photos: string[] = []

    if (body.item === 'photo') {
      message = body.message ?? ''
      photos = body.link ? [body.link] : []
    }

    if (body.item === 'status') {
      message = body.message ?? ''
      photos = body.photos ?? []
    }

    const page = await this.facebookRepository.getLocalFacebookPage(pageId)
    if (page.isErr()) return mapRepositoryError(page.error)

    const newAttachments = photos.map((photoUrl, idx) => ({
      description: null,
      width: null,
      height: null,
      attachmentPath: photoUrl,
      thumbnailPath: null,
      type: PostAttachmentType.IMAGE,
      cacheKey: getFileName(photoUrl),
      order: idx + 1,
    }))

    const updatedAttachmentResult = await this.facebookWebhookRepository.handleAttachmentChanges(
      pageId,
      existingPost.value?.attachments ?? [],
      newAttachments
    )
    if (updatedAttachmentResult.isErr()) return mapRepositoryError(updatedAttachmentResult.error)

    const [updatedAttachment, fileTx] = updatedAttachmentResult.value
    const hashTags = extractHashtags(message)

    const upsertResult =
      action === WebhookChangesVerb.EDIT && existingPost.value
        ? await this.facebookWebhookRepository.updatePost({
            facebookPageId: pageId,
            postId,
            content: message,
            hashTags,
            attachments: updatedAttachment,
          })
        : await this.facebookWebhookRepository.publishNewPost({
            facebookPageId: pageId,
            postId,
            content: message,
            hashTags,
            publishedAt: createdAt,
            attachments: updatedAttachment,
          })

    if (upsertResult.isErr()) {
      const rollbackResult = await fileTx.rollback()
      if (rollbackResult.isErr()) return rollbackResult
      return mapRepositoryError(upsertResult.error)
    }

    return ok()
  }

  // private async upsertPostDetailsUsingFacebookPostDetails(pageId: string, postId: string) {
  //   const page = await this.facebookRepository.getLocalFacebookPage(pageId)
  //   if (page.isErr()) return mapRepositoryError(page.error)

  //   const newPostDetails = await this.facebookRepository.getFacebookPostByPostId(
  //     postId,
  //     page.value.pageAccessToken
  //   )
  //   if (newPostDetails.isErr()) return mapRepositoryError(newPostDetails.error)

  //   const newAttachments = this.getAttachmentsFromPagePost(newPostDetails.value)

  //   const existingPost =
  //     await this.facebookWebhookRepository.getExistingPostByFacebookPostId(postId)
  //   if (existingPost.isErr()) return mapRepositoryError(existingPost.error)

  //   const updatedAttachmentResult = await this.facebookWebhookRepository.handleAttachmentChanges(
  //     pageId,
  //     existingPost.value?.attachments ?? [],
  //     newAttachments
  //   )
  //   if (updatedAttachmentResult.isErr()) return mapRepositoryError(updatedAttachmentResult.error)

  //   const [updatedAttachment, fileTx] = updatedAttachmentResult.value

  //   const upsertResult = existingPost.value
  //     ? await this.facebookWebhookRepository.updatePost({
  //         facebookPageId: pageId,
  //         postId: postId,
  //         content: newPostDetails.value.message,
  //         hashTags: newPostDetails.value.message_tags?.map((tag) => tag.name) ?? [],
  //         attachments: updatedAttachment,
  //       })
  //     : await this.facebookWebhookRepository.publishNewPost({
  //         facebookPageId: pageId,
  //         postId: postId,
  //         content: newPostDetails.value.message,
  //         hashTags: newPostDetails.value.message_tags?.map((tag) => tag.name) ?? [],
  //         attachments: updatedAttachment,
  //       })

  //   if (upsertResult.isErr()) {
  //     const rollbackResult = await fileTx.rollback()
  //     if (rollbackResult.isErr()) return rollbackResult
  //     return mapRepositoryError(upsertResult.error)
  //   }

  //   return ok()
  // }

  // private getAttachmentsFromPagePost(
  //   post: PagePost
  // ): Pick<
  //   PostAttachment,
  //   | 'description'
  //   | 'cacheKey'
  //   | 'order'
  //   | 'thumbnailPath'
  //   | 'type'
  //   | 'attachmentPath'
  //   | 'width'
  //   | 'height'
  // >[] {
  //   return R.pipe(
  //     post.attachments?.data ?? [],
  //     R.map((attachment, idx) => {
  //       if (attachment.type === 'album') {
  //         return R.pipe(
  //           attachment.subattachments!.data,
  //           R.map((subattachment) => {
  //             if (subattachment.type === 'video_autoplay' || subattachment.type === 'video') {
  //               if (!subattachment.media.source) return
  //               return {
  //                 description: subattachment.description ?? null,
  //                 width: subattachment.media.image.width,
  //                 height: subattachment.media.image.height,
  //                 thumbnailPath: subattachment.media.image.src,
  //                 attachmentPath: subattachment.media.source,
  //                 type: PostAttachmentType.VIDEO,
  //                 cacheKey: getFileName(subattachment.media.source),
  //               }
  //             }
  //             if (subattachment.type === 'photo') {
  //               return {
  //                 description: subattachment.description ?? null,
  //                 width: subattachment.media.image.width,
  //                 height: subattachment.media.image.height,
  //                 thumbnailPath: null,
  //                 attachmentPath: subattachment.media.image.src,
  //                 type: PostAttachmentType.IMAGE,
  //                 cacheKey: getFileName(subattachment.media.image.src),
  //               }
  //             }
  //           }),
  //           R.filter((val) => !!val),
  //           R.flat(),
  //           R.map((value, idx) => ({
  //             ...value,
  //             order: idx + 1,
  //           }))
  //         )
  //       }

  //       if (attachment.type === 'photo') {
  //         return {
  //           description: attachment.description ?? null,
  //           width: attachment.media.image.width,
  //           height: attachment.media.image.height,
  //           attachmentPath: attachment.media.image.src,
  //           thumbnailPath: null,
  //           type: PostAttachmentType.IMAGE,
  //           cacheKey: getFileName(attachment.media.image.src),
  //           order: idx + 1,
  //         }
  //       }
  //       if (attachment.media.source && attachment.type === 'video_autoplay') {
  //         return {
  //           description: attachment.description ?? null,
  //           width: attachment.media.image.width,
  //           height: attachment.media.image.height,
  //           thumbnailPath: attachment.media.image.src,
  //           attachmentPath: attachment.media.source,
  //           type: PostAttachmentType.VIDEO,
  //           order: idx + 1,
  //           cacheKey: getFileName(attachment.media.source),
  //         }
  //       }
  //     }),
  //     R.filter((val) => !!val),
  //     R.flat()
  //   )
  // }

  // private async handleFeedVideoChange(body: Extract<WebhookFeedChanges, { item: 'video' }>) {
  //   switch (body.verb) {
  //     case WebhookChangesVerb.ADD:
  //       return this.enqueuePostFetching(body, WebhookChangesVerb.ADD)
  //     case WebhookChangesVerb.REMOVE: {
  //       return this.enqueuePostFetching(body, WebhookChangesVerb.EDIT)
  //     }
  //     case WebhookChangesVerb.EDIT: {
  //       if (!body.link) {
  //         return this.enqueuePostFetching(body, WebhookChangesVerb.REMOVE)
  //       }
  //       return this.enqueuePostFetching(body, WebhookChangesVerb.EDIT)
  //     }
  //   }
  // }

  private async handleFeedStatusChange(body: Extract<WebhookFeedChanges, { item: 'status' }>) {
    if (!body.published) {
      return this.enqueuePostFetching(body, WebhookChangesVerb.REMOVE)
    }
    switch (body.verb) {
      case WebhookChangesVerb.ADD:
        return this.enqueuePostFetching(body, WebhookChangesVerb.ADD)
      case WebhookChangesVerb.EDIT: {
        if (!body.message && !body.photos) {
          return this.enqueuePostFetching(body, WebhookChangesVerb.REMOVE)
        }
        return this.enqueuePostFetching(body, WebhookChangesVerb.EDIT)
      }
    }

    return ok()
  }

  private async handleFeedPhotoChange(body: Extract<WebhookFeedChanges, { item: 'photo' }>) {
    if (!body.published) {
      return this.enqueuePostFetching(body, WebhookChangesVerb.REMOVE)
    }

    switch (body.verb) {
      case WebhookChangesVerb.ADD:
        return this.enqueuePostFetching(body, WebhookChangesVerb.ADD)
      case WebhookChangesVerb.EDIT: {
        if (!body.link) {
          return this.enqueuePostFetching(body, WebhookChangesVerb.REMOVE)
        }
        return this.enqueuePostFetching(body, WebhookChangesVerb.EDIT)
      }
    }
    return ok()
  }

  async validateWebhookSignature(signature: string, body: Buffer | undefined) {
    if (!body) {
      return err({
        code: InternalErrorCode.FACEBOOK_WEBHOOK_INVALID_SIGNATURE,
        message: 'Missing raw body to verify the signature',
      })
    }

    if (!signature.startsWith('sha256=')) {
      return err({
        code: InternalErrorCode.FACEBOOK_WEBHOOK_INVALID_SIGNATURE,
        message: 'Invalid signature format',
      })
    }

    const sha256Signature = signature.replace('sha256=', '')

    const hmac = crypto.createHmac('sha256', this.facebookConfig.appSecret)
    const hash = hmac.update(body).digest('hex')

    if (sha256Signature !== hash) {
      return err({
        code: InternalErrorCode.FACEBOOK_WEBHOOK_INVALID_SIGNATURE,
        message: 'Invalid signature',
      })
    }

    return ok()
  }

  async validateFacebookWebhook(query: ValidateFacebookWebhookQuery) {
    const { 'hub.mode': mode, 'hub.verify_token': verifyToken, 'hub.challenge': challenge } = query

    if (mode !== 'subscribe' || verifyToken !== this.facebookConfig.verifyToken) {
      return err({
        code: InternalErrorCode.FACEBOOK_WEBHOOK_VERIFICATION_FAILED,
        message: 'Invalid verification token or mode',
      })
    }

    return ok(challenge)
  }

  // NOTE: Remembers which unsupported change shapes were already logged, so each one is logged
  // once per process instead of on every delivery.
  private loggedUnsupportedChanges = new Set<string>()

  private logUnsupportedChange(pageId: string, field: string, value: unknown) {
    const item = (value as { item?: unknown } | null)?.item
    const verb = (value as { verb?: unknown } | null)?.verb
    const key = `${field}:${String(item)}:${String(verb)}`

    if (this.loggedUnsupportedChanges.has(key)) return
    this.loggedUnsupportedChanges.add(key)

    this.loggerService.info({
      message: `Skipping unsupported Facebook webhook change ${key}`,
      context: { pageId, field, item, verb, sample: value },
    })
  }

  logUnsupportedDelivery(body: unknown) {
    const key = 'delivery'
    if (this.loggedUnsupportedChanges.has(key)) return
    this.loggedUnsupportedChanges.add(key)

    this.loggerService.warn({
      message: 'Skipping Facebook webhook delivery with an unexpected envelope',
      context: { sample: { ...(body as object), rawBody: undefined } },
    })
  }

  private async handleFeedChange(value: WebhookFeedChanges) {
    switch (value.item) {
      case WebhookFeedType.STATUS:
        return await this.handleFeedStatusChange(value)
      // case WebhookFeedType.VIDEO:
      //   return await this.handleFeedVideoChange(value)
      case WebhookFeedType.PHOTO:
        return await this.handleFeedPhotoChange(value)
    }

    return ok()
  }

  async handleFacebookWebhook(body: HandleFacebookWebhookBody) {
    for (const entry of body.entry) {
      for (const change of entry.changes ?? []) {
        if (change.field !== 'feed' || !Check(WebhookFeedChanges, change.value)) {
          this.logUnsupportedChange(entry.id, change.field, change.value)
          continue
        }

        const result = await this.handleFeedChange(change.value)
        if (result.isErr()) {
          this.loggerService.warn({
            message: 'Failed to handle Facebook webhook change',
            context: { pageId: entry.id, item: change.value.item, verb: change.value.verb },
            error: result.error,
          })
        }
      }
    }

    return ok()
  }
}

export const FacebookWebhookServicePlugin = new Elysia({
  name: 'FacebookWebhookService',
})
  .use([
    FacebookWebhookRepositoryPlugin,
    FacebookRepositoryPlugin,
    ConfigServicePlugin,
    ElysiaLoggerPlugin({ name: 'FacebookWebhookService' }),
  ])
  .decorate(({ facebookRepository, facebookWebhookRepository, loggerService, configService }) => ({
    facebookWebhookService: new FacebookWebhookService(
      {
        appSecret: configService.get('FACEBOOK_APP_SECRET'),
        verifyToken: configService.get('FACEBOOK_WEBHOOK_VERIFY_TOKEN'),
      },
      facebookRepository,
      facebookWebhookRepository,
      loggerService
    ),
  }))
