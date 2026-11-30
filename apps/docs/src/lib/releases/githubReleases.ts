import type { Fix, PatchGroup, Release } from "./types";
import { themedFigures } from "./themedFigures";

interface GhRelease {
  tag_name: string;
  name: string | null;
  body: string | null;
  prerelease: boolean;
  published_at: string | null;
  html_url: string;
}

const REPO = "mittwald/flow";
const API = `https://api.github.com/repos/${REPO}/releases`;

/** GitHub's Atom feed: the 10 newest releases, prereleases included. */
export const releasesFeedUrl = `https://github.com/${REPO}/releases.atom`;

const isPrerelease = (r: GhRelease): boolean =>
  r.prerelease || /-(next|alpha|beta|rc)\./.test(r.tag_name);

/** Strip a leading "v" and return [major, minor, patch] or null. */
const parseSemver = (tag: string): [number, number, number] | null => {
  const m = tag.replace(/^v/, "").match(/^(\d+)\.(\d+)\.(\d+)$/);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
};

const npmUrl = (version: string) =>
  `https://www.npmjs.com/package/@mittwald/flow-react-components/v/${version}`;

/**
 * Parse fix lines out of a (lerna-lite / conventional-changelog) release body.
 * The changelog appends up to two markdown links per line — an issue/PR link
 * and the commit link. We take the sha from the trailing commit URL when
 * present (else the last hex token on the line) and strip all trailing link
 * groups from the description. Lines with no sha are skipped.
 */
const parseFixes = (body: string | null): Fix[] => {
  if (!body) {
    return [];
  }
  const fixes: Fix[] = [];
  for (const rawLine of body.split("\n")) {
    const line = rawLine.trim();
    if (!line.startsWith("-") && !line.startsWith("*")) {
      continue;
    }

    const commitUrlMatch = line.match(/commit\/([0-9a-f]{7,40})/i);
    const hexTokens = line.match(/[0-9a-f]{7,40}/gi);
    const rawSha = commitUrlMatch?.[1] ?? hexTokens?.[hexTokens.length - 1];
    if (!rawSha) {
      continue;
    }
    const sha = rawSha.slice(0, 7);

    const text = line
      .replace(/^[-*]\s*/, "")
      .replace(/,?\s*closes\s+.*$/i, "")
      .replace(/(\s*\(\[[^\]]*\]\([^)]*\)\))+\s*\.?$/g, "")
      .replace(/\s*\([0-9a-f]{7,40}\)\s*\.?$/i, "")
      .trim();
    if (text) {
      fixes.push({
        text,
        commitSha: sha,
        commitUrl: `https://github.com/${REPO}/commit/${sha}`,
      });
    }
  }
  return fixes;
};

/**
 * Split the curated headline off a release body.
 *
 * The publish workflow titles every GitHub Release with the bare version (`gh
 * release create --title "${tag}"`), so a release's `name` is never the curated
 * headline — that lives as the body's leading H1. Taking `name` as the title
 * printed the version twice ("1.1.0 Minor – 1.1.0") and then repeated the real
 * headline as an h2 right below it.
 *
 * Only a _leading_ H1 counts as the headline; a `#` further down belongs to the
 * notes.
 */
