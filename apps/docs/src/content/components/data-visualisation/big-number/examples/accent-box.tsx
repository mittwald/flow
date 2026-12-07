import {
  AccentBox,
  BigNumber,
  ColumnLayout,
  Icon,
  Text,
} from "@mittwald/flow-react-components";
import { IconArrowUpRight } from "@tabler/icons-react";

<ColumnLayout>
  <AccentBox>
    <BigNumber>
      <Text>1.284</Text>
      <Icon color="success" aria-label="Gestiegen">
        <IconArrowUpRight />
      </Icon>
      <Text>Besucher</Text>
    </BigNumber>
  </AccentBox>
  <AccentBox>
    <BigNumber>
      <Text>98 %</Text>
      <Text>Verfügbarkeit</Text>
    </BigNumber>
  </AccentBox>
</ColumnLayout>;
