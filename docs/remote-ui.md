# Remote-UI ("flr") — how it works and what it means for components

This document explains Flow's remote-UI system for **contributors** — the people
(and agents) who build and change components in this repository. It covers how
the system works end to end, why it is built this way, and — most importantly —
what remote-capability means when you implement or change a component.

This is not extension-developer documentation. That lives on
<https://flow.mittwald.de> (`apps/docs`, in German). This document is about
building the Flow components themselves.

## Why remote-UI exists

mStudio extensions run inside a hidden iframe, sandboxed away from the host
(mStudio) for security. Yet the UI an extension produces has to look and feel
like it belongs in mStudio — buttons, tables, forms, and layouts that are
indistinguishable from the surrounding product. Remote-UI is the system that
bridges that gap: extensions describe their UI in terms of Flow components, and
the host renders real Flow components on their behalf.

The alternative — shipping a component library inside every extension bundle —
was rejected for reasons that all trace back to control. A bundled library
cannot be sandboxed away from the host DOM without losing visual consistency,
since every extension would carry its own (possibly stale) copy of the design
system and render it without any central oversight. Remote-UI instead keeps one
set of real Flow components under the host's control: the host decides which
version of a component actually renders, can evolve components without requiring
every extension to rebuild and redeploy in lockstep, and can serve many
extensions — built against different remote versions — from a single, consistent
rendering surface. This is also why the connection protocol between extension
and host is versioned (see
[Versioning & backwards compatibility](#versioning--backwards-compatibility)): a
host will run for years next to extensions built against older remote releases.

## End-to-end architecture

At the center of remote-UI is a data flow between two runtimes. The extension
renders a `RemoteRoot` tree built from remote React components; that tree
materializes as a hidden remote DOM of `flr-*` elements — never attached to any
visible document, since the extension iframe itself stays hidden. Every mutation
to that hidden tree is serialized and sent across a
[`@quilted/threads`](https://github.com/lemonmade/quilt) connection to the host.
On the host side, a `RemoteReceiver` accepts the incoming mutations and a
`RemoteRenderer` maps each `flr-*` element to its real Flow component
counterpart, so the host ends up rendering actual Flow components — not a
re-implementation of them. Events run in the opposite direction: user
interaction on the rendered host component is captured and forwarded back across
the same connection so the handler, which lives in the extension, can respond to
it.

```mermaid
flowchart LR
  subgraph EXT["Extension (hidden iframe)"]
    direction TB
    RR["RemoteRoot +<br/>remote React components"]
    RDOM["hidden remote DOM<br/>(flr-* elements)"]
    RR --> RDOM
  end
  subgraph HOST["Host (mStudio)"]
    direction TB
    RECV["RemoteReceiver"]
    REND["RemoteRenderer"]
    FLOW["real Flow components"]
    RECV --> REND --> FLOW
  end
  RDOM -- "@quilted/threads (serialized mutations)" --> RECV
  HOST -. "events forwarded back" .-> EXT
```

The connection layer itself is not bespoke: it is built on a fork of
[Shopify's remote-dom](https://github.com/Shopify/remote-dom). The fork lives in
`packages/remote-dom-core` and `packages/remote-dom-react`, is published under
the `@mittwald/remote-dom-*` scope, and supplies the generic custom-element and
serialization machinery that Flow's own packages specialize.

Five packages divide the responsibilities along this flow:

| Package                                  | Side   | Role                                                                                                               |
| ---------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------ |
| `@mittwald/flow-remote-core`             | both   | Connection + serialization (`@quilted/threads`); the versioned protocol.                                           |
| `@mittwald/flow-remote-react-components` | remote | React API extensions program against (`RemoteRoot`, generated `flr-*` React components).                           |
| `@mittwald/flow-remote-elements`         | remote | Custom `flr-*` elements (`FlowRemoteElement` base + a few hand-written ones).                                      |
| `@mittwald/flow-remote-react-renderer`   | host   | Maps `flr-*` elements to real Flow components; `RemoteRendererBrowser` wires the hidden iframe + `RemoteReceiver`. |
| `@mittwald/flow-react-components`        | both   | The components themselves; `@flr-generate` marks the ones that get remote artifacts.                               |

## More than one binding

The remote side is not React's alone. A binding exists per framework, and each
one is maintained here:
[`remote-react-components`](../packages/remote-react-components) is the
reference, [`remote-vue-components`](../packages/remote-vue-components) (beta)
is the second. Everything below the element layer is the same for all of them —
the connection, the serialization, the `flr-*` elements and the host. What
differs is who builds the element tree.

Two consequences run through the rest of this document:

- A `@flr-generate` component reaches every binding through the generator.
  Nothing below is React-specific because the component is React; it is specific
  because the **host** is React, and the host is shared.
- A `flr-universal` composition — `Modal`, `Action`, `List` and friends — does
  not. It is React code the extension runs itself, so every other binding
  rebuilds it, and they are held together by the `parity` CI job rather than by
  a compiler. See
  [remote-framework-bindings.md](./remote-framework-bindings.md).

## The mental model

The clearest way to think about remote-UI is as two worlds separated by a
serialization boundary: the **remote** world (the extension, running inside the
hidden iframe) and the **host** world (mStudio). Everything that crosses between
them has to survive being serialized, sent over the thread connection, and
deserialized on the other side. `FlowThreadSerialization`
([`packages/remote-core/src/serialization/FlowThreadSerialization.ts`](../packages/remote-core/src/serialization/FlowThreadSerialization.ts))
deliberately excludes `HTMLElement` and `window` from what it will serialize —
they simply cannot mean anything on the other side of the boundary. The `flr-*`
custom elements exist precisely to stand in for host components inside this
boundary: the remote side only ever manipulates `flr-*` elements, never a real
DOM node.

```mermaid
flowchart LR
  subgraph REMOTE["REMOTE (iframe)"]
    direction TB
    R["state · data loading · effects<br/>Suspense resolves here<br/>flr-* output tree<br/>event handlers run here"]
  end
  subgraph HOST["HOST (mStudio)"]
    direction TB
    H["mirror of remote output<br/>real Flow components render<br/>every event forwarded back"]
  end
  REMOTE -- "serialized mutations" --> HOST
  HOST -- "events" --> REMOTE
```

Across that boundary, what **crosses** is: serializable props, `on*` events (the
event `detail` only), and slots (`ReactNode`). What **never crosses** is:
`HTMLElement`/`window`, `ref`, `controller`, `tunnel`, and callback return
values.

**Render-and-mirror, events-back.** The relationship between the two sides is
directional, not symmetric. The host renders only what the remote emits — it is
a mirror of the remote output tree, nothing more. In the other direction, the
host forwards **all** events back to the remote side, where the actual event
handlers run. This is why state and logic live on the remote side: the host is
deliberately "dumb", a rendering surface that reflects output and relays input.

**Everything rendered remote-side must itself be remote-capable.** This is the
general principle the boundary enforces. In extension code, it is guaranteed
structurally: extension developers can only render components imported from
`@mittwald/flow-remote-react-components`, so there is no way to accidentally
render something the host cannot mirror (this is a user-land concern for
extension developers and out of scope here). The contributor-side equivalent —
what this means when you compose components _inside_ Flow itself — is covered in
[Implementing a component](#implementing-a-component), where composing through
views (`@/views/*`) is what keeps a composite component remote-safe.

Two worked examples make the principle concrete:

- **List.** Data loading for `List` runs entirely on the remote side
  (`List/setupComponents/ListLoaderAsync*`, `List/model/ListSettingsStore`). The
  loading state is rendered by the remote and mirrored to the host; once data
  arrives, the list entries themselves are produced remotely and mirrored the
  same way. The remote side holds the state and drives the interaction end to
  end — the host only reflects whatever output currently exists and relays
  events (like a row click) back.
- **Suspense.** Suspense resolves on the remote side too. The Suspense boundary
  itself renders no DOM elements, so nothing is transmitted across the boundary
  for the boundary mechanism itself — only its `fallback` crosses, and the
  fallback, like anything rendered remote-side, must be remote-capable.
  `SuspenseTrigger`
  [(`packages/components/src/components/SuspenseTrigger/SuspenseTrigger.tsx`)](../packages/components/src/components/SuspenseTrigger/SuspenseTrigger.tsx)
  illustrates the underlying mechanism: it renders a lazy element that never
  resolves, which is enough to hold a boundary suspended for testing or demo
  purposes.

## The generation pipeline

A component becomes remote-capable by carrying a `/** @flr-generate all */`
JSDoc tag directly above its declaration (see, for example,
[`packages/components/src/components/Button/Button.tsx`](../packages/components/src/components/Button/Button.tsx)).
The `all` value is decorative — the generator only checks that the
`flr-generate` tag is _present_ on the component, not what value it carries.

That single tag drives a chain of generated artifacts:

- `view.ts` next to the component, plus a generated view component under
  `packages/components/src/views/` (e.g. `<Name>View.tsx`) — the piece that lets
  other components compose it transparently through `@/views/*` (see
  [Implementing a component](#implementing-a-component)).
- A custom `flr-*` element in `packages/remote-elements/src/auto-generated/`.
- A remote React component in
  `packages/remote-react-components/src/auto-generated/`, which is what
  extension code actually imports and renders.
- An entry in the host-side component map in
  `packages/remote-react-renderer/src/auto-generated/`, which is what lets
  `RemoteRenderer` turn the `flr-*` element back into the real component.
- A Vue component in `packages/remote-vue-components/src/auto-generated/`, the
  same element wrapped for the Vue binding.

The whole pipeline runs with `pnpm nx build:remote-components components` (or
simply `pnpm build`, which runs every generator). It depends on prop
documentation extracted from JSDoc: `pnpm nx build:docs-properties components`
writes `packages/components/.cache/doc-properties.json`, which the
remote-components generator reads to decide which props become which kind of
contract (see [How props cross the boundary](#implementing-a-component)).
Because of this dependency, changing prop JSDoc without rebuilding leaves the
generated artifacts out of sync.

Generated files are committed, never hand-edited — every header on a generated
file says so, and CI enforces this with `git diff --exit-code` after running the
build. Fixing something that looks wrong in a generated file means fixing the
generator or the source component and regenerating, not editing the output
directly.

## Implementing a component

### Three ways a component participates in remote

Every component in `packages/components` falls into exactly one of three
categories, and the category determines what you can and cannot do with it.

- **Self remote-capable** — annotated `/** @flr-generate all */`. Generation
  turns it into a self-contained remote unit with its own `flr-*` element. From
  the remote side it is "closed": the only way to extend what it renders is
  through its `children`, and its props are exactly the serialized contract
  described below — nothing more crosses the boundary.
- **Universal component** — carries no `@flr-generate` annotation but is
  exported additionally from `src/index/flr-universal.ts`. It wires and renders
  other remote-capable components itself rather than owning an `flr-*` element
  directly. Inside it, compose **only** through view components (`@/views/*`): a
  view renders the plain Flow component locally, or its `flr-*` counterpart when
  running in a remote context. This local/remote switch inside a single import
  is exactly what lets a composite component work correctly in both worlds.
- **Host-only** — exported only from `src/components/public.ts`, with no sibling
  `view.ts`, no `@flr-generate` tag, and absent from `flr-universal.ts`
  (examples: `Activity`, `RouterProvider`, the `OverlayTrigger` wrapper). It has
  no `flr-*` element and cannot render remotely at all. **Gotcha:** if a
  universal component composes a host-only component through a direct
  `@/components/*` import instead of a view, it will silently render nothing in
  a remote context — there is no error, the output is just missing (see the
  host-only components note in
  [`packages/components/PATTERNS.md`](../packages/components/PATTERNS.md)).

### State, data loading, and side effects belong on the remote side

Because the host only mirrors output and relays events (see
[The mental model](#the-mental-model)), any logic that produces or reacts to
state — fetching data, tracking loading states, sorting or filtering, controlled
input state — has to run on the remote side. Never assume that a piece of your
component's logic executes on the host; the host has nothing to run it against.
The `List` example above is the pattern to follow: state and behavior live
remotely, and the host only ever shows the latest emitted output.

### How props cross the boundary — the contract mechanics

The remote-components generator classifies every prop of a `@flr-generate`
component
([`packages/components/dev/remote-components-generator/lib/propClassifiers.ts`](../packages/components/dev/remote-components-generator/lib/propClassifiers.ts)),
and the classification decides how that prop behaves once it crosses into remote
territory:

- **Callbacks must be named `on[A-Z]…`** to become cross-boundary _events_. A
  function prop under any other name is treated as an ordinary serialized
  property, not an event. The event name is derived from the prop name minus the
  `on` prefix, with the first letter lowercased — `onPress` becomes the `press`
  event.
- **Event handlers receive exactly one argument: the event's `detail`** — not a
  DOM or synthetic event. There is no `preventDefault`, `target`, or
  `currentTarget` to call. Callbacks are proxied across the thread connection
  and are effectively **async and fire-and-forget**: whatever the handler
  returns does not cross back, so patterns like "return `false` to cancel" only
  work within a single runtime.
- **Props typed `ReactNode` become slots**, not serialized data — they cross as
  rendered child content rather than as values that get cloned across the
  connection. An unset slot prop arrives as `undefined`.
- **`children` cannot tell "nothing" apart.** The host receives the rendered
  child nodes, so `undefined`, `null` and `false` all arrive as no children. Our
  `remote-dom-react` fork passes `undefined` then, not `[]`. Locally, a
  component still sees the `false` of `{cond && …}`, or `[[], false]` next to an
  empty list, and `Children.count(false)` is `1`. Check for content and count
  with `Children.toArray(children).length`, which drops all of them.
- **A function property's return value comes back as a Promise.**
  `isSerializableByBase` accepts any function, so `@quilted/threads` sends it as
  a proxy, and calling a proxy is a round trip. A host that awaits it is fine —
  `ChartTooltip`'s formatters are typed `Promise<string> | string` for exactly
  that reason. A host that reads the result synchronously gets the Promise
  object: `XAxis.tickFormatter` rendered every tick as `[object Promise]` until
  it was excluded with `@flr-ignore-props`. `checkSerializableProps` fails
  generation on a new one; the props that predate the check are listed in
  `acknowledgedValueReturningProps`.
- **There are no HTML attributes.** `isAttribute` in the generator is hard-coded
  to `false`
  ([`packages/components/dev/remote-components-generator/lib/propClassifiers.ts`](../packages/components/dev/remote-components-generator/lib/propClassifiers.ts)),
  so every non-event, non-slot prop is treated as a serialized _property_ —
  don't rely on boolean or number props reflecting as DOM attributes on the
  `flr-*` element.
- **Non-serializable props generate cleanly but break at runtime.** Class
  instances lose their prototype once cloned, `HTMLElement` and `window` coerce
  to `null`, and raw DOM events degrade to near-empty objects. Nothing in the
  type system stops you from adding such a prop to a `@flr-generate` component —
  it will only misbehave once actually exercised across the boundary. This is
  exactly why the ignore list below exists.

Props of a `@flr-generate` component form a **contract** with extension
developers: they can be relied on across arbitrary remote versions, so changing
or removing one is a breaking change. Evolve them instead by adding new props
and deprecating the old ones with `useWarnDeprecation` (see
[Versioning & backwards compatibility](#versioning--backwards-compatibility)).

### The ignore list, and why `ref` / `controller` / `tunnel` don't cross

Some props are excluded from generation outright, either globally or per
component. The global ignore list lives in
[`packages/components/dev/remote-components-generator/config.ts`](../packages/components/dev/remote-components-generator/config.ts):
`style`, `dangerouslySetInnerHTML`, `ref`, `controller`, `tunnel`, `key`,
`children`, and `wrapWith`. A component can additionally exclude one of its own
props with a `@flr-ignore-props` JSDoc tag.

A per-component `@flr-ignore-props` list binds both sides. The generator leaves
the props out of the remote surface, its props type included, and writes the
list into the host's renderer map, where `createFlowRemoteComponentRenderer`
drops them and reports each one through `useWarnDeprecation`. The remote side
belongs to the extension, so only the host can enforce it.

Three of these deserve a specific explanation, because they look like they
should cross the boundary and deliberately don't:

- **`ref`** resolves to the _remote_ custom element, not to any host DOM node —
  there is no host element to hand back. Patterns that rely on a host DOM
  measurement or imperative call (`getBoundingClientRect`, `focus`) simply have
  nothing to attach to across the boundary.
- **`controller`** is a live MobX object that drives rendering on the **remote**
  side. It coordinates components within the same remote tree; it has no
  host-side counterpart to coordinate with.
- **`tunnel`** is an intra-tree portal (`@mittwald/react-tunnel`) that resolves
  entirely before anything crosses the boundary — it is not a boundary-crossing
  mechanism at all, just implemented with the same "cannot serialize"
  characteristics as the others.

### Controlled text inputs need echo-suppression

Every keystroke in a controlled remote text input has to round-trip
asynchronously: the remote side updates its value, serializes the change, sends
it to the host, the host renders it, and — for a controlled field — the new
value has to make it back to the remote side as a prop update. Naively wiring
this up causes dropped or reordered characters under fast typing, so controlled
text fields pair `useControlledRemoteValueProps` (used on the remote side) with
`useControlledHostValueProps` (used on the host side) to suppress the echo of a
value the remote side just sent.

This pairing is opted into through a hardcoded allowlist,
`controlledComponentNames`, in
[`packages/remote-react-components/src/lib/createRemoteComponent.ts`](../packages/remote-react-components/src/lib/createRemoteComponent.ts).
Adding a new controlled remote text field means adding its `flr-*` tag name to
that list — skip it, and the field will drop characters under fast typing.

### Placement and registration for a new remote-capable component

A new `@flr-generate` component has two placement requirements beyond the
annotation itself: it must live under `src/components` or `src/integrations` in
`packages/components` (the glob the doc-extraction step scans), and it must be
registered in the hand-maintained `FlowComponentPropsTypes` registry at
[`packages/components/src/components/propTypes/index.ts`](../packages/components/src/components/propTypes/index.ts).
Miss either one and the component is silently skipped by the generator or fails
typecheck — there is no generator-side error pointing at the missing
registration.

### PropsContext — only remote-capable components belong in one

`PropsContext` is plain React context: it is resolved independently on each side
of the boundary and is never itself serialized. That independence has a
consequence worth internalizing. A host `PropsContextProvider` placed above
`<RemoteRenderer>` _does_ reach the mirrored `flr-*` components, because each
one becomes a host `flowComponent` that re-reads context from its position in
the host's React tree. But a non-remote-capable child that lives only inside the
extension iframe resolves context purely against the iframe's own tree — it has
no path back to host-side context — so it silently misses whatever the host
provider set, without any warning that the value never arrived. Only put
remote-capable components in a `PropsContext` that is meant to reach across the
boundary.

### Definition of Done for a remote-capable component

Beyond the general
[Definition of Done](../AGENTS.md#definition-of-done--component-work) for
component work, a remote-capable component additionally needs: regenerated and
committed generated artifacts, a demo page in `apps/remote-dom-demo`, and
passing visual tests in **both** the `Local` and `Remote` test targets. Add the
Vue counterpart of the demo under `src/app/remote-vue/_demos` where you can —
the demo's React/Vue switch only means something while a pair describes the same
page — but while the Vue binding is beta, a missing one does not block a change.

A component that is `flr-universal` rather than `@flr-generate` needs one thing
more: `pnpm nx test:parity remote-vue-components` passes. Bring the Vue rebuild
along where you can; where you cannot, record the divergence in
`packages/remote-vue-components/e2e/react-parity/knownGaps.ts` with its reason.

## Versioning & backwards compatibility

A host is deployed once and then runs for a long time next to extensions that
were built against many different remote releases — the protocol has to tolerate
that spread, and it does so through two independent version mechanisms.

The first is the connection handshake: a `Version` enum (`vUnknown`, `v1`…`vN`
in
[`packages/remote-core/src/connection/types.ts`](../packages/remote-core/src/connection/types.ts))
that the remote side reports when it connects. The host feature-gates behavior
with `>=` checks against this version and always defaults to the most
conservative path when in doubt. By default there is **no hard mismatch error**
— a remote that reports nothing, or an old remote build, simply normalizes to
`v1` and gets the oldest supported behavior rather than a broken connection. A
host that needs a minimum opts in with `minRemoteVersion`: it then renders
nothing and answers no host export until the remote reports at least that
version, and reports a lower one through `onError`.

The second mechanism is per-element rather than per-connection: each `flr-*`
element carries a `data-flr-version` and a `data-flr-initialized` attribute
(`FlowRemoteElement.versionPropertyName` and
`FlowRemoteElement.initializationPropertyName` in
[`packages/remote-elements/src/lib/FlowRemoteElement.ts`](../packages/remote-elements/src/lib/FlowRemoteElement.ts)).
From `v3` onward, the host renders `null` for an element until it signals
`data-flr-initialized`, which avoids a visible flash of the component rendering
with its bare default props before its real remote props have arrived.

Underneath both mechanisms sits the actual backwards-compatibility boundary that
must never break: the `HostExports` interface
([`packages/remote-core/src/connection/types.ts`](../packages/remote-core/src/connection/types.ts)).
Its own doc comment spells out the rule — never remove, rename, or otherwise
change the meaning of an existing member, since older remotes may depend on it;
when adding a new member, release the host before any client that uses it.

Deprecations travel a defined path rather than being an ad hoc `console.warn`:
`useWarnDeprecation` (deferred to an effect and deduplicated so a warning fires
once, not on every render) writes to `console.warn` and to a context `onWarning`
handler; in a remote context, `RemoteRoot` forwards the message across the
connection via `connection.imports.reportDeprecation?.(message)` — the optional
chaining is a deliberate guard for hosts that predate the `reportDeprecation`
export — which surfaces on the host side as `onDeprecation`.

Every remote→host signal added after that one goes through **one** generic
channel instead of its own `HostExports` member: `reportEvent`
([`packages/remote-core/src/events/remoteEvents.ts`](../packages/remote-core/src/events/remoteEvents.ts)).
The payload of each event type is a zod schema, validated on the host, and an
event the host cannot parse — an unknown type, or a newer payload — is silently
dropped. A new signal is therefore a schema addition, not a protocol change, and
needs no host rollout. What does not disappear is payload versioning: extend a
schema additively, and introduce a new event type rather than changing an
existing field. The channel itself is still an `HostExports` member older hosts
lack, so callers use `reportEvent?.(…)` and swallow the rejection.

## Host-side rendering — special cases

A handful of host-rendering behaviors don't fit neatly into the
render-and-mirror model above and are worth knowing about directly:

- `<script>` elements in the remote tree render to `null` on the host — a
  deliberate security omission, not an oversight
  ([`packages/remote-react-renderer/src/components.ts`](../packages/remote-react-renderer/src/components.ts)).
  A set of raw HTML tags, by contrast — `svg`, `path`, `ul`, `li`, and similar —
  pass straight through as real DOM elements, which is what lets rich-text and
  Markdown output render correctly. `flr-notification` is a special case handled
  imperatively: it is pushed into the host's notification controller rather than
  rendered inline
  ([`packages/remote-react-renderer/src/components.ts`](../packages/remote-react-renderer/src/components.ts)).
- **Suspense on the host does not unmount.** A suspended remote subtree is
  transmitted with `display: none !important` rather than being removed, so it
  stays mounted (and any state inside it survives) while hidden.
- **Performance characteristics worth knowing:** navigation changes are detected
  by polling `location.href` every 50 ms, because no appropriate browser API
  exists for observing it otherwise
  ([`packages/remote-react-components/src/hooks/useWatchPathname.ts`](../packages/remote-react-components/src/hooks/useWatchPathname.ts));
  and serialization shallow-clones every non-base object prop (`{ ...val }` in
  `FlowThreadSerialization`) on every pass across the boundary, so passing deep
  or large object props is more expensive over the wire than it would be
  locally.
- **The host can observe which components an extension uses.**
  `onComponentUsage` on `RemoteRenderer` fires once per Flow component an
  extension uses, carrying the display name and the component's lifecycle status
  (ADR 0003).

  It is collected **in the remote** and reported over the generic `reportEvent`
  channel. Collecting it on the host would measure the wrong thing: the host
  only sees the `flr-*` elements that reach it, which is neither a subset nor a
  superset of what the extension used. Components that execute inside the remote
  (`Modal`, `List`, `LightBox`, `Popover`, `Action`, …) never produce an element
  and would be invisible, while the views they compose internally would look
  like the author's own usage.

  **Flow's own composition is excluded at the view seam.** There is no "internal
  composition" category and no flag on the event — a render that arrives through
  a view is simply not reported. `ViewComponentContextProvider` marks every
  component it registers as a view target
  ([`packages/components/src/lib/viewComponentContext/ViewComponentContextProvider.tsx`](../packages/components/src/lib/viewComponentContext/ViewComponentContextProvider.tsx)),
  and the two places that report usage read that mark and clear it again for the
  component's children, which belong to whoever wrote them:

  - `flowComponent` — covers every Flow component, including the `flr-universal`
    ones that execute inside the remote (`Modal`, `List`, …).
  - the bare-element branch of `createFlowRemoteComponent` — covers the remote
    components that the factory does not build (`Table`, `Flex`, the chart
    family, …), which is 54 of the 131 generated ones.

  A view renders the component it resolves to directly, so the mark only ever
  has to survive a single level — which is why both reporting seams must clear
  it.

  **What it costs.** Every Flow component render does one context read plus a
  mount effect (`flowComponent`); the bare-element remote components get one
  extra wrapper component, and a view render gets one extra context provider.
  That is deliberate: the cheaper place to collect — the host — measures the
  wrong thing (see above), and the work per element stays far below what
  serializing that element across the boundary costs.

  What the signal does **not** tell you:

  - **Absence is not proof of non-usage.** Only what rendered is reported, so a
    component behind an unopened modal never appears.
  - **Icons are not tracked** — `IconApp` and friends render `IconView`, so per
    ADR 0003 §4 no icon usage is reported at all.
  - **Composition that bypasses its view counts as consumer usage.** `Button`
    renders `<Text>` directly instead of `TextView`, for example. The rule
    "compose through views" is what makes the exclusion complete; where a
    component breaks it, the signal over-reports.
  - Components that are neither remote components nor `flowComponent`s report
    nothing — `LightBoxTrigger`, a plain wrapper around `OverlayTrigger`.
    `ModalTrigger` and `PopoverTrigger` are `flowComponent`s and do report.

## Where to go deeper

This document covers the concepts; the following are where the procedural and
package-level detail lives:

- [`packages/remote-core/AGENTS.md`](../packages/remote-core/AGENTS.md) —
  connection and serialization internals.
- [`packages/remote-elements/AGENTS.md`](../packages/remote-elements/AGENTS.md)
  — the custom `flr-*` elements.
- [`packages/remote-react-components/AGENTS.md`](../packages/remote-react-components/AGENTS.md)
  — the remote React API and Local/Remote testing.
- [`packages/remote-react-renderer/AGENTS.md`](../packages/remote-react-renderer/AGENTS.md)
  — the host-side renderer.
- [`packages/components/AGENTS.md`](../packages/components/AGENTS.md) —
  component patterns: views, `PropsContext`, and generation details.
- [`CONTRIBUTE.md`](../CONTRIBUTE.md), section
  ["Adding or changing a component"](../CONTRIBUTE.md#adding-or-changing-a-component)
  → step 6, "Generate the remote artifacts" — the concrete procedure for
  regenerating and committing.
- [`apps/remote-dom-demo/AGENTS.md`](../apps/remote-dom-demo/AGENTS.md) — the
  demo app every remote-capable component needs a page in.
