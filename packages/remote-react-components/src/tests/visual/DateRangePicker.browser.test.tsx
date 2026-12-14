import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { waitForFocusInTheScenario } from "@/tests/lib/scenarioFocus";
import { test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { CalendarDate } from "@internationalized/date";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import {
  alphaColors,
  isAlphaColor,
} from "@mittwald/flow-react-components/internal";
import { firstLetterToUppercase } from "@/tests/lib/firstLetterToUppercase";

test.each(testEnvironments)(
  "DateRangePicker states (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      Flex,
      ColumnLayout,
      DateRangePicker,
      Label,
      FieldError,
      FieldDescription,
    },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        <DateRangePicker>
          <Label>Default</Label>
          <FieldDescription>FieldDescription</FieldDescription>
        </DateRangePicker>
        <DateRangePicker isInvalid>
          <Label>Invalid</Label>
          <FieldError>FieldError</FieldError>
        </DateRangePicker>
        <DateRangePicker isReadOnly>
          <Label>Readonly</Label>
        </DateRangePicker>
        <DateRangePicker isDisabled>
          <Label>Disabled</Label>
          <FieldDescription>FieldDescription</FieldDescription>
        </DateRangePicker>
        {/* Too narrow for both placeholders: the end date is clipped. */}
        <ColumnLayout m={[1, 1, 1, 1, 1, 1]}>
          <DateRangePicker>
            <Label>Narrow</Label>
          </DateRangePicker>
        </ColumnLayout>
      </Flex>,
    );

    await testScreenshot("DateRangePicker states");
  },
);

test.each(testEnvironments)(
  "DateRangePicker interaction (%s)",
  async ({
    testScreenshot,
    render,
    components: { DateRangePicker, Label },
  }) => {
    await render(
      <DateRangePicker>
        <Label>Label</Label>
      </DateRangePicker>,
    );

    vi.setSystemTime(new Date("2025-09-01T11:00:00Z"));

    const button = page.getByLocator("button");

    await button.click();
    await testScreenshot("DateRangePicker - calendar visible");

    await userEvent.keyboard("{enter}");
    await testScreenshot("DateRangePicker - start date selected");

    await userEvent.keyboard("{enter}");

    /*
     * The second Enter completes the range, which closes the calendar and lets
     * react-aria restore the focus to the field. The capture below shows that
     * focused field, so wait for the restore instead of racing it — see
     * `@/tests/lib/scenarioFocus`.
     */
    await waitForFocusInTheScenario();

    await testScreenshot("DateRangePicker - range selected");
  },
);

test.each(testEnvironments)(
  "DateRangePicker presets (%s)",
  async ({
    testScreenshot,
    render,
    components: { DateRangePicker, Label },
  }) => {
    await render(
      <DateRangePicker withDatePickerPresets>
        <Label>Label</Label>
      </DateRangePicker>,
    );

    vi.setSystemTime(new Date("2025-09-01T11:00:00Z"));

    const button = page.getByLocator("button");
    await button.click();
    await testScreenshot("DateRangePicker - presets");
  },
);

test.each(testEnvironments)(
  "DateRangePicker customPresets (%s)",
  async ({
    testScreenshot,
    render,
    components: { DateRangePicker, Label },
  }) => {
    await render(
      <DateRangePicker
        withDatePickerPresets={[
          {
            start: new CalendarDate(2025, 1, 1),
            end: new CalendarDate(2025, 1, 1),
            label: "Custom Preset",
          },
        ]}
      >
        <Label>Label</Label>
      </DateRangePicker>,
    );

    vi.setSystemTime(new Date("2025-09-01T11:00:00Z"));

    const button = page.getByLocator("button");
    await button.click();
    await testScreenshot("DateRangePicker - customPresets");
  },
);

const colors = ["default", ...alphaColors] as const;

test.skipIf(crossVersion({ below: "1.10.0-next.2" })).each(testEnvironments)(
  "DateRangePicker colors (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      ColumnLayout,
      Flex,
      Wrap,
      AccentBox,
      DateRangePicker,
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
                <DateRangePicker
                  color={color}
                  defaultValue={{
                    start: new CalendarDate(2025, 1, 1),
                    end: new CalendarDate(2025, 1, 31),
                  }}
                >
                  <Label>{firstLetterToUppercase(color)}</Label>
                  <FieldDescription>Description</FieldDescription>
                </DateRangePicker>
                <DateRangePicker color={color}>
                  <Label>Empty</Label>
                </DateRangePicker>
              </Flex>
            </AccentBox>
          </Wrap>
        ))}
      </ColumnLayout>,
    );

    await testScreenshot("DateRangePicker colors");
  },
);
