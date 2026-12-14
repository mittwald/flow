import type { Meta, StoryObj } from "@storybook/react";
import {
  IconCustomer,
  IconProject,
  IconServer,
  IconStar,
  IconStarFilled,
} from "@/components/Icon/components/icons";
import { Text } from "@/components/Text";
import { Link } from "@/components/Link";
import { Navigation, NavigationGroup } from "@/components/Navigation";
import { ItemAction } from "@/components/ItemAction";
import Label from "@/components/Label";
import { Badge } from "@/components/Badge";
import { CounterBadge } from "@/components/CounterBadge";
import { StoryBackground } from "@/lib/dev/StoryBackground";
import { alphaColors } from "@/lib/types/props";

const meta: Meta<typeof Navigation> = {
  title: "Navigation/Navigation",
  component: Navigation,
  argTypes: {
    color: { control: "inline-radio", options: ["default", ...alphaColors] },
  },
  args: { color: "default" },
  parameters: {
    controls: { include: ["color"] },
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

type Story = StoryObj<typeof Navigation>;

export const Default: Story = {
  render: (props) => (
    <Navigation aria-label="Factions" {...props}>
      <Link>Jedi Order</Link>
      <Link aria-current="page">Rebel Alliance</Link>
      <Link>Galactic Empire</Link>
      <Link>The Mandalorians</Link>
      <Link>
        Bounties<Badge>New</Badge>
      </Link>
      <Link>
        Transmissions
        <CounterBadge count={3} />
      </Link>
    </Navigation>
  ),
};

export const WithIcons: Story = {
  render: (props) => (
    <Navigation aria-label="Main menu" {...props}>
      <Link>
        <IconCustomer />
        <Text>Customer</Text>
      </Link>
      <Link aria-current="page">
        <IconServer />
        <Text>Server</Text>
      </Link>
      <Link>
        <IconProject />
        <Text>Project</Text>
      </Link>
    </Navigation>
  ),
};

export const WithGroups: Story = {
  render: (props) => (
    <Navigation aria-label="Main navigation" {...props}>
      <NavigationGroup collapsable>
        <Label>Command</Label>
        <Link>Command Center</Link>
        <Link aria-current="page">Fleet Status</Link>
      </NavigationGroup>

      <NavigationGroup>
        <Label>Systems</Label>
        <Link>Squadrons</Link>
        <Link>Star Charts</Link>
        <Link>Outposts</Link>
      </NavigationGroup>
    </Navigation>
  ),
};

export const WithItemActions: Story = {
  render: (props) => (
    <Navigation aria-label="Main navigation" {...props}>
      <NavigationGroup>
        <Label>Favorites</Label>
        <Link href="#">
          <IconServer />
          <Text>Death Star</Text>
          <ItemAction
            aria-label="Remove Death Star from favorites"
            visibility="always"
          >
            <IconStarFilled />
          </ItemAction>
        </Link>
      </NavigationGroup>
      <NavigationGroup>
        <Label>Projects</Label>
        <Link href="#" aria-current="page">
          <IconProject />
          <Text>Fleet Status</Text>
          <ItemAction aria-label="Add Fleet Status to favorites">
            <IconStar />
          </ItemAction>
        </Link>
        <Link href="#">
          <IconProject />
          <Text>Star Charts</Text>
          <CounterBadge count={3} />
          <ItemAction aria-label="Add Star Charts to favorites">
            <IconStar />
          </ItemAction>
        </Link>
        <Link href="#">
          <IconProject />
          <Text>Outposts</Text>
        </Link>
      </NavigationGroup>
    </Navigation>
  ),
};
