import {
  Action,
  Button,
  Heading,
  Label,
  Modal,
  ModalTrigger,
  TextField,
  Wizard,
  WizardStep,
  WizardStepList,
  WizardStepTitle,
} from "@/index";
import { cleanupRemote, renderRemote } from "@/tests/lib/environment";
import { page, userEvent } from "vitest/browser";
import { afterEach, expect, test } from "vitest";
import { defineComponent, h } from "vue";

afterEach(() => cleanupRemote());

const next = (label = "Next") =>
  h(Action, { wizard: "next" }, () => h(Button, null, () => label));

const previous = () =>
  h(Action, { wizard: "previous" }, () => h(Button, null, () => "Back"));

const createCargoStep = (resolveWhen: Promise<void>) =>
  defineComponent({
    async setup() {
      await resolveWhen;
      return () => h(Heading, null, () => "Cargo loaded");
    },
  });

const renderWizard = (
  options: {
    cargo?: () => unknown;
  } = {},
) =>
  renderRemote(
    defineComponent(
      () => () =>
        h(Wizard, null, () => [
          h(WizardStepList, { "aria-label": "Steps" }),
          h(WizardStep, { id: "crew" }, () => [
            h(WizardStepTitle, null, () => "Crew"),
            next(),
          ]),
          h(WizardStep, { id: "cargo" }, () => [
            h(WizardStepTitle, null, () => "Cargo"),
            options.cargo?.(),
            previous(),
            next(),
          ]),
          h(WizardStep, { id: "launch" }, () => [
            h(WizardStepTitle, null, () => "Launch"),
            h(TextField, { isInvalid: true }, () =>
              h(Label, null, () => "Pilot"),
            ),
          ]),
        ]),
    ),
  );

test("the next step takes the focus with its title, the first one does not", async () => {
  renderWizard();

  await expect
    .element(page.getByRole("heading", { name: "Crew" }))
    .toBeVisible();
  await expect
    .element(page.getByRole("heading", { name: "Crew" }))
    .not.toHaveFocus();

  await page.getByRole("button", { name: "Next" }).click();
  await expect
    .element(page.getByRole("heading", { name: "Cargo", exact: true }))
    .toHaveFocus();
  await expect
    .element(page.getByRole("heading", { name: "Crew" }))
    .not.toBeInTheDocument();
});

test("an invalid field takes the focus instead of the title", async () => {
  renderWizard();

  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await expect
    .element(page.getByRole("textbox", { name: "Pilot" }))
    .toHaveFocus();
});

test("the back action is hidden on the first step and returns from the next", async () => {
  renderWizard();

  await expect
    .element(page.getByRole("heading", { name: "Crew" }))
    .toBeVisible();
  await expect
    .element(page.getByRole("button", { name: "Back" }))
    .not.toBeInTheDocument();

  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Back" }).click();
  await expect
    .element(page.getByRole("heading", { name: "Crew" }))
    .toHaveFocus();
});

test("the step list returns to a visited step only", async () => {
  renderWizard();

  await page.getByRole("button", { name: "Next" }).click();
  await expect
    .element(page.getByRole("heading", { name: "Cargo", exact: true }))
    .toBeVisible();
  await expect
    .element(page.getByRole("tab", { name: "Launch" }))
    .toHaveAttribute("aria-disabled", "true");

  await userEvent.click(page.getByRole("tab", { name: "Completed Crew" }));
  await expect
    .element(page.getByRole("heading", { name: "Crew" }))
    .toBeVisible();
});

const deferred = () => {
  let resolve = (): void => undefined;
  const promise = new Promise<void>((r) => (resolve = r));
  return { promise, resolve };
};

test("the transition keeps the step on screen while the next one loads", async () => {
  const cargo = deferred();
  const CargoStep = createCargoStep(cargo.promise);
  renderWizard({ cargo: () => h(CargoStep) });

  await page.getByRole("button", { name: "Next" }).click();
  await expect
    .element(page.getByRole("button", { name: "Next" }))
    .toBeVisible();
  await expect
    .element(page.getByRole("heading", { name: "Crew" }))
    .toBeVisible();

  cargo.resolve();
  await expect
    .element(page.getByRole("heading", { name: "Cargo", exact: true }))
    .toHaveFocus();
  await expect
    .element(page.getByRole("heading", { name: "Cargo loaded" }))
    .toBeVisible();
});

test("a step with preventReturn cannot be returned to", async () => {
  renderRemote(
    defineComponent(
      () => () =>
        h(Wizard, null, () => [
          h(WizardStep, { id: "crew" }, () => [
            h(WizardStepTitle, null, () => "Crew"),
            next(),
          ]),
          h(WizardStep, { id: "order", preventReturn: true }, () => [
            h(WizardStepTitle, null, () => "Order"),
            next(),
          ]),
          h(WizardStep, { id: "done" }, () => [
            h(WizardStepTitle, null, () => "Done"),
            previous(),
          ]),
        ]),
    ),
  );

  await page.getByRole("button", { name: "Next" }).click();
  await expect
    .element(page.getByRole("heading", { name: "Order" }))
    .toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await expect
    .element(page.getByRole("heading", { name: "Done" }))
    .toBeVisible();
  await expect
    .element(page.getByRole("button", { name: "Back" }))
    .not.toBeInTheDocument();
});

test("in a modal without a heading of its own, the step title is the modal's title", async () => {
  renderRemote(
    defineComponent(
      () => () =>
        h(ModalTrigger, { isDefaultOpen: true }, () => [
          h(Button, null, () => "Open"),
          h(Modal, null, () =>
            h(Wizard, null, () => [
              h(WizardStep, { id: "crew" }, () => [
                h(WizardStepTitle, null, () => "Crew"),
                next(),
              ]),
              h(WizardStep, { id: "cargo" }, () => [
                h(WizardStepTitle, null, () => "Cargo"),
              ]),
            ]),
          ),
        ]),
    ),
  );

  await expect
    .element(page.getByRole("dialog", { name: "Crew" }))
    .toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await expect
    .element(page.getByRole("heading", { name: "Cargo" }))
    .toHaveFocus();
  await expect
    .element(page.getByRole("dialog", { name: "Cargo" }))
    .toBeVisible();
});
