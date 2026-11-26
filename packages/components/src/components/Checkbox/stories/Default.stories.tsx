import type { Meta, StoryObj } from "@storybook/react";
import { Checkbox } from "../index";
import { action } from "storybook/actions";
import { FieldError } from "@/components/FieldError";
import { StoryBackground } from "@/lib/dev/StoryBackground";
import { alphaColors } from "@/lib/types/props";

const meta: Meta<typeof Checkbox> = {
  title: "Form Controls/Checkbox",
  component: Checkbox,
  args: {
    onChange: action("onChange"),
    isDisabled: false,
    isReadOnly: false,
    isIndeterminate: false,
    color: "default",
  },
  argTypes: {
    color: { control: "inline-radio", options: ["default", ...alphaColors] },
  },
  parameters: {
    controls: { exclude: ["onChange"] },
  },
  render: (props, context) => (
    <StoryBackground color={props.color} theme={context.globals.theme}>
      <Checkbox {...props}>Join the Rebel Alliance</Checkbox>
    </StoryBackground>
  ),
};

export default meta;

type Story = StoryObj<typeof Checkbox>;

export const Default: Story = {};

export const WithFieldError: Story = {
  render: (props) => (
    <Checkbox {...props} isInvalid>
      Join the Rebel Alliance
      <FieldError>Please join to continue</FieldError>
    </Checkbox>
  ),
};
