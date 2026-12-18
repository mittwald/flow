/** @jsxImportSource @/app/remote-vue/_lib */
import { ComponentGroupPage } from "@/app/remote-vue/_demos/components/lib/ComponentGroupPage";
import {
  AccentBox,
  Accordion,
  AccordionGroup,
  Avatar,
  Badge,
  Button,
  ColumnLayout,
  Combine,
  Content,
  ContentColorScope,
  Flex,
  Heading,
  Initials,
  Label,
  LabeledValue,
  LayoutCard,
  Link,
  Option,
  Popover,
  PopoverTrigger,
  Section,
  Select,
  Separator,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Tabs,
  TabTitle,
  Text,
  TextField,
  ThemeScope,
} from "@mittwald/flow-remote-vue-components";
import { defineComponent, h, ref } from "vue";

/** The counterpart of `src/app/remote/components/structure/page.tsx`. */
export const StructureDemo = defineComponent({
  name: "StructureDemo",

  setup() {
    const expandedKeys = ref<Iterable<string>>(["fleet"]);

    return () => (
      <ComponentGroupPage title="Structure">
        <Section>
          <Heading level={3}>AccentBox</Heading>
          <ColumnLayout>
            <AccentBox backgroundColor="blue">
              <Section>
                <Heading level={4}>Join the Rebel Alliance</Heading>
                <Text>We need pilots, engineers and droids with spirit.</Text>
                <Link href="#">Sign up</Link>
              </Section>
            </AccentBox>
            <AccentBox backgroundColor="sage">
              <Section>
                <Heading level={4}>Visit Hoth</Heading>
                <Text>The whole box is a link to the briefing.</Text>
                <Link slot="action" href="#">
                  Read the briefing
                </Link>
              </Section>
            </AccentBox>
            <AccentBox backgroundColor="gradient-navy">
              <Section>
                <Heading level={4}>Pick a squadron</Heading>
                <Text>The whole box selects, the link stays on its own.</Text>
                <Button slot="action">Select Rogue Squadron</Button>
                <Link href="#">Squadron history</Link>
              </Section>
            </AccentBox>
          </ColumnLayout>
        </Section>

        <Section>
          <Heading level={3}>Accordion</Heading>
          <Accordion>
            <Text>
              Experimental features
              <Badge>Beta</Badge>
            </Text>
            <Content>
              <Text>Features that may still change.</Text>
            </Content>
          </Accordion>
        </Section>

        <Section>
          <Heading level={3}>AccordionGroup</Heading>
          <Text>Expanded: {[...expandedKeys.value].join(", ") || "none"}</Text>
          <AccordionGroup
            allowsMultipleExpanded={false}
            expandedKeys={expandedKeys.value}
            onExpandedChange={(keys: Set<string>) =>
              (expandedKeys.value = keys)
            }
          >
            <Accordion id="fleet">
              <Heading level={4}>
                Fleet
                <Badge>12 ships</Badge>
              </Heading>
              <Content>
                <Text>Star Destroyers, TIE fighters and shuttles.</Text>
              </Content>
            </Accordion>
            <Accordion id="stations">
              <Heading level={4}>Stations</Heading>
              <Content>
                <Text>The Death Star and its outposts.</Text>
              </Content>
            </Accordion>
          </AccordionGroup>
        </Section>

        <Section>
          <Heading level={3}>ColumnLayout</Heading>
          <ColumnLayout>
            <LabeledValue>
              <Label>Pilot</Label>
              <Content>Luke Skywalker</Content>
            </LabeledValue>
            <LabeledValue>
              <Label>Ship</Label>
              <Content>X-wing</Content>
            </LabeledValue>
            <LabeledValue>
              <Label>Squadron</Label>
              <Content>Red Five</Content>
            </LabeledValue>
          </ColumnLayout>
        </Section>

        <Section>
          <Heading level={3}>Combine</Heading>
          <Combine>
            <Avatar>
              <Initials>Leia Organa</Initials>
            </Avatar>
            <Text>
              {/* `h()`: this JSX runtime types native elements without
                  `children`. */}
              {h("strong", "Leia Organa")}
              General
            </Text>
          </Combine>
        </Section>

        <Section>
          <Heading level={3}>ContentColorScope</Heading>
          <AccentBox backgroundColor="#1d1e5b" color="default">
            <ContentColorScope color="light-static">
              <Section>
                <Heading level={4}>Maintenance planned</Heading>
                <Text>
                  The scope sets the content color on a custom background.
                </Text>
                <Link href="#">Learn more</Link>
                <Button variant="outline" color="secondary">
                  Hide
                </Button>
              </Section>
            </ContentColorScope>
          </AccentBox>
        </Section>

        <Section>
          <Heading level={3}>Flex</Heading>
          <Flex gap="m" align="center">
            <Button>Launch</Button>
            <Text>All systems go.</Text>
          </Flex>
        </Section>

        <Section>
          <Heading level={3}>LayoutCard</Heading>
          <LayoutCard>
            <Text>Hangar bay 94</Text>
          </LayoutCard>
        </Section>

        <Section>
          <Heading level={3}>Section</Heading>
          <Section>
            <Heading level={4}>Mission briefing</Heading>
            <Text>Destroy the shield generator on Endor.</Text>
          </Section>
        </Section>

        <Section>
          <Heading level={3}>Separator</Heading>
          <Text>Light side</Text>
          <Separator />
          <Text>Dark side</Text>
        </Section>

        <Section>
          <Heading level={3}>Table</Heading>
          <Table aria-label="Fleet">
            <TableHeader>
              <TableColumn>Ship</TableColumn>
              <TableColumn>Class</TableColumn>
              <TableColumn>Crew</TableColumn>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>Millennium Falcon</TableCell>
                <TableCell>Light freighter</TableCell>
                <TableCell>4</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>X-wing</TableCell>
                <TableCell>Starfighter</TableCell>
                <TableCell>1</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Section>

        <Section>
          <Heading level={3}>Tabs</Heading>
          {/* An inactive tab is deactivated, not unmounted: it keeps its state,
              but must not leave an overlay on screen. */}
          <Tabs aria-label="Hangar bay">
            <Tab id="manifest">
              <TabTitle>Manifest</TabTitle>
              <Section>
                <Text>
                  Type a name, switch to the paint job and come back. The entry
                  is still there.
                </Text>
                <TextField>
                  <Label>Freighter name</Label>
                </TextField>
              </Section>
            </Tab>
            <Tab id="paint">
              <TabTitle>Paint job</TabTitle>
              <Section>
                <Text>
                  Open the hull colour list or the notes, then double-click the
                  manifest tab. Neither overlay may survive the switch.
                </Text>
                <Select>
                  <Label>Hull colour</Label>
                  <Option>Imperial grey</Option>
                  <Option>Rebel orange</Option>
                  <Option>Corellian red</Option>
                </Select>
                <PopoverTrigger>
                  <Button>Hangar notes</Button>
                  <Popover>
                    <Text>Leave the tab while this is open.</Text>
                  </Popover>
                </PopoverTrigger>
              </Section>
            </Tab>
          </Tabs>
        </Section>

        <Section>
          <Heading level={3}>ThemeScope</Heading>
          <ThemeScope theme="dark">
            <LayoutCard>
              <Section>
                <Text>Dark scope</Text>
                <PopoverTrigger>
                  <Button>Popover in the dark scope</Button>
                  <Popover>
                    <Text>Follows the dark scope.</Text>
                  </Popover>
                </PopoverTrigger>
                <ThemeScope theme="light">
                  <LayoutCard>
                    <Text>Light scope inside the dark one</Text>
                  </LayoutCard>
                </ThemeScope>
              </Section>
            </LayoutCard>
          </ThemeScope>
        </Section>
      </ComponentGroupPage>
    );
  },
});
