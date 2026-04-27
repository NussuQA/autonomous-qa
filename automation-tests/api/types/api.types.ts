// ─────────────────────────────────────────────
// Common
// ─────────────────────────────────────────────

export interface PaginationParams {
  page?: number;
  per_page?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

// ─────────────────────────────────────────────
// Auth
// ─────────────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  expires_at: string;
  user: {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    org_id: string;
    membership_status: "active" | "pending" | "revoked";
  };
}

/** Persisted to disk by global.setup.ts; read by api.fixture.ts */
export interface AuthState {
  token: string;
  expiresAt: number;
}

// ─────────────────────────────────────────────
// Partner
// ─────────────────────────────────────────────

export interface EnabledAttributes {
  bank_sponsorship_ids?: string[];
  association_ids?: string[];
  aex_model_ids?: string[];
  product_ids?: string[];
  bet_ids?: string[];
  fee_ids?: string[];
  form_id?: string;
}

export interface CreatePartnerRequest {
  name: string;
  external_id: string;
  enabled_attributes?: EnabledAttributes;
}

export interface Partner {
  id: string;
  name: string;
  external_id: string;
  org_id: string;
  status: "active" | "inactive";
  enabled_attributes: EnabledAttributes;
  created_at: string;
  updated_at: string;
}

// ─────────────────────────────────────────────
// Onboarding Program
// ─────────────────────────────────────────────

export type ProgramStatus = "inactive" | "active" | "deactivated";
export type WorkflowMode = "manual" | "auto";

export interface CreateProgramRequest {
  name: string;
  description?: string;
  workflow_mode: WorkflowMode;
  config?: Record<string, unknown>;
}

export interface OnboardingProgram {
  id: string;
  partner_id: string;
  name: string;
  description?: string;
  status: ProgramStatus;
  workflow_mode: WorkflowMode;
  config: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

// ─────────────────────────────────────────────
// Application
// ─────────────────────────────────────────────

export type ApplicationState =
  | "started"
  | "pendingMerchant"
  | "pendingMSA"
  | "msaSigned"
  | "pendingUW"
  | "uwApproved"
  | "uwDeclined"
  | "uwCancelled"
  | "toBeReviewed"
  | "accepted"
  | "rejected";

export interface CreateApplicationRequest {
  account_name: string;
  email?: string;
  data?: Record<string, unknown>;
}

export interface Application {
  id: string;
  program_id: string;
  partner_id: string;
  account_name: string;
  email?: string;
  state: ApplicationState;
  data: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export type ApplicationTabFilter = "in_progress" | "rejected" | "accepted";

export interface ListApplicationsParams extends PaginationParams {
  tab?: ApplicationTabFilter;
  search_query?: string;
  sort_by?: string;
  sort_order?: "asc" | "desc";
}

// ─────────────────────────────────────────────
// Webhooks
// ─────────────────────────────────────────────

export interface AexWebhookPayload {
  transaction_id: string;
  short_id: string;
  decision: "Approve" | "Decline" | "Cancel";
  uw_reason?: string;
  irs_tin_result?: string;
  decided_at: string;
}

export interface DocusignWebhookPayload {
  event: string;
  data: {
    envelopeId: string;
    envelopeSummary: {
      status: string;
      customFields?: {
        textCustomFields?: Array<{ name: string; value: string }>;
      };
    };
  };
}

// ─────────────────────────────────────────────
// Error codes (exhaustive list from test matrix)
// ─────────────────────────────────────────────

export type ApiErrorCode =
  | "INVALID_REQUEST_PARAMETERS"
  | "INVALID_STATE"
  | "INVALID_FILE_SIZE"
  | "INVALID_CONTENT_TYPE"
  | "INVALID_ONBOARDING_PROGRAM_SETUP"
  | "MISSING_SIGNED_MSA"
  | "MISSING_UNDERWRITING_APPROVAL"
  | "MISSING_EMAIL"
  | "INVALID_STATUS"
  | "PROGRAM_IN_USE"
  | "DUPLICATED"
  | "MERCHANT_NAME_ALREADY_EXISTS"
  | "EMAIL_ALREADY_EXISTS"
  | "MERCHANT_NAME_AND_EMAIL_ALREADY_EXISTS"
  | "RESOURCE_NOT_FOUND"
  | "FORBIDDEN"
  | "MISSING_TOKEN"
  | "INVALID_TOKEN"
  | "EXPIRED_TOKEN"
  | "MISSING_API_KEY"
  | "INVALID_API_KEY"
  | "EXPIRED_API_KEY"
  | "UNPROCESSABLE_ENTITY"
  | "INTERNAL_ERROR"
  | "THIRD_PARTY_UNAVAILABLE"
  | "THIRD_PARTY_ERROR_RESPONSE";
