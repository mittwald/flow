---
since: 1.8.0
title: "Blur token: two levels replace the single `--blur`"
kind: migration
action: manual
remotePackage: false
apply:
  Search your own CSS, SCSS and TS for `var(--blur)`. Replace it with
  `var(--blur--subtle)` (4px) behind a full-page backdrop such as an overlay, or
  with `var(--blur--intense)` (32px) behind a small surface such as a header
  navigation. JavaScript reading `blur` from the token JSON reads `blur.subtle`
  or `blur.intense`. `--blur` is removed without a fallback.
---

The single blur token `--blur` (3px) is replaced by two levels:

| Token             | Value | Use                                    |
| ----------------- | ----- | -------------------------------------- |
| `--blur--subtle`  | 4px   | Full-page backdrop, e.g. overlays      |
| `--blur--intense` | 32px  | Small surfaces, e.g. header navigation |

A strong blur on a large backdrop makes users dizzy, so the size of the surface
decides the level.

```diff
- .backdrop { backdrop-filter: blur(var(--blur)); }
+ .backdrop { backdrop-filter: blur(var(--blur--subtle)); }
- .header { backdrop-filter: blur(var(--blur)); }
+ .header { backdrop-filter: blur(var(--blur--intense)); }
```

No codemod: which level fits depends on the surface. Flow's own `Overlay` uses
`--blur--subtle`. Token names and values are outside the semver contract (ADR
0005), so this ships as a Minor.
