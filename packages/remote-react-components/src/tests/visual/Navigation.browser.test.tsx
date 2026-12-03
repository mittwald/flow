import { testEnvironments } from "@/tests/lib/environments";
import { test } from "vitest";
import { page } from "vitest/browser";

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
