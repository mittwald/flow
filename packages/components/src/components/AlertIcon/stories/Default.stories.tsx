import type { Meta, StoryObj } from "@storybook/react";
import AlertIcon from "../AlertIcon";
import { alphaColors, statusTypes } from "@/lib/types/props";
import { StoryBackground } from "@/lib/dev/StoryBackground";

const meta: Meta<typeof AlertIcon> = {
  title: "Status/AlertIcon",
  component: AlertIcon,
  argTypes: {
    size: {
      control: "inline-radio",
      options: ["s", "m", "l"],
    },
    status: {
      control: "inline-radio",
      options: statusTypes,
    },
    color: { control: "inline-radio", options: [undefined, ...alphaColors] },
  },
  args: {
    size: "m",
    status: "info",
  },
  decorators: [
    (Story, context) => (
      <StoryBackground color={context.args.color} theme={context.globals.theme}>
        <Story />
      </StoryBackground>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof AlertIcon>;

export const Default: Story = {};
