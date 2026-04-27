import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "../BasePage";

/**
 * TeamDetailPage — Settings › Team Detail & Member Management.
 *
 * Business flow §19: view team info + members (7/page), search members,
 * edit team name inline, add new members, bulk select, delete, move to another team.
 */
export class TeamDetailPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  // ─── Team info ────────────────────────────────────────────────────────────

  get teamNameHeading(): Locator {
    return this.page.getByRole("heading", { level: 1 });
  }

  get editTeamNameButton(): Locator {
    return this.page.getByRole("button", { name: /edit.*team name/i });
  }

  get teamNameEditInput(): Locator {
    return this.page.getByLabel(/team name/i);
  }

  get saveTeamNameButton(): Locator {
    return this.page.getByRole("button", { name: /save.*name/i });
  }

  // ─── Member list ──────────────────────────────────────────────────────────

  get memberSearchInput(): Locator {
    return this.page.getByRole("searchbox").or(this.page.getByPlaceholder(/search.*member/i));
  }

  get memberRows(): Locator {
    return this.page.getByRole("row").filter({ hasNot: this.page.getByRole("columnheader") });
  }

  getMemberRowByEmail(email: string): Locator {
    return this.page.getByRole("row").filter({ hasText: email });
  }

  getMemberCheckbox(email: string): Locator {
    return this.getMemberRowByEmail(email).getByRole("checkbox");
  }

  getMemberRoleChips(email: string): Locator {
    return this.getMemberRowByEmail(email).getByRole("status");
  }

  get selectAllCheckbox(): Locator {
    return this.page.getByRole("checkbox", { name: /select all/i });
  }

  // ─── Bulk actions ─────────────────────────────────────────────────────────

  get deleteSelectedButton(): Locator {
    return this.page.getByRole("button", { name: /delete.*selected|remove.*selected/i });
  }

  get moveSelectedButton(): Locator {
    return this.page.getByRole("button", { name: /move.*selected/i });
  }

  get addMemberButton(): Locator {
    return this.page.getByRole("button", { name: /add.*member/i });
  }

  // ─── Move member dialog ────────────────────────────────────────────────────

  get moveMemberDialog(): Locator {
    return this.page.getByRole("dialog", { name: /move.*member/i });
  }

  get moveTargetTeamSelect(): Locator {
    return this.moveMemberDialog.getByRole("combobox", { name: /team/i });
  }

  get createNewTeamDuringMoveButton(): Locator {
    return this.moveMemberDialog.getByRole("button", { name: /create.*new team/i });
  }

  get confirmMoveButton(): Locator {
    return this.moveMemberDialog.getByRole("button", { name: /confirm|move/i });
  }

  // ─── Role management dialog ───────────────────────────────────────────────

  get roleManagementDialog(): Locator {
    return this.page.getByRole("dialog", { name: /manage.*role|edit.*role/i });
  }

  get saveRolesButton(): Locator {
    return this.roleManagementDialog.getByRole("button", { name: /save/i });
  }

  get saveRolesDisabledButton(): Locator {
    return this.roleManagementDialog.getByRole("button", { name: /save/i, disabled: true });
  }

  // ─── Actions ──────────────────────────────────────────────────────────────

  async goto(teamId: string): Promise<void> {
    await this.page.goto(`/settings/teams/${teamId}`);
    await expect(this.teamNameHeading).toBeVisible();
  }

  async editTeamName(newName: string): Promise<void> {
    await this.editTeamNameButton.click();
    await this.teamNameEditInput.clear();
    await this.teamNameEditInput.fill(newName);
    await this.saveTeamNameButton.click();
    await expect(this.teamNameHeading).toHaveText(newName);
  }

  async searchMember(query: string): Promise<void> {
    await Promise.all([
      this.waitForApiResponse(/\/api\/teams\/.+\/members/),
      this.memberSearchInput.fill(query),
    ]);
  }

  async selectMember(email: string): Promise<void> {
    await this.getMemberCheckbox(email).check();
  }

  async deleteSelectedMembers(): Promise<void> {
    await this.deleteSelectedButton.click();
    await this.confirmDialog_confirm();
    await this.expectSuccessToast();
  }

  async moveMembersToTeam(targetTeamId: string): Promise<void> {
    await this.moveSelectedButton.click();
    await expect(this.moveMemberDialog).toBeVisible();
    await this.moveTargetTeamSelect.selectOption(targetTeamId);
    await this.confirmMoveButton.click();
    await this.expectSuccessToast();
  }

  async expectMemberCount(count: number): Promise<void> {
    await expect(this.memberRows).toHaveCount(count);
  }

  async expectMemberVisible(email: string): Promise<void> {
    await expect(this.getMemberRowByEmail(email)).toBeVisible();
  }
}
