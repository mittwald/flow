---
since: 1.8.0
title: "Text color: body text and highlight are two colors now"
kind: migration
action: manual
remotePackage: false
apply:
  Search your own JSX, CSS and SCSS for logos and wordmarks — the mittwald logo
  above all — that draw in `currentColor` or `var(--text--color--default)`,
  inside an `Icon`, an inline SVG or a CSS mask. Set their color to
  `var(--text--highlight-color--default)`. Do the same for your own headings or
  key figures styled with the text color. Body text, labels and icons next to
  text keep the text color.
---

Flow emphasizes headings by contrast instead of color. Text now has two colors:

| Role      | Use                                        | Variable                           |
| --------- | ------------------------------------------ | ---------------------------------- |
| Text      | Body text, labels                          | `--text--color--default`           |
| Highlight | Headings, emphasis, values, the brand logo | `--text--highlight-color--default` |

`--text--color--default` moved to the softer `content.color.200`. Anything that
inherits the text color moved with it. A logo drawn in `currentColor` therefore
looks washed out, most visibly in dark mode. Give it the highlight:

```diff
  .logo {
    width: 240px;
+   color: var(--text--highlight-color--default);
  }
```

A logo drawn through a CSS mask takes the highlight as its background:

```css
.logo {
  background: var(--text--highlight-color--default);
  mask: url("./logo.svg") no-repeat center / contain;
}
```

No codemod: only you know which SVG is a logo. Flow components take the right
color on their own. Token values are outside the semver contract (ADR 0005), so
this shipped as a Minor.
