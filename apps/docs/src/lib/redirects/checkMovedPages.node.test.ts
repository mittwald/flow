import assert from "node:assert/strict";
import { describe, it } from "node:test";
import jetpack from "fs-jetpack";
import { pagePathsOf } from "@/lib/content/pagePaths";
import { checkMovedPages } from "@/lib/redirects/checkMovedPages";
import { parseMovedPagesMap } from "@/lib/redirects/movedPagesMap";

const conf = (entries: string): string => `
map $uri $flow_docs_page {
    default $uri;
}

map $flow_docs_page $flow_docs_moved {
    default "";
${entries}
}
`;

describe("parseMovedPagesMap", () => {
  it("resolves exact keys before regexes, regexes in order", () => {
    const map = parseMovedPagesMap(
      conf(`
    # comment
    ~^/a(/.*)?$          /first;
    ~^/a/b$              /second;
    /a/b                 /exact;
    ~*^/upper$           /insensitive;
`),
    );

    assert.equal(map.resolve("/a/b"), "/exact");
    assert.equal(map.resolve("/a/c"), "/first");
    assert.equal(map.resolve("/UPPER"), "/insensitive");
    assert.equal(map.resolve("/other"), undefined);
  });

  it("substitutes named and numbered captures", () => {
    const map = parseMovedPagesMap(
      conf(`
    ~^/old/(?<name>[^/]+)(?<tab>/.*)?$   /new/$name$tab;
    ~^/num/([^/]+)$                      /n/\${1};
`),
    );

    assert.equal(map.resolve("/old/x/overview"), "/new/x/overview");
    assert.equal(map.resolve("/old/x"), "/new/x");
    assert.equal(map.resolve("/num/y"), "/n/y");
  });

  it("refuses what it cannot read", () => {
    assert.throws(() => parseMovedPagesMap("server {}"), /no `map/);
    assert.throws(
      () => parseMovedPagesMap(conf("    ~^/a$ /b/$missing;")).resolve("/a"),
      /does not capture/,
    );
    assert.throws(
      () => parseMovedPagesMap(conf("    ~^/a$ /b /c;")),
      /cannot read/,
    );
  });

  it("reads the real nginx.conf", () => {
    const map = parseMovedPagesMap(jetpack.read("nginx.conf") ?? "");

    assert.equal(map.resolve("/foundations/internal/x"), "gone");
    assert.equal(
      map.resolve("/components/status/counter-label/develop"),
      "/components/status/counter-badge/develop",
    );
  });
});

describe("checkMovedPages", () => {
  const after = [
    "foundations/design/colors/index.mdx",
    "components/status/badge/index.mdx",
  ];
  const livePaths = new Set(after.flatMap(pagePathsOf));
  const check = (before: string[], entries: string) =>
    checkMovedPages({
      before: [...after, ...before],
      after,
      map: parseMovedPagesMap(conf(entries)),
      livePaths,
    }).map((p) => p.pagePath);

  it("flags a removed page without an entry", () => {
    assert.deepEqual(check(["foundations/design/old/index.mdx"], ""), [
      "/foundations/design/old",
    ]);
  });

  it("accepts a successor or `gone`", () => {
    const before = [
      "foundations/design/old/index.mdx",
      "foundations/design/older/index.mdx",
    ];
    const entries = `
    ~^/foundations/design/old$    /foundations/design/colors;
    ~^/foundations/design/older$  gone;
`;
    assert.deepEqual(check(before, entries), []);
  });

  it("flags a successor that is no page", () => {
    assert.deepEqual(
      check(
        ["foundations/design/old/index.mdx"],
        "    ~^/foundations/design/old$ /nowhere;",
      ),
      ["/foundations/design/old"],
    );
  });

  it("requires the entry to cover a component's legacy tabs", () => {
    const before = ["components/status/label/index.mdx"];

    assert.deepEqual(
      check(
        before,
        "    ~^/components/status/label$ /components/status/badge;",
      ),
      [
        "/components/status/label/develop",
        "/components/status/label/guidelines",
        "/components/status/label/overview",
      ],
    );
    assert.deepEqual(
      check(
        before,
        "    ~^/components/status/label(?<tab>/.*)?$ /components/status/badge$tab;",
      ),
      [],
    );
  });

  it("ignores examples and a page reached through the prefix rewrite", () => {
    assert.deepEqual(
      check(
        [
          "foundations/design/colors/examples/default.tsx",
          "02-foundations/01-design/02-colors/index.mdx",
        ],
        "",
      ),
      [],
    );
  });

  it("flags an entry that redirects a page which still exists", () => {
    assert.deepEqual(check([], "    ~^/foundations/design/colors$ gone;"), [
      "/foundations/design/colors",
    ]);
  });
});
