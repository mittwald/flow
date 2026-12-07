---
since: 1.9.0
title: Color deprecated
kind: deprecation
action: manual
remotePackage: true
apply: >-
  Remove every `Color`, picking the replacement per usage. Around an `Icon`:
  move `color` onto the `Icon` and drop the wrapper. Around text you want to
  emphasize: replace it with `<strong>`, or drop it where the text is already
  inside a `<strong>`. Inside a `Heading`: drop it, headings are no longer
  colored. Around text that carries a status (`danger`, `warning`, `info`,
  `success`): use `AlertText` with that `status`.
---

`Color` is deprecated. Each of its uses has a better path in Flow now:

- **Icons** take `color` themselves.
- **Emphasis in text** uses `<strong>`. Flow no longer emphasizes with color.
- **Headings** are not highlighted in color at all.
- **Status in text** uses `AlertText`.

```diff
- <Color color="lilac">
-   <IconCode />
- </Color>
+ <IconCode color="lilac" />

- <Text>
-   Veröffentliche <Color color="lilac">eigene Features</Color>
- </Text>
+ <Text>
+   Veröffentliche <strong>eigene Features</strong>
+ </Text>

- <Heading>
-   <Color color="lilac">mStudio Extension</Color> selber entwickeln
- </Heading>
+ <Heading>mStudio Extension selber entwickeln</Heading>

- <Color color="danger">Fehler</Color>
+ <AlertText status="danger">Fehler</AlertText>
```

There is no codemod: what replaces a `Color` depends on what it wraps and why.

`Color` (and the `flr-color` remote element) keeps working unchanged, logs a
deprecation warning at runtime, and will be removed in a future major version.
