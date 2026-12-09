---
since: 1.8.20
title: Select no longer accepts excludeFromTabOrder
kind: migration
action: manual
remotePackage: true
apply:
  "Delete every `excludeFromTabOrder` prop on `Select`. It never had an effect:
  react-aria did not support it on `Select` and removed it from the props type
  in react-aria-components 1.23.0. Removing it changes nothing at runtime."
---

`Select` no longer accepts `excludeFromTabOrder`. React Aria removed the prop
from `AriaSelectProps` in react-aria-components 1.23.0, because `Select` never
supported it. Passing it had no effect, so deleting it changes nothing at
runtime — it only clears the type error.

```diff
- <Select excludeFromTabOrder>
+ <Select>
```
