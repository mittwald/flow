import { testEnvironments } from "@/tests/lib/environments";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import { firstLetterToUppercase } from "@/tests/lib/firstLetterToUppercase";
import { test } from "vitest";
import {
  alphaColors,
  isAlphaColor,
} from "@mittwald/flow-react-components/internal";

const colors = [
  "primary",
  "success",
  "danger",
  "secondary",
  ...alphaColors,
] as const;
const variants = ["solid", "outline", "soft", "plain"] as const;

test.each(testEnvironments)(
  "Button (%s)",
  async ({
    testScreenshot,
    render,
    components: { Flex, Button, IconInfo, Text, Avatar, Initials },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        <Flex gap="s">
          <Button>Default</Button>
          <Button>
            <IconInfo />
          </Button>
          <Button>
            <IconInfo />
            <Text>Icon & Text</Text>
          </Button>
        </Flex>
        <Flex gap="s">
          <Button size="s">Small</Button>
          <Button size="s">
            <IconInfo />
          </Button>
          <Button size="s">
            <IconInfo />
            <Text>Icon & Text</Text>
          </Button>
        </Flex>

        {variants.map((variant) => (
          <Flex gap="s" key={variant}>
            <Button variant={variant} isPending>
              {firstLetterToUppercase(variant)} Pending
            </Button>
            <Button variant={variant} isSucceeded>
              {firstLetterToUppercase(variant)} Succeeded
            </Button>
            <Button variant={variant} isFailed>
              {firstLetterToUppercase(variant)} Failed
            </Button>
            <Button variant={variant} isDisabled>
              {firstLetterToUppercase(variant)} Disabled
            </Button>
          </Flex>
        ))}
        <Flex gap="s">
          {avatarSizes.map((size) => (
            <Button key={size}>
              <Avatar size={size}>
                <Initials>Luke Skywalker</Initials>
              </Avatar>
            </Button>
          ))}
        </Flex>
        <Button>
          A long time ago in a galaxy far, far away, the Rebel Alliance struck a
          decisive blow against the Galactic Empire. Rebel spies managed to
          steal secret plans to the Empire's ultimate weapon, the Death Star, an
          armored space station with enough power to destroy an entire planet,
          and fled to the fourth moon of Yavin.
        </Button>
        <Button>
          <IconInfo />
          <Text>
            A long time ago in a galaxy far, far away, the Rebel Alliance struck
            a decisive blow against the Galactic Empire. Rebel spies managed to
            steal secret plans to the Empire's ultimate weapon, the Death Star,
            an armored space station with enough power to destroy an entire
            planet, and fled to the fourth moon of Yavin.
          </Text>
        </Button>
      </Flex>,
    );

    await testScreenshot("Button");
  },
);

test.each(testEnvironments)(
  "Button colors (%s)",
  async ({
    testScreenshot,
    render,
    components: { Flex, Button, AccentBox, Text, ColumnLayout },
  }) => {
    await render(
      <Flex direction="column" gap="s">
        {colors.map((color) => (
          <ColumnLayout l={[1, 11]} key={color}>
            <Flex paddingTop="l">
              <Text>{firstLetterToUppercase(color)}</Text>
            </Flex>
            <AccentBox
              backgroundColor={
                isAlphaColor(color)
                  ? alphaColorAccentBoxBackground(color)
                  : "transparent"
              }
            >
              <Flex gap="xl">
                {[false, true].map((isDisabled) => (
                  <Flex gap="s" key={String(isDisabled)}>
                    {variants.map((variant) => (
                      <Button
                        variant={variant}
                        color={color}
                        isDisabled={isDisabled}
                        key={variant}
                      >
                        {firstLetterToUppercase(variant)}
                      </Button>
                    ))}
                  </Flex>
                ))}
              </Flex>
            </AccentBox>
          </ColumnLayout>
        ))}
      </Flex>,
    );

    await testScreenshot("Button colors");
  },
);

const avatarSizes = ["xs", "s", "m", "l"] as const;
