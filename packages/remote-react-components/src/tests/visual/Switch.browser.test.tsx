import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { test } from "vitest";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import {
  alphaColors,
  isAlphaColor,
} from "@mittwald/flow-react-components/internal";
import { firstLetterToUppercase } from "@/tests/lib/firstLetterToUppercase";
import { page } from "vitest/browser";

test.each(testEnvironments)(
  "Switch (%s)",
  async ({ testScreenshot, render, components: { Flex, Switch, Label } }) => {
    await render(
      <Flex direction="column" gap="m">
        <Switch>
          <Label>Default</Label>
        </Switch>
        <Switch defaultSelected>
          <Label>Selected</Label>
        </Switch>
        <Switch isReadOnly>
          <Label>Readonly</Label>
        </Switch>
        <Switch isDisabled>
          <Label>Disabled</Label>
        </Switch>
        <Switch isDisabled defaultSelected>
          <Label>Disabled selected</Label>
        </Switch>
        <Switch labelPosition="leading">
          <Label>Label leading</Label>
        </Switch>
        <Switch>
          <Label>
            A long time ago in a galaxy far, far away, the Rebel Alliance struck
            a decisive blow against the Galactic Empire. Rebel spies managed to
            steal secret plans to the Empire's ultimate weapon, the Death Star,
            hidden on Scarif.
          </Label>
        </Switch>
      </Flex>,
    );

    await testScreenshot("Switch");
  },
);

test.each(testEnvironments)(
  "Switch interaction (%s)",
  async ({ testScreenshot, render, components: { Switch, Label } }) => {
    await render(
      <Switch data-testid="trigger">
        <Label>Label</Label>
      </Switch>,
    );

    const trigger = page.getByTestId("trigger");

    await trigger.click();

    await testScreenshot("Switch interaction - selected");
  },
);

const colors = ["default", ...alphaColors] as const;

// The color prop ships after 1.9.0-next.1.
test.skipIf(crossVersion({ below: "1.9.0-next.2" })).each(testEnvironments)(
  "Switch colors (%s)",
  async ({
    testScreenshot,
    render,
    components: { Flex, Wrap, AccentBox, Switch, Label },
  }) => {
    await render(
      <Flex gap="m">
        {colors.map((color) => (
          <Wrap if={isAlphaColor(color)} key={color}>
            <AccentBox backgroundColor={alphaColorAccentBoxBackground(color)}>
              <Flex direction="column" gap="m">
                <Switch color={color}>
                  <Label>{firstLetterToUppercase(color)}</Label>
                </Switch>
                <Switch color={color} defaultSelected>
                  <Label>Selected</Label>
                </Switch>
              </Flex>
            </AccentBox>
          </Wrap>
        ))}
      </Flex>,
    );

    await testScreenshot("Switch colors");
  },
);
