import * as path from "path";

const componentsSection = "components";

/**
 * Routes kept as `redirect()` pages so links written before the component tabs
 * were merged into one page keep working, fragments included.
 */
export const legacyComponentTabs = ["overview", "guidelines", "develop"];

export const pathnameOf = (dir: string): string =>
  dir === "." ? "/" : `/${dir}`;

/**
 * The pathnames a file under `src/content` serves, given its path relative to
 * `src/content`: an `index.mdx` serves its directory, one to one — the
 * directory names are the URL. A component page also serves its legacy tabs.
 * Any other file (examples, assets) serves none.
 */
export const pagePathsOf = (contentFile: string): string[] => {
  if (path.posix.basename(contentFile) !== "index.mdx") {
    return [];
  }

  const dir = path.posix.dirname(contentFile);
  const pathname = pathnameOf(dir);

  return dir.startsWith(`${componentsSection}/`)
    ? [pathname, ...legacyComponentTabs.map((tab) => `${pathname}/${tab}`)]
    : [pathname];
};
