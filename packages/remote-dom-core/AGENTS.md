# @mittwald/remote-dom-core — Agent Guide

mittwald's fork of Shopify's
[`@remote-dom/core`](https://github.com/Shopify/remote-dom/tree/main/packages/core):
custom elements for the remote side, receivers for the host side and the
mutation protocol between them. `packages/remote-dom-react` is the fork of
`@remote-dom/react` and follows the same rules. See the
[root AGENTS.md](../../AGENTS.md) and
[packages/remote-core/AGENTS.md](../remote-core/AGENTS.md).

- **The source was taken from the published tarballs** of
  `@mittwald/remote-dom-core@1.7.0-mittwald.10` and
  `@mittwald/remote-dom-react@1.2.2-mittwald.10`, based on upstream
  `@remote-dom/core@1.7.0` and `@remote-dom/react@1.2.2`. Before that the fork
  was built outside this repository and pulled in from npm.
- **The fork changes the wire protocol.** Mutation records address nodes by ID,
  not by index, so it is not wire-compatible with upstream's receivers.
  Upstream's `@remote-dom/polyfill` is unchanged and stays an npm dependency.
- **`remote-dom-react` carries two host fixes** that used to be a pnpm patch
  (`host/hooks/props-for-element.tsx`): a removed event listener is skipped, and
  an element without children gets no `children` prop instead of `[]`.
- **Keep upstream's code style.** `oxlint.config.ts` turns Flow's type-style
  rules off for `packages/remote-dom-*/src`, so a diff against upstream shows
  real changes only. Do not rewrite types to satisfy a lint rule.
- **`stripInternal` is off** (`tsconfig.json`). `RemoteElement` carries its
  generics in `@internal` phantom fields; strip them from the declarations and
  every `Remote…FromElementConstructor` helper resolves to `any` for consumers,
  without an error in this package.
- **The entry points are a public contract**: `.`, `./elements`, `./html`,
  `./polyfill`, `./receivers` here, and `.`, `./host`, `./html`, `./polyfill` in
  `remote-dom-react`. Projects outside this repository import them.
- **Tests run in plain Node** and install the remote-dom DOM polyfill
  themselves. `remote-dom-react`'s test opts into `happy-dom` per file.
