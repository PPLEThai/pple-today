import { InternalErrorCode } from '@pple-today/api-common/dtos'
import { ElysiaLoggerInstance } from '@pple-today/api-common/plugins'
import { PrismaService } from '@pple-today/api-common/services'
import {
  err,
  exhaustiveGuard,
  fromRepositoryPromise,
  normalizeThaiPhoneNumber,
} from '@pple-today/api-common/utils'
import {
  AnnouncementStatus,
  HashTagStatus,
  NotificationInAppType,
  NotificationLinkType,
  NotificationOrigin,
  NotificationTokenPlatform,
  PollStatus,
  PostStatus,
  Prisma,
  TopicStatus,
  UserStatus,
} from '@pple-today/database/prisma'
import crypto from 'crypto'
import { ok } from 'neverthrow'
import * as R from 'remeda'

import type { CallbackTarget, PreparedInteraction } from './interaction-send'
import type { BoundApp } from './key-binding'
import { CreateNewExternalNotificationBody } from './models'

import { canonicalLinkNameSelect } from '../mini-app/link-name'

/**
 * Numbers per `COUNT` statement in `countAppInstall`. Well under Postgres's
 * 65535 bind-parameter limit, and small enough that no single statement is a
 * long scan.
 */
const APP_INSTALL_COUNT_CHUNK_SIZE = 5000

/**
 * An audience whose recipients the platform has already resolved to user ids.
 *
 * Deliberately absent from `CreateNewExternalNotificationBody`, so it cannot be
 * supplied over the wire: it is how *audience-bound* sends address an app's App
 * Users, and letting a caller name user ids directly would be exactly the raw
 * targeting the binding exists to prevent.
 *
 * `SUB` is the public spelling of the same lookup, and it is allowed on the raw
 * send because that path is authorized by an admin key. It is not limited to
 * people who have opened the sending app.
 */
export interface ResolvedUserAudience {
  type: 'USER_ID'
  details: string[]
}

/**
 * Internal: the holders of AD roles, already looked up in PPLE SSO. PPLE Today
 * does not store AD roles (`UserRole` mirrors the Zitadel token instead), so
 * the caller resolves them to the holders' phone numbers. The roles are stored
 * on the notification as its audience; the numbers pick the accounts.
 */
export interface ResolvedAdRoleAudience {
  type: 'AD_ROLE'
  details: {
    roles: string[]
    /** E.164, as `User.phoneNumber` stores them. */
    phoneNumbers: string[]
  }
}

/** Every audience the send path understands — public ones plus the internal ones. */
export type NotificationAudience =
  | CreateNewExternalNotificationBody['audience']
  | ResolvedUserAudience
  | ResolvedAdRoleAudience

import type { CloudMessagingService } from '../../plugins/cloud-messaging'
import type { SmsService } from '../../plugins/sms'

/**
 * The central-team notification store and send pipeline.
 *
 * Kept free of Elysia/config imports so it can be unit-tested without booting
 * the app's config graph; the plugin wiring lives in `services.ts`.
 */
