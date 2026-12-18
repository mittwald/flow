import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { alphaColorSurfaces } from "@/tests/lib/alphaColorSurfaces";
import { surfaceColorsSince } from "@/tests/lib/surfaceColorsSince";
import { test } from "vitest";
import { page } from "vitest/browser";

test.each(testEnvironments)(
  "Switch (%s)",
  async ({ testScreenshot, render, components }) => {
    const { Flex, Switch, Label } = components;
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

test.skipIf(crossVersion({ below: surfaceColorsSince })).each(testEnvironments)(
  "Switch colors (%s)",
  async ({ testScreenshot, render, components }) => {
    const { Flex, Label, Switch } = components;
    await render(
      alphaColorSurfaces(components, () => (
        <Flex direction="column" gap="s">
          <Switch>
            <Label>Default</Label>
          </Switch>
          <Switch defaultSelected>
            <Label>Selected</Label>
          </Switch>
          <Switch isDisabled>
            <Label>Disabled</Label>
          </Switch>
        </Flex>
      )),
    );

    await testScreenshot("Switch colors");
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
