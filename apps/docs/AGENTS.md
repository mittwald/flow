# apps/docs — Agent Guide

Next.js documentation site for the flow Styleguide, deployed to
<https://flow.mittwald.de>. See the [root AGENTS.md](../../AGENTS.md).

- **Before writing or changing any Styleguide content, read
  [README.md](README.md)** — it is the canonical content guideline and defines
  the section and page structures, heading conventions, tone of voice, and
  language rules (German content, English Design System terminology).
- **A Component page follows a fixed spine** — the rules most often broken
  ([details](README.md#component-page-structure)):
  - The page opens with the default `<LiveCodeEditor />` — no heading, no intro
    sentence. Only an integration-critical `<Alert>` may sit above it.
  - **Only this opening example shows its code.** Every later
    `<LiveCodeEditor />` gets `editorCollapsed`
    ([Opening example](README.md#opening-example)).
  - Order: opening example → `# Best Practices` → feature sections (each with
    its own example) → `# Kombiniere mit …` → rare dev edge case →
    `# Properties` → `# Design Tokens` (only with component tokens). Every
    example besides the opening one sits **below** `# Best Practices`.
  - Separators: none between the frontmatter and the opening example; a `---`
    before every `#` section, the first right before `# Best Practices`; none
    between a `#` and its own `##`.
- Content lives in `src/content` as MDX, one directory per section
  (`get-started`, `foundations`, `templates`, `components`, `releases`). A
  component page is a single `index.mdx`. The `overview`, `develop` and
  `guidelines` routes under `src/app/(docs)/components/[group]/[component]/`
  only `redirect()` to it; they keep old links (and their fragments) working.
- **Directory names are the public URL**, and they carry no order. The authored
  order lives in `src/lib/content/contentOrder.ts` — a flat list of pathnames
  that the navigation, the header, `llms.txt` and the sitemap all sort by.
  Unlisted entries sort alphabetically by label (the components, deliberately).
  `contentOrder.node.test.ts` rejects a stale entry and a group that lists only
  some of its children; the latter is the silent half-ordered case.
- The sections lost their `NN-` prefixes, so `nginx.conf` carries a `rewrite`
  that strips such a prefix from any segment and 301s. Old links keep working —
  do not write new ones against the old paths.
- **Two root layouts.** `src/app/(docs)` is the Styleguide (header, navigation,
  footer); `src/app/(preview)` renders an App Shell alone, which is what the
  "Vorschau" link on a Template page opens in a new tab. Route groups do not
  appear in the URL, so a page belongs in one of the two — a `page.tsx` directly
  under `src/app` has no layout at all. `buildPageInventory` strips the group
  from the pathname; keep that in mind when adding a group.
- **`page.dev.tsx` is a page under `next dev` only.** `next.config.js` adds
  `dev.tsx` to `pageExtensions` in the development phase alone, so the static
  export ships none of these routes. `/example-preview/<path>` is one: it
  renders a single example, framed as on its page, for `pnpm release:figure` to
  capture release-note figures from.
- Code examples are `.tsx` files in the `examples/` directory next to the MDX
  file, referenced via `example="<name>"` (see "Page Building Blocks" in the
  README). Every example keeps its imports — they are what the editor builds its
  scope from — but the editor strips them before showing the code.
- **No pop-culture or Star Wars references in example content.** Use neutral,
  realistic content from the mittwald domain (hosting products, projects,
  members/roles, prices, component props) — see the existing `table/examples`
  for the tone. Star Wars-flavoured fixtures are fine in Storybook stories, but
  never in the docs.
- **Internal links are checked in CI.** `pnpm nx test:links docs` validates
  every `/pathname` and `#anchor` in the content and in the app's own sources
  against the pages that exist — it runs as part of `pnpm affected:test`, so a
  link to a moved or renamed page fails the PR. Move a page and the failure
  names the candidates it could mean. External URLs are out of scope.
- **A moved or removed page needs a redirect in the same PR.**
  `pnpm nx test:redirects docs` (in `pnpm affected:test`) compares the pages
  under `src/content` with the base (`NX_BASE`, else the merge base with
  `origin/main`). Every path that disappeared, component tabs included, must
  match the `$flow_docs_moved` map in `nginx.conf`: a successor page that
  exists, or `gone` for a 410. An entry that matches a page which still exists
  fails too. The map's regexes run in Node, not nginx; only exact keys, `~`/`~*`
  and capture references are understood.
- **CSS-module class names are typed, and the types are generated.**
  `pnpm nx build:scss-types docs` writes a committed `*.module.d.scss.ts` /
  `*.module.d.css.ts` next to every CSS module (shared generator, see the root
  [Generated code](../../AGENTS.md#generated-code--must-be-committed) table).
  Without them Next types every module as `{ readonly [key: string]: string }`,
  so `styles.typo` and a key from the wrong module both type-check and render as
  `undefined` — silently, with no `className` and no error anywhere. Add, rename
  or remove a class and the declaration has to be regenerated and committed, or
  CI's `git diff --exit-code` fails. `allowArbitraryExtensions` in
  `tsconfig.json` is what makes TypeScript prefer them over Next's ambient
  wildcard — remove it and every declaration goes inert without a single error.
- **Two test runners, two globs.** `test:unit` is Vitest over `*.test.ts`;
  `test:links` is the `node:test` runner over `*.node.test.ts`. Neither can
  execute the other's files, so the `.node` infix is what keeps the globs
  disjoint — same role as `*.browser.test.tsx` in `components`. Write a new
  `node:test` file with the infix, or both targets break at once.
- **`pnpm nx test:compile docs` type-checks the app** (`tsc --noEmit`) and runs
  in CI via `affected:test`. It depends on `^build`, `build:imports` and
  `build:scss-types`, so it sees freshly built workspace packages, the generated
  `dynamicImports.ts` and fresh CSS-module stubs. `build:imports` therefore has
  to declare its output — its result is gitignored, so on a cache hit nx only
  restores it if it is listed in `outputs`, and `getDynamicComponent.ts` fails
  as TS2307 otherwise.
- **`types.d.ts` carries Next's ambient types** next to the MDX globals
  (`LiveCodeEditor`, `Do`, `Dont`, …), via `/// <reference types="next" />` and
  `/// <reference types="next/image-types/global" />`. Next writes the same two
  directives to `next-env.d.ts`, but that file is generated and gitignored, so
  it is absent in a fresh CI checkout — without the committed stand-in every
  `.png`/`.webp` import in `src/app/page.tsx` fails as TS2307.
- **The Styleguide renders FontAwesome Pro icons** (`@mittwald/flow-icons-pro`).
  The real `@fortawesome/sharp-regular-svg-icons` stays out of the lockfile, so
  `pnpm install` needs no license: `build` and `dev` first run
  `install:pro-icons`, which fetches it into the gitignored `.pro-icons/` —
  locally from npm.mittwald.it (mittwald network only), in CI from FontAwesome's
  registry with the `FONT_AWESOME_PACKAGE_TOKEN` secret. The token is never
  written anywhere; the deploy workflows also check `out/` for it.
  `next.config.js` bundles the package whenever it is installed. Where it cannot
  be — a fork's PR, Dependabot — the script skips, both package names are
  aliased to the stand-ins in `src/app/_lib/withoutProIcons/`, and the site
  shows the default icons. Production refuses that
  (`FLOW_DOCS_REQUIRE_PRO_ICONS=1`).
- **`/releases` reads GitHub Releases in the production build only.**
  `deploy-main` sets `FLOW_DOCS_FETCH_RELEASES=1`; without it (dev, previews)
  the page shows a placeholder and requests nothing. With it any failure fails
  the build — rate limit, outage, no stable release — so production never ships
  an empty page. The request is unauthenticated (60/h per IP). Locally:
  `FLOW_DOCS_FETCH_RELEASES=1 pnpm nx dev docs`.
- **An icon the Styleguide itself needs** (header, navigation, wireframes) is a
  Flow icon where one fits, so it follows the icon set. Otherwise it is
  `<Icon><FontAwesomeIcon icon={…} /></Icon>`, with the definition imported from
  `@fortawesome/sharp-regular-svg-icons` (brands from
  `@fortawesome/free-brands-svg-icons`; a shape only the solid style draws, like
  the half-filled system-theme circle, from
  `@fortawesome/free-solid-svg-icons`). TypeScript checks that import against
  `withoutProIcons/sharpRegular.ts` (`paths` in `tsconfig.json`), which serves
  the free solid set: a Pro-only icon (`faCommand`) needs a free substitute
  there, or the type check fails. Code examples in `src/content` keep their
  Tabler icons — they show consumers how to place an icon from outside the set.
- **Next 16 differs from what a model was trained on** — APIs, conventions and
  file structure moved. Read the relevant guide in
  `node_modules/next/dist/docs/` (resolved from this directory; in this monorepo
  `next` is not visible from the repo root) before writing Next code.
  `next dev`'s own managed AGENTS.md block is off — see `agentRules` in
  `next.config.js`.
- Run `pnpm format` (Prettier, 80-character prose wrap) before committing. The
  local dev server is `pnpm nx dev docs`.
