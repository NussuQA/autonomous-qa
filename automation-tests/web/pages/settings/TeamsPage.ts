import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "../BasePage";
import { webConfig } from "../../config/web.config";

/**
 * TeamsPage — Settings › Teams list.
 *
 * Business flow §17: paginated list (7/page), search teams, create new team
 * (admin only), navigate to team detail.
 */
export class TeamsPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  // ─── Locators ─────────────────────────────────────────────────────────────

  get heading(): Locator {
    return this.page.getByRole("heading", { name: /teams/i });
  }

  get searchInput(): Locator {
    return this.page.getByRole("searchbox").or(this.page.getByPlaceholder(/search.*team/i));
  }

  get createTeamButton(): Locator {
    return this.page.getByRole("button", { name: /create.*team/i });
  }

  get teamRows(): Locator {
    return this.page.getByRole("row").filter({ hasNot: this.page.getByRole("columnheader") });
  }

  getTeamRowByName(name: string): Locator {
    return this.page.getByRole("row").filter({ hasText: name });
  }

  // ─── Create team dialog ───────────────────────────────────────────────────

  get createTeamDialog(): Locator {
    return this.page.getByRole("dialog", { name: /create.*team/i });
  }

  get teamNameInput(): Locator {
    return this.createTeamDialog.getByLabel(/team name/i);
  }

  get firstMemberEmailInput(): Locator {
    return this.createTeamDialog.getByLabel(/email/i);
  }

  get roleCheckboxes(): Locator {
    return this.createTeamDialog.getByRole("checkbox");
  }

  get inviteButton(): Locator {
    return this.createTeamDialog.getByRole("button", { name: /invite|send invitation/i });
  }

  get addMoreMembersButton(): Locator {
    return this.page.getByRole("button", { name: /add more members/i });
  }

  // ─── Validation ───────────────────────────────────────────────────────────

  get teamNameTooLongError(): Locator {
    return this.page.getByText(/team name.*25 char|too long/i);
  }

  // ─── Actions ──────────────────────────────────────────────────────────────

  async goto(): Promise<void> {
    await this.page.goto(webConfig.routes.settings.teams);
    await expect(this.heading).toBeVisible();
  }

  async searchTeam(name: string): Promise<void> {
    await Promise.all([
      this.waitForApiResponse(/\/api\/teams/),
      this.searchInput.fill(name),
    ]);
  }

  async clickTeam(name: string): Promise<void> {
    await this.getTeamRowByName(name).click();
    await expect(this.page).toHaveURL(/\/settings\/teams\/.+/);
  }

  async openCreateDialog(): Promise<void> {
    await this.createTeamButton.click();
    await expect(this.createTeamDialog).toBeVisible();
  }

  async createTeam(options: {
    name: string;
    memberEmail: string;
    roles: string[];
  }): Promise<void> {
    await this.openCreateDialog();
    await this.teamNameInput.fill(options.name);
    await this.firstMemberEmailInput.fill(options.memberEmail);
    for (const role of options.roles) {
      await this.createTeamDialog.getByRole("checkbox", { name: role }).check();
    }
    await this.inviteButton.click();
    await this.expectSuccessToast();
  }

  async expectTeamVisible(name: string): Promise<void> {
    await expect(this.getTeamRowByName(name)).toBeVisible();
  }

  async expectRowCount(count: number): Promise<void> {
    await expect(this.teamRows).toHaveCount(count);
  }
}
