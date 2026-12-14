import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { useState } from "react";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import { firstLetterToUppercase } from "@/tests/lib/firstLetterToUppercase";
import {
  alphaColors,
  isAlphaColor,
} from "@mittwald/flow-react-components/internal";

test.each(testEnvironments)(
  "FileField states (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      Flex,
      Label,
      FileField,
      Button,
      FieldDescription,
      FieldError,
    },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        <FileField name="file">
          <Label>Default</Label>
          <Button>Select file</Button>
          <FieldDescription>FieldDescription</FieldDescription>
        </FileField>
        <FileField name="file" isInvalid>
          <Label>Invalid</Label>
          <Button>Select file</Button>
          <FieldError>FieldError</FieldError>
        </FileField>
        <FileField name="file" isDisabled>
          <Label>Disabled</Label>
          <Button>Select file</Button>
          <FieldDescription>FieldDescription</FieldDescription>
        </FileField>
        <FileField name="file" isReadOnly>
          <Label>Readonly</Label>
          <Button>Select file</Button>
        </FileField>
      </Flex>,
    );

    await testScreenshot("FileField states");
  },
);

test.each(testEnvironments)(
  "FileField upload one (%s)",
  async ({
    testScreenshot,
    render,
    components: { Text, FileField, Section, Button },
  }) => {
    function Wrapper() {
      const [files, setFiles] = useState<FileList | null>(null);
      const file = files?.[0];

      return (
        <Section>
          <FileField data-testid="field" onChange={setFiles}>
            <Button>Select file</Button>
          </FileField>
          <Text>{file?.name}</Text>
        </Section>
      );
    }

    await render(<Wrapper />);

    const field = page.getByTestId("field");
    await userEvent.upload(field, "src/tests/assets/gopher.webp");

    await testScreenshot("FileField upload one - uploaded ");
  },
);

test.each(testEnvironments)(
  "FileField upload multiple (%s)",
  async ({
    testScreenshot,
    render,
    components: { Text, FileField, Section, Button },
  }) => {
    function Wrapper() {
      const [files, setFiles] = useState<FileList | null>(null);
      const file = files?.[0];
      const secondFile = files?.[1];

      return (
        <Section>
          <FileField multiple data-testid="field" onChange={setFiles}>
            <Button>Select file</Button>
          </FileField>
          <Text>
            {file?.name} {secondFile?.name}
          </Text>
        </Section>
      );
    }

    await render(<Wrapper />);

    const field = page.getByTestId("field");
    await userEvent.upload(field, [
      "src/tests/assets/gopher.webp",
      "src/tests/assets/gopher.webp",
    ]);

    await testScreenshot("FileField upload multiple - uploaded");
  },
);

test.skipIf(crossVersion({ below: "1.10.0-next.2" })).each(testEnvironments)(
  "FileField colors (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      ColumnLayout,
      Wrap,
      AccentBox,
      FileField,
      Label,
      Button,
      FieldDescription,
    },
  }) => {
    await render(
      <ColumnLayout s={[1, 1]} m={[1, 1, 1]} l={[1, 1, 1]}>
        {(["default", ...alphaColors] as const).map((color) => (
          <Wrap if={isAlphaColor(color)} key={color}>
            <AccentBox
              color={color}
              backgroundColor={alphaColorAccentBoxBackground(color)}
            >
              <FileField name="file">
                <Label>{firstLetterToUppercase(color)}</Label>
                <Button>Select file</Button>
                <FieldDescription>Description</FieldDescription>
              </FileField>
            </AccentBox>
          </Wrap>
        ))}
      </ColumnLayout>,
    );

    await testScreenshot("FileField colors");
  },
);
