import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { expect, onTestFinished, test } from "vitest";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import { firstLetterToUppercase } from "@/tests/lib/firstLetterToUppercase";
import {
  alphaColors,
  isAlphaColor,
} from "@mittwald/flow-react-components/internal";

// Older versions have no `Bar`, so the host renders `undefined` as an
// element type and fails with "Element type is invalid".
const barSince = "1.2.0-next.6";

test.each(testEnvironments)(
  "CartesianChart (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      Flex,
      CartesianChart,
      CartesianGrid,
      Area,
      XAxis,
      YAxis,
      ChartLegend,
      Line,
      IllustratedMessage,
      IconMonitoring,
      Heading,
    },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        <CartesianChart
          height="300px"
          data={[
            {
              name: "Stat 1",
              first: 40,
              second: 24,
              third: 75,
            },
            {
              name: "Stat 2",
              first: 30,
              second: 13,
              third: 50,
            },
            {
              name: "Stat 3",
              first: 20,
              second: 68,
              third: 100,
            },
          ]}
        >
          <CartesianGrid />
          <Area dataKey="first" />
          <Area dataKey="second" color="#555" />
          <Line dataKey="third" color="violet" />
          <XAxis dataKey="name" />
          <YAxis />
          <ChartLegend />
        </CartesianChart>
        <CartesianChart
          height="300px"
          data={[]}
          emptyView={
            <IllustratedMessage>
              <IconMonitoring />
              <Heading>Keine Daten verfügbar</Heading>
            </IllustratedMessage>
          }
        >
          <CartesianGrid />
          <Area dataKey="first" />
          <Area dataKey="second" color="#555" />
          <Line dataKey="third" color="violet" />
          <XAxis dataKey="name" />
          <YAxis />
          <ChartLegend />
        </CartesianChart>
      </Flex>,
    );

    await testScreenshot("CartesianChart");
  },
);

const barChartData = [
  {
    name: "Production Webshop",
    first: 40,
    second: 24,
    third: 75,
  },
  {
    name: "Staging Webshop",
    first: 30,
    second: 13,
    third: 50,
  },
  {
    name: "Company Blog",
    first: 20,
    second: 68,
    third: 100,
  },
];

test.skipIf(crossVersion({ below: barSince })).each(testEnvironments)(
  "CartesianChart with Bars (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      Flex,
      CartesianChart,
      ChartGrid,
      Bar,
      Line,
      XAxis,
      YAxis,
      ChartLegend,
    },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        <CartesianChart height="300px" data={barChartData}>
          <ChartGrid />
          <Bar dataKey="first" />
          <Bar dataKey="second" color="amber" />
          <Line dataKey="third" color="violet" />
          <XAxis dataKey="name" />
          <YAxis />
          <ChartLegend />
        </CartesianChart>
        <CartesianChart height="300px" data={barChartData}>
          <ChartGrid />
          <Bar dataKey="first" stackId="stack" />
          <Bar dataKey="second" color="amber" stackId="stack" />
          <XAxis dataKey="name" />
          <YAxis />
          <ChartLegend />
        </CartesianChart>
      </Flex>,
    );

    await testScreenshot("CartesianChart with Bars");
  },
);

test.skipIf(crossVersion({ below: barSince })).each(testEnvironments)(
  "CartesianChart with horizontal Bars (%s)",
  async ({
    testScreenshot,
    render,
    components: { CartesianChart, ChartGrid, Bar, XAxis, YAxis, ChartLegend },
  }) => {
    await render(
      <CartesianChart height="300px" layout="vertical" data={barChartData}>
        <ChartGrid vertical horizontal={false} />
        <Bar dataKey="first" />
        <Bar dataKey="second" color="amber" />
        <XAxis />
        <YAxis dataKey="name" />
        <ChartLegend />
      </CartesianChart>,
    );

    await testScreenshot("CartesianChart with horizontal Bars");
  },
);

/**
 * The left edge of the widest y-axis tick label in the SVG's user units —
 * negative when the label sticks out of the chart. `NaN` until every label is
 * rendered, so a poll cannot pass on an empty axis.
 */
const leftmostYAxisLabelEdge = (container: HTMLElement) => {
  const labels = container.querySelectorAll<SVGTextElement>(
    ".recharts-yAxis-tick-labels .recharts-cartesian-axis-tick-value",
  );
  return labels.length === barChartData.length
    ? Math.min(...[...labels].map((label) => label.getBBox().x))
    : Number.NaN;
};

/*
 * A CSS `zoom` around the chart — the docs preview shrinks its examples this way
 * on small screens. Recharts measured the labels in zoomed screen pixels and
 * sized the category axis that much too narrow, so the longest label stuck out
 * of the chart.
 */
test.skipIf(crossVersion({ below: barSince })).each(testEnvironments)(
  "CartesianChart with horizontal Bars under CSS zoom (%s)",
  async ({
    testScreenshot,
    render,
    container,
    components: { CartesianChart, ChartGrid, Bar, XAxis, YAxis },
  }) => {
    document.body.style.zoom = "0.85";
    onTestFinished(() => {
      document.body.style.zoom = "";
    });

    await render(
      <CartesianChart height="300px" layout="vertical" data={barChartData}>
        <ChartGrid vertical horizontal={false} />
        <Bar dataKey="first" />
        <XAxis />
        <YAxis dataKey="name" />
      </CartesianChart>,
    );

    await expect
      .poll(() => leftmostYAxisLabelEdge(container.element() as HTMLElement))
      .toBeGreaterThanOrEqual(0);

    await testScreenshot("CartesianChart with horizontal Bars under CSS zoom");
  },
);

test.skipIf(crossVersion({ below: "1.10.0-next.2" })).each(testEnvironments)(
  "CartesianChart colors (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      ColumnLayout,
      Flex,
      Wrap,
      AccentBox,
      Text,
      CartesianChart,
      ChartGrid,
      Area,
      Line,
      XAxis,
      YAxis,
      ChartLegend,
    },
  }) => {
    await render(
      <ColumnLayout s={[1, 1]} m={[1, 1, 1]} l={[1, 1, 1]}>
        {(["default", ...alphaColors] as const).map((color) => (
          <Wrap if={isAlphaColor(color)} key={color}>
            <AccentBox
              color={color}
              backgroundColor={alphaColorAccentBoxBackground(color)}
            >
              <Flex direction="column" gap="s">
                <Text>{firstLetterToUppercase(color)}</Text>
                <CartesianChart
                  height="150px"
                  data={[
                    { name: "Stat 1", first: 40, second: 75 },
                    { name: "Stat 2", first: 30, second: 50 },
                    { name: "Stat 3", first: 20, second: 100 },
                  ]}
                >
                  <ChartGrid />
                  <Area dataKey="first" />
                  <Line dataKey="second" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <ChartLegend />
                </CartesianChart>
              </Flex>
            </AccentBox>
          </Wrap>
        ))}
      </ColumnLayout>,
    );

    await testScreenshot("CartesianChart colors");
  },
);
