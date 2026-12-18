import {
  Button,
  ContentColorScope,
  Flex,
  Link,
  Text,
} from "@mittwald/flow-react-components";

<ContentColorScope color="light">
  <div
    style={{
      alignSelf: "stretch",
      backgroundColor:
        "var(--info-solid-background-color--default)",
    }}
  >
    <Flex
      wrap="wrap"
      align="center"
      justify="center"
      rowGap="s"
      columnGap="l"
      paddingBlock="s"
      paddingInline="m"
    >
      <Text>
        Es ist eine Wartung geplant.{" "}
        <Link href="#">Mehr erfahren</Link>
      </Text>
      <Button variant="outline" color="secondary" size="s">
        Ausblenden
      </Button>
    </Flex>
  </div>
</ContentColorScope>;
