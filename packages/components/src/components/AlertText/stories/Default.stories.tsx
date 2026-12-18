import type { Meta, StoryObj } from "@storybook/react";
import { AlertText } from "@/components/AlertText";
import { dummyText } from "@/lib/dev/dummyText";
import { Heading } from "@/components/Heading";
import { Avatar } from "@/components/Avatar";
import { typedList } from "@/components/List";
import { Image } from "@/components/Image";
import { Text } from "@/components/Text";
import { alphaColors, statusTypes } from "@/lib/types/props";
import { StoryBackground } from "@/lib/dev/StoryBackground";

const meta: Meta<typeof AlertText> = {
  title: "Status/AlertText",
  component: AlertText,
  argTypes: {
    status: {
      control: "inline-radio",
      options: statusTypes,
    },
    color: { control: "inline-radio", options: ["default", ...alphaColors] },
  },
  args: {
    status: "info",
    color: "default",
  },
  decorators: [
    (Story, context) => (
      <StoryBackground color={context.args.color} theme={context.globals.theme}>
        <Story />
      </StoryBackground>
    ),
  ],
  render: (props) => <AlertText {...props}>{dummyText.short}</AlertText>,
};

export default meta;

type Story = StoryObj<typeof AlertText>;

export const Default: Story = {};

export const InList: Story = {
  render: (props) => {
    const List = typedList<{ name: string }>();

    return (
      <List.List aria-label="Rebel members" hidePagination>
        <List.StaticData data={[{ name: "Luke Skywalker" }]} />
        <List.Item textValue={(user) => user.name}>
          {(user) => (
            <List.ItemView>
              <Avatar>
                <Image alt={user.name} src={dummyText.imageSrc} />
              </Avatar>
              <Heading>{user.name}</Heading>
              <Text>{dummyText.medium}</Text>
              <Text>
                <AlertText {...props}>{dummyText.medium}</AlertText>
              </Text>
            </List.ItemView>
          )}
        </List.Item>
      </List.List>
    );
  },
};

export const InHeading: Story = {
  render: (props) => {
    return (
      <Heading>
        <AlertText {...props}>{dummyText.short}</AlertText>
      </Heading>
    );
  },
};
