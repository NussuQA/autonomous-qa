import { type APIRequestContext } from "@playwright/test";
import { webConfig } from "../config/web.config";
import { env } from "../config/environments";

/**
 * ApiHelper — API shortcuts for creating and cleaning up test data.
 *
 * Best Practice #4 — UI + API Shortcuts:
 *   Tests should NOT use the UI to create preconditions (e.g., creating a payment
 *   link just to test the Edit page). That is slow and couples unrelated flows.
 *   Instead, call the API directly to seed data, then drive only the feature
 *   under test via the browser.
 *
 * Pattern:
 *   test.beforeAll → apiHelper.createPaymentLink(...)  → returns id
 *   test body      → UI interactions with that link
 *   test.afterAll  → apiHelper.deletePaymentLink(id)
 */
export class ApiHelper {
  private readonly baseUrl: string;
  private readonly headers: Record<string, string>;

  constructor(private readonly request: APIRequestContext) {
    this.baseUrl = webConfig.apiBaseUrl;
    this.headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.API_BEARER_TOKEN}`,
    };
  }

  // ─── Payment Links ────────────────────────────────────────────────────────

  async createPaymentLink(options: {
    name: string;
    templateId: string;
    amount?: number;
    currency?: string;
    notes?: string;
    returnUrl?: string;
    usage?: "multiple" | "one_time";
    expiresAt?: string;
  }): Promise<{ id: string; url: string }> {
    const response = await this.request.post(`${this.baseUrl}/payment-links`, {
      headers: this.headers,
      data: {
        name: options.name,
        template_id: options.templateId,
        amount: options.amount ?? 10000,
        currency: options.currency ?? "THB",
        notes: options.notes,
        return_url: options.returnUrl,
        usage: options.usage ?? "multiple",
        expires_at: options.expiresAt,
      },
      timeout: webConfig.apiTimeout,
    });

    if (!response.ok()) {
      throw new Error(
        `ApiHelper.createPaymentLink failed: ${response.status()} ${await response.text()}`
      );
    }

    return response.json();
  }

  async deletePaymentLink(id: string): Promise<void> {
    const response = await this.request.delete(`${this.baseUrl}/payment-links/${id}`, {
      headers: this.headers,
      timeout: webConfig.apiTimeout,
    });

    // 404 means already gone — treat as success in teardown
    if (!response.ok() && response.status() !== 404) {
      throw new Error(`ApiHelper.deletePaymentLink(${id}) failed: ${response.status()}`);
    }
  }

  async disablePaymentLink(id: string): Promise<void> {
    const response = await this.request.patch(`${this.baseUrl}/payment-links/${id}`, {
      headers: this.headers,
      data: { status: "disabled" },
      timeout: webConfig.apiTimeout,
    });

    if (!response.ok()) {
      throw new Error(`ApiHelper.disablePaymentLink(${id}) failed: ${response.status()}`);
    }
  }

  // ─── Templates ────────────────────────────────────────────────────────────

  async createTemplate(options: {
    name: string;
    type?: "base" | "npa";
    paymentMethods?: string[];
    returnUrl?: string;
  }): Promise<{ id: string }> {
    const response = await this.request.post(`${this.baseUrl}/templates`, {
      headers: this.headers,
      data: {
        name: options.name,
        type: options.type ?? "base",
        payment_methods: options.paymentMethods ?? ["card"],
        return_url: options.returnUrl,
      },
      timeout: webConfig.apiTimeout,
    });

    if (!response.ok()) {
      throw new Error(
        `ApiHelper.createTemplate failed: ${response.status()} ${await response.text()}`
      );
    }

    return response.json();
  }

  async deleteTemplate(id: string): Promise<void> {
    const response = await this.request.delete(`${this.baseUrl}/templates/${id}`, {
      headers: this.headers,
      timeout: webConfig.apiTimeout,
    });

    if (!response.ok() && response.status() !== 404) {
      throw new Error(`ApiHelper.deleteTemplate(${id}) failed: ${response.status()}`);
    }
  }

  // ─── Teams ────────────────────────────────────────────────────────────────

  async createTeam(options: { name: string }): Promise<{ id: string }> {
    const response = await this.request.post(`${this.baseUrl}/teams`, {
      headers: this.headers,
      data: { name: options.name },
      timeout: webConfig.apiTimeout,
    });

    if (!response.ok()) {
      throw new Error(
        `ApiHelper.createTeam failed: ${response.status()} ${await response.text()}`
      );
    }

    return response.json();
  }

  async deleteTeam(id: string): Promise<void> {
    const response = await this.request.delete(`${this.baseUrl}/teams/${id}`, {
      headers: this.headers,
      timeout: webConfig.apiTimeout,
    });

    if (!response.ok() && response.status() !== 404) {
      throw new Error(`ApiHelper.deleteTeam(${id}) failed: ${response.status()}`);
    }
  }

  // ─── Batch cleanup ────────────────────────────────────────────────────────

  /**
   * Delete multiple resources in parallel. Safe to call in afterAll — ignores 404s.
   *
   * @example
   * await apiHelper.cleanup([
   *   { type: 'payment-link', id: link1Id },
   *   { type: 'payment-link', id: link2Id },
   *   { type: 'template',     id: templateId },
   * ]);
   */
  async cleanup(
    items: Array<{ type: "payment-link" | "template" | "team"; id: string }>
  ): Promise<void> {
    await Promise.allSettled(
      items.map(({ type, id }) => {
        switch (type) {
          case "payment-link": return this.deletePaymentLink(id);
          case "template":     return this.deleteTemplate(id);
          case "team":         return this.deleteTeam(id);
        }
      })
    );
  }
}
