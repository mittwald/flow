import type { Meta, StoryObj } from "@storybook/react";
import List from "../List";
import { Heading } from "@/components/Heading";
import { Text } from "@/components/Text";
import { usePromise } from "@mittwald/react-use-promise";
import type { AsyncDataLoader } from "@/components/List/model/loading/types";
import { Avatar } from "@/components/Avatar";
import { ContextMenu, MenuItem } from "@/components/ContextMenu";
import {
  IconDomain,
  IconInvoice,
  IconSubdomain,
} from "@/components/Icon/components/icons";
import AlertBadge from "@/components/AlertBadge";
import type { Domain } from "../testData/domainApi";
import { getDomains, getTypes } from "../testData/domainApi";
import { Section } from "@/components/Section";
import {
  ListItem,
  ListItemView,
  ListSummary,
  typedList,
} from "@/components/List";
import { Button } from "@/components/Button";
import { ActionGroup } from "@/components/ActionGroup";
import { Content } from "@/components/Content";
import { Flex } from "@/components/Flex";
import { SettingsProvider } from "@/components/SettingsProvider";
import { ListLoaderHooks } from "@/components/List/setupComponents/ListLoaderHooks";
import { TableHeader } from "@/components/List/setupComponents/TableHeader";
import { Table } from "@/components/List/setupComponents/Table";
import { TableColumn } from "@/components/List/setupComponents/TableColumn";
import { TableBody } from "@/components/List/setupComponents/TableBody";
import { TableRow } from "@/components/List/setupComponents/TableRow";
import { TableCell } from "@/components/List/setupComponents/TableCell";
import SkeletonText from "@/components/SkeletonText";
import Skeleton from "@/components/Skeleton";
import { DateTime } from "luxon";
import { getLocalTimeZone, today } from "@internationalized/date";
import { dummyText } from "@/lib/dev/dummyText";
import IllustratedMessage from "@/components/IllustratedMessage";
import { Suspense, type FC } from "react";

const loadDomains: AsyncDataLoader<Domain> = async (opts) => {
  const response = await getDomains({
    pagination: opts?.pagination
      ? {
          limit: opts.pagination.limit,
          skip: opts.pagination.offset,
        }
      : undefined,
    filter: opts?.filtering?.type
      ? {
          types: opts.filtering.type.values as string[],
        }
      : undefined,
    search: opts?.searchString,
  });

  return {
    data: response.data,
    itemTotalCount: response.totalCount,
  };
};

const meta: Meta<typeof List> = {
  title: "List/List",
  component: List,
  parameters: {
    controls: { disable: true },
  },
  render: () => {
    const DomainList = typedList<Domain>();
    const availableTypes = usePromise(getTypes, []);

    return (
      <SettingsProvider type="localStorage" storageKey="listStory">
        <Section>
          <Heading>Domains</Heading>
          <DomainList.List
            batchSize={5}
            aria-label="Domains"
            onAction={(domain) => console.log(domain.hostname)}
            settingStorageKey="domains"
            defaultViewMode="tiles"
          >
            <ActionGroup>
              <Button color="secondary" variant="soft" slot="secondary">
                Download
              </Button>
              <Button color="success">Add</Button>
            </ActionGroup>
            <DomainList.LoaderAsync manualPagination manualSorting={false}>
              {loadDomains}
            </DomainList.LoaderAsync>
            <DomainList.Filter
              values={availableTypes}
              property="type"
              name="Type"
              autosave
              manualSave
              defaultSelected={["Domain"]}
            />
            <DomainList.Filter
              property="tld"
              mode="one"
              name="TLD"
              priority="secondary"
            />
            <DomainList.Search autoFocus />
            <DomainList.Sorting
              property="domain"
              name="Alphabetical"
              defaultEnabled
              directionName="ascending"
            />
            <DomainList.Sorting
              property="domain"
              name="Alphabetical"
              direction="desc"
              directionName="descending"
            />
            <DomainList.Sorting property="type" name="Type" />
            <DomainList.Sorting property="tld" name="TLD" />

            <DomainList.Table>
              <DomainList.TableHeader>
                <DomainList.TableColumn>Name</DomainList.TableColumn>
                <DomainList.TableColumn>Type</DomainList.TableColumn>
                <DomainList.TableColumn>TLD</DomainList.TableColumn>
                <DomainList.TableColumn>Hostname</DomainList.TableColumn>
              </DomainList.TableHeader>

              <DomainList.TableBody>
                <DomainList.TableRow>
                  <DomainList.TableCell>
                    {(domain) => domain.domain}
                  </DomainList.TableCell>
                  <DomainList.TableCell>
                    {(domain) => domain.type}
                  </DomainList.TableCell>
                  <DomainList.TableCell>
                    {(domain) => domain.tld}
                  </DomainList.TableCell>
                  <DomainList.TableCell>
                    {(domain) => domain.hostname}
                  </DomainList.TableCell>
                </DomainList.TableRow>
              </DomainList.TableBody>
            </DomainList.Table>

            <DomainList.Item showTiles textValue={(domain) => domain.hostname}>
              {(domain) => (
                <ListItemView>
                  <Avatar color={domain.type === "Domain" ? "blue" : "sage"}>
                    {domain.type === "Domain" ? (
                      <IconDomain />
                    ) : (
                      <IconSubdomain />
                    )}
                  </Avatar>
                  <Heading>
                    {domain.hostname}
                    {!domain.verified && (
                      <AlertBadge status="warning">Not verified</AlertBadge>
                    )}
                  </Heading>
                  <Text>{domain.type}</Text>

                  <ContextMenu>
                    <MenuItem>Show details</MenuItem>
                    <MenuItem>Delete</MenuItem>
                  </ContextMenu>
                </ListItemView>
              )}
            </DomainList.Item>
          </DomainList.List>
        </Section>
      </SettingsProvider>
    );
  },
};

