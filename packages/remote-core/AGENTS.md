# @mittwald/flow-remote-core — Agent Guide

Connection + serialization layer between host (mStudio) and remote apps
(extensions). See the remote-DOM overview in the
[root AGENTS.md](../../AGENTS.md) and the full explainer in
[docs/remote-ui.md](../../docs/remote-ui.md).

- Built on `@quilted/threads` (patched via `patches/`) and a fork of
  [Shopify remote-dom](https://github.com/Shopify/remote-dom). The fork lives in
  this repository: [`packages/remote-dom-core`](../remote-dom-core/AGENTS.md)
  and `packages/remote-dom-react` (published as `@mittwald/remote-dom-*`).
- The connection protocol is **versioned**: the host reacts to different remote
  versions at connection time. **Changes here must stay backwards compatible** —
  extensions in the wild connect with older versions.
- **Both ends use their own message targets** (`connection/originThreads.ts`),
  not `ThreadIframe` / `ThreadNestedIframe` from `@quilted/threads`. The remote
  accepts messages only from `parent` on an allowed host origin
  (`DEFAULT_ALLOWED_HOST_ORIGINS`, its own origin, `allowedHostOrigins`); the
  host accepts only the iframe's window on the origin of its `src`. Neither
  posts data to `'*'`; only the content-free ready ping goes to `'*'` while the
  host origin is unknown, because a wildcard entry (`https://*.mittwald.de`)
  cannot be a `targetOrigin`. `Version.v6` announces this. A test harness that
  serves the remote from another port than the host page must pass that page's
  origin as `allowedHostOrigins`.
- `FlowThreadSerialization` controls which values cross the thread boundary
  (deliberately excludes `HTMLElement`/`window`).
- **The patch makes serialization `async`** — Flow's serializers await File
  reads, which upstream's synchronous serializer cannot express. That turns
  upstream's cycle guard into an invariant the traversal has to keep: it parks
  `undefined` in a `seen` map while a value is in flight, so **arrays, Maps and
  Sets must serialize their members sequentially**. Restore a `Promise.all`
  there and a reference that appears twice in one batch reads the placeholder
  mid-flight and silently serializes to `undefined` — no error, no warning, the
  component just renders empty (#2894). Sequential is also the faster of the two
  on real payloads; `Promise.all` allocates a promise per member.
- **The patch also orders messages.** Async serialization takes a number of
  microtask turns proportional to the payload, so two calls made in one task
  race: upstream posts inside the caller's stack frame, this build posts after
  an `await`. Without a queue a larger batch followed by a smaller one arrives
  second, and the host applies the tree in the wrong order — silently. `Thread`
  keeps a `#sendQueue` (serialize then post, atomic per call) and a
  `#receiveQueue` (deserialize then invoke, atomic per message). The receive
  queue is released when the export is **invoked**, not when it settles:
  awaiting completion would let one slow export stall the channel and deadlock
  any export that calls back into the paired thread.
  `threadMessageOrder.test.ts` covers both, including that a slow export stays
  overtakeable.
- **Rendered output cannot be a remote property.** React tags elements with
  `$$typeof: Symbol(react.…)`; symbols pass through serialization untouched and
  `postMessage` refuses them — refusing the **whole** message, so one element in
  one prop drops the entire mutation batch and the extension renders nothing.
  `FlowThreadSerialization` therefore drops React values (`null`, warned once
  per component) so the cost stays one property instead of the whole update.
  That is a net, not a fix: the prop belongs in a **slot**. The generator fails
  the build on such a prop — see `checkSerializableProps` in the components
  package.
- **`isSerializableByBase` is the list of structured-clone-native types**, and
  everything it does not claim falls through to `serialize({ ...val })` — which
  keeps own enumerable properties only. For a built-in holding its state in
  internal slots that is total, silent loss: a `Date` crossed as `{}`, a
  `RegExp` and an `Error` the same, a `Uint8Array` as `{"0":1,"1":2}`. **Fix
  such a gap by extending that list, not with a named serializer** — the value
  then crosses in its native clone form, which an older peer's base deserializer
  returns unchanged, while a serializer name an older peer does not know leaves
  it holding the raw wrapper object. The list is not "everything non-basic":
  `URL` is _not_ structured-cloneable, and adding it would upgrade a silently
  emptied object into a `DataCloneError` that drops the whole batch. `File`
  stays with `fileSerializer` (transferable content, wire format part of the
  protocol), so the `Blob` entry excludes it.
- **`isSerializableByBase` accepts any function**, so a function prop becomes a
  thread proxy — and a proxy call is a round trip, so the host gets a Promise,
  not the value. Fine for `on*` events, which nobody reads the return of; wrong
  for anything the host uses synchronously (`XAxis.tickFormatter` rendered
  `[object Promise]` into every tick). `checkSerializableProps` fails the build
  on a new one.
- Unit tests run in happy-dom: `pnpm nx test:unit remote-core`. The repeated
  reference and circular reference cases in `FlowThreadSerialization.test.tsx`
  are what fails if the sequential invariant breaks;
  `threadMessageOrder.test.ts` is what fails if the ordering queues break. The
  boundary itself is covered end-to-end by the `Remote` visual environment in
  `remote-react-components`, which routes every mutation through the real
  serializer.
- **`dist` bundles `@quilted/threads`.** The remote packages resolve built
  `dist`, and the patched threads code is inlined into it — so a patch change is
  invisible to the browser and visual suites until `pnpm nx build remote-core`
  runs. Swapping the file in `node_modules` alone proves nothing.
