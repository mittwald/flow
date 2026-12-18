import { describe, expect, test } from "vitest";
import contentColored, {
  contentColorPassed,
  neutralSurfaceColored,
} from "./contentColor";
import resolveDynamicProps from "./dynamicProps/resolveDynamicProps";

const colored = contentColored("dark");

describe("contentColored", () => {
  test("colors InlineCode", () => {
    expect(colored.InlineCode).toEqual({ color: "dark" });
  });

  test.each([
    [undefined, "dark"],
    ["neutral", "dark"],
    ["danger", "danger"],
  ] as const)("maps Badge color %s to %s", (color, expected) => {
    expect(
      resolveDynamicProps<"Badge">(colored.Badge ?? {}, { color }),
    ).toEqual({
      color: expected,
    });
  });

  test.each([
    [undefined, undefined, "dark"],
    ["secondary", undefined, "secondary"],
    ["secondary", "soft", "dark"],
    ["secondary", "plain", "secondary"],
    ["danger", "soft", "danger"],
  ] as const)(
    "maps Button color %s in variant %s to %s",
    (color, variant, expected) => {
      expect(
        resolveDynamicProps<"Button">(colored.Button ?? {}, { color, variant })
          .color,
      ).toBe(expected);
    },
  );

  test.each([
    [undefined, "dark"],
    ["secondary", "secondary"],
    ["danger", "danger"],
  ] as const)("maps CopyButton color %s to %s", (color, expected) => {
    expect(
      resolveDynamicProps<"CopyButton">(colored.CopyButton ?? {}, { color }),
    ).toEqual({ color: expected });
  });

  test("repeats the entries below Text", () => {
    const { Text, Markdown: ignoredMarkdown, ...entries } = colored;
    expect(Text).toEqual(entries);
  });

  test("repeats the entries and Text below Markdown", () => {
    const { Markdown, ...entries } = colored;
    expect(Markdown).toEqual(entries);
  });

  test("returns the same context for the same color", () => {
    expect(contentColored("dark")).toBe(colored);
    expect(contentColored("light")).not.toBe(colored);
  });
});

describe("contentColorPassed", () => {
  const passed = contentColorPassed("light");

  test("keeps the contentColored entries", () => {
    expect(passed.InlineCode).toBe(contentColored("light").InlineCode);
    expect(passed.Text).toBe(contentColored("light").Text);
  });

  test("colors the CounterBadge in a Button", () => {
    expect(passed.Button).toEqual({
      ...contentColored("light").Button,
      CounterBadge: { color: "light" },
    });
  });

  test.each([
    "Label",
    "LabeledValue",
    "Kbd",
    "Separator",
    "Rating",
    "ProgressBar",
    "DonutChart",
    "Checkbox",
    "RadioGroup",
    "Switch",
    "Slider",
    "TextField",
    "TextArea",
    "NumberField",
    "Select",
    "SearchField",
    "AlertText",
    "AlertIcon",
    "CounterBadge",
    "Accordion",
    "Navigation",
    "Tabs",
    "XAxis",
    "YAxis",
    "ChartGrid",
    "FieldDescription",
    "FieldError",
  ] as const)("colors %s", (component) => {
    expect(passed[component]).toEqual({ color: "light" });
  });

  test("is stable per color", () => {
    expect(contentColorPassed("light")).toBe(passed);
  });
});

describe("neutralSurfaceColored", () => {
  test.each([
    [undefined, undefined, undefined],
    ["secondary", "soft", "dark"],
    ["secondary", "plain", "secondary"],
    ["primary", "soft", "primary"],
  ] as const)(
    "maps Button color %s in variant %s to %s",
    (color, variant, expected) => {
      expect(
        resolveDynamicProps<"Button">(neutralSurfaceColored.Button ?? {}, {
          color,
          variant,
        }).color,
      ).toBe(expected);
    },
  );

  test.each([
    [undefined, "dark"],
    ["default", "dark"],
    ["light", "light"],
  ] as const)("maps InlineCode color %s to %s", (color, expected) => {
    expect(
      resolveDynamicProps<"InlineCode">(
        neutralSurfaceColored.InlineCode ?? {},
        {
          color,
        },
      ).color,
    ).toBe(expected);
  });

  test.each([
    [undefined, "dark"],
    ["neutral", "dark"],
    ["danger", "danger"],
  ] as const)("maps Badge color %s to %s", (color, expected) => {
    expect(
      resolveDynamicProps<"Badge">(neutralSurfaceColored.Badge ?? {}, { color })
        .color,
    ).toBe(expected);
  });
});
