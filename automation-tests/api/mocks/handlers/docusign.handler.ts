import { http, HttpResponse } from "msw";
import { apiConfig } from "../../config/api.config";

/**
 * MSW handlers for the Docusign eSignature API.
 *
 * Why mock Docusign?
 *   - Real Docusign calls send emails to real recipients
 *   - Docusign API has rate limits and sandbox constraints
 *   - Tests should control the signed-document lifecycle deterministically
 */
export const docusignHandlers = [
  // Create envelope (send MSA for signing)
  http.post(
    `${apiConfig.docusignApiUrl}/v2.1/accounts/:accountId/envelopes`,
    () => {
      return HttpResponse.json(
        {
          envelopeId: "envelope-mock-0001",
          status: "sent",
          statusDateTime: new Date().toISOString(),
        },
        { status: 201 }
      );
    }
  ),

  // Get envelope status
  http.get(
    `${apiConfig.docusignApiUrl}/v2.1/accounts/:accountId/envelopes/:envelopeId`,
    ({ params }) => {
      return HttpResponse.json({
        envelopeId: params.envelopeId,
        status: "completed",
        sentDateTime: new Date().toISOString(),
        completedDateTime: new Date().toISOString(),
      });
    }
  ),

  // Download signed document (combined PDF)
  http.get(
    `${apiConfig.docusignApiUrl}/v2.1/accounts/:accountId/envelopes/:envelopeId/documents/combined`,
    () => {
      return new HttpResponse(Buffer.from("mock-pdf-binary-content"), {
        headers: { "Content-Type": "application/pdf" },
      });
    }
  ),
];
