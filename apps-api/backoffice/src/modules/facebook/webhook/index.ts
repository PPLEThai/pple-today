import { InternalErrorCode } from '@pple-today/api-common/dtos'
import { createErrorSchema, mapErrorCodeToResponse } from '@pple-today/api-common/utils'
import { Check } from '@sinclair/typebox/value'
import Elysia from 'elysia'

import {
  HandleFacebookWebhookBody,
  HandleFacebookWebhookHeaders,
  ValidateFacebookWebhookQuery,
  ValidateFacebookWebhookResponse,
} from './models'
import { FacebookWebhookServicePlugin } from './services'

export const FacebookWebhookController = new Elysia({
  prefix: '/webhook',
  detail: {
    hide: true,
  },
})
  .use(FacebookWebhookServicePlugin)
  .onParse(async ({ request, headers }) => {
    // NOTE: Keep the raw bytes for the signature check. Match by media type so a
    // `; charset=utf-8` suffix does not skip this parser and lose the raw body.
    if (headers['content-type']?.split(';')[0].trim().toLowerCase() === 'application/json') {
      const arrayBuffer = await request.arrayBuffer()
      const rawBody = Buffer.from(arrayBuffer)

      return { rawBody, ...JSON.parse(rawBody.toString()) }
    }
  })
  .get(
    '/',
    async ({ query, status, facebookWebhookService }) => {
      const result = await facebookWebhookService.validateFacebookWebhook(query)

      if (result.isErr()) {
        return mapErrorCodeToResponse(result.error, status)
      }

      return status(200, result.value)
    },
    {
      query: ValidateFacebookWebhookQuery,
      response: {
        200: ValidateFacebookWebhookResponse,
        ...createErrorSchema(InternalErrorCode.FACEBOOK_WEBHOOK_VERIFICATION_FAILED),
      },
      detail: {
        summary: 'Validate Facebook Webhook',
        description: 'Validates the Facebook webhook by responding with the challenge code',
      },
    }
  )
  .post(
    '/',
    async ({ body, headers, status, facebookWebhookService }) => {
      const isValidSignature = await facebookWebhookService.validateWebhookSignature(
        headers['x-hub-signature-256'],
        (body as any).rawBody
      )

      if (isValidSignature.isErr()) {
        return mapErrorCodeToResponse(isValidSignature.error, status)
      }

      // NOTE: Once the signature is valid, always answer 200. Meta retries any other status for
      // ~36h and may disable the subscription, so unsupported changes are skipped, not rejected.
      if (!Check(HandleFacebookWebhookBody, body)) {
        facebookWebhookService.logUnsupportedDelivery(body)
        return status(200, {
          message: 'Webhook event received but not supported',
        })
      }

      await facebookWebhookService.handleFacebookWebhook(body)

      return status(200, {
        message: 'Webhook event received successfully',
      })
    },
    {
      headers: HandleFacebookWebhookHeaders,
      detail: {
        summary: 'Handle Facebook Webhook',
        description: 'Handles incoming webhook events from Facebook',
      },
    }
  )
