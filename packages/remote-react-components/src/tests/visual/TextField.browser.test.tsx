import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import {
  alphaColors,
  isAlphaColor,
} from "@mittwald/flow-react-components/internal";
import { firstLetterToUppercase } from "@/tests/lib/firstLetterToUppercase";

test.each(testEnvironments)(
  "TextField states (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      Flex,
      TextField,
      Label,
      FieldError,
      FieldDescription,
      ContextualHelpTrigger,
      ContextualHelp,
      Button,
      IconStar,
    },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        <TextField isRequired>
          <Label>
            Default
            <ContextualHelpTrigger>
              <Button />
              <ContextualHelp />
            </ContextualHelpTrigger>
          </Label>
          <FieldDescription>FieldDescription</FieldDescription>
        </TextField>
        <TextField showCharacterCount>
          <Label>With character count</Label>
        </TextField>
        <TextField isInvalid>
          <Label>Invalid</Label>
          <FieldError>FieldError</FieldError>
        </TextField>
        <TextField isReadOnly>
          <Label>Readonly</Label>
        </TextField>
        <TextField isDisabled>
          <Label>Disabled</Label>
          <FieldDescription>FieldDescription</FieldDescription>
        </TextField>
        <TextField type="password">
          <Label>Password</Label>
        </TextField>
        <TextField>
          <Label>CustomButton</Label>
          <Button aria-label="Custom">
            <IconStar />
          </Button>
        </TextField>
      </Flex>,
    );

    await testScreenshot("TextField states");
  },
);

test.each(testEnvironments)(
  "TextField interaction (%s)",
  async ({ testScreenshot, render, components: { TextField, Label } }) => {
    await render(
      <TextField>
        <Label>Label</Label>
      </TextField>,
    );

    const input = page.getByLocator("input");

    await userEvent.type(input, "asdf");

    await testScreenshot("TextField - text entered");
  },
);

test.each(testEnvironments)(
  "TextField edge cases (%s)",
  async ({
    testScreenshot,
    render,
    components: { Flex, TextField, Label, Button, IconStar },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        <TextField value="A long time ago in a galaxy far, far away, the Rebel Alliance struck a decisive blow against the Galactic Empire. Rebel spies stole the secret plans to the Death Star weapon.">
          <Label>Default</Label>
        </TextField>
        <TextField
          type="password"
          value="A long time ago in a galaxy far, far away, the Rebel Alliance struck a decisive blow against the Galactic Empire. Rebel spies stole the secret plans to the Death Star weapon."
        >
          <Label>Password</Label>
        </TextField>
        <TextField value="A long time ago in a galaxy far, far away, the Rebel Alliance struck a decisive blow against the Galactic Empire. Rebel spies stole the secret plans to the Death Star weapon.">
          <Label>CustomButton</Label>
          <Button aria-label="Custom">
            <IconStar />
          </Button>
        </TextField>
      </Flex>,
    );

    await testScreenshot("TextField edge cases");
  },
);

const colors = ["default", ...alphaColors] as const;

test.skipIf(crossVersion({ below: "1.10.0-next.2" })).each(testEnvironments)(
  "TextField colors (%s)",
  async ({
    testScreenshot,
    render,
    components: { ColumnLayout, Flex, Wrap, AccentBox, TextField, Label },
  }) => {
    await render(
      <ColumnLayout s={[1, 1]} m={[1, 1, 1]} l={[1, 1, 1]}>
        {colors.map((color) => (
          <Wrap if={isAlphaColor(color)} key={color}>
            <AccentBox backgroundColor={alphaColorAccentBoxBackground(color)}>
              <Flex direction="column" gap="m">
                <TextField color={color} defaultValue="Value">
                  <Label>{firstLetterToUppercase(color)}</Label>
                </TextField>
                <TextField color={color} placeholder="Placeholder">
                  <Label>Placeholder</Label>
                </TextField>
              </Flex>
            </AccentBox>
          </Wrap>
        ))}
      </ColumnLayout>,
    );

    await testScreenshot("TextField colors");
  },
);
