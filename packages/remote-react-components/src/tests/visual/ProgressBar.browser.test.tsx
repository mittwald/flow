import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import {
  alphaColors,
  isAlphaColor,
} from "@mittwald/flow-react-components/internal";
import { test } from "vitest";

const colors = ["default", ...alphaColors] as const;

const states = ["info", "success", "warning", "danger"] as const;
test.each(testEnvironments)(
  "ProgressBar (%s)",
  async ({
    testScreenshot,
    render,
    components: { Flex, ProgressBar, Label },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        <Flex gap="s">
          {states.map((status) => (
            <ProgressBar value={30} status={status} key={status}>
              <Label>Label</Label>
            </ProgressBar>
          ))}
        </Flex>
        <ProgressBar
          formatOptions={{ style: "unit", unit: "gigabyte" }}
          maxValue={600}
          value={300}
          showMaxValue
          size="s"
        >
          <Label>Label</Label>
        </ProgressBar>
        <ProgressBar
          size="l"
          formatOptions={{ style: "unit", unit: "gigabyte" }}
          maxValue={600}
          value={300}
        >
          <Label>Label</Label>
        </ProgressBar>
        <ProgressBar
          segments={[
            { title: "Segment 1", value: 50 },
            { title: "Segment 2", value: 25 },
            { title: "Segment 3", value: 12 },
          ]}
        >
          <Label>Label</Label>
        </ProgressBar>
        <ProgressBar
          segments={[
            { title: "Item 1", value: 5 },
            { title: "Item 2", value: 10 },
            { title: "Item 3", value: 4 },
            { title: "Item 4", value: 7 },
            { title: "Item 5", value: 12 },
            { title: "Item 6", value: 24 },
            { title: "Item 7", value: 5 },
            { title: "Item 8", value: 8 },
            { title: "Item 9", value: 3 },
            { title: "Item 10", value: 6 },
            { title: "Item 11", value: 16 },
          ]}
        >
          <Label>Label</Label>
        </ProgressBar>
        <ProgressBar
          segments={[
            { title: "Item 1", value: 0 },
            { title: "Item 2", value: 0 },
          ]}
        >
          <Label>Label</Label>
        </ProgressBar>
        <ProgressBar value={20}>
          <Label>
            A long time ago in a galaxy far, far away, the Rebel Alliance struck
            a decisive blow against the Galactic Empire. Rebel spies managed to
            steal secret plans to the Empire's ultimate weapon, the Death Star,
            an armored space station with enough power to destroy an entire
            planet. Pursued by agents.
          </Label>
        </ProgressBar>
        <ProgressBar
          value={2000}
          maxValue={1000}
          minValue={0}
          formatOptions={{ style: "unit", unit: "gigabyte" }}
          showMaxValue
        >
          <Label>Label</Label>
        </ProgressBar>
      </Flex>,
    );

    await testScreenshot("ProgressBar");
  },
);

// The color prop ships after 1.9.0-next.1.
test.skipIf(crossVersion({ below: "1.9.0-next.2" })).each(testEnvironments)(
  "ProgressBar colors (%s)",
  async ({
    testScreenshot,
    render,
    components: { ColumnLayout, AccentBox, Wrap, ProgressBar, Label },
  }) => {
    await render(
      <ColumnLayout
        l={[1, 1, 1, 1, 1]}
        m={[1, 1, 1, 1, 1]}
        s={[1, 1, 1, 1, 1]}
        columnGap="xl"
      >
        {colors.map((color) => (
          <Wrap if={isAlphaColor(color)} key={color}>
            <AccentBox backgroundColor={alphaColorAccentBoxBackground(color)}>
              <ProgressBar
                color={color}
                value={300}
                maxValue={600}
                formatOptions={{ style: "unit", unit: "gigabyte" }}
                showMaxValue
              >
                <Label>Label</Label>
              </ProgressBar>
            </AccentBox>
          </Wrap>
        ))}
      </ColumnLayout>,
    );

    await testScreenshot("ProgressBar colors");
  },
);