export default meta;

type Story = StoryObj<typeof List>;

export const Default: Story = {};

export const WithSummary: Story = {
  render: () => {
    const InvoiceList = typedList<{
      id: string;
      date: string;
      amount: string;
    }>();

    return (
      <Section>
        <Heading>Invoices</Heading>
        <InvoiceList.List batchSize={5} aria-label="Invoices">
          <ListSummary position="bottom">
            <Flex justify="end">
              <Text>
                <strong>Total: 41,00 €</strong>
              </Text>
            </Flex>
          </ListSummary>
          <InvoiceList.StaticData
            data={[
              { id: "RG100000", date: "1.9.2024", amount: "25,00 €" },
              { id: "RG100001", date: "12.9.2024", amount: "12,00 €" },
              { id: "RG100002", date: "3.10.2024", amount: "4,00 €" },
            ]}
          />
          <InvoiceList.Item textValue={(invoice) => invoice.id}>
            {(invoice) => (
              <ListItemView>
                <Heading level={3}>{invoice.id}</Heading>
                <Text>
                  {invoice.date} - {invoice.amount}
                </Text>
              </ListItemView>
            )}
          </InvoiceList.Item>
        </InvoiceList.List>
      </Section>
    );
  },
};
interface Invoice {
  id: string;
  date: string;
  amount: string;
}

const allInvoices: Invoice[] = Array.from({ length: 460 }, (_, i) => ({
  id: `RG${100000 + i}`,
  date: `${(i % 28) + 1}.9.2024`,
  amount: `${(i % 50) + 1},00 €`,
}));

const loadInvoices: AsyncDataLoader<Invoice> = async (opts) => {
  await new Promise((resolve) => setTimeout(resolve, 600));

  const offset = opts?.pagination?.offset ?? 0;
  const limit = opts?.pagination?.limit ?? allInvoices.length;

  return {
    data: allInvoices.slice(offset, offset + limit),
    itemTotalCount: allInvoices.length,
  };
};

export const InfiniteScroll: Story = {
  render: () => {
    const InvoiceList = typedList<Invoice>();

    return (
      <Section>
        <Heading>Invoices</Heading>
        <InvoiceList.List batchSize={20} aria-label="Invoices" infiniteScroll>
          <InvoiceList.LoaderAsync manualPagination>
            {loadInvoices}
          </InvoiceList.LoaderAsync>
          <InvoiceList.Item textValue={(invoice) => invoice.id}>
            {(invoice) => (
              <ListItemView>
                <Heading level={3}>{invoice.id}</Heading>
                <Text>
                  {invoice.date} - {invoice.amount}
                </Text>
              </ListItemView>
            )}
          </InvoiceList.Item>
        </InvoiceList.List>
      </Section>
    );
  },
};