export class NotificationRepository {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly cloudMessagingService: CloudMessagingService,
    private readonly smsService: SmsService,
    private readonly loggerService: ElysiaLoggerInstance
  ) {}

  private async checkValidInAppType(inAppType: NotificationInAppType, inAppId: string) {
    switch (inAppType) {
      case NotificationInAppType.POST:
        await this.prismaService.post.findUniqueOrThrow({
          where: { feedItemId: inAppId, status: PostStatus.PUBLISHED },
        })
        return true
      case NotificationInAppType.POLL:
        await this.prismaService.poll.findUniqueOrThrow({
          where: { feedItemId: inAppId, status: PollStatus.PUBLISHED },
        })
        return true
      case NotificationInAppType.TOPIC:
        await this.prismaService.topic.findUniqueOrThrow({
          where: { id: inAppId, status: TopicStatus.PUBLISHED },
        })
        return true
      case NotificationInAppType.ANNOUNCEMENT:
        await this.prismaService.announcement.findUniqueOrThrow({
          where: { feedItemId: inAppId, status: AnnouncementStatus.PUBLISHED },
        })
        return true
      case NotificationInAppType.ELECTION:
        await this.prismaService.election.findUniqueOrThrow({
          where: {
            id: inAppId,
            isCancelled: false,
            publishDate: { lte: new Date() },
          },
        })
        return true
      case NotificationInAppType.HASHTAG:
        await this.prismaService.hashTag.findUniqueOrThrow({
          where: { id: inAppId, status: HashTagStatus.PUBLISHED },
        })
        return true
      case NotificationInAppType.USER:
        await this.prismaService.user.findUniqueOrThrow({
          where: { id: inAppId, status: UserStatus.ACTIVE },
        })
        return true
      case NotificationInAppType.ELECTION_VOTE:
        await this.prismaService.election.findUniqueOrThrow({
          where: {
            id: inAppId,
            isCancelled: false,
            publishDate: { lte: new Date() },
          },
        })
        return true
      case NotificationInAppType.MINI_APP_INVITE:
      case NotificationInAppType.OFFICIAL:
      case NotificationInAppType.ACTIVITY:
      case NotificationInAppType.ANNOUNCEMENT_LIST:
      case NotificationInAppType.NOTIFICATION_LIST:
      case NotificationInAppType.SEARCH:
      case NotificationInAppType.PROFILE:
      case NotificationInAppType.MY_ACTIVITIES:
      case NotificationInAppType.RECENT_ACTIVITIES:
      case NotificationInAppType.FOLLOW:
      case NotificationInAppType.PARTICIPATION:
      case NotificationInAppType.TOPIC_SUGGESTION:
      case NotificationInAppType.USER_SUGGESTION:
        return true
      default:
        exhaustiveGuard(inAppType)
    }
  }

  /**
   * How many accounts an audience matches, and how many of those have a push
   * token — the admin portal's preview before a send. Uses the send's own
   * filter, so the preview and the send cannot disagree about who is in it.
   * Phone numbers must already be normalised, as the send normalises them.
   */
  async countAudience(audience: NotificationAudience) {
    const where = this.getFilterConditions(audience)
    return fromRepositoryPromise(async () => {
      const [userCount, pushReachableCount] = await Promise.all([
        this.prismaService.user.count({ where }),
        this.prismaService.user.count({
          where: { AND: [where ?? {}, { notificationTokens: { some: {} } }] },
        }),
      ])
      return { userCount, pushReachableCount }
    })
  }

  private getFilterConditions(audience: NotificationAudience): Prisma.UserFindManyArgs['where'] {
    switch (audience.type) {
      case 'USER_ID':
      case 'SUB':
        return {
          id: {
            in: audience.details,
          },
        }
      case 'ROLE':
        return {
          roles: {
            some: {
              role: { in: audience.details },
            },
          },
        }
      case 'PHONE_NUMBER':
        return {
          phoneNumber: {
            in: audience.details,
          },
        }
      case 'AD_ROLE':
        return { phoneNumber: { in: audience.details.phoneNumbers } }
      case 'ADDRESS':
        return {
          OR: [
            {
              province: { in: audience.details.provinces },
            },
            {
              district: { in: audience.details.districts },
            },
          ],
        }
      case 'BROADCAST':
        return {}
      default:
        exhaustiveGuard(audience)
    }
  }

  /**
   * Resolve a presented key to its record, or null when it is unknown or
   * deactivated (retiring an app deactivates its key, which is what stops a
   * retired Builder App from notifying anyone).
   *
   * Returns the whole bound app, not just its id. Every fact the rest of the
   * request needs about the sender is known here and nowhere cheaper: the key's
   * own `source` decides which send path it may use and whether it is metered,
   * and the app's `name`/`icon` are what the notification carries into the
   * tray. Fetching them together means the send path never has to go back for
   * the app it already proved the key belongs to.
   */
  async checkApiKey(apiKey: string) {
    return fromRepositoryPromise(
      this.prismaService.notificationApiKey.findUnique({
        where: {
          apiKey: crypto.hash('sha256', apiKey),
          active: true,
        },
        select: {
          id: true,
          source: true,
          dailyQuota: true,
          miniApp: {
            select: {
              id: true,
              name: true,
              icon: true,
              slug: true,
              linkNames: canonicalLinkNameSelect,
            },
          },
        },
      })
    )
  }

  async listNotifications(userId: string, cursor?: string, limit: number = 20) {
    return fromRepositoryPromise(async () => {
      const currentPageNotifications = await this.prismaService.userNotification.findMany({
        where: {
          userId,
        },
        orderBy: [
          {
            createdAt: 'desc',
          },
          {
            notificationId: 'desc',
          },
          {
            userId: 'desc',
          },
        ],
        take: limit,
        skip: cursor ? 1 : 0,
        cursor: cursor
          ? {
              userId_notificationId: {
                userId,
                notificationId: cursor,
              },
            }
          : undefined,
        include: {
          // The sending app is read live rather than snapshotted onto the
          // notification, so a rename or new icon re-labels its whole history.
          //
          // `retiredAt` and the caller's own response (just its existence) are
          // what the list needs to derive an interaction's state, fetched in the
          // same round trip so a page of notifications costs no extra queries.
          notification: {
            include: {
              miniApp: { select: { name: true, icon: true, slug: true, retiredAt: true } },
              responses: {
                where: { userId },
                select: { actionId: true, values: true, respondedAt: true },
              },
            },
          },
        },
      })

      const nextCursor =
        currentPageNotifications.length === limit
          ? currentPageNotifications[limit - 1].notificationId
          : null

      const previousCursor = cursor || null

      return {
        notifications: currentPageNotifications,
        nextCursor,
        previousCursor,
      }
    })
  }

  /**
   * Record a device token and what its install can do.
   *
   * The capability is written on **both** branches. The update branch is the
   * one that matters: an upgraded install keeps its FCM token, so it only ever
   * takes that path, and leaving the columns alone there would mean a client
   * could never assert the capability at all. Writing them on every
   * registration also makes a downgrade self-correcting.
   */
  async unregisterDeviceToken(userId: string, deviceToken: string) {
    return fromRepositoryPromise(
      this.prismaService.userNotificationToken.deleteMany({
        where: { userId, token: deviceToken },
      })
    )
  }

  async registerDeviceToken(
    userId: string,
    deviceToken: string,
    device: {
      platform?: NotificationTokenPlatform
      supportsAppBranding?: boolean
      supportsTrayInteraction?: boolean
      liveActivityStartToken?: string
      liveActivitiesEnabled?: boolean
    } = {}
  ) {
    const capability = {
      platform: device.platform ?? null,
      supportsAppBranding: device.supportsAppBranding ?? false,
      supportsTrayInteraction: device.supportsTrayInteraction ?? false,
      // Re-asserted every time, like the flags above: absent clears them.
      liveActivityStartToken: device.liveActivityStartToken ?? null,
      liveActivitiesEnabled: device.liveActivitiesEnabled ?? false,
    }

    return fromRepositoryPromise(
      this.prismaService.userNotificationToken.upsert({
        where: {
          token: deviceToken,
        },
        create: {
          userId,
          token: deviceToken,
          ...capability,
        },
        update: {
          userId,
          updatedAt: new Date(),
          ...capability,
        },
      })
    )
  }

  /**
   * How reachable the person behind a number is, as two separate facts.
   *
   * They are separate because a PPLE ID is not a PPLE Today account: people
   * register on the pple-sso web site, so an account can exist for someone who
   * has never opened PPLE Today at all. `isAppInstalled` is the `User` row here
   * — written by the first token-bearing call this API sees
   * (`AuthRepository.createUser`) — and so distinguishes that web-only
   * registrant from someone who has actually used PPLE Today.
   *
   * `hasPushToken` is the stronger fact, and the only evidence of a *native*
   * install this system holds, since only the mobile app ever registers a token.
   * It is false for an install that refused notification permission, and it
   * self-corrects on uninstall: the send path deletes the tokens FCM rejects
   * (see `sendNotificationToUser`). A token cannot exist without its user, so
   * `hasPushToken` implies `isAppInstalled`.
   *
   * One query for both, with the tokens narrowed to the single row that settles
   * the question — the caller wants two booleans, not a token or a count.
   */
  async getAppInstallStatus(phoneNumber: string) {
    return fromRepositoryPromise(async () => {
      const user = await this.prismaService.user.findUnique({
        where: { phoneNumber },
        select: { notificationTokens: { select: { token: true }, take: 1 } },
      })

      return {
        isAppInstalled: user !== null,
        hasPushToken: (user?.notificationTokens.length ?? 0) > 0,
      }
    })
  }

  /**
   * How many of these numbers are reachable, as counts only.
   *
   * The same two facts as `getAppInstallStatus`, aggregated in the database so a
   * caller previewing a broadcast to tens of thousands of numbers pays two
   * `COUNT`s per chunk rather than a query per number. Only counts leave: which
   * numbers matched is never read back, so this cannot be used as a directory
   * lookup.
   *
   * `phoneNumbers` must be distinct, normalised E.164 — `User.phoneNumber` is
   * unique, so distinct numbers mean each user is counted at most once, and the
   * chunks are disjoint, so their counts simply add. The IN list is chunked
   * because a single statement carries a bind parameter per number, and Postgres
   * caps those at 65535.
   *
   * `withPushToken` uses the same rule as `getAppInstallStatus` and the send
   * path: the user has at least one `notificationTokens` row.
   */
  async countAppInstall(phoneNumbers: string[]) {
    return fromRepositoryPromise(async () => {
      let withAccount = 0
      let withPushToken = 0

      for (const chunk of R.chunk(phoneNumbers, APP_INSTALL_COUNT_CHUNK_SIZE)) {
        const [accounts, reachable] = await Promise.all([
          this.prismaService.user.count({ where: { phoneNumber: { in: chunk } } }),
          this.prismaService.user.count({
            where: { phoneNumber: { in: chunk }, notificationTokens: { some: {} } },
          }),
        ])

        withAccount += accounts
        withPushToken += reachable
      }

      return { withAccount, withPushToken }
    })
  }

  async markAsRead(userId: string, notificationId: string) {
    return fromRepositoryPromise(
      this.prismaService.userNotification.updateMany({
        where: {
          userId,
          notificationId,
          isRead: false,
        },
        data: {
          readAt: new Date(),
          isRead: true,
        },
      })
    )
  }

  async markAllAsRead(userId: string) {
    return fromRepositoryPromise(
      this.prismaService.userNotification.updateMany({
        where: {
          userId,
          isRead: false,
        },
        data: {
          readAt: new Date(),
          isRead: true,
        },
      })
    )
  }

  async getNotificationDetailsById(userId: string, notificationId: string) {
    return fromRepositoryPromise(
      this.prismaService.userNotification.findUniqueOrThrow({
        where: {
          userId_notificationId: {
            userId,
            notificationId,
          },
        },
        include: {
          // The sending app is read live rather than snapshotted onto the
          // notification, so a rename or new icon re-labels its whole history.
          //
          // Also the caller's own response and whether the app is retired, which
          // together decide the interaction's state.
          notification: {
            include: {
              miniApp: { select: { name: true, icon: true, slug: true, retiredAt: true } },
              responses: {
                where: { userId },
                select: { actionId: true, values: true, respondedAt: true },
              },
            },
          },
        },
      })
    )
  }

  /**
   * Where this app's answers go, for the send-time "has a callback target"
   * check. Null when the app does not exist.
   */
  async getCallbackTarget(miniAppId: string): Promise<CallbackTarget | null> {
    const result = await fromRepositoryPromise(
      this.prismaService.miniApp.findUnique({
        where: { id: miniAppId },
        select: {
          source: true,
          notificationCallbackUrl: true,
          notificationCallbackSecret: true,
          platformBridgeSlug: true,
        },
      })
    )
    // A failed lookup reads as "no target": refusing the send is the safe side.
    return result.isOk() ? result.value : null
  }

  /**
   * Create one notification and deliver it.
   *
   * `options.app` is the sender's identity, not its audience: it is written to
   * the notification row and carried into the push, and it comes from the key
   * both send paths have already resolved. Absent means PPLE Today itself —
   * every legacy unbound-key send, and every platform-internal one.
   */
  async sendNotificationToUser(
    conditions: NotificationAudience,
    data: CreateNewExternalNotificationBody['content'],
    options: {
      /**
       * The notification API key this send is metered against. Absent for
       * platform-internal sends that hold no key, and for the audience-bound
       * path, which writes its own content-only usage log.
       */
      apiKeyId?: string
      /** The app that sent this. Absent = PPLE Today. */
      app?: BoundApp
      smsFallbackText?: string
      /** A validated interaction to store on the notification and carry into the push. */
      interaction?: PreparedInteraction
      /**
       * Use this id for the notification instead of generating one, so a caller
       * that has to record the id before the send (an idempotency log) knows it.
       */
      notificationId?: string
      /**
       * Composed in the admin portal by this admin: stored as `ADMIN_PORTAL`,
       * which is what keeps its answers here instead of calling an app back.
       */
      sentFromAdminPortal?: { userId: string }
    } = {}
  ) {
    const { apiKeyId, app, smsFallbackText, interaction } = options
    const audience: NotificationAudience =
      conditions.type === 'PHONE_NUMBER'
        ? {
            type: 'PHONE_NUMBER',
            details: conditions.details.map(normalizeThaiPhoneNumber),
          }
        : conditions.type === 'SUB'
          ? {
              type: 'SUB',
              details: conditions.details.map((sub) => sub.trim()),
            }
          : conditions

    if (data.link?.bypassNotificationCenter === true) {
      if (data.link.type === NotificationLinkType.EXTERNAL_BROWSER) {
        return err({
          code: InternalErrorCode.NOTIFICATION_INVALID_BYPASS,
          message: 'bypassNotificationCenter cannot be used with EXTERNAL_BROWSER link type.',
        })
      }
    }

    if (data.link?.type === NotificationLinkType.IN_APP_NAVIGATION) {
      const checkResult = await fromRepositoryPromise(
        this.checkValidInAppType(data.link.destination.inAppType, data.link.destination.inAppId)
      )

      if (checkResult.isErr()) {
        if (checkResult.error.code === 'RECORD_NOT_FOUND') {
          return err({
            code: InternalErrorCode.NOTIFICATION_INVALID_IN_APP_NAVIGATION,
            message: `The in-app link destination with type ${data.link.destination.inAppType} and ID ${data.link.destination.inAppId} is invalid.`,
          })
        }
        return err(checkResult.error)
      }
    }

    const linkNavigation = !data.link
      ? undefined
      : data.link?.type === NotificationLinkType.IN_APP_NAVIGATION
        ? {
            linkType: data.link.type,
            linkInAppType: data.link.destination.inAppType,
            linkInAppId: data.link.destination.inAppId,
          }
        : {
            linkType: data.link.type,
            linkDestination: data.link.destination,
          }

    const createResult = await fromRepositoryPromise(async () => {
      // The usage log meters *API key* traffic. Platform-internal sends (an
      // invite delivered on the Builder's behalf) hold no key, so there is
      // nothing to meter and the log is skipped rather than faked.
      const usageLogWrites = apiKeyId
        ? [
            this.prismaService.notificationApiKeyUsageLog.create({
              data: {
                body: JSON.stringify({ audience, data }),
                notificationApiKey: {
                  connect: {
                    id: apiKeyId,
                  },
                },
              },
            }),
          ]
        : []

      const [newNotification] = await this.prismaService.$transaction([
        this.prismaService.notification.create({
          data: {
            id: options.notificationId,
            ...linkNavigation,
            linkBypassNotificationCenter: data.link?.bypassNotificationCenter ?? null,
            title: data.header,
            message: data.message,
            image: data.image,
            actionButtonText: linkNavigation ? data?.actionButtonText : undefined,

            // A foreign key, so a later rename or new icon re-labels this
            // notification too. Null is PPLE Today itself.
            miniAppId: app?.id ?? null,

            ...(options.sentFromAdminPortal
              ? {
                  origin: NotificationOrigin.ADMIN_PORTAL,
                  sentByUserId: options.sentFromAdminPortal.userId,
                }
              : {}),

            // The same spec for every recipient, like `content`. The expiry is
            // lifted into its own column so "is it open?" is a column check.
            interaction: interaction
              ? (interaction.spec as unknown as Prisma.InputJsonValue)
              : undefined,
            interactionExpiresAt: interaction?.expiresAt ?? undefined,

            isBroadcast: audience.type === 'BROADCAST' ? true : false,
            districts: audience.type === 'ADDRESS' ? audience.details.districts : undefined,
            provinces: audience.type === 'ADDRESS' ? audience.details.provinces : undefined,
            roles:
              audience.type === 'ROLE'
                ? audience.details
                : audience.type === 'AD_ROLE'
                  ? audience.details.roles
                  : undefined,
            phoneNumbers:
              audience.type === 'PHONE_NUMBER'
                ? {
                    createMany: {
                      data: audience.details?.map((phoneNumber) => ({ phoneNumber })) || [],
                    },
                  }
                : undefined,
          },
        }),
        ...usageLogWrites,
      ])

      const whereConditions = this.getFilterConditions(audience)

      const users = await this.prismaService.user.findMany({
        where: whereConditions,
        select: {
          id: true,
          phoneNumber: true,
          notificationTokens: {
            // The payload is chosen per token, not per send, so each one's
            // platform and asserted capability travel with it.
            select: {
              token: true,
              platform: true,
              supportsAppBranding: true,
              supportsTrayInteraction: true,
              liveActivityStartToken: true,
              liveActivitiesEnabled: true,
            },
          },
        },
      })

      await this.prismaService.userNotification.createMany({
        data: users.map((u) => ({
          userId: u.id,
          notificationId: newNotification.id,
        })),
        skipDuplicates: true,
      })

      return {
        users,
        newNotification,
      }
    })

    if (createResult.isErr()) {
      return err(createResult.error)
    }

    const { users, newNotification } = createResult.value

    const phoneNumberWithTokens = users.flatMap((u) => ({
      userId: u.id,
      phoneNumber: u.phoneNumber,
      // The owner rides with each device: the tray response token is per user.
      tokens: u.notificationTokens.map((token) => ({ ...token, userId: u.id })),
    }))

    const notFound =
      audience.type === 'PHONE_NUMBER'
        ? R.difference(
            audience.details,
            phoneNumberWithTokens.map((p) => p.phoneNumber)
          )
        : audience.type === 'SUB'
          ? R.difference(
              audience.details,
              phoneNumberWithTokens.map((p) => p.userId)
            )
          : undefined
    const emptyTokens = phoneNumberWithTokens.filter((p) => p.tokens.length === 0)
    const nonEmptyTokens = phoneNumberWithTokens.filter((p) => p.tokens.length > 0)

    const shouldBypass =
      data.link?.bypassNotificationCenter === true &&
      (data.link.type === 'MINI_APP' || data.link.type === 'IN_APP_NAVIGATION')

    const notificationDetails = {
      title: data.header,
      message: data.message,
      image: data.image,
      link: shouldBypass
        ? data.link
        : {
            type: 'IN_APP_NAVIGATION' as const,
            destination: {
              inAppType: 'NOTIFICATION' as const,
              inAppId: newNotification.id,
            },
          },
      notificationId: newNotification.id,
      // The push names the sender; PPLE Today's own notifications name nobody
      // and keep the platform bell.
      app: app ? { name: app.name, icon: app.icon } : undefined,
    }
    // Kept out of `notificationDetails` so the spec is not written to the log.
    const pushInteraction = interaction
      ? { spec: interaction.spec, expiresAt: interaction.expiresAt }
      : undefined

    this.loggerService.info({
      message: 'Attempt sending push notification to user',
      details: {
        totalUsers: phoneNumberWithTokens.length,
        successfulDeliveries: nonEmptyTokens.length,
        failedDeliveries: emptyTokens.length,
        nonExisted: notFound?.length || 0,
        notification: notificationDetails,
      },
    })

    const unreadCountByUser = await this.getUnreadCountsForRecipients(newNotification.id)

    const notificationResult = await Promise.all(
      nonEmptyTokens.map(async (p) => {
        return {
          phoneNumber: p.phoneNumber,
          result: await this.cloudMessagingService.sendNotifications(p.tokens, {
            ...notificationDetails,
            interaction: pushInteraction,
            // The one field that differs per recipient: their own unread total,
            // for the app-icon badge. Undefined when the count could not be
            // read, which leaves the badge alone rather than failing the send.
            unreadCount: unreadCountByUser.get(p.userId),
          }),
        }
      })
    )

    const failedResult = R.pipe(
      notificationResult,
      R.filter((r) => r.result.isErr())
    )

    if (failedResult.length > 0) {
      const failedTokens = R.pipe(
        failedResult,
        R.flatMap((res) => {
          const error = res.result._unsafeUnwrapErr()

          if (Array.isArray(error)) {
            return R.map(error, (e) => e.token)
          }

          return []
        }),
        R.filter((t) => t !== undefined)
      )

      R.pipe(
        failedResult,
        R.forEach(({ phoneNumber, result }) => {
          this.loggerService.error({
            message: 'Failed to send push notification',
            phoneNumber,
            details: result._unsafeUnwrapErr(),
          })
        })
      )

      const clearNotificationResult = await fromRepositoryPromise(
        this.prismaService.userNotificationToken.deleteMany({
          where: {
            token: {
              in: failedTokens,
            },
          },
        })
      )

      if (clearNotificationResult.isErr()) {
        this.loggerService.error({
          message: 'Failed to clear invalid notification tokens',
          details: clearNotificationResult.error,
        })
        return err(clearNotificationResult.error)
      }
    } else {
      this.loggerService.info({
        message: 'Successfully sent push notifications to all targeted users',
      })
    }

    // A named phone with no account can still be texted: the caller supplied the
    // number. A named sub with no account cannot — there is no number to send
    // to — so SMS for a SUB audience is only the accounts we found that have
    // nothing to push to.
    const smsFallbackPhoneNumbers =
      audience.type === 'PHONE_NUMBER'
        ? [...emptyTokens.map((p) => p.phoneNumber), ...(notFound ?? [])]
        : audience.type === 'SUB'
          ? emptyTokens.map((p) => p.phoneNumber)
          : []

    if (smsFallbackText && smsFallbackPhoneNumbers.length > 0) {
      this.loggerService.info({
        message: 'Sending SMS fallback to users without push notification tokens',
        details: { count: smsFallbackPhoneNumbers.length },
      })

      await Promise.all(
        smsFallbackPhoneNumbers.map(async (phoneNumber) => {
          const smsResult = await this.smsService.sendSms(phoneNumber, smsFallbackText)
          if (smsResult.isErr()) {
            this.loggerService.error({
              message: 'Failed to send SMS fallback',
              phoneNumber,
              details: smsResult.error,
            })
          }
        })
      )
    }

    return ok({
      notificationId: newNotification.id,
      delivery:
        audience.type === 'PHONE_NUMBER'
          ? {
              success: phoneNumberWithTokens.map((p) => p.phoneNumber),
              failed: notFound ?? [],
            }
          : audience.type === 'SUB'
            ? {
                success: phoneNumberWithTokens.map((p) => p.userId),
                failed: notFound ?? [],
              }
            : undefined,
    })
  }

  /**
   * Every recipient of `notificationId`, mapped to their unread total.
   *
   * Read after the `UserNotification` rows are written, so the notification
   * being sent is already counted and the badge matches what the notification
   * centre will show when it is opened.
   *
   * The audience is expressed as a subquery on the notification rather than as
   * an `IN` list of user ids: a broadcast reaches the whole membership, and that
   * list belongs in the database rather than on the wire.
   *
   * A badge is the least load-bearing part of a push, so a failure here is
   * logged and returns an empty map — every recipient then gets the payload
   * without a badge, and their next foreground sync corrects it.
   */
  private async getUnreadCountsForRecipients(notificationId: string) {
    const countsResult = await fromRepositoryPromise(
      this.prismaService.userNotification.groupBy({
        by: ['userId'],
        where: {
          isRead: false,
          user: { notifications: { some: { notificationId } } },
        },
        _count: { _all: true },
      })
    )

    if (countsResult.isErr()) {
      this.loggerService.error({
        message: 'Failed to read unread counts for the app icon badge',
        details: countsResult.error,
      })
      return new Map<string, number>()
    }

    return new Map(countsResult.value.map((row) => [row.userId, row._count._all]))
  }

  async getUnreadNotificationCount(userId: string) {
    return fromRepositoryPromise(
      this.prismaService.userNotification.count({
        where: {
          userId,
          isRead: false,
        },
      })
    )
  }
}
