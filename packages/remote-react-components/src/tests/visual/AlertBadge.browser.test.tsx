import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { firstLetterToUppercase } from "@/tests/lib/firstLetterToUppercase";
import { statusTypes } from "@mittwald/flow-react-components/internal";
import { test } from "vitest";

test.each(testEnvironments)(
  "AlertBadge (%s)",
  async ({ testScreenshot, render, components: { Flex, AlertBadge } }) => {
    await render(
      <Flex direction="column" gap="m">
        <Flex gap="s">
          {statusTypes.map((status) => (
            <AlertBadge key={status} status={status}>
              {firstLetterToUppercase(status)}
            </AlertBadge>
          ))}
        </Flex>
        <AlertBadge>
          A long time ago in a galaxy far, far away, the Rebel Alliance struck a
          decisive blow against the Galactic Empire. Rebel spies managed to
          steal secret plans to the Empire's ultimate weapon, the Death Star.
        </AlertBadge>
        <AlertBadge>Short</AlertBadge>
      </Flex>,
    );

    await testScreenshot("AlertBadge");
  },
);

test.skipIf(crossVersion({ below: "1.9.0-next.6" })).each(testEnvironments)(
  "AlertBadge onPress (%s)",
  async ({ testScreenshot, render, components: { Flex, AlertBadge } }) => {
    await render(
      <Flex gap="s">
        {statusTypes.map((status) => (
          <AlertBadge
            key={status}
            status={status}
            onPress={() => console.log("onPress")}
          >
            {firstLetterToUppercase(status)}
          </AlertBadge>
        ))}
      </Flex>,
    );

    await testScreenshot("AlertBadge onPress");
  },
);
