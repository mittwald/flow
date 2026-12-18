import type { Meta, StoryObj } from "@storybook/react";
import { Separator } from "@/components/Separator";
import { Text } from "@/components/Text";
import { Flex } from "@/components/Flex";
import { dummyText } from "@/lib/dev/dummyText";
import { alphaColors } from "@/lib/types/props";
import { StoryBackground } from "@/lib/dev/StoryBackground";

const meta: Meta<typeof Separator> = {
  title: "Structure/Separator",
  component: Separator,
  args: {
    orientation: "horizontal",
    color: "default",
  },
  argTypes: {
    orientation: {
      control: "inline-radio",
      options: ["horizontal", "vertical"],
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
    <Flex
      gap="l"
      direction={props.orientation === "horizontal" ? "column" : "row"}
    >
      <Text align="center">{dummyText.medium}</Text>
      <Separator {...props} />
      <Text align="center">{dummyText.medium}</Text>
    </Flex>
  ),
};
export default meta;

type Story = StoryObj<typeof Separator>;

export const Default: Story = {};
