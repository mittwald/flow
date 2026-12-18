import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { test } from "vitest";
import { alphaColorSurfaces } from "@/tests/lib/alphaColorSurfaces";
import { surfaceColorsSince } from "@/tests/lib/surfaceColorsSince";

// Kbd is available from alpha.791.
test.skipIf(crossVersion({ below: "0.2.0-alpha.791" })).each(testEnvironments)(
  "Kbd (%s)",
  async ({ testScreenshot, render, components }) => {
    const { Kbd, Flex, SearchField, Text } = components;
    await render(
      <Flex direction="column" gap="m">
        <Kbd keys={["mod", "alt", "shift"]} />
        <Kbd>
          <Kbd keys={["mod"]} /> + <Kbd keys={["k"]} />, <Kbd keys={["mod"]} />{" "}
          + <Kbd keys={["c"]} />
        </Kbd>
        <Kbd isDisabled>k</Kbd>
        <SearchField aria-label="search">
          <Kbd keys={["mod", "k"]} />
        </SearchField>
        <Text>
          A long time ago in a <Kbd keys={["mod", "k"]} /> galaxy far, far away.
        </Text>
        <Kbd isDisabled variant="soft">
          k
        </Kbd>
      </Flex>,
    );

    await testScreenshot("Kbd");
  },
);

test.skipIf(crossVersion({ below: surfaceColorsSince })).each(testEnvironments)(
  "Kbd colors (%s)",
  async ({ testScreenshot, render, components }) => {
    const { Flex, Kbd } = components;
    await render(
      alphaColorSurfaces(components, () => (
        <Flex gap="m">
          <Kbd keys={["mod", "k"]} />
          <Kbd variant="soft">k</Kbd>
        </Flex>
      )),
    );

    await testScreenshot("Kbd colors");
  },
);
