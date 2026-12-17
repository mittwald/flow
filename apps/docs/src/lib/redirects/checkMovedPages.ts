import { pagePathsOf } from "@/lib/content/pagePaths";
import type { MovedPagesMap } from "@/lib/redirects/movedPagesMap";

export interface MovedPageProblem {
  pagePath: string;
  message: string;
}

interface CheckOptions {
  /** Files under `src/content` on the base, relative to it. */
  before: string[];
  /** Files under `src/content` now, relative to it. */
  after: string[];
  map: MovedPagesMap;
  /**
   * Every pathname the site serves now — the content pages plus the app's own
   * routes. A redirect has to land on one of them.
   */
  livePaths: ReadonlySet<string>;
}

const pathsOf = (files: string[]): Set<string> =>
  new Set(files.flatMap(pagePathsOf));

/**
 * The path nginx consults the map with. Its `rewrite` strips an `NN-` order
 * prefix from any segment before the map applies, so a page from the time the
 * content directories carried those prefixes is reached without them.
 */
export const withoutOrderPrefixes = (pagePath: string): string =>
  pagePath.replace(/\/[0-9]{2}-/g, "/");

/**
 * A page that disappears from `src/content` needs an entry in the
 * `$flow_docs_moved` map of `nginx.conf`: a successor that exists, or `gone`.
 * An entry must not match a page that still exists, or nginx redirects it
 * away.
 */
export const checkMovedPages = ({
  before,
  after,
  map,
  livePaths,
}: CheckOptions): MovedPageProblem[] => {
  const beforePaths = pathsOf(before);
  const afterPaths = pathsOf(after);
  const problems: MovedPageProblem[] = [];

  for (const pagePath of new Set([...beforePaths].map(withoutOrderPrefixes))) {
    if (afterPaths.has(pagePath)) {
      continue;
    }
    const target = map.resolve(pagePath);

    if (target === undefined) {
      problems.push({
        pagePath,
        message:
          "was removed, but nginx.conf has no entry for it in $flow_docs_moved — add its successor, or `gone` for a 410",
      });
    } else if (target !== "gone" && !livePaths.has(target)) {
      problems.push({
        pagePath,
        message: `redirects to ${target}, which is no page`,
      });
    }
  }

  for (const pagePath of afterPaths) {
    const target = map.resolve(pagePath);
    if (target !== undefined) {
      problems.push({
        pagePath,
        message: `exists, but nginx.conf redirects it to ${target}`,
      });
    }
  }

  return problems.sort((a, b) => a.pagePath.localeCompare(b.pagePath));
};

export const formatMovedPageProblems = (problems: MovedPageProblem[]): string =>
  problems
    .map(({ pagePath, message }) => `  ${pagePath} ${message}`)
    .join("\n");
