import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { test } from "vitest";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import { firstLetterToUppercase } from "@/tests/lib/firstLetterToUppercase";
import {
  alphaColors,
  isAlphaColor,
} from "@mittwald/flow-react-components/internal";

test.each(testEnvironments)(
  "FileDropZone states (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      Flex,
      FileDropZone,
      IconUpload,
      Heading,
      Text,
      FileField,
      Button,
    },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        <FileDropZone>
          <IconUpload />
          <Heading>Default</Heading>
          <FileField name="file">
            <Button>Select file</Button>
          </FileField>
        </FileDropZone>
        <FileDropZone isDisabled>
          <IconUpload />
          <Heading>Disabled</Heading>
          {/* Emphasis in a disabled drop zone stays disabled */}
          <Text>
            max. <strong>10 MB</strong>
          </Text>
          <FileField name="file">
            <Button>Select file</Button>
          </FileField>
        </FileDropZone>
      </Flex>,
    );

    await testScreenshot("FileDropZone states");
  },
);

// The error renders below the drop zone, like in every other field.
test.each(testEnvironments)(
  "FileDropZone with FieldError (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      FileDropZone,
      IconUpload,
      Heading,
      FileField,
      Button,
      FieldError,
    },
  }) => {
    await render(
      <FileDropZone>
        <IconUpload />
        <Heading>Upload certificate</Heading>
        <FileField name="file">
          <Button>Select file</Button>
        </FileField>
        <FieldError>The file is too large</FieldError>
      </FileDropZone>,
    );

    await testScreenshot("FileDropZone with FieldError");
  },
);

test.skipIf(crossVersion({ below: "1.10.0-next.2" })).each(testEnvironments)(
  "FileDropZone colors (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      ColumnLayout,
      Wrap,
      AccentBox,
      FileDropZone,
      IconUpload,
      Heading,
      Text,
      FileField,
      Button,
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
              <FileDropZone>
                <IconUpload />
                <Heading>{firstLetterToUppercase(color)}</Heading>
                <Text>
                  max. <strong>10 MB</strong>
                </Text>
                <FileField name="file">
                  <Button>Select file</Button>
                </FileField>
              </FileDropZone>
            </AccentBox>
          </Wrap>
        ))}
      </ColumnLayout>,
    );

    await testScreenshot("FileDropZone colors");
  },
);
