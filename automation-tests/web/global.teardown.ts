import fs from "fs";
import { webConfig } from "./config/web.config";

/**
 * Global teardown — runs ONCE after all test projects finish.
 *
 * Removes the storageState JSON files created by global.setup.ts so that
 * the next run always re-authenticates with fresh tokens.
 *
 * Note: these files are also excluded from git by fixtures/storage/.gitignore,
 * but deleting them at teardown prevents stale tokens from being reused across
 * CI runs when the workspace is cached.
 */
export default async function globalTeardown(): Promise<void> {
  const storageFiles = [
    webConfig.adminStorageState,
    webConfig.managerStorageState,
    webConfig.linkGeneratorStorageState,
    webConfig.templateCreatorStorageState,
    webConfig.viewerStorageState,
  ];

  for (const filePath of storageFiles) {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`[web-teardown] Removed ${filePath}`);
    }
  }
}
