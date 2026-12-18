import type { Meta, StoryObj } from "@storybook/react";
import { ContentColorScope } from "@/components/ContentColorScope";
import { Section } from "@/components/Section";
import { Heading } from "@/components/Heading";
import { Text } from "@/components/Text";
import { Link } from "@/components/Link";
import { Button } from "@/components/Button";
import { Badge } from "@/components/Badge";
import { ActionGroup } from "@/components/ActionGroup";
import { dummyText } from "@/lib/dev/dummyText";
import { StoryBackground } from "@/lib/dev/StoryBackground";
import { alphaColors } from "@/lib/types/props";

const meta: Meta<typeof ContentColorScope> = {
  title: "Utilities/ContentColorScope",
  component: ContentColorScope,
  args: { color: "light" },
  argTypes: {
    color: {
      control: "inline-radio",
      options: alphaColors,
    },
  },
  render: (props, context) => (
    <StoryBackground color={props.color} theme={context.globals.theme}>
      <ContentColorScope {...props}>
        <Section>
          <Heading>
            Content color <Badge>Badge</Badge>
          </Heading>
          <Text>{dummyText.short}</Text>
          <Link href="#">Link</Link>
          <ActionGroup>
            <Button color="secondary" variant="soft">
              Secondary
            </Button>
            <Button color="danger">Explicit color</Button>
          </ActionGroup>
        </Section>
      </ContentColorScope>
    </StoryBackground>
  ),
};
export default meta;

type Story = StoryObj<typeof ContentColorScope>;

export const Default: Story = {};
