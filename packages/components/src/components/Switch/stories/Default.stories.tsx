import type { Meta, StoryObj } from "@storybook/react";
import { Switch } from "../index";
import { action } from "storybook/actions";
import { Label } from "@/components/Label";
import { FieldError } from "@/components/FieldError";
import { alphaColors } from "@/lib/types/props";
import { StoryBackground } from "@/lib/dev/StoryBackground";

const meta: Meta<typeof Switch> = {
  title: "Form Controls/Switch",
  component: Switch,
  args: {
    onChange: action("onChange"),
    labelPosition: "trailing",
    isDisabled: false,
    isReadOnly: false,
    color: "default",
  },
  parameters: {
    controls: { exclude: ["onChange"] },
  },
  argTypes: {
    labelPosition: {
      control: "inline-radio",
      options: ["trailing", "leading"],
    },
    color: { control: "inline-radio", options: ["default", ...alphaColors] },
  },
  decorators: [
    (Story, context) => (
      <StoryBackground color={context.args.color} theme={context.globals.theme}>
        <Story />
      </StoryBackground>
    ),
  ],
  render: (props) => (
    <Switch {...props}>
      <Label>Hyperdrive</Label>
    </Switch>
  ),
};

export default meta;

type Story = StoryObj<typeof Switch>;

export const Default: Story = {};

// Switch has no invalid state – a FieldError with a message shows the error.
export const WithFieldError: Story = {
  render: (props) => (
    <Switch {...props}>
      <Label>Hyperdrive</Label>
      <FieldError>Engage the hyperdrive to continue</FieldError>
    </Switch>
  ),
};
