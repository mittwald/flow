import type { Meta, StoryObj } from "@storybook/react";
import { Slider } from "@/components/Slider";
import { Label } from "@/components/Label";
import { FieldError } from "@/components/FieldError";
import { alphaColors } from "@/lib/types/props";
import { StoryBackground } from "@/lib/dev/StoryBackground";

const meta: Meta<typeof Slider> = {
  title: "Form Controls/Slider",
  component: Slider,
  render: (props) => (
    <Slider {...props} defaultValue={20}>
      <Label>Bounty (credits)</Label>
    </Slider>
  ),
  args: {
    isDisabled: false,
    isReadOnly: false,
    color: "default",
  },
  argTypes: {
    color: { control: "inline-radio", options: ["default", ...alphaColors] },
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

type Story = StoryObj<typeof Slider>;

export const Default: Story = {};

export const WithFormatOptions: Story = {
  render: (props) => (
    <Slider
      {...props}
      formatOptions={{
        style: "unit",
        unit: "gigabyte",
      }}
      minValue={20}
      maxValue={2000}
      defaultValue={200}
      step={20}
    >
      <Label>Storage</Label>
    </Slider>
  ),
};

export const WithInitialMarker: Story = {
  render: (props) => (
    <Slider {...props} showInitialMarker defaultValue={20}>
      <Label>Bounty (credits)</Label>
    </Slider>
  ),
};

export const WithFieldError: Story = {
  render: (props) => (
    <Slider {...props} isInvalid defaultValue={90}>
      <Label>Shield strength</Label>
      <FieldError>Shields cannot exceed 80 percent</FieldError>
    </Slider>
  ),
};
