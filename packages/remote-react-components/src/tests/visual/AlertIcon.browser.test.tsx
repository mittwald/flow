import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { alphaColorSurfaces } from "@/tests/lib/alphaColorSurfaces";
import { surfaceColorsSince } from "@/tests/lib/surfaceColorsSince";
import { test } from "vitest";
import { statusTypes } from "@mittwald/flow-react-components/internal";

test.each(testEnvironments)(
  "AlertIcon states (%s)",
  async ({ testScreenshot, render, components }) => {
    const { AlertIcon, Flex } = components;
    const icons = (
      <Flex gap="s">
        {statusTypes.map((status) => (
          <AlertIcon key={status} status={status} />
        ))}
      </Flex>
    );
    await render(
      <Flex direction="column" gap="m">
        {icons}
      </Flex>,
    );

    await testScreenshot("AlertIcon states");
  },
);

test.skipIf(crossVersion({ below: surfaceColorsSince })).each(testEnvironments)(
  "AlertIcon colors (%s)",
  async ({ testScreenshot, render, components }) => {
    const { AlertIcon, Flex } = components;
    const icons = (
      <Flex gap="s">
        {statusTypes.map((status) => (
          <AlertIcon key={status} status={status} />
        ))}
      </Flex>
    );
    await render(alphaColorSurfaces(components, () => icons));

    await testScreenshot("AlertIcon colors");
  },
);
