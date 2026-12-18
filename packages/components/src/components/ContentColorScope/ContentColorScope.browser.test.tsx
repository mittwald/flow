import { expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { ContentColorScope } from "@/components/ContentColorScope";
import { Button } from "@/components/Button";
import { Content } from "@/components/Content";
import { Heading } from "@/components/Heading";
import { Link } from "@/components/Link";
import { Text } from "@/components/Text";

test("Content inside takes the color of the scope", async () => {
  await render(
    <ContentColorScope color="light-static">
      <Heading>Heading</Heading>
      <Text>Text</Text>
      <Link href="#">Link</Link>
      <Button color="secondary">Secondary</Button>
      <Content>
        <Text>Text in Content</Text>
      </Content>
    </ContentColorScope>,
  );

  await expect
    .element(page.getByRole("heading"))
    .toHaveClass("flow--heading--light-static");
  await expect
    .element(page.getByText("Text", { exact: true }))
    .toHaveClass("flow--text--light-static");
  await expect
    .element(page.getByRole("link"))
    .toHaveClass("flow--link--light-static");
  await expect
    .element(page.getByRole("button"))
    .toHaveClass("flow--button--light-static");
  await expect
    .element(page.getByText("Text in Content"))
    .toHaveClass("flow--text--light-static");
});

test("A nested scope replaces the outer color", async () => {
  await render(
    <ContentColorScope color="light-static">
      <ContentColorScope color="dark-static">
        <Text>Text</Text>
      </ContentColorScope>
    </ContentColorScope>,
  );

  await expect
    .element(page.getByText("Text"))
    .toHaveClass("flow--text--dark-static");
});
