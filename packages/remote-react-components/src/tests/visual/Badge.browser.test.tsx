import { testEnvironments } from "@/tests/lib/environments";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import { test } from "vitest";
import {
  alphaColors,
  decorativeColors,
  isAlphaColor,
} from "@mittwald/flow-react-components/internal";
import { firstLetterToUppercase } from "@/tests/lib/firstLetterToUppercase";

export const colors = [
  "neutral",
  ...decorativeColors,
  "success",
  "warning",
  "danger",
  ...alphaColors,
] as const;

const gradients = [
  "gradient-navy",
  "gradient-sage",
  "gradient-lilac",
  "gradient-salmon",
] as const;

const testBadgeColors = (
  name: string,
  scenarioColors: readonly (
    (typeof colors)[number] | (typeof gradients)[number]
  )[],
) =>
  test.each(testEnvironments)(
    `${name} (%s)`,
    async ({
      testScreenshot,
      render,
      components: {
        AccentBox,
        Badge,
        Button,
        ColumnLayout,
        ContextualHelp,
        ContextualHelpTrigger,
        Flex,
        IconAI,
        Label,
        Text,
      },
    }) => {
      const contextualHelp = (
        <ContextualHelp>
          <Text>Every value has a story to tell.</Text>
        </ContextualHelp>
      );

      const contextualHelpTrigger = (
        <ContextualHelpTrigger subject="the value">
          <Button />
          {contextualHelp}
        </ContextualHelpTrigger>
      );

      await render(
        <Flex direction="column" gap="m">
          {scenarioColors.map((color) => {
            const badges = (
              <Flex gap="s">
                <Badge color={color}>Value</Badge>
                <Badge
                  color={color}
                  onPress={() => console.log("onPress")}
                  onClose={() => console.log("onClose")}
                >
                  <IconAI />
                  Value
                </Badge>
                <Badge color={color} onClose={() => console.log("onClose")}>
                  <IconAI />
                  Value
                  {contextualHelp}
                </Badge>
                <Badge color={color}>
                  Value
                  {contextualHelpTrigger}
                </Badge>
                <Badge color={color} isDisabled>
                  <IconAI />
                  Value
                </Badge>
                <Badge color={color}>
                  <Label>Scope</Label>
                  <Text>Value</Text>
                </Badge>
                <Badge
                  color={color}
                  onPress={() => console.log("onPress")}
                  onClose={() => console.log("onClose")}
                >
                  <Label>Scope</Label>
                  <Text>Value</Text>
                </Badge>
                <Badge isDisabled color={color}>
                  <Label>Scope</Label>
                  <Text>Value</Text>
                </Badge>
              </Flex>
            );

            return (
              <ColumnLayout l={[1, 11]} key={color}>
                <Flex paddingTop={isAlphaColor(color) ? "m" : undefined}>
                  <Text>
                    {firstLetterToUppercase(color.replace("gradient-", ""))}
                  </Text>
                </Flex>
                {isAlphaColor(color) ? (
                  <AccentBox
                    backgroundColor={alphaColorAccentBoxBackground(color)}
                  >
                    {badges}
                  </AccentBox>
                ) : (
                  <Flex paddingInline="m">{badges}</Flex>
                )}
              </ColumnLayout>
            );
          })}
        </Flex>,
      );

      await testScreenshot(name);
    },
  );

testBadgeColors("Badge colors", colors);
testBadgeColors("Badge gradients", gradients);

test.each(testEnvironments)(
  "Badge edge cases (%s)",
  async ({
    testScreenshot,
    render,
    components: { Badge, AlertBadge, Label, Text, Flex },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        <Text elementType="p">
          Running text with a <Badge color="blue">Badge</Badge> and an{" "}
          <AlertBadge status="warning">AlertBadge</AlertBadge> on its line.
        </Text>
        <Badge>
          <Label>Scope</Label>
          <Text>
            A long time ago in a galaxy far, far away, the Rebel Alliance struck
            a decisive blow against the Galactic Empire. Rebel spies managed to
            steal secret plans to the Empire's ultimate weapon, the Death Star,
            an armored space station.
          </Text>
        </Badge>
        <Badge>
          <Label>
            A long time ago in a galaxy far, far away, the Rebel Alliance struck
            a decisive blow against the Galactic Empire. Rebel spies managed to
            steal secret plans to the Empire's ultimate weapon, the Death Star,
            an armored space station.
          </Label>
          <Text>Value</Text>
        </Badge>
        <Badge>
          A long time ago in a galaxy far, far away, the Rebel Alliance struck a
          decisive blow against the Galactic Empire. Rebel spies managed to
          steal secret plans to the Empire's ultimate weapon, the Death Star, an
          armored space station.
        </Badge>
      </Flex>,
    );

    await testScreenshot("Badge edge cases");
  },
);
