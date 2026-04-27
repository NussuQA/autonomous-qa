import { APIRequestContext } from "@playwright/test";
import { BaseService } from "./BaseService";
import {
  ProgramSchema,
  PaginatedProgramsSchema,
  Program,
} from "../contracts/schemas/partner.schema";
import type { CreateProgramRequest, PaginationParams } from "../types/api.types";

export class ProgramService extends BaseService {
  constructor(request: APIRequestContext, baseUrl: string, partnerId: string) {
    super(request, `${baseUrl}/partners/${partnerId}/programs`);
  }

  async createProgram(data: CreateProgramRequest): Promise<Program> {
    return this.post("", data, ProgramSchema);
  }

  async getProgram(programId: string): Promise<Program> {
    return this.get(`/${programId}`, undefined, ProgramSchema);
  }

  async listPrograms(params?: PaginationParams) {
    return this.get(
      "",
      params as Record<string, string | number | boolean>,
      PaginatedProgramsSchema
    );
  }

  async updateProgram(programId: string, data: Partial<CreateProgramRequest>): Promise<Program> {
    return this.patch(`/${programId}`, data, ProgramSchema);
  }

  /** Activate program — requires all required attributes to be configured first */
  async activateProgram(programId: string): Promise<Program> {
    return this.post(`/${programId}/activate`, {}, ProgramSchema);
  }

  async deactivateProgram(programId: string): Promise<Program> {
    return this.post(`/${programId}/deactivate`, {}, ProgramSchema);
  }

  // ─── Raw variants for negative tests ─────────────────────────────────────

  async createProgramRaw(data: unknown) {
    return this.rawPost("", data);
  }

  async deleteProgramRaw(programId: string) {
    return this.rawDelete(`/${programId}`);
  }

  async activateProgramRaw(programId: string) {
    return this.rawPost(`/${programId}/activate`, {});
  }
}
