import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { test } from "vitest";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import { firstLetterToUppercase } from "@/tests/lib/firstLetterToUppercase";
import {
  alphaColors,
  isAlphaColor,
} from "@mittwald/flow-react-components/internal";

test.each(testEnvironments)(
  "Skeleton (%s)",
  async ({ testScreenshot, render, components: { Skeleton, Flex } }) => {
    await render(
      <Flex direction="column" gap="m">
        <Skeleton />
        <Skeleton width="300px" height="100px" />
      </Flex>,
    );

    await testScreenshot("Skeleton");
  },
);

test.skipIf(crossVersion({ below: "1.10.0-next.2" })).each(testEnvironments)(
  "Skeleton colors (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      ColumnLayout,
      Flex,
      Wrap,
      AccentBox,
      Text,
      Skeleton,
      SkeletonText,
    },
  }) => {
    await render(
      <ColumnLayout s={[1, 1]} m={[1, 1, 1]} l={[1, 1, 1]}>
        {(["default", ...alphaColors] as const).map((color) => (
          <Wrap if={isAlphaColor(color)} key={color}>
            <AccentBox
              color={color}
              backgroundColor={alphaColorAccentBoxBackground(color)}
            >
              <Flex direction="column" gap="m">
                <Text>{firstLetterToUppercase(color)}</Text>
                <Skeleton height="40px" />
                <Text>
                  <SkeletonText />
                </Text>
              </Flex>
            </AccentBox>
          </Wrap>
        ))}
      </ColumnLayout>,
    );

    await testScreenshot("Skeleton colors");
  },
);
