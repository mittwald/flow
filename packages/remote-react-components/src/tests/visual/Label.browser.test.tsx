import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import {
  alphaColors,
  isAlphaColor,
} from "@mittwald/flow-react-components/internal";
import { test } from "vitest";

const colors = ["default", ...alphaColors] as const;

test.each(testEnvironments)(
  "Label (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      Flex,
      Label,
      Text,
      Button,
      ContextualHelpTrigger,
      ContextualHelp,
    },
  }) => {
    await render(
      <Flex gap="m" direction="column">
        <Label>Label</Label>
        <Label optional>Label</Label>
        <Label>
          <Text>Label</Text>
          <Button>Button</Button>
        </Label>
        <Label>
          <Text>Label</Text>
          <ContextualHelpTrigger>
            <Button />
            <ContextualHelp />
          </ContextualHelpTrigger>
        </Label>
        <Label optional>
          <Text>Label</Text>
          <ContextualHelpTrigger>
            <Button />
            <ContextualHelp />
          </ContextualHelpTrigger>
        </Label>
      </Flex>,
    );

    await testScreenshot("Label");
  },
);

// The color prop ships after 1.9.0-next.1.
test.skipIf(crossVersion({ below: "1.9.0-next.2" })).each(testEnvironments)(
  "Label colors (%s)",
  async ({
    testScreenshot,
    render,
    components: { Flex, AccentBox, Wrap, Label },
  }) => {
    await render(
      <Flex gap="m">
        {colors.map((color) => (
          <Wrap if={isAlphaColor(color)} key={color}>
            <AccentBox backgroundColor={alphaColorAccentBoxBackground(color)}>
              <Label color={color} optional>
                Label
              </Label>
            </AccentBox>
          </Wrap>
        ))}
      </Flex>,
    );

    await testScreenshot("Label colors");
  },
);
