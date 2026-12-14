import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { test } from "vitest";
import {
  alphaColors,
  isAlphaColor,
  statusTypes,
} from "@mittwald/flow-react-components/internal";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import { firstLetterToUppercase } from "@/tests/lib/firstLetterToUppercase";

test.each(testEnvironments)(
  "AlertIcon states (%s)",
  async ({ testScreenshot, render, components: { AlertIcon, Flex } }) => {
    await render(
      <Flex gap="s">
        {statusTypes.map((status) => (
          <AlertIcon key={status} status={status} />
        ))}
      </Flex>,
    );

    await testScreenshot("AlertIcon states");
  },
);

test.skipIf(crossVersion({ below: "1.10.0-next.2" })).each(testEnvironments)(
  "AlertIcon colors (%s)",
  async ({
    testScreenshot,
    render,
    components: { ColumnLayout, Flex, Wrap, AccentBox, Text, AlertIcon },
  }) => {
    await render(
      <ColumnLayout s={[1, 1]} m={[1, 1, 1]} l={[1, 1, 1]}>
        {(["default", ...alphaColors] as const).map((color) => (
          <Wrap if={isAlphaColor(color)} key={color}>
            <AccentBox
              color={color}
              backgroundColor={alphaColorAccentBoxBackground(color)}
            >
              <Flex direction="column" gap="s">
                <Text>{firstLetterToUppercase(color)}</Text>
                <Flex gap="s">
                  {statusTypes.map((status) => (
                    <AlertIcon key={status} status={status} />
                  ))}
                </Flex>
              </Flex>
            </AccentBox>
          </Wrap>
        ))}
      </ColumnLayout>,
    );

    await testScreenshot("AlertIcon colors");
  },
);
