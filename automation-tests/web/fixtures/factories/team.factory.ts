import crypto from "crypto";

export interface TeamPayload {
  name: string;
}

export interface TeamMemberPayload {
  email: string;
  roles: Array<"admin" | "mangr" | "linkg" | "tmplc" | "user">;
}

function uid(): string {
  return crypto.randomBytes(4).toString("hex");
}

export function createTeamPayload(overrides?: Partial<TeamPayload>): TeamPayload {
  return {
    name: `Team-${uid()}`,
    ...overrides,
  };
}

export function createTeamMemberPayload(
  overrides?: Partial<TeamMemberPayload>
): TeamMemberPayload {
  return {
    email: `member-${uid()}@example.com`,
    roles: ["user"],
    ...overrides,
  };
}
