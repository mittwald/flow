import type { Meta, StoryObj } from "@storybook/react";
import { TextArea } from "../index";
import { Label } from "@/components/Label";
import { action } from "storybook/actions";
import FieldDescription from "@/components/FieldDescription/FieldDescription";
import { FieldError } from "@/components/FieldError";
import { alphaColors } from "@/lib/types/props";
import { StoryBackground } from "@/lib/dev/StoryBackground";

const meta: Meta<typeof TextArea> = {
  title: "Form Controls/TextArea",
  component: TextArea,
  args: {
    isDisabled: false,
    isReadOnly: false,
    isRequired: false,
    color: "default",
    allowResize: false,
  },
  argTypes: {
    color: { control: "inline-radio", options: ["default", ...alphaColors] },
    allowResize: {
      control: "inline-radio",
      options: [false, true, "horizontal", "vertical"],
    },
  },
  render: (props) => (
    <TextArea onChange={action("onChange")} {...props}>
      <Label>Message to the Rebel Alliance</Label>
    </TextArea>
  ),
  decorators: [
    (Story, context) => (
      <StoryBackground color={context.args.color} theme={context.globals.theme}>
        <Story />
      </StoryBackground>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof TextArea>;

export const Default: Story = {};

export const WithFieldDescription: Story = {
  render: (props) => (
    <TextArea {...props}>
      <Label>Public Key</Label>
      <FieldDescription>Starts with ssh-rsa</FieldDescription>
    </TextArea>
  ),
};

export const WithDefaultValue: Story = {
  render: (props) => (
    <TextArea
      {...props}
      defaultValue="ssh-rsa asdfkehbahrgvszuagfdashdfgsaghdfiuadsf"
    >
      <Label>Public Key</Label>
    </TextArea>
  ),
};

export const WithPlaceholder: Story = {
  render: (props) => (
    <TextArea {...props} placeholder="ssh-rsa...">
      <Label>Public Key</Label>
    </TextArea>
  ),
};

export const WithFieldError: Story = {
  render: (props) => (
    <TextArea {...props} isInvalid defaultValue="hello">
      <Label>Public Key</Label>
      <FieldError>Invalid Key</FieldError>
    </TextArea>
  ),
};

export const ShowCharacterCount: Story = {
  args: { showCharacterCount: true, maxLength: 100 },
};

export const AutoResizeable: Story = {
  args: { rows: 3, autoResizeMaxRows: 5 },
};