export const WithAccordion: Story = {
  render: () => {
    const List = typedList<{
      id: string;
    }>();

    return (
      <List.List batchSize={5} aria-label="Invoices" accordion>
        <List.StaticData
          data={[{ id: "Tatooine" }, { id: "Hoth" }, { id: "Endor" }]}
        />
        <List.Item
          textValue={(invoice) => invoice.id}
          defaultExpanded={(invoice) => invoice.id === "Tatooine"}
        >
          {(invoice) => (
            <ListItemView>
              <Heading>{invoice.id}</Heading>
              <Content slot="bottom">
                <Text>{dummyText.long}</Text>
              </Content>
            </ListItemView>
          )}
        </List.Item>
      </List.List>
    );
  },
};

const endlessPromise = new Promise(() => {
  // never resolve
});

export const LoadingView: Story = {
  render: () => {
    return (
      <List aria-label="Invoices">
        <ListLoaderHooks>
          {() => {
            throw endlessPromise;
          }}
        </ListLoaderHooks>
        <ListItem
          loadingView={
            <ListItemView>
              <Avatar>
                <Skeleton height="600px" width="600px" />
              </Avatar>
              <Heading>
                <SkeletonText width="10em" />
              </Heading>
            </ListItemView>
          }
          showTiles
        >
          {() => <ListItemView />}
        </ListItem>
        <Table>
          <TableHeader>
            <TableColumn>ID</TableColumn>
            <TableColumn>Name</TableColumn>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell loadingView={<Skeleton width="5em" height="3em" />}>
                {() => <Avatar />}
              </TableCell>
              <TableCell loadingView={<SkeletonText width="10em" />}>
                {() => <Text>Static text</Text>}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </List>
    );
  },
};

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const loadPlanets: AsyncDataLoader<string> = async () => {
  await delay(2000);
  const data = ["Tatooine", "Hoth", "Endor"];
  return { data, itemTotalCount: data.length };
};

const loadPlanetName = async (planet: string) => {
  await delay(2000);
  return planet;
};

/** A tile without `ListItemView` and without a Suspense boundary of its own. */
const PlanetTile: FC<{ planet: string }> = ({ planet }) => {
  const name = usePromise(loadPlanetName, [planet]);
  return <Heading>{name}</Heading>;
};

const PlanetTileSkeleton: FC = () => (
  <Heading>
    <SkeletonText width="6em" />
  </Heading>
);

export const LoadingViewOfSuspendedItems: Story = {
  render: () => {
    const PlanetList = typedList<string>();

    return (
      <Suspense fallback={<Text>Loading planets…</Text>}>
        <PlanetList.List aria-label="Planets" defaultViewMode="tiles">
          <PlanetList.LoaderAsync disableInitialSuspenseBoundary>
            {loadPlanets}
          </PlanetList.LoaderAsync>
          <PlanetList.Item
            showList={false}
            showTiles
            textValue={(planet) => planet}
            loadingView={<PlanetTileSkeleton />}
          >
            {(planet) => <PlanetTile planet={planet} />}
          </PlanetList.Item>
        </PlanetList.List>
      </Suspense>
    );
  },
};

export const WithDateRangeFilter: Story = {
  render: () => {
    const List = typedList<{
      id: string;
      date: string;
    }>();

    const now = DateTime.now();

    return (
      <SettingsProvider type="localStorage" storageKey="listStory">
        <List.List
          batchSize={5}
          aria-label="Invoices"
          settingStorageKey="invoices"
        >
          <List.StaticData
            data={[
              { id: "RG100000", date: now.toISO() },
              { id: "RG100001", date: now.minus({ day: 1 }).toISO() },
              { id: "RG100002", date: now.minus({ day: 7 }).toISO() },
              { id: "RG100003", date: now.minus({ month: 1 }).toISO() },
            ]}
          />
          <List.Filter
            property="date"
            name="Date"
            mode="dateRange"
            dateRangeOptions={{
              maxValue: today(getLocalTimeZone()),
              withDatePickerPresets: true,
            }}
            autosave
          />
          <List.Item textValue={(invoice) => invoice.id}>
            {(invoice) => (
              <ListItemView>
                <Heading>{invoice.id}</Heading>
                <Text>
                  {DateTime.fromISO(invoice.date).toFormat("dd.MM.yyyy")}
                </Text>
              </ListItemView>
            )}
          </List.Item>
        </List.List>
      </SettingsProvider>
    );
  },
};

