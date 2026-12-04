import { test } from "vitest";
import { userEvent } from "vitest/browser";
import { waitForFocusInTheScenario } from "@/tests/lib/scenarioFocus";
import { testEnvironments } from "@/tests/lib/environments";
import { firstLetterToUppercase } from "@/tests/lib/firstLetterToUppercase";
import gopher from "@/tests/assets/gopher.webp";

const backgroundColors = [
  "neutral",
  "blue",
  "navy",
  "lilac",
  "sage",
  "salmon",
  "gradient-navy",
  "gradient-sage",
  "gradient-lilac",
  "gradient-salmon",
] as const;

test.each(testEnvironments)(
  "AccentBox colors (%s)",
  async ({
    testScreenshot,
    render,
    components: { ColumnLayout, AccentBox, Section, Heading, Text, Link },
  }) => {
    // Three columns: ten boxes in one or two columns outgrow the screenshot
    await render(
      <ColumnLayout l={[1, 1, 1]}>
        {backgroundColors.map((backgroundColor) => (
          <AccentBox key={backgroundColor} backgroundColor={backgroundColor}>
            <Section>
              <Heading>{firstLetterToUppercase(backgroundColor)}</Heading>
              <Text>Text</Text>
              <Link>Link</Link>
            </Section>
          </AccentBox>
        ))}
      </ColumnLayout>,
    );

    await testScreenshot("AccentBox colors");
  },
);

test.each(testEnvironments)(
  "AccentBox content (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      ColumnLayout,
      AccentBox,
      Section,
      Heading,
      Content,
      Text,
      InlineCode,
      Badge,
      CopyButton,
      ActionGroup,
      Button,
    },
  }) => {
    await render(
      <ColumnLayout l={[1, 1, 1]}>
        <AccentBox>
          <Section>
            <Heading>
              Heading
              <Badge>Badge</Badge>
            </Heading>
            <Content>
              <Text>
                Text with <InlineCode>InlineCode</InlineCode>
              </Text>
            </Content>
            <Badge>Badge</Badge>
            <CopyButton text="InlineCode" />
            <ActionGroup>
              <Button color="secondary" variant="soft">
                Secondary
              </Button>
              <Button>Primary</Button>
            </ActionGroup>
          </Section>
        </AccentBox>
      </ColumnLayout>,
    );

    await testScreenshot("AccentBox content");
  },
);

test.each(testEnvironments)(
  "AccentBox edge cases (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      AccentBox,
      Section,
      Heading,
      Text,
      Link,
      LayoutCard,
      ColumnLayout,
    },
  }) => {
    await render(
      <ColumnLayout l={[1, 1]}>
        <LayoutCard>
          <AccentBox>
            <Section>
              <Heading>In LayoutCard</Heading>
              <Text>Text</Text>
              <Link>Link</Link>
            </Section>
          </AccentBox>
        </LayoutCard>
        <Link>
          <AccentBox>
            <Section>
              <Heading>With Link</Heading>
              <Text>Text</Text>
              <Link>Link</Link>
            </Section>
          </AccentBox>
        </Link>
        <Link target="_blank">
          <LayoutCard>
            <AccentBox>
              <Section>
                <Heading>With Link in LayoutCard</Heading>
                <Text>Text</Text>
                <Link>Link</Link>
              </Section>
            </AccentBox>
          </LayoutCard>
        </Link>
        <AccentBox backgroundColor="#a5e86b" color="dark-static">
          <Section>
            <Heading>Custom color</Heading>
            <Text>Text</Text>
            <Link>Link</Link>
          </Section>
        </AccentBox>
        <AccentBox
          backgroundImage={gopher}
          color="light-static"
          aspectRatio={2}
        >
          <Section>
            <Heading>Background image</Heading>
            <Text>Text</Text>
            <Link>Link</Link>
          </Section>
        </AccentBox>
      </ColumnLayout>,
    );

    await testScreenshot("AccentBox edge cases");
  },
);

