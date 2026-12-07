import { testEnvironments } from "@/tests/lib/environments";
import { test } from "vitest";

test.each(testEnvironments)(
  "CounterBadge (%s)",
  async ({
    testScreenshot,
    render,
    components: { Flex, CounterBadge, IconNotification, Button, AccentBox },
  }) => {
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
            <Button aria-label="New" variant="plain" color="secondary">
              <IconNotification />
              <CounterBadge />
            </Button>
            <Button aria-label="Count: 7" variant="plain" color="secondary">
              <IconNotification />
              <CounterBadge count={7} />
            </Button>
            <Button aria-label="Count: 45" variant="soft" color="secondary">
              <IconNotification />
              <CounterBadge count={45} />
            </Button>
            <Button aria-label="Count: 120" variant="outline" color="secondary">
              <IconNotification />
              <CounterBadge count={120} />
            </Button>
            <Button aria-label="New" variant="soft" color="secondary" size="s">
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
