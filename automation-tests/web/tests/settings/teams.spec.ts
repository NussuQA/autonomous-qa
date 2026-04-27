import { test, expect } from "../../fixtures/web.fixture";
import { createTeamPayload, createTeamMemberPayload } from "../../fixtures/factories/team.factory";

/**
 * Settings — Teams tests — business flows §17, §18, §19.
 *
 * Best Practice #4 — API Shortcuts:
 *   Teams used in read-heavy tests are created via API in beforeAll.
 *   UI tests only exercise the interactions being tested, not the setup.
 */

test.describe("Teams List @smoke", () => {
  const createdTeamIds: string[] = [];

  test.beforeAll(async ({ apiHelper }) => {
    // Seed 8 teams to test pagination (7 per page)
    for (let i = 0; i < 8; i++) {
      const { id } = await apiHelper.createTeam(createTeamPayload({ name: `Team ${String(i).padStart(2, "0")}` }));
      createdTeamIds.push(id);
    }
  });

  test.afterAll(async ({ apiHelper }) => {
    await apiHelper.cleanup(createdTeamIds.map((id) => ({ type: "team", id })));
  });

  test("teams list page shows 7 teams per page", async ({ teamsPage }) => {
    await teamsPage.expectRowCount(7);
  });

  test("search teams by name", async ({ teamsPage }) => {
    await teamsPage.searchTeam("Team 00");
    await teamsPage.expectTeamVisible("Team 00");
    await expect(teamsPage.teamRows).toHaveCount(1);
  });

  test("navigating to page 2 shows remaining teams", async ({ teamsPage }) => {
    await teamsPage.paginationNextButton.click();
    await expect(teamsPage.teamRows).toHaveCount({ minimum: 1 } as any);
  });
});

test.describe("Team Creation @smoke", () => {
  const createdTeamIds: string[] = [];

  test.afterEach(async ({ apiHelper }) => {
    await apiHelper.cleanup(createdTeamIds.map((id) => ({ type: "team", id })));
    createdTeamIds.length = 0;
  });

  test("admin creates a team and it appears in the list", async ({ teamsPage }) => {
    const payload = createTeamPayload();
    const member = createTeamMemberPayload({ roles: ["user"] });

    await teamsPage.openCreateDialog();
    await teamsPage.teamNameInput.fill(payload.name);
    await teamsPage.firstMemberEmailInput.fill(member.email);
    await teamsPage.createTeamDialog
      .getByRole("checkbox", { name: /viewer|user/i })
      .check();
    await teamsPage.inviteButton.click();
    await teamsPage.expectSuccessToast();
    await teamsPage.expectTeamVisible(payload.name);
  });

  test("team name enforces 25 character maximum", async ({ teamsPage }) => {
    await teamsPage.openCreateDialog();
    await teamsPage.teamNameInput.fill("T".repeat(30));
    const value = await teamsPage.teamNameInput.inputValue();
    expect(value.length).toBeLessThanOrEqual(25);
  });
});

test.describe("Team Detail", () => {
  let teamId: string;

  test.beforeAll(async ({ apiHelper }) => {
    const { id } = await apiHelper.createTeam(createTeamPayload({ name: "Detail Test Team" }));
    teamId = id;
  });

  test.afterAll(async ({ apiHelper }) => {
    await apiHelper.deleteTeam(teamId).catch(() => {});
  });

  test("team detail page shows team name", async ({ teamDetailPage }) => {
    await teamDetailPage.goto(teamId);
    await expect(teamDetailPage.teamNameHeading).toBeVisible();
  });

  test("edit team name inline", async ({ teamDetailPage }) => {
    await teamDetailPage.goto(teamId);
    await teamDetailPage.editTeamName("Renamed Team");
    await expect(teamDetailPage.teamNameHeading).toHaveText("Renamed Team");
  });

  test("search members by name", async ({ teamDetailPage }) => {
    await teamDetailPage.goto(teamId);
    await teamDetailPage.searchMember("nonexistent@example.com");
    await expect(teamDetailPage.memberRows).toHaveCount(0);
  });
});