test.each(testEnvironments)(
  "AccentBox action (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      AccentBox,
      Section,
      Heading,
      Text,
      Link,
      Button,
      ColumnLayout,
    },
  }) => {
    await render(
      <ColumnLayout columnGap="xl">
        <AccentBox backgroundColor="blue">
          <Section>
            <Heading>Focused link action</Heading>
            <Text>Text</Text>
            <Link slot="action" href="#">
              Link
            </Link>
          </Section>
        </AccentBox>
        <AccentBox backgroundColor="gradient-navy">
          <Section>
            <Heading>Button action</Heading>
            <Text>Text</Text>
            <Button slot="action">Button</Button>
            <Link>Nested link</Link>
          </Section>
        </AccentBox>
      </ColumnLayout>,
    );

    await userEvent.keyboard("{tab}");
    await waitForFocusInTheScenario();

    await testScreenshot("AccentBox action");
  },
);

test.each(testEnvironments)(
  "AccentBox content color (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      AccentBox,
      ColumnLayout,
      Section,
      Heading,
      Text,
      Link,
      Content,
      LabeledValue,
      Label,
      TextField,
      FieldDescription,
      Markdown,
      Breadcrumb,
      ActionGroup,
      Button,
      Kbd,
      Checkbox,
      RadioGroup,
      Radio,
      Slider,
      ProgressBar,
      BigNumber,
      IconStar,
      Rating,
      AlertIcon,
      Switch,
      AlertText,
      Navigation,
      DonutChart,
      NumberField,
      Alert,
    },
  }) => {
    await render(
      <AccentBox backgroundColor="#e3ddf5" color="dark-static">
        <ColumnLayout l={[1, 1, 1, 1]}>
          <Section>
            <Heading>Heading</Heading>
            <Content>
              <Text>Text in Content</Text>
            </Content>
            <Link>Link</Link>
            <Markdown>{"**Markdown** with `code`"}</Markdown>
            <Breadcrumb>
              <Link href="#">Breadcrumb</Link>
              <Link href="#">Current</Link>
            </Breadcrumb>
            <Kbd keys={["mod", "k"]}>mod + k</Kbd>
            <IconStar />
            <AlertIcon status="warning" />
            <BigNumber>
              <Text>69%</Text>
              <Text>BigNumber</Text>
            </BigNumber>
          </Section>
          <Section>
            <LabeledValue>
              <Label>LabeledValue</Label>
              <Content>Value</Content>
            </LabeledValue>
            <TextField>
              <Label>TextField</Label>
              <FieldDescription>FieldDescription</FieldDescription>
            </TextField>
            <Checkbox>Checkbox</Checkbox>
            <RadioGroup defaultValue="a">
              <Label>RadioGroup</Label>
              <Radio value="a">Selected</Radio>
              <Radio value="b">Radio</Radio>
            </RadioGroup>
          </Section>
          <Section>
            <Slider defaultValue={20}>
              <Label>Slider</Label>
            </Slider>
            <ProgressBar value={50}>
              <Label>ProgressBar</Label>
            </ProgressBar>
            <Rating defaultValue={3} aria-label="Rating" />
            <ActionGroup>
              <Button variant="plain">Plain</Button>
              <Button variant="outline" color="danger">
                Outline danger
              </Button>
            </ActionGroup>
          </Section>
          <Section>
            <Switch>
              <Label>Switch</Label>
            </Switch>
            <AlertText status="danger">AlertText</AlertText>
            <Navigation aria-label="Navigation">
              <Link href="#">Navigation</Link>
              <Link href="#" aria-current="page">
                Current
              </Link>
            </Navigation>
            <DonutChart aria-label="DonutChart" value={30} />
            <NumberField>
              <Label>NumberField</Label>
            </NumberField>
            <Alert status="info">
              <Heading>Alert</Heading>
            </Alert>
          </Section>
        </ColumnLayout>
      </AccentBox>,
    );

    await testScreenshot("AccentBox content color");
  },
);
