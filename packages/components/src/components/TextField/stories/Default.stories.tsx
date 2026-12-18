import FieldDescription from "@/components/FieldDescription/FieldDescription";
import { FieldError } from "@/components/FieldError";
import { Label } from "@/components/Label";
import { action } from "storybook/actions";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { TextField } from "../index";
import { Button } from "@/components/Button";
import { IconStar } from "@/components/Icon/components/icons";
import { alphaColors } from "@/lib/types/props";
import { StoryBackground } from "@/lib/dev/StoryBackground";

const meta: Meta<typeof TextField> = {
  title: "Form Controls/TextField",
  component: TextField,
  args: {
    isDisabled: false,
    isReadOnly: false,
    isRequired: false,
    showCharacterCount: false,
    maxLength: 200,
    color: "default",
  },
  argTypes: {
    color: { control: "inline-radio", options: ["default", ...alphaColors] },
  },
  parameters: {
    controls: { exclude: ["maxLength"] },
  },
  decorators: [
    (Story, context) => (
      <StoryBackground color={context.args.color} theme={context.globals.theme}>
        <Story />
      </StoryBackground>
    ),
  ],
  render: (props) => (
    <TextField onChange={action("onChange")} {...props}>
      <Label>First name</Label>
    </TextField>
  ),
};

export default meta;

type Story = StoryObj<typeof TextField>;

export const Default: Story = {};

export const WithFieldDescription: Story = {
  render: (props) => (
    <TextField {...props}>
      <Label>URL</Label>
      <FieldDescription>Start with "https://"</FieldDescription>
    </TextField>
  ),
};

export const WithDefaultValue: Story = {
  render: (props) => (
    <TextField {...props} defaultValue="https://rebellion.org">
      <Label>URL</Label>
    </TextField>
  ),
};

export const WithControlledValue: Story = {
  render: (props) => {
    const [value, setValue] = useState("");

    return (
      <TextField
        {...props}
        value={value}
        onChange={(val) => setValue(val.toUpperCase())}
      >
        <Label>URL</Label>
      </TextField>
    );
  },
};

export const WithPlaceholder: Story = {
  render: (props) => (
    <TextField {...props} placeholder="https://">
      <Label>URL</Label>
    </TextField>
  ),
};

export const WithFieldError: Story = {
  render: (props) => (
    <TextField {...props} isInvalid defaultValue="hello">
      <Label>URL</Label>
      <FieldError>Invalid input</FieldError>
      <FieldDescription>Start with "https://"</FieldDescription>
    </TextField>
  ),
};

// The error comes from `validate` – no `isInvalid` and no message as children.
export const WithValidation: Story = {
  render: (props) => (
    <TextField
      {...props}
      defaultValue="http://"
      validationBehavior="aria"
      validate={(value) =>
        value.startsWith("https://") ? undefined : 'Start with "https://"'
      }
    >
      <Label>URL</Label>
      <FieldError />
    </TextField>
  ),
};

export const Password: Story = {
  args: { type: "password" },
  render: (props) => (
    <TextField {...props}>
      <Label>Password</Label>
    </TextField>
  ),
};

export const CustomButton: Story = {
  render: (props) => (
    <TextField {...props}>
      <Label>Custom Button</Label>
      <Button aria-label="Custom">
        <IconStar />
      </Button>
    </TextField>
  ),
};
