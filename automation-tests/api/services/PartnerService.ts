import { APIRequestContext } from "@playwright/test";
import { BaseService } from "./BaseService";
import {
  PartnerSchema,
  PaginatedPartnersSchema,
  Partner,
} from "../contracts/schemas/partner.schema";
import type { CreatePartnerRequest, PaginationParams } from "../types/api.types";

export class PartnerService extends BaseService {
  constructor(request: APIRequestContext, baseUrl: string) {
    super(request, `${baseUrl}/partners`);
  }

  async createPartner(data: CreatePartnerRequest): Promise<Partner> {
    return this.post("", data, PartnerSchema);
  }

  async getPartner(partnerId: string): Promise<Partner> {
    return this.get(`/${partnerId}`, undefined, PartnerSchema);
  }

  async listPartners(params?: PaginationParams) {
    return this.get(
      "",
      params as Record<string, string | number | boolean>,
      PaginatedPartnersSchema
    );
  }

  async updatePartner(partnerId: string, data: Partial<CreatePartnerRequest>): Promise<Partner> {
    return this.patch(`/${partnerId}`, data, PartnerSchema);
  }

  // ─── Raw variants for negative tests ─────────────────────────────────────

  async createPartnerRaw(data: unknown) {
    return this.rawPost("", data);
  }

  async getPartnerRaw(partnerId: string) {
    return this.rawGet(`/${partnerId}`);
  }

  async updatePartnerRaw(partnerId: string, data: unknown) {
    return this.rawPatch(`/${partnerId}`, data);
  }
}
