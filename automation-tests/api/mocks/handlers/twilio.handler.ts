import { http, HttpResponse } from "msw";
import { apiConfig } from "../../config/api.config";

/**
 * MSW handlers that intercept outbound Twilio HTTP calls.
 *
 * Why mock Twilio?
 *   - Eliminates real SMS charges during test runs
 *   - Makes assertions deterministic (no delivery delays, carrier variability)
 *   - Allows negative testing (e.g. simulate Twilio returning 429 or 503)
 *
 * The mock base URL (apiConfig.twilioApiUrl) is configured to point to
 * localhost in the local environment so MSW intercepts it correctly.
 */
export const twilioHandlers = [
  // Happy path: send SMS
  http.post(
    `${apiConfig.twilioApiUrl}/2010-04-01/Accounts/:accountSid/Messages.json`,
    () => {
      return HttpResponse.json(
        {
          sid: "SM-mock-0001",
          status: "queued",
          to: "+66812345678",
          from: "+15005550006",
          body: "[mock] Your verification code is 123456",
          date_created: new Date().toISOString(),
        },
        { status: 201 }
      );
    }
  ),

  // Simulate Twilio rate-limit — use handler.use() in tests that need this path
  http.post(
    `${apiConfig.twilioApiUrl}/2010-04-01/Accounts/:accountSid/Messages.json/rate-limited`,
    () => {
      return HttpResponse.json(
        { code: 20429, message: "Too Many Requests" },
        { status: 429 }
      );
    }
  ),
];
