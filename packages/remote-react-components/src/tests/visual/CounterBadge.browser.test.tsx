import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { alphaColorSurfaces } from "@/tests/lib/alphaColorSurfaces";
import { surfaceColorsSince } from "@/tests/lib/surfaceColorsSince";
import { test } from "vitest";

test.each(testEnvironments)(
  "CounterBadge (%s)",
  async ({ testScreenshot, render, components }) => {
    const { Flex, CounterBadge, IconNotification, Button, AccentBox } =
      components;
    await render(
      <Flex direction="column" gap="s">
        <Flex gap="s">
          <CounterBadge />
          <CounterBadge count={120} />
          <Button aria-label="Count: 7">
            <IconNotification />
            <CounterBadge count={7} />
          </Button>
        </Flex>
        <AccentBox backgroundColor="gradient-salmon">
          <Flex gap="m">
            <Button aria-label="New" variant="plain">
              <IconNotification />
              <CounterBadge />
            </Button>
            <Button aria-label="Count: 7" variant="plain">
              <IconNotification />
              <CounterBadge count={7} />
            </Button>
            <Button aria-label="Count: 45" variant="soft">
              <IconNotification />
              <CounterBadge count={45} />
            </Button>
            <Button aria-label="Count: 120" variant="outline">
              <IconNotification />
              <CounterBadge count={120} />
            </Button>
            <Button aria-label="New" variant="soft" size="s">
              <IconNotification />
              <CounterBadge />
            </Button>
          </Flex>
        </AccentBox>
      </Flex>,
    );

    await testScreenshot("CounterBadge");
  },
);

test.skipIf(crossVersion({ below: surfaceColorsSince })).each(testEnvironments)(
  "CounterBadge colors (%s)",
  async ({ testScreenshot, render, components }) => {
    const { Button, CounterBadge, Flex, IconNotification, Link, Navigation } =
      components;
    await render(
      alphaColorSurfaces(components, () => (
        <Flex gap="m" align="center">
          <Button aria-label="Count: 7" variant="plain">
            <IconNotification />
            <CounterBadge count={7} />
          </Button>
          <Navigation>
            <Link>
              Link
              <CounterBadge count={2} />
            </Link>
          </Navigation>
        </Flex>
      )),
    );

    await testScreenshot("CounterBadge colors");
  },
);
