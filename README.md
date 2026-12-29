# Flow

## mStudio Design System

A React component library and a remote-rendering system, built by
[mittwald](https://www.mittwald.de).

[![npm](https://img.shields.io/npm/v/@mittwald/flow-react-components?logo=npm&color=cb0000)](https://www.npmjs.com/package/@mittwald/flow-react-components)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D24-3c873a.svg?logo=node.js&logoColor=white)](package.json)
[![React 19](https://img.shields.io/badge/React-19-61dafb.svg?logo=react&logoColor=black)](https://react.dev)
[![Storybook](https://img.shields.io/badge/Storybook-live-ff4785.svg?logo=storybook&logoColor=white)](https://storybook.flow-components.de)
[![Docs](https://img.shields.io/badge/docs-flow.mittwald.de-0aa8d2.svg)](https://flow.mittwald.de)

Flow gives mittwald a single, accessible UI foundation — and lets
[mStudio](https://developer.mittwald.de) extensions render sandboxed interfaces
with those same components from inside an iframe.

- 📘 **Documentation:** <https://flow.mittwald.de>
- 🎛️ **Storybook:** <https://storybook.flow-components.de>
- 🧩 **Extension developer portal:** <https://developer.mittwald.de>

## Highlights

- **Various components** covering actions, forms, overlays, navigation, data
  visualization, content, and status.
- **Accessible by default** — most components wrap
  [react-aria-components](https://react-spectrum.adobe.com/react-aria/components.html),
  so keyboard behavior, focus management, and ARIA come built in.
- **Design tokens** compiled from YAML to CSS variables via
  [style-dictionary](https://styledictionary.com/) — colors, typography,
  spacing, and radii stay consistent and themeable.
- **Contextual composability** — components adapt to where they're used (an
  `Icon` inside an `Alert` sizes itself; a `Heading` inherits its level) instead
  of needing props threaded through by hand.
- **Remote rendering** — the same components render inside sandboxed mStudio
  extensions across a versioned, backwards-compatible protocol.
- **Two icon sets** ([Tabler](https://tabler.io/icons) +
  [FontAwesome](https://fontawesome.com)), a standalone stylesheet, i18n
  (German + English, ICU MessageFormat), RTL support, and light/dark themes.

## Installation

```shell
npm install @mittwald/flow-react-components
```

React 19 and `react-dom` 19 are peer dependencies.

## Quick start

Import the stylesheet once at your app's entry point, then use components
anywhere:

```tsx
import "@mittwald/flow-react-components/all.css";
import { Button } from "@mittwald/flow-react-components";

export default function App() {
  return <Button>Hello Flow</Button>;
}
```

**Building an app or mStudio extension in your own project?** Read
[packages/components/USAGE.md](packages/components/USAGE.md) before you lay out
anything — templates, layout and spacing, what is safe to depend on. It routes
extension developers on.

Prefer to override Flow's styles without specificity tricks? Import the
[CSS Cascade Layers](https://developer.mozilla.org/en-US/docs/Web/CSS/@layer)
variant instead — `@mittwald/flow-react-components/all-layered.css`. See the
[stylesheet guide](https://flow.mittwald.de/get-started/stylesheet#layered-variante-optional)
for when to use which.

Set application-wide component defaults once by wrapping your app in
`ComponentDefaultsProvider`; every individual usage still wins over the default.

## How Flow is built

Flow is three systems in one monorepo.

### 1. Design system core

React components in [`packages/components`](packages/components), styled with
SCSS modules and design-token CSS variables. The icon sets, the standalone
stylesheet, and the docs site build on top.

### 2. Remote DOM (`flr` = **Fl**ow **R**emote)

mStudio extensions run in a hidden iframe and render UI that the host
materializes with real Flow components — so an extension gets native look, feel,
and accessibility without shipping its own copy of the design system.

```
extension (iframe)                          host (mStudio)
RemoteRoot + remote components        ───►  RemoteRenderer + RemoteReceiver
   │  @quilted/threads connection              │
   └─ hidden remote DOM (flr-* elements) ───►  maps flr-* to Flow components
```

The connection protocol is **versioned** — the host negotiates with each remote
version, and the props of remote-capable components are a stable contract with
extension developers. Full picture: [docs/remote-ui.md](docs/remote-ui.md).

An extension is written in React (`@mittwald/flow-remote-react-components`) or —
in **beta** — in Vue (`@mittwald/flow-remote-vue-components`). The Vue binding
renders the same Flow components in the host, but its API carries no stability
promise yet; see its [README](packages/remote-vue-components/README.md).

### 3. Token pipeline

[`packages/design-tokens`](packages/design-tokens) holds token YAML — the design
authority, defined together with UX. style-dictionary compiles it to CSS
variables and JSON that every other package consumes.

## Packages

nx + pnpm workspace monorepo. The published packages:

| Package                                  | Description                                                                 |
| ---------------------------------------- | --------------------------------------------------------------------------- |
| `@mittwald/flow-react-components`        | The component library — the heart of Flow.                                  |
| `@mittwald/flow-design-tokens`           | Design tokens (YAML source → CSS variables + JSON).                         |
| `@mittwald/flow-icons`                   | Icon set generated from [Tabler](https://tabler.io/icons).                  |
| `@mittwald/flow-icons-pro`               | Icon set generated from [FontAwesome](https://fontawesome.com).             |
| `@mittwald/flow-stylesheet`              | The components' stylesheet as a standalone, framework-agnostic CSS package. |
| `@mittwald/flow-remote-core`             | Remote connection + serialization layer (versioned protocol).               |
| `@mittwald/remote-dom-core`              | Fork of Shopify's `@remote-dom/core` that the remote stack builds on.       |
| `@mittwald/remote-dom-react`             | Fork of Shopify's `@remote-dom/react`, the React bindings of that fork.     |
| `@mittwald/flow-remote-elements`         | Custom `flr-*` elements for the remote side.                                |
| `@mittwald/flow-remote-react-components` | React API used _inside_ remote apps (extensions).                           |
| `@mittwald/flow-remote-react-renderer`   | Host-side renderer mapping `flr-*` elements to Flow components.             |
| `@mittwald/flow-remote-vue-components`   | **Beta.** Vue API used _inside_ remote apps (extensions).                   |
| `@mittwald/ext-bridge`                   | mStudio extension bridge (node / browser / react / i18next entries).        |
| `@mittwald/react-tunnel`                 | Generic "portal for components" utility.                                    |
| `@mittwald/mstudio-ext-react-components` | Helpers for mStudio extension developers (page header customization).       |

Apps live in [`apps/`](apps): the documentation site ([`apps/docs`](apps/docs))
and a remote-rendering demo ([`apps/remote-dom-demo`](apps/remote-dom-demo)).

## Migration

One command bumps every Flow dependency to the target version, installs, and
runs the codemod of every migration up to that version:

```shell
npx @mittwald/flow-codemods@latest upgrade
```

It is not the whole migration — most entries in the
[Migration Guide](packages/components/MIGRATION.md) have no codemod, and the
command prints those when it is done. `list` shows them upfront without changing
anything. Full history is in [CHANGELOG.md](CHANGELOG.md).

## Contributing

Contributions are welcome — the full guide is in [CONTRIBUTE.md](CONTRIBUTE.md).
To get started:

```shell
corepack enable && pnpm install   # setup (Node >= 24)
pnpm nx dev components            # component dev environment (Storybook on :6006)
```

Common tasks:

```shell
pnpm build            # build everything (runs all generators)
pnpm test             # unit + compile tests
pnpm lint             # oxlint + stylelint + format:check
```

Working on Flow itself, as a human or an AI coding agent? Start with the root
[AGENTS.md](AGENTS.md). Most packages add their own `AGENTS.md` with the
patterns and footguns of that area.

## License

[MIT](LICENSE) © Mittwald CM Service GmbH & Co. KG and contributors
