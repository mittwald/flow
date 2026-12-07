import { afterEach, describe, expect, test, vi } from "vitest";
import { getReleases, splitHeadline } from "./githubReleases";

test("takes the leading H1 as the headline and drops it from the body", () => {
  expect(
    splitHeadline(
      "# Upgrade with one command\n\n## Highlights\n\n- Something\n",
    ),
  ).toStrictEqual({
    headline: "Upgrade with one command",
    body: "## Highlights\n\n- Something\n",
  });
});

test("keeps an H1 that is not the first content", () => {
  const body = "Intro.\n\n# Not a headline\n";
  expect(splitHeadline(body)).toStrictEqual({ body });
});

test("ignores a deeper heading", () => {
  const body = "## Highlights\n\n- Something\n";
  expect(splitHeadline(body)).toStrictEqual({ body });
});

test("handles an empty body", () => {
  expect(splitHeadline("")).toStrictEqual({ body: "" });
});

describe("getReleases", () => {
  const release = (tag: string, prerelease = false) => ({
    tag_name: `v${tag}`,
    name: `v${tag}`,
    body: "# Headline\n\nNotes",
    prerelease,
    published_at: "2026-11-20T10:00:00Z",
    html_url: `https://github.com/mittwald/flow/releases/tag/v${tag}`,
  });

  const mockFetch = (response: Response) => {
    const fetchMock = vi.fn(async () => response);
    vi.stubGlobal("fetch", fetchMock);
    return fetchMock;
  };

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  test("requests nothing without FLOW_DOCS_FETCH_RELEASES", async () => {
    vi.stubEnv("FLOW_DOCS_FETCH_RELEASES", "");
    const fetchMock = mockFetch(Response.json([]));

    await expect(getReleases()).resolves.toBeUndefined();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("returns the stable releases", async () => {
    vi.stubEnv("FLOW_DOCS_FETCH_RELEASES", "1");
    mockFetch(Response.json([release("1.1.0-next.3", true), release("1.0.0")]));

    const releases = await getReleases();

    expect(releases?.map((r) => [r.version, r.isLatest])).toStrictEqual([
      ["1.0.0", true],
    ]);
  });

  test("fails with GitHub's message and the rate-limit headers", async () => {
    vi.stubEnv("FLOW_DOCS_FETCH_RELEASES", "1");
    mockFetch(
      Response.json(
        { message: "API rate limit exceeded" },
        {
          status: 403,
          headers: {
            "x-ratelimit-limit": "60",
            "x-ratelimit-remaining": "0",
            "x-ratelimit-reset": "1796032800",
            "x-github-request-id": "ABCD:1234",
          },
        },
      ),
    );

    await expect(getReleases()).rejects.toThrow(
      "GitHub API 403: API rate limit exceeded, x-ratelimit-limit=60, " +
        "x-ratelimit-remaining=0, x-ratelimit-reset=2026-11-30T10:00:00.000Z, " +
        "x-github-request-id=ABCD:1234",
    );
  });

  test("logs the failure before rethrowing it", async () => {
    vi.stubEnv("FLOW_DOCS_FETCH_RELEASES", "1");
    mockFetch(Response.json({ message: "Server Error" }, { status: 502 }));
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);

    await expect(getReleases()).rejects.toThrow("GitHub API 502");
    expect(consoleError).toHaveBeenCalledWith(
      expect.stringContaining(
        "[releases] reading GitHub Releases failed: GitHub API 502: Server Error",
      ),
    );
  });

  test("fails on a response that is not a list", async () => {
    vi.stubEnv("FLOW_DOCS_FETCH_RELEASES", "1");
    mockFetch(Response.json({ unexpected: true }));

    await expect(getReleases()).rejects.toThrow("no list on page 1");
  });

  test("fails when no stable release is left", async () => {
    vi.stubEnv("FLOW_DOCS_FETCH_RELEASES", "1");
    mockFetch(Response.json([release("1.0.0-next.1", true)]));

    await expect(getReleases()).rejects.toThrow("none of them a stable x.y.0");
  });
});
