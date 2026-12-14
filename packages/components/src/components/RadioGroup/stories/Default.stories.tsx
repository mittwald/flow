import type { Meta, StoryObj } from "@storybook/react";
import type { ComponentProps } from "react";
import { Radio, RadioButton, RadioGroup, type RadioProps } from "../index";
import { Label } from "@/components/Label";
import { action } from "storybook/actions";
import { FieldError } from "@/components/FieldError";
import { Text } from "@/components/Text";
import { Content } from "@/components/Content";
import { StoryBackground } from "@/lib/dev/StoryBackground";
import { alphaColors } from "@/lib/types/props";

/** `color` belongs to `Radio`; the story passes it to each one. */
type StoryProps = ComponentProps<typeof RadioGroup> & Pick<RadioProps, "color">;

const meta: Meta<StoryProps> = {
  title: "Form Controls/RadioGroup",
  component: RadioGroup,
  args: {
    onChange: action("onChange"),
    isDisabled: false,
    isReadOnly: false,
    isRequired: false,
    color: "default",
  },
  argTypes: {
    color: { control: "inline-radio", options: ["default", ...alphaColors] },
  },
  parameters: {
    controls: { exclude: ["onChange"] },
  },
  render: ({ color, ...props }, context) => (
    <StoryBackground color={color} theme={context.globals.theme}>
      <RadioGroup {...props} defaultValue="admin">
        <Label>Rank</Label>
        <Radio value="admin" color={color}>
          Jedi Master
        </Radio>
        <Radio value="member" color={color}>
          Jedi Knight
        </Radio>
        <Radio value="accountant" color={color}>
          Padawan
        </Radio>
      </RadioGroup>
    </StoryBackground>
  ),
};

export default meta;

type Story = StoryObj<StoryProps>;

export const Default: Story = {};

export const RadioDisabled: Story = {
  render: (props) => (
    <RadioGroup {...props} defaultValue="admin">
      <Label>Rank</Label>
      <Radio value="admin">Jedi Master</Radio>
      <Radio value="member" isDisabled>
        Jedi Knight
      </Radio>
      <Radio value="accountant">Padawan</Radio>
    </RadioGroup>
  ),
};

export const RadioButtons: Story = {
  render: (props) => (
    <RadioGroup {...props} defaultValue="admin">
      <Label>Rank</Label>
      <RadioButton value="admin">Jedi Master</RadioButton>
      <RadioButton value="member">Jedi Knight</RadioButton>
      <RadioButton value="accountant">Padawan</RadioButton>
    </RadioGroup>
  ),
};

export const RadioButtonDisabled: Story = {
  render: (props) => (
    <RadioGroup {...props} defaultValue="admin">
      <Label>Rank</Label>
      <RadioButton value="admin">Jedi Master</RadioButton>
      <RadioButton value="member" isDisabled>
        Jedi Knight
      </RadioButton>
      <RadioButton value="accountant">Padawan</RadioButton>
    </RadioGroup>
  ),
};

export const RadioButtonsWithContent: Story = {
  render: (props) => (
    <RadioGroup {...props} defaultValue="domain" aria-label="Transport">
      <RadioButton value="domain">
        <Text>Millennium Falcon</Text>
        <Content>
          The fastest hunk of junk in the galaxy - she'll make point five past
          lightspeed and get you clear of any Imperial patrol.
        </Content>
      </RadioButton>
      <RadioButton value="virtualHost">
        <Text>X-Wing Starfighter</Text>
        <Content>
          A nimble Rebel fighter with an astromech droid, perfect for precise
          strikes against the Empire.
        </Content>
      </RadioButton>
      <RadioButton value="subdomain">
        <Text>TIE Fighter</Text>
        <Content>
          <Text>
            An Imperial short-range fighter - fast and cheap, but fragile once
            the dogfight begins.
          </Text>
        </Content>
      </RadioButton>
    </RadioGroup>
  ),
};

export const WithFieldError: Story = {
  render: (props) => (
    <RadioGroup {...props} isInvalid isRequired>
      <Label>Rank</Label>
      <Radio value="admin">Jedi Master</Radio>
      <Radio value="member">Jedi Knight</Radio>
      <Radio value="accountant">Padawan</Radio>
      <FieldError>Select a rank to continue</FieldError>
    </RadioGroup>
  ),
};

export const ColumnLayout: Story = {
  render: (props) => (
    <RadioGroup m={[1, 1]} l={[1, 1, 1]} {...props} defaultValue="1">
      <Label>Options</Label>
      <Radio value="1">Option 1</Radio>
      <Radio value="2">Option 2</Radio>
      <Radio value="3">Option 3</Radio>
      <Radio value="4">Option 4</Radio>
      <Radio value="5">Option 5</Radio>
      <Radio value="6">Option 6</Radio>
    </RadioGroup>
  ),
};
