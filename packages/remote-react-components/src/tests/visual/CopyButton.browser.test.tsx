import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { test } from "vitest";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import { firstLetterToUppercase } from "@/tests/lib/firstLetterToUppercase";
import {
  alphaColors,
  isAlphaColor,
} from "@mittwald/flow-react-components/internal";

test.each(testEnvironments)(
  "CopyButton (%s)",
  async ({ testScreenshot, render, components: { CopyButton } }) => {
    await render(<CopyButton text="text" />);

    await testScreenshot("CopyButton");
  },
);

test.skipIf(crossVersion({ below: "1.10.0-next.2" })).each(testEnvironments)(
  "CopyButton colors (%s)",
  async ({
    testScreenshot,
    render,
    components: { ColumnLayout, Flex, Wrap, AccentBox, Text, CopyButton },
  }) => {
    await render(
      <ColumnLayout s={[1, 1]} m={[1, 1, 1]} l={[1, 1, 1]}>
        {(["default", ...alphaColors] as const).map((color) => (
          <Wrap if={isAlphaColor(color)} key={color}>
            <AccentBox
              color={color}
              backgroundColor={alphaColorAccentBoxBackground(color)}
            >
              <Flex gap="s" align="center">
                <Text>{firstLetterToUppercase(color)}</Text>
                <CopyButton text="text" />
              </Flex>
            </AccentBox>
          </Wrap>
        ))}
      </ColumnLayout>,
    );

    await testScreenshot("CopyButton colors");
  },
);
