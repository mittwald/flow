import type { Meta, StoryObj } from "@storybook/react";
import Content from "../Content";
import Section from "@/components/Section";
import { StoryBackground } from "@/lib/dev/StoryBackground";
import { alphaColors } from "@/lib/types/props";

const meta: Meta<typeof Content> = {
  title: "Content/Content",
  component: Content,
  argTypes: {
    color: { control: "inline-radio", options: ["default", ...alphaColors] },
  },
  args: { color: "default" },
  parameters: {
    controls: { include: ["color"] },
  },
  render: (props, context) => (
    <StoryBackground color={props.color} theme={context.globals.theme}>
      <Section>
        <Content {...props}>
          Content is a wrapper without any styling. By default it is rendered as
          a div.
        </Content>
      </Section>
    </StoryBackground>
  ),
};
export default meta;

type Story = StoryObj<typeof Content>;

export const Default: Story = {};
