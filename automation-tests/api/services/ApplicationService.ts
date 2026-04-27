import { APIRequestContext } from "@playwright/test";
import { BaseService } from "./BaseService";
import {
  ApplicationSchema,
  PaginatedApplicationsSchema,
  Application,
} from "../contracts/schemas/application.schema";
import type { CreateApplicationRequest, ListApplicationsParams } from "../types/api.types";

export class ApplicationService extends BaseService {
  constructor(request: APIRequestContext, baseUrl: string, programId: string) {
    super(request, `${baseUrl}/programs/${programId}/applications`);
  }

  // ─── CRUD ─────────────────────────────────────────────────────────────────

  async createApplication(data: CreateApplicationRequest): Promise<Application> {
    return this.post("", data, ApplicationSchema);
  }

  async getApplication(applicationId: string): Promise<Application> {
    return this.get(`/${applicationId}`, undefined, ApplicationSchema);
  }

  async listApplications(params?: ListApplicationsParams) {
    return this.get(
      "",
      params as Record<string, string | number | boolean>,
      PaginatedApplicationsSchema
    );
  }

  async updateApplicationData(
    applicationId: string,
    data: Record<string, unknown>
  ): Promise<Application> {
    return this.patch(`/${applicationId}/data`, data, ApplicationSchema);
  }

  // ─── Workflow events ───────────────────────────────────────────────────────

  async acceptApplication(applicationId: string): Promise<Application> {
    return this.post(`/${applicationId}/accept`, {}, ApplicationSchema);
  }

  async rejectApplication(applicationId: string, note: string): Promise<Application> {
    return this.post(`/${applicationId}/reject`, { note }, ApplicationSchema);
  }

  async inviteMerchant(applicationId: string): Promise<Application> {
    return this.post(`/${applicationId}/invite_merchant`, {}, ApplicationSchema);
  }

  async sendToUnderwriting(applicationId: string): Promise<Application> {
    return this.post(`/${applicationId}/send_to_underwriting`, {}, ApplicationSchema);
  }

  async sendMsa(applicationId: string): Promise<Application> {
    return this.post(`/${applicationId}/send_msa`, {}, ApplicationSchema);
  }

  async generateMsa(applicationId: string): Promise<Application> {
    return this.post(`/${applicationId}/generate_msa`, {}, ApplicationSchema);
  }

  async returnToUpdate(applicationId: string, note: string): Promise<Application> {
    return this.post(`/${applicationId}/return_to_update`, { note }, ApplicationSchema);
  }

  async reopenApplication(applicationId: string): Promise<Application> {
    return this.post(`/${applicationId}/reopen`, {}, ApplicationSchema);
  }

  async assignApplication(applicationId: string, userId: string): Promise<Application> {
    return this.patch(`/${applicationId}/assignee`, { user_id: userId }, ApplicationSchema);
  }

  // ─── Raw variants for negative tests ──────────────────────────────────────

  async createApplicationRaw(data: unknown) {
    return this.rawPost("", data);
  }

  async rejectApplicationRaw(applicationId: string, data: unknown) {
    return this.rawPost(`/${applicationId}/reject`, data);
  }

  async updateApplicationDataRaw(applicationId: string, data: unknown) {
    return this.rawPatch(`/${applicationId}/data`, data);
  }

  async workflowEventRaw(applicationId: string, event: string, data?: unknown) {
    return this.rawPost(`/${applicationId}/${event}`, data ?? {});
  }
}
