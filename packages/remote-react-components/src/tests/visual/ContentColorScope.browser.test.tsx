import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { test } from "vitest";

const contentColorScopeSince = "1.10.0-next.3";

const colors = ["light-static", "dark-static", "light", "dark"] as const;

test
  .skipIf(crossVersion({ below: contentColorScopeSince }))
  .each(testEnvironments)(
  "ContentColorScope (%s)",
  async ({
    testScreenshot,
    render,
    components: { ContentColorScope, Flex, AccentBox, Text, Link, Button },
  }) => {
    await render(
      <Flex direction="column" rowGap="m">
        {colors.map((color) => (
          <AccentBox
            key={color}
            backgroundColor={alphaColorAccentBoxBackground(color)}
            color="default"
          >
            <ContentColorScope color={color}>
              <Flex
                wrap="wrap"
                align="center"
                justify="center"
                rowGap="s"
                columnGap="l"
              >
                <Text>
                  Maintenance is planned. <Link href="#">Learn more</Link>
                </Text>
                <Button variant="outline" color="secondary" size="s">
                  Hide
                </Button>
              </Flex>
            </ContentColorScope>
          </AccentBox>
        ))}
      </Flex>,
    );

    await testScreenshot("ContentColorScope");
  },
);
