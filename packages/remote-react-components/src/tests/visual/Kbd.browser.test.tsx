import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import {
  alphaColors,
  isAlphaColor,
} from "@mittwald/flow-react-components/internal";
import { test } from "vitest";

const colors = ["default", ...alphaColors] as const;

// Kbd is available from alpha.791.
test.skipIf(crossVersion({ below: "0.2.0-alpha.791" })).each(testEnvironments)(
  "Kbd (%s)",
  async ({
    testScreenshot,
    render,
    components: { Kbd, Flex, SearchField, Text },
  }) => {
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

// The color prop ships after 1.9.0-next.1.
test.skipIf(crossVersion({ below: "1.9.0-next.2" })).each(testEnvironments)(
  "Kbd colors (%s)",
  async ({
    testScreenshot,
    render,
    components: { Flex, AccentBox, Wrap, Kbd },
  }) => {
    await render(
      <Flex gap="m">
        {colors.map((color) => (
          <Wrap if={isAlphaColor(color)} key={color}>
            <AccentBox backgroundColor={alphaColorAccentBoxBackground(color)}>
              <Kbd keys={["mod", "k"]} color={color} />
            </AccentBox>
          </Wrap>
        ))}
      </Flex>,
    );

    await testScreenshot("Kbd colors");
  },
);
