import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { expect, test } from "vitest";
import { waitForFocusInTheScenario } from "@/tests/lib/scenarioFocus";
import { page, userEvent } from "vitest/browser";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import {
  alphaColors,
  isAlphaColor,
} from "@mittwald/flow-react-components/internal";
import { firstLetterToUppercase } from "@/tests/lib/firstLetterToUppercase";

test.each(testEnvironments)(
  "Navigation (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      Navigation,
      Link,
      IconStar,
      Text,
      NavigationGroup,
      Label,
      Badge,
      CounterBadge,
      AlertBadge,
    },
  }) => {
    await render(
      <Navigation>
        <Link>
          <IconStar />
          <Text>Link</Text>
        </Link>
        <Link aria-current="page">
          <IconStar />
          <Text>Current link</Text>
        </Link>
        <NavigationGroup>
          <Label>NavigationGroup</Label>
          <Link>
            Link<Badge>Badge</Badge>
          </Link>
          <Link>
            Link
            <CounterBadge count={2} />
          </Link>
        </NavigationGroup>
        <NavigationGroup collapsable>
          <Label data-testid="trigger">Collapsable</Label>
          <Link>
            Link<AlertBadge>AlertBadge</AlertBadge>
          </Link>
          <Link>Link</Link>
        </NavigationGroup>
        <NavigationGroup collapsable defaultExpanded={false}>
          <Label>Collapsed</Label>
          <Link>Link</Link>
          <Link>Link</Link>
        </NavigationGroup>
      </Navigation>,
    );

    await testScreenshot("Navigation - default");

    const trigger = page.getByTestId("trigger");
    await trigger.click();

    await testScreenshot("Navigation - collapsed");
  },
);

test.each(testEnvironments)(
  "Navigation in a narrow container (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      ColumnLayout,
      Navigation,
      Link,
      AlertBadge,
      Badge,
      IconStar,
      Text,
      Truncate,
    },
  }) => {
    await render(
      <ColumnLayout m={[1, 1, 1, 1, 1, 1]}>
        <Navigation>
          <Link>
            Galactic Empire of the Outer Rim
            <AlertBadge status="warning">Deprecated</AlertBadge>
          </Link>
          <Link>
            <IconStar />
            <Text>Rebel Alliance High Command</Text>
            <Badge>Neu</Badge>
          </Link>
          <Link>
            <IconStar />
            <Truncate>Mandalorian Covert of Nevarro</Truncate>
          </Link>
        </Navigation>
      </ColumnLayout>,
    );

    await testScreenshot("Navigation - narrow container");
  },
);

// Navigation renders an ItemAction from 1.9.0-next.15.
test.skipIf(crossVersion({ below: "1.9.0-next.15" })).each(testEnvironments)(
  "Navigation with item actions (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      Navigation,
      NavigationGroup,
      ItemAction,
      Link,
      Label,
      Text,
      IconStar,
      IconStarFilled,
      CounterBadge,
    },
  }) => {
    await render(
      <Navigation>
        <Link href="#">
          <IconStar />
          <Text>Shown on focus</Text>
          <ItemAction aria-label="Pin">
            <IconStar />
          </ItemAction>
        </Link>
        <Link href="#">
          <IconStar />
          <Text>Hidden</Text>
          <ItemAction aria-label="Pin">
            <IconStar />
          </ItemAction>
        </Link>
        <NavigationGroup>
          <Label>NavigationGroup</Label>
          <Link href="#" aria-current="page">
            <Text>Current, always visible</Text>
            <CounterBadge count={2} />
            <ItemAction visibility="always" aria-label="Unpin">
              <IconStarFilled />
            </ItemAction>
          </Link>
          <Link href="#">
            <Text>Galactic Empire of the Outer Rim</Text>
            <ItemAction visibility="always" aria-label="Unpin">
              <IconStarFilled />
            </ItemAction>
          </Link>
        </NavigationGroup>
      </Navigation>,
    );

    await userEvent.tab();
    await waitForFocusInTheScenario();
    await testScreenshot("Navigation item actions - link focused");

    await userEvent.tab();
    await expect
      .element(page.getByRole("button", { name: "Pin" }).first())
      .toHaveFocus();
    await testScreenshot("Navigation item actions - action focused");
  },
);

const colors = ["default", ...alphaColors] as const;

test.skipIf(crossVersion({ below: "1.10.0-next.2" })).each(testEnvironments)(
  "Navigation colors (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      ColumnLayout,
      Wrap,
      AccentBox,
      Navigation,
      NavigationGroup,
      Label,
      Link,
    },
  }) => {
    await render(
      <ColumnLayout
        l={[1, 1, 1, 1, 1]}
        m={[1, 1, 1, 1, 1]}
        s={[1, 1, 1, 1, 1]}
        columnGap="xl"
      >
        {colors.map((color) => (
          <Wrap if={isAlphaColor(color)} key={color}>
            <AccentBox backgroundColor={alphaColorAccentBoxBackground(color)}>
              <Navigation color={color}>
                <Link>{firstLetterToUppercase(color)}</Link>
                <Link aria-current="page">Current</Link>
                <NavigationGroup>
                  <Label>Group</Label>
                  <Link>Link</Link>
                </NavigationGroup>
                <NavigationGroup collapsable>
                  <Label>Collapsable</Label>
                  <Link>Link</Link>
                </NavigationGroup>
              </Navigation>
            </AccentBox>
          </Wrap>
        ))}
      </ColumnLayout>,
    );

    await testScreenshot("Navigation colors");
  },
);
