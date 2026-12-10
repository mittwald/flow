import {
  AccentBox,
  BigNumber,
  ColumnLayout,
  Icon,
  Text,
} from "@mittwald/flow-react-components";
import {
  IconArrowDownRight,
  IconArrowUpRight,
} from "@tabler/icons-react";

<ColumnLayout s={[1, 1, 1]}>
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
      <Text>320 ms</Text>
      <Icon color="danger" aria-label="Gestiegen">
        <IconArrowUpRight />
      </Icon>
      <Text>Ladezeit</Text>
    </BigNumber>
  </AccentBox>
  <AccentBox>
    <BigNumber>
      <Text>12 GB</Text>
      <Icon color="success" aria-label="Gesunken">
        <IconArrowDownRight />
      </Icon>
      <Text>Speicherplatz</Text>
    </BigNumber>
  </AccentBox>
</ColumnLayout>;
