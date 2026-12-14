import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import {
  alphaColors,
  isAlphaColor,
} from "@mittwald/flow-react-components/internal";
import { firstLetterToUppercase } from "@/tests/lib/firstLetterToUppercase";

test.each(testEnvironments)(
  "PasswordCreationField (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      Flex,
      PasswordCreationField,
      Label,
      FieldError,
      IconStar,
      Button,
      ColumnLayout,
    },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        <PasswordCreationField isRequired>
          <Label>Default</Label>
          <Button>
            <IconStar />
          </Button>
        </PasswordCreationField>
        <PasswordCreationField isInvalid>
          <Label>Invalid</Label>
          <FieldError>FieldError</FieldError>
        </PasswordCreationField>
        <PasswordCreationField isReadOnly>
          <Label>Readonly</Label>
        </PasswordCreationField>
        <PasswordCreationField isDisabled>
          <Label>Disabled</Label>
        </PasswordCreationField>
        <ColumnLayout l={[1, 1, 1, 1, 1]}>
          <PasswordCreationField isRequired>
            <Label>Default</Label>
          </PasswordCreationField>
        </ColumnLayout>
      </Flex>,
    );

    await testScreenshot("PasswordCreationField");
  },
);

test.each(testEnvironments)(
  "PasswordCreationField interaction (%s)",
  async ({
    testScreenshot,
    render,
    components: { PasswordCreationField, Label },
  }) => {
    await render(
      <PasswordCreationField>
        <Label>Label</Label>
      </PasswordCreationField>,
    );

    const input = page.getByLocator("input");

    await userEvent.type(input, "asdf");

    await testScreenshot(
      "PasswordCreationField interaction - password entered",
    );

    const showPassword = page.getByLocator('[aria-label="Show password"]');
    await showPassword.click();

    await testScreenshot(
      "PasswordCreationField interaction - show password clicked",
    );

    const generate = page.getByText("Generate");
    await generate.click();
    const hidePassword = page.getByLocator('[aria-label="Hide password"]');
    await hidePassword.click();

    await testScreenshot(
      "PasswordCreationField interaction - password generated",
    );

    const showInfo = page.getByLocator(
      '[aria-label="More information about your password requirements"]',
    );
    await showInfo.click();

    await testScreenshot(
      "PasswordCreationField interaction - show info clicked",
    );
  },
);

/*
 * An error from outside the policy (a server error) turns the bar danger like
 * the field, even for a password the policy rates strong.
 */
test.each(testEnvironments)(
  "PasswordCreationField invalid strong password (%s)",
  async ({
    testScreenshot,
    render,
    components: { PasswordCreationField, Label, FieldError },
  }) => {
    await render(
      <PasswordCreationField isInvalid defaultValue="Imperial-March-1977!">
        <Label>Password</Label>
        <FieldError>This password was already used</FieldError>
      </PasswordCreationField>,
    );

    // The policy rates the password asynchronously (about a second); until
    // then the bar shows a provisional width. Capture the final rating, not
    // the race.
    await expect
      .poll(
        () =>
          document
            .querySelector("[data-complexity-percentage]")
            ?.getAttribute("data-complexity-percentage"),
        { timeout: 10_000 },
      )
      .toBe("100");

    await testScreenshot("PasswordCreationField invalid strong password");
  },
);

const colors = ["default", ...alphaColors] as const;

test.skipIf(crossVersion({ below: "1.10.0-next.2" })).each(testEnvironments)(
  "PasswordCreationField colors (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      Flex,
      Wrap,
      AccentBox,
      PasswordCreationField,
      Label,
      FieldDescription,
    },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        {colors.map((color) => (
          <Wrap if={isAlphaColor(color)} key={color}>
            <AccentBox backgroundColor={alphaColorAccentBoxBackground(color)}>
              <Flex direction="column" gap="m">
                <PasswordCreationField color={color}>
                  <Label>{firstLetterToUppercase(color)}</Label>
                  <FieldDescription>Description</FieldDescription>
                </PasswordCreationField>
              </Flex>
            </AccentBox>
          </Wrap>
        ))}
      </Flex>,
    );

    await testScreenshot("PasswordCreationField colors");
  },
);
