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
  from `@mittwald/flow-react-components` keeps all three: leave it unchanged."
---

The remote `Markdown` no longer accepts `remarkRehypeOptions`, `rehypePlugins`
and `remarkPlugins`. They let an extension choose elements and attributes the
host rendered into its own document. The host now drops all three, whatever the
version of the remote packages, so a footnote label customised through
`remarkRehypeOptions` renders with the defaults again.

`Markdown` from `@mittwald/flow-react-components` is unchanged.

```diff
- <Markdown remarkRehypeOptions={{ footnoteLabel: "Notes" }}>{text}</Markdown>
+ <Markdown>{text}</Markdown>
```
