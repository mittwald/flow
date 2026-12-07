import {
  AccentBox,
  BigNumber,
  ColumnLayout,
  Content,
  DonutChart,
  Icon,
  Label,
  LabeledValue,
  Text,
} from "@mittwald/flow-react-components";
import {
  IconArrowDownRight,
  IconArrowUpRight,
} from "@tabler/icons-react";

<ColumnLayout s={[1]}>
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
  </ColumnLayout>

  <ColumnLayout s={[1, 1]}>
    <AccentBox>
      <ColumnLayout s={[1, 1]}>
        <DonutChart
          value={12}
          maxValue={50}
          status="success"
          aria-label="Speicherplatz"
          formatOptions={{
            style: "unit",
            unit: "gigabyte",
          }}
        />
        <ColumnLayout s={[1]}>
          <LabeledValue>
            <Label>Belegt</Label>
            <Content>12 GB</Content>
          </LabeledValue>
          <LabeledValue>
            <Label>Verfügbar</Label>
            <Content>50 GB</Content>
          </LabeledValue>
        </ColumnLayout>
      </ColumnLayout>
    </AccentBox>
    <AccentBox>
      <ColumnLayout s={[1, 1]}>
        <DonutChart
          value={74}
          status="warning"
          aria-label="CPU-Auslastung"
        />
        <ColumnLayout s={[1]}>
          <LabeledValue>
            <Label>CPU-Auslastung</Label>
            <Content>74 %</Content>
          </LabeledValue>
          <LabeledValue>
            <Label>vCPUs</Label>
            <Content>4</Content>
          </LabeledValue>
        </ColumnLayout>
      </ColumnLayout>
    </AccentBox>
  </ColumnLayout>
</ColumnLayout>;
