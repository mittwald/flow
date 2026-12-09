import type { Meta, StoryObj } from "@storybook/react";
import { Kbd } from "@/components/Kbd";
import { StoryBackground } from "@/lib/dev/StoryBackground";
import { alphaColors } from "@/lib/types/props";

const meta: Meta<typeof Kbd> = {
  title: "Content/Kbd",
  component: Kbd,
  render: (props, context) => (
    <StoryBackground color={props.color} theme={context.globals.theme}>
      <Kbd {...props} keys={["mod", "k"]}>
        mod + k
      </Kbd>
    </StoryBackground>
  ),
  args: {
    isDisabled: false,
    variant: "plain",
    color: "default",
  },
  argTypes: {
    isDisabled: {
      control: "boolean",
    },
    variant: { control: "inline-radio", options: ["plain", "soft"] },
    color: { control: "inline-radio", options: ["default", ...alphaColors] },
  },
  parameters: {
    controls: { exclude: ["keys", "children"] },
  },
};
export default meta;

type Story = StoryObj<typeof Kbd>;

export const Default: Story = {};

export const WithChildren: Story = {
  args: {
    keys: undefined,
    children: (
      <Kbd>
        <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>, <Kbd>Ctrl</Kbd> + <Kbd>C</Kbd>
      </Kbd>
    ),
  },
  render: (props) => (
    <Kbd {...props}>
      <Kbd keys={["mod"]} /> + <Kbd keys={["k"]} />, <Kbd keys={["mod"]} /> +{" "}
      <Kbd keys={["c"]} />
    </Kbd>
  ),
};
