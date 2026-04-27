import { APIRequestContext, APIResponse } from "@playwright/test";
import { BaseService } from "./BaseService";
import type { AexWebhookPayload, DocusignWebhookPayload } from "../types/api.types";

export class WebhookService extends BaseService {
  constructor(request: APIRequestContext, baseUrl: string) {
    super(request, baseUrl);
  }

  /**
   * Send an AEX underwriting decision webhook.
   * The real AEX service authenticates via HTTP Basic Auth.
   */
  async sendAexWebhook(
    payload: AexWebhookPayload,
    credentials: { username: string; password: string }
  ): Promise<APIResponse> {
    const encoded = Buffer.from(`${credentials.username}:${credentials.password}`).toString(
      "base64"
    );
    return this.request.post(this.url("/webhooks/aex"), {
      data: payload,
      headers: {
        Authorization: `Basic ${encoded}`,
        "Content-Type": "application/json",
      },
    });
  }

  /**
   * Send a Docusign envelope-completed webhook.
   * The real Docusign service signs payloads with an HMAC key.
   */
  async sendDocusignWebhook(
    payload: DocusignWebhookPayload,
    hmacSignature: string
  ): Promise<APIResponse> {
    return this.request.post(this.url("/webhooks/docusign"), {
      data: payload,
      headers: {
        "X-DocuSign-Signature-1": hmacSignature,
        "Content-Type": "application/json",
      },
    });
  }

  /** Send a raw (unauthenticated) AEX webhook — for security negative tests */
  async sendAexWebhookRaw(payload: unknown): Promise<APIResponse> {
    return this.request.post(this.url("/webhooks/aex"), {
      data: payload,
      headers: { "Content-Type": "application/json" },
    });
  }
}
