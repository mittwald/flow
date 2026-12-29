---
since: 1.9.3
title: "Markdown: plugin props removed from the remote package"
kind: migration
action: manual
remotePackage: true
apply:
  "In code that imports `Markdown` from `@mittwald/flow-remote-react-components`
  or `@mittwald/flow-remote-vue-components`, delete the `remarkRehypeOptions`,
  `rehypePlugins` and `remarkPlugins` props. The host ignores them. `Markdown`
  from `@mittwald/flow-react-components` keeps all three: leave it unchanged.
  Where the remote package now rejects `anchorRef` on `CoachMark`,
  `componentProps` on `ComponentPropsContextProvider`, `modality` on
  `PopoverContent`, `providerId` on `TunnelEntry` or `tickFormatter` on `XAxis`
  and `YAxis`, delete the prop: it never reached the host."
---

The remote `Markdown` no longer accepts `remarkRehypeOptions`, `rehypePlugins`
and `remarkPlugins`. They let an extension choose elements and attributes the
host rendered into its own document. The host now drops all three, whatever the
version of the remote packages, so a footnote label customised through
`remarkRehypeOptions` renders with the defaults again.

`Markdown` from `@mittwald/flow-react-components` is unchanged.

The host reports each of these props through `DeprecationWarningProvider` when a
remote still sends one.

The same release takes the other `@flr-ignore-props` props out of the remote
types: `CoachMark.anchorRef`, `ComponentPropsContextProvider.componentProps`,
`PopoverContent.modality`, `TunnelEntry.providerId` and `tickFormatter` on
`XAxis` and `YAxis`. None of them ever reached the host, so deleting them
changes nothing at runtime. It only clears the type error.

```diff
- <Markdown remarkRehypeOptions={{ footnoteLabel: "Notes" }}>{text}</Markdown>
+ <Markdown>{text}</Markdown>
```
