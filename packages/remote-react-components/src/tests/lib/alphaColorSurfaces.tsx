import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import type { ReactNode } from "react";
import { alphaColors } from "@mittwald/flow-react-components/internal";
import type * as Components from "@mittwald/flow-react-components";

type AlphaColor = (typeof alphaColors)[number];

export const alphaColorSurfaces = (
  components: object,
  content: (color: AlphaColor) => ReactNode,
) => {
  const { ColumnLayout, AccentBox, Flex, Text } =
    components as typeof Components;
  return (
    <ColumnLayout l={[1, 1]} m={[1, 1]} s={[1, 1]} columnGap="xl">
      {alphaColors.map((color) => (
        <Flex direction="column" gap="s" key={color}>
          <Text>{color}</Text>
          <AccentBox
            backgroundColor={alphaColorAccentBoxBackground(color)}
            color={color}
          >
            {content(color)}
          </AccentBox>
        </Flex>
      ))}
    </ColumnLayout>
  );
};