export const splitHeadline = (
  body: string,
): { headline?: string; body: string } => {
  const lines = body.split("\n");
  const firstContent = lines.findIndex((line) => line.trim() !== "");
  const headline = lines[firstContent]?.match(/^#\s+(.*\S)\s*$/)?.[1];
  if (headline === undefined) {
    return { body };
  }
  return {
    headline,
    body: lines
      .slice(firstContent + 1)
      .join("\n")
      .replace(/^(?:[ \t]*\n)+/, ""),
  };
};

/** Set by the production build only; everywhere else the page is not fetched. */
export const fetchReleasesEnv = "FLOW_DOCS_FETCH_RELEASES";

/** Status, GitHub's message and the rate-limit headers of a failed response. */
const describeFailure = async (res: Response): Promise<string> => {
  let message = "";
  try {
    const body = (await res.json()) as { message?: unknown };
    message = typeof body.message === "string" ? body.message : "";
  } catch {
    // Not JSON — the status and headers still say enough.
  }
  const header = (name: string) => res.headers.get(name) ?? "n/a";
  const reset = Number(res.headers.get("x-ratelimit-reset"));
  return [
    `GitHub API ${res.status}${message ? `: ${message}` : ""}`,
    `x-ratelimit-limit=${header("x-ratelimit-limit")}`,
    `x-ratelimit-remaining=${header("x-ratelimit-remaining")}`,
    `x-ratelimit-reset=${reset ? new Date(reset * 1000).toISOString() : "n/a"}`,
    `x-github-request-id=${header("x-github-request-id")}`,
  ].join(", ");
};

const fetchAll = async (): Promise<GhRelease[]> => {
  const all: GhRelease[] = [];
  for (let page = 1; page <= 10; page++) {
    const res = await fetch(`${API}?per_page=100&page=${page}`, {
      headers: { Accept: "application/vnd.github+json" },
    });
    // TEMP diagnosis for #3747 — remove before merge.
    console.log(
      `[releases] page ${page}: ${res.status}, remaining=${res.headers.get("x-ratelimit-remaining")}, limit=${res.headers.get("x-ratelimit-limit")}, reset=${res.headers.get("x-ratelimit-reset")}`,
    );
    if (!res.ok) {
      throw new Error(await describeFailure(res));
    }
    const batch: unknown = await res.json();
    if (!Array.isArray(batch)) {
      throw new Error(`GitHub API returned no list on page ${page}`);
    }
    all.push(...(batch as GhRelease[]));
    if (batch.length < 100) {
      break;
    }
  }
  return all;
};

const loadReleases = async (): Promise<Release[]> => {
  const raw = await fetchAll();

  const stable = raw
    .filter((r) => !isPrerelease(r))
    .map((r) => ({ r, semver: parseSemver(r.tag_name) }))
    .filter(
      (x): x is { r: GhRelease; semver: [number, number, number] } =>
        x.semver !== null,
    );

  // Group everything by minor line "major.minor".
  const lines = new Map<
    string,
    { minorOrMajor?: GhRelease; kind: "major" | "minor"; patches: GhRelease[] }
  >();

  for (const { r, semver } of stable) {
    const [major, minor, patch] = semver;
    const key = `${major}.${minor}`;
    const entry = lines.get(key) ?? {
      kind: minor === 0 ? "major" : "minor",
      patches: [],
    };
    if (patch === 0) {
      entry.minorOrMajor = r;
    } else {
      entry.patches.push(r);
    }
    lines.set(key, entry);
  }

  const toDate = (r: GhRelease) => r.published_at ?? "";

  const releases: Release[] = [];
  for (const entry of lines.values()) {
    const head = entry.minorOrMajor;
    if (!head) {
      // A patch line with no committed x.y.0 head — skip (no card to attach to).
      continue;
    }
    const version = head.tag_name.replace(/^v/, "");
    const patchGroups: PatchGroup[] = entry.patches
      .map((p) => ({
        version: p.tag_name.replace(/^v/, ""),
        date: toDate(p),
        fixes: parseFixes(p.body),
      }))
      .sort((a, b) =>
        b.version.localeCompare(a.version, undefined, { numeric: true }),
      );

    const { headline, body } = splitHeadline(
      themedFigures(head.body ?? "", (reason) =>
        console.warn(
          `[releases] ${version}: unreadable release figure, shown as code (${reason})`,
        ),
      ),
    );
    // A hand-titled Release is the only case where `name` carries a headline —
    // the publish workflow always sets it to the bare version.
    const name = head.name?.trim();
    const fallback =
      name && name.replace(/^v/, "") !== version ? name : undefined;

    releases.push({
      version,
      kind: entry.kind,
      date: toDate(head),
      isLatest: false,
      title: headline ?? fallback,
      highlights: [],
      body,
      npmUrl: npmUrl(version),
      githubUrl: head.html_url,
      patchGroups,
    });
  }

  releases.sort((a, b) =>
    b.version.localeCompare(a.version, undefined, { numeric: true }),
  );
  const latest = releases[0];
  if (!latest) {
    throw new Error(
      `GitHub returned ${raw.length} releases, none of them a stable x.y.0`,
    );
  }
  latest.isLatest = true;
  return releases;
};

/**
 * Single data entry point for the Releases page. Runs at build time (static
 * export).
 *
 * Only a build with `FLOW_DOCS_FETCH_RELEASES=1` reads GitHub Releases — the
 * production deploy. Without it the result is `undefined` and nothing is
 * requested. With it every failure is logged and rethrown: a failed fetch, a
 * non-list response, or no stable release at all. The build fails, and the
 * previous deployment stays live instead of an empty page.
 */
export const getReleases = async (): Promise<Release[] | undefined> => {
  if (process.env[fetchReleasesEnv] !== "1") {
    return undefined;
  }
  try {
    return await loadReleases();
  } catch (error) {
    console.error(
      `[releases] reading GitHub Releases failed: ${error instanceof Error ? error.message : String(error)}`,
    );
    throw error;
  }
};
