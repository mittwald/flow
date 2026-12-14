import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { test } from "vitest";
import { Time } from "@internationalized/date";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import {
  alphaColors,
  isAlphaColor,
} from "@mittwald/flow-react-components/internal";
import { firstLetterToUppercase } from "@/tests/lib/firstLetterToUppercase";

test.each(testEnvironments)(
  "TimeField states (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      Flex,
      TimeField,
      Label,
      FieldError,
      FieldDescription,
      ContextualHelpTrigger,
      ContextualHelp,
      Button,
    },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        <TimeField isRequired defaultValue={new Time(11, 45)}>
          <Label>
            Default
            <ContextualHelpTrigger>
              <Button />
              <ContextualHelp />
            </ContextualHelpTrigger>
          </Label>
          <FieldDescription>FieldDescription</FieldDescription>
        </TimeField>
        <TimeField isInvalid>
          <Label>Invalid</Label>
          <FieldError>FieldError</FieldError>
        </TimeField>
        <TimeField isReadOnly>
          <Label>Readonly</Label>
        </TimeField>
        <TimeField isDisabled>
          <Label>Disabled</Label>
          <FieldDescription>FieldDescription</FieldDescription>
        </TimeField>
        <TimeField granularity="hour">
          <Label>Hour only</Label>
        </TimeField>
      </Flex>,
    );

    await testScreenshot("TimeField states");
  },
);

const colors = ["default", ...alphaColors] as const;

test.skipIf(crossVersion({ below: "1.10.0-next.2" })).each(testEnvironments)(
  "TimeField colors (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      ColumnLayout,
      Flex,
      Wrap,
      AccentBox,
      TimeField,
      Label,
      FieldDescription,
    },
  }) => {
    await render(
      <ColumnLayout s={[1, 1]} m={[1, 1, 1]} l={[1, 1, 1]}>
        {colors.map((color) => (
          <Wrap if={isAlphaColor(color)} key={color}>
            <AccentBox backgroundColor={alphaColorAccentBoxBackground(color)}>
              <Flex direction="column" gap="m">
                <TimeField color={color} defaultValue={new Time(11, 45)}>
                  <Label>{firstLetterToUppercase(color)}</Label>
                  <FieldDescription>Description</FieldDescription>
                </TimeField>
                <TimeField color={color}>
                  <Label>Empty</Label>
                </TimeField>
              </Flex>
            </AccentBox>
          </Wrap>
        ))}
      </ColumnLayout>,
    );

    await testScreenshot("TimeField colors");
  },
);
