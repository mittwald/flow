import { testEnvironments } from "@/tests/lib/environments";
import { expect, test } from "vitest";
import { page } from "vitest/browser";

test.each(testEnvironments)(
  "a modal is named by its heading without the close button (%s)",
  async ({ render, components: { Modal, Heading, Content, Text } }) => {
    await render(
      <Modal isDefaultOpen>
        <Heading>Pick a Jedi</Heading>
        <Content>
          <Text>Briefing</Text>
        </Content>
      </Modal>,
    );

    await expect
      .element(page.getByRole("dialog"))
      .toHaveAccessibleName("Pick a Jedi");
  },
);

test.each(testEnvironments)(
  "a modal is named by the heading of its illustrated message (%s)",
  async ({
    render,
    components: { Modal, Heading, Content, Text, IllustratedMessage },
  }) => {
    await render(
      <Modal isDefaultOpen>
        <Content>
          <IllustratedMessage>
            <Heading>Deletion failed</Heading>
            <Text>Please try again later.</Text>
          </IllustratedMessage>
        </Content>
      </Modal>,
    );

    await expect
      .element(page.getByRole("dialog"))
      .toHaveAccessibleName("Deletion failed");
  },
);

test.each(testEnvironments)(
  "a modal heading wins over the heading of an illustrated message (%s)",
  async ({
    render,
    components: { Modal, Heading, Content, IllustratedMessage },
  }) => {
    await render(
      <Modal isDefaultOpen>
        <Heading>Pick a Jedi</Heading>
        <Content>
          <IllustratedMessage>
            <Heading>Deletion failed</Heading>
          </IllustratedMessage>
        </Content>
      </Modal>,
    );

    await expect
      .element(page.getByRole("dialog"))
      .toHaveAccessibleName("Pick a Jedi");
  },
);
