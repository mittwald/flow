import type { Meta, StoryObj } from "@storybook/react";
import { Checkbox } from "../index";
import { action } from "storybook/actions";
import { FieldError } from "@/components/FieldError";
import { alphaColors } from "@/lib/types/props";
import { StoryBackground } from "@/lib/dev/StoryBackground";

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
  decorators: [
    (Story, context) => (
      <StoryBackground color={context.args.color} theme={context.globals.theme}>
        <Story />
      </StoryBackground>
    ),
  ],
  render: (props) => <Checkbox {...props}>Join the Rebel Alliance</Checkbox>,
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
