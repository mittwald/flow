/**
 * Fails when a page under `src/content` disappeared since the base without an
 * entry in the `$flow_docs_moved` map of `nginx.conf`. Pages that vanish leave
 * 404s in search engines; the map turns them into a 301 or a 410.
 *
 * The base is `NX_BASE` (set by nrwl/nx-set-shas in CI), else the merge base
 * with `origin/main`.
 */
import { execFileSync } from "node:child_process";
import * as path from "node:path";
import jetpack from "fs-jetpack";
import { buildPageInventory } from "@/lib/links/scanDocs";
import {
  checkMovedPages,
  formatMovedPageProblems,
} from "@/lib/redirects/checkMovedPages";
import { parseMovedPagesMap } from "@/lib/redirects/movedPagesMap";

const contentDir = "src/content";

const git = (...args: string[]): string =>
  execFileSync("git", args, { encoding: "utf8" }).trim();

const base = git(
  "rev-parse",
  process.env.NX_BASE || git("merge-base", "HEAD", "origin/main"),
);

const contentPrefix =
  path.posix.join(git("rev-parse", "--show-prefix"), contentDir) + "/";

const before = git(
  "ls-tree",
  "-r",
  "--name-only",
  "--full-tree",
  base,
  "--",
  contentPrefix,
)
  .split("\n")
  .filter(Boolean)
  .map((file) => file.slice(contentPrefix.length));

const after = jetpack
  .find(contentDir, { matching: "**/*" })
  .map((file) => path.relative(contentDir, file).split(path.sep).join("/"));

const problems = checkMovedPages({
  before,
  after,
  map: parseMovedPagesMap(jetpack.read("nginx.conf") ?? ""),
  livePaths: new Set(buildPageInventory().keys()),
});

if (problems.length > 0) {
  console.error(
    `Docs pages moved or removed since ${base.slice(0, 9)} need a redirect in apps/docs/nginx.conf:\n\n${formatMovedPageProblems(problems)}\n`,
  );
  process.exit(1);
}

console.log(
  `Every page removed since ${base.slice(0, 9)} has an entry in $flow_docs_moved.`,
);
