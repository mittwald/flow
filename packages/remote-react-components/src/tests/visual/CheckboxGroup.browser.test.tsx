import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { test } from "vitest";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import {
  alphaColors,
  isAlphaColor,
} from "@mittwald/flow-react-components/internal";
import { firstLetterToUppercase } from "@/tests/lib/firstLetterToUppercase";

test.each(testEnvironments)(
  "CheckboxGroup (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      Flex,
      Checkbox,
      CheckboxGroup,
      Label,
      FieldError,
      CheckboxButton,
    },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        <CheckboxGroup>
          <Label>Default</Label>
          <Checkbox>Checkbox 1</Checkbox>
          <Checkbox>Checkbox 2</Checkbox>
        </CheckboxGroup>
        <CheckboxGroup isReadOnly>
          <Label>Readonly</Label>
          <Checkbox>Checkbox 1</Checkbox>
          <Checkbox>Checkbox 2</Checkbox>
        </CheckboxGroup>
        <CheckboxGroup isDisabled>
          <Label>Disabled</Label>
          <Checkbox>Checkbox 1</Checkbox>
          <Checkbox>Checkbox 2</Checkbox>
        </CheckboxGroup>
        <CheckboxGroup isInvalid>
          <Label>Invalid</Label>
          <Checkbox>Checkbox 1</Checkbox>
          <Checkbox>Checkbox 2</Checkbox>
          <FieldError>FieldError</FieldError>
        </CheckboxGroup>
        <CheckboxGroup>
          <Label>Buttons</Label>
          <CheckboxButton>CheckboxButton 1</CheckboxButton>
          <CheckboxButton>CheckboxButton 2</CheckboxButton>
        </CheckboxGroup>
        <CheckboxGroup l={[1, 1, 1]} m={[1, 1]}>
          <Label>ColumnLayout</Label>
          <Checkbox>Checkbox 1</Checkbox>
          <Checkbox>Checkbox 2</Checkbox>
        </CheckboxGroup>
      </Flex>,
    );

    await testScreenshot("CheckboxGroup");
  },
);

test.each(testEnvironments)(
  "CheckboxGroup with CheckboxButton cards (%s)",
  async ({
    testScreenshot,
    render,
    components: { Flex, CheckboxGroup, Label, CheckboxButton, Text, Content },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        <CheckboxGroup l={[1]} m={[1]} s={[1]}>
          <Label>Wider than their text</Label>
          <CheckboxButton value="a">
            <Text>Image builds</Text>
            <Content>Builds and pushes images.</Content>
          </CheckboxButton>
          <CheckboxButton value="b">
            <Text>Deployments</Text>
            <Content>Rolls out new versions.</Content>
          </CheckboxButton>
        </CheckboxGroup>
        <CheckboxGroup l={[1, 1]} m={[1, 1]} s={[1, 1]}>
          <Label>Uneven text in one row</Label>
          <CheckboxButton value="a">
            <Text>Image builds</Text>
            <Content>Builds and pushes images.</Content>
          </CheckboxButton>
          <CheckboxButton value="b">
            <Text>Deployments</Text>
            <Content>
              Rolls out new versions, waits for the health checks and rolls back
              automatically when a check fails.
            </Content>
          </CheckboxButton>
        </CheckboxGroup>
      </Flex>,
    );

    await testScreenshot("CheckboxGroup with CheckboxButton cards");
  },
);

const colors = ["default", ...alphaColors] as const;

test.skipIf(crossVersion({ below: "1.10.0-next.2" })).each(testEnvironments)(
  "CheckboxGroup colors (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      ColumnLayout,
      Flex,
      Wrap,
      AccentBox,
      CheckboxGroup,
      Label,
      FieldDescription,
      Checkbox,
    },
  }) => {
    await render(
      <ColumnLayout s={[1, 1]} m={[1, 1, 1]} l={[1, 1, 1]}>
        {colors.map((color) => (
          <Wrap if={isAlphaColor(color)} key={color}>
            <AccentBox backgroundColor={alphaColorAccentBoxBackground(color)}>
              <Flex direction="column" gap="m">
                <CheckboxGroup color={color} defaultValue={["1"]}>
                  <Label>{firstLetterToUppercase(color)}</Label>
                  <Checkbox value="1">Checkbox 1</Checkbox>
                  <Checkbox value="2">Checkbox 2</Checkbox>
                  <FieldDescription>Description</FieldDescription>
                </CheckboxGroup>
              </Flex>
            </AccentBox>
          </Wrap>
        ))}
      </ColumnLayout>,
    );

    await testScreenshot("CheckboxGroup colors");
  },
);
