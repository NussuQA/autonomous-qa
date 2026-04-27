import { http, HttpResponse } from "msw";
import { apiConfig } from "../../config/api.config";

/**
 * MSW handlers for the AEX underwriting service.
 *
 * Why mock AEX?
 *   - AEX submissions cost money and trigger real underwriting workflows
 *   - Allows testing all three decision outcomes (Approve/Decline/Cancel)
 *     without relying on AEX test environment availability
 */
export const aexHandlers = [
  // Submit application for underwriting
  http.post(`${apiConfig.aexApiUrl}/v1/applications`, () => {
    return HttpResponse.json(
      {
        transaction_id: "txn-mock-aex-0001",
        document_id: "doc-mock-aex-0001",
        short_id: "AEX-MOCK-001",
        status: "pending",
        created_at: new Date().toISOString(),
      },
      { status: 201 }
    );
  }),

  // Get underwriting status
  http.get(`${apiConfig.aexApiUrl}/v1/applications/:transactionId`, ({ params }) => {
    return HttpResponse.json({
      transaction_id: params.transactionId,
      status: "pending",
      decision: null,
    });
  }),

  // Simulate AEX service unavailable — override in specific tests
  http.post(`${apiConfig.aexApiUrl}/v1/applications/unavailable`, () => {
    return HttpResponse.json(
      { error: "Service Unavailable" },
      { status: 503 }
    );
  }),
];
