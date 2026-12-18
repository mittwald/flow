import type { Meta, StoryObj } from "@storybook/react";
import { CounterBadge } from "@/components/CounterBadge";
import Button from "@/components/Button";
import { IconNotification } from "@/components/Icon/components/icons";
import { alphaColors } from "@/lib/types/props";
import { StoryBackground } from "@/lib/dev/StoryBackground";

const meta: Meta<typeof CounterBadge> = {
  title: "Status/CounterBadge",
  component: CounterBadge,
  args: { count: 5, color: "default" },
  argTypes: {
    color: { control: "inline-radio", options: ["default", ...alphaColors] },
  },
  parameters: {
    controls: { exclude: ["elementType", "tunnelId", "render"] },
  },
  decorators: [
    (Story, context) => (
      <StoryBackground color={context.args.color} theme={context.globals.theme}>
        <Story />
      </StoryBackground>
    ),
  ],
  render: (props) => <CounterBadge {...props} />,
};
export default meta;

type Story = StoryObj<typeof CounterBadge>;

export const Default: Story = {};

export const WithoutContent: Story = {
  parameters: {
    controls: { disable: true },
  },
  args: { count: undefined },
};

export const WithHighNumber: Story = {
  args: { count: 120 },
};

export const WithButton: Story = {
  render: (props) => (
    <Button aria-label={`Notifications: ${props.count}`}>
      <IconNotification />
      <CounterBadge {...props}></CounterBadge>
    </Button>
  ),
};
