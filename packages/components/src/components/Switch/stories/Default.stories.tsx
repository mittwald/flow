import type { Meta, StoryObj } from "@storybook/react";
import { Switch } from "../index";
import { action } from "storybook/actions";
import { Label } from "@/components/Label";
import { FieldError } from "@/components/FieldError";
import { StoryBackground } from "@/lib/dev/StoryBackground";
import { alphaColors } from "@/lib/types/props";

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
    color: { control: "inline-radio", options: ["default", ...alphaColors] },
    labelPosition: {
      control: "inline-radio",
      options: ["trailing", "leading"],
    },
  },
  render: (props, context) => (
    <StoryBackground color={props.color} theme={context.globals.theme}>
      <Switch {...props}>
        <Label>Hyperdrive</Label>
      </Switch>
    </StoryBackground>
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