export const WithDateTimeRangeFilter: Story = {
  render: () => {
    const List = typedList<{
      id: string;
      message: string;
      createdAt: string;
    }>();

    const now = DateTime.now().startOf("minute");

    return (
      <List.List batchSize={5} aria-label="Logs">
        <List.StaticData
          data={[
            {
              id: "1",
              message: "Backup completed",
              createdAt: now.minus({ minutes: 20 }).toISO(),
            },
            {
              id: "2",
              message: "Cronjob failed",
              createdAt: now.minus({ hours: 3 }).toISO(),
            },
            {
              id: "3",
              message: "Deployment started",
              createdAt: now.minus({ hours: 9 }).toISO(),
            },
            {
              id: "4",
              message: "Certificate renewed",
              createdAt: now.minus({ days: 1, hours: 2 }).toISO(),
            },
          ]}
        />
        <List.Filter
          property="createdAt"
          name="Time"
          mode="dateRange"
          dateRangeOptions={{
            granularity: "minute",
            maxValue: today(getLocalTimeZone()),
          }}
        />
        <List.Item textValue={(log) => log.message}>
          {(log) => (
            <ListItemView>
              <Heading>{log.message}</Heading>
              <Text>
                {DateTime.fromISO(log.createdAt).toFormat("dd.MM.yyyy HH:mm")}
              </Text>
            </ListItemView>
          )}
        </List.Item>
      </List.List>
    );
  },
};

export const WithManyFilterValues: Story = {
  render: () => {
    const List = typedList<{
      id: string;
      planet: string;
    }>();

    const planets = [
      "Alderaan",
      "Bespin",
      "Coruscant",
      "Dagobah",
      "Endor",
      "Hoth",
      "Jakku",
      "Kashyyyk",
      "Mustafar",
      "Naboo",
      "Tatooine",
      "Yavin",
    ];

    return (
      <List.List batchSize={5} aria-label="Planets">
        <List.StaticData
          data={planets.map((planet) => ({ id: planet, planet }))}
        />
        <List.Filter property="planet" name="Planet" />
        <List.Item textValue={(item) => item.planet}>
          {(item) => (
            <ListItemView>
              <Heading>{item.planet}</Heading>
            </ListItemView>
          )}
        </List.Item>
      </List.List>
    );
  },
};

export const EmptyView: Story = {
  render: () => {
    const List = typedList<{
      id: string;
      date: string;
    }>();

    return (
      <List.List aria-label="Invoices">
        <List.StaticData data={[]} />
        <List.Item textValue={(invoice) => invoice.id}>{() => null}</List.Item>
      </List.List>
    );
  },
};

export const CustomEmptyView: Story = {
  render: () => {
    const List = typedList<{
      id: string;
      date: string;
    }>();

    const emptyView = (
      <IllustratedMessage>
        <IconInvoice />
        <Heading>No invoices found</Heading>
        <Text>
          If you haven't added any invoices yet, start by creating a new one.
        </Text>
      </IllustratedMessage>
    );

    return (
      <List.List aria-label="Invoices" emptyView={emptyView}>
        <List.Search />
        <List.Filter property="id" name="ID" />
        <List.StaticData data={[]} />
        <List.Item showTiles textValue={(invoice) => invoice.id}>
          {() => null}
        </List.Item>
      </List.List>
    );
  },
};

export const NoSearchResultView: Story = {
  render: () => {
    const List = typedList<{
      id: string;
      date: string;
    }>();

    return (
      <List.List aria-label="Invoices">
        <List.Filter property="id" name="ID" defaultSelected={["123"]} />
        <List.StaticData data={[]} />
        <List.Item textValue={(invoice) => invoice.id}>{() => null}</List.Item>
      </List.List>
    );
  },
};
