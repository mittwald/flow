import Action from "@/components/Action";
import ActionGroup from "@/components/ActionGroup";
import Button from "@/components/Button";
import Content from "@/components/Content";
import Heading from "@/components/Heading";
import IllustratedMessage from "@/components/IllustratedMessage";
import Label from "@/components/Label";
import ModalTrigger from "@/components/Modal/components/ModalTrigger";
import Skeleton from "@/components/Skeleton";
import Modal from "@/components/Modal/Modal";
import Text from "@/components/Text";
import TextField from "@/components/TextField";
import { Field, Form, SubmitButton } from "@/integrations/react-hook-form";
import { ComponentDefaultsProvider } from "@/components/ComponentDefaultsProvider";
import { type OverlayController, useModalController } from "@/lib/controller";
import { type ReactNode, useState } from "react";
import { useForm } from "react-hook-form";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { Render } from "../public";
import { commands } from "vitest/browser";
import { sleep } from "@/lib/promises/sleep";
import { ClearPropsContext } from "@/components/ClearPropsContext/ClearPropsContext";
import Div from "@/components/Div";
import { IconClose } from "@/components/Icon/components/icons";
import styles from "./Modal.module.scss";

test("Modal is open when using props", async () => {
  const dom = await render(
    <Modal isOpen>
      <Content>
        <Text data-testid="modal-text">Hello World</Text>
      </Content>
    </Modal>,
  );

  const modalText = dom.getByTestId("modal-text");
  expect(modalText).toBeInTheDocument();

  await dom.rerender(
    <Modal isOpen={false}>
      <Content>
        <Text data-testid="modal-text">Hello World</Text>
      </Content>
    </Modal>,
  );

  await expect.element(modalText).not.toBeInTheDocument();
});

test("Modal can be controlled with modal controller", async () => {
  const Test = () => {
    const controller = useModalController();

    return (
      <>
        <Modal controller={controller}>
          <Content>
            <Text data-testid="modal-text">Hello World</Text>
          </Content>
        </Modal>
        <Button
          data-testid="open-modal-button"
          onPress={() => controller.open()}
        >
          Open Modal
        </Button>
      </>
    );
  };

  const dom = await render(<Test />);
  const modalText = dom.getByTestId("modal-text");
  const openModalButton = dom.getByTestId("open-modal-button");
  expect(modalText).not.toBeInTheDocument();

  await userEvent.click(openModalButton);
  await expect.element(modalText).toBeInTheDocument();
});

/*
 * Nothing inside a mounted modal may cross React's controlled/uncontrolled
 * line. #3026 read the nine warnings this file used to emit as a flip of the
 * modal's own open state; they came from the `TextField` in the tests below,
 * whose value only became controlled once the first keystroke landed.
 */
test("Modal and its fields stay on one side of the controlled line", async () => {
  const warn = vitest.spyOn(console, "warn");

  const Test = () => {
    const form = useForm();

    return (
      <ModalTrigger>
        <Button>Open Modal</Button>
        <Modal>
          <Content>
            <Text data-testid="modal-text">Hello World</Text>
            <Form form={form} onSubmit={vitest.fn()}>
              <Field name="testField">
                <TextField aria-label="Test field" />
              </Field>
            </Form>
          </Content>
          <ActionGroup>
            <Action closeModal>
              <Button>Close modal</Button>
            </Action>
          </ActionGroup>
        </Modal>
      </ModalTrigger>
    );
  };

  try {
    const dom = await render(<Test />);

    await userEvent.click(
      dom.getByRole("button", { name: "Open Modal", exact: true }),
    );
    await userEvent.type(dom.getByRole("textbox"), "Some changes");
    await userEvent.click(
      dom.getByRole("button", { name: "Close modal", exact: true }),
    );
    await expect.element(dom.getByTestId("modal-text")).not.toBeInTheDocument();

    expect(warn.mock.calls.flat().join("\n")).not.toContain(
      "uncontrolled to controlled",
    );
  } finally {
    warn.mockRestore();
  }
});

test("Modal with dirty form requires confirmation", async () => {
  const Test = () => {
    const form = useForm();

    return (
      <ModalTrigger>
        <Button>Open Modal</Button>
        <Modal>
          <Content>
            <Text data-testid="modal-text">Hello World</Text>
            <Form form={form} onSubmit={vitest.fn()}>
              <Field name="testField">
                <TextField />
              </Field>
              <Action closeModal>
                <SubmitButton showFeedback={false}>Submit</SubmitButton>
                <Button>Try close</Button>
              </Action>
            </Form>
          </Content>
        </Modal>
      </ModalTrigger>
    );
  };

  const dom = await render(<Test />);

  const modalText = dom.getByTestId("modal-text");
  const submitButton = dom.getByRole("button", { name: "Submit", exact: true });
  const openModalButton = dom.getByRole("button", {
    name: "Open Modal",
    exact: true,
  });
  const tryCloseModalButton = dom.getByRole("button", {
    name: "Try close",
    exact: true,
  });
  const confirmCloseModalButton = dom.getByRole("button", {
    name: "Close",
    exact: true,
  });
  const cancelConfirmCloseModalButton = dom.getByRole("button", {
    name: "Keep editing",
    exact: true,
  });
  const input = dom.getByRole("textbox");

  await userEvent.click(openModalButton);
  await userEvent.type(input, "Some changes");
  await userEvent.click(tryCloseModalButton);
  expect(modalText).toBeInTheDocument();

  await userEvent.click(cancelConfirmCloseModalButton);
  expect(modalText).toBeInTheDocument();

  await userEvent.click(tryCloseModalButton);
  await userEvent.click(confirmCloseModalButton);
  await expect.element(modalText).not.toBeInTheDocument();

  await userEvent.click(openModalButton);
  await userEvent.click(submitButton);
  await expect.element(modalText).not.toBeInTheDocument();
});

test("Modal keeps requiring confirmation after a submit that does not close it", async () => {
  const Test = () => {
    const form = useForm();
    const [step, setStep] = useState<"one" | "two">("one");

    return (
      <Modal isDefaultOpen>
        <Content>
          <Text data-testid="modal-text">Hello World</Text>
          <Form form={form} onSubmit={() => setStep("two")}>
            {step === "one" && (
              <Field name="testField">
                <TextField />
              </Field>
            )}
            {step === "two" && <Text data-testid="step-two">Step two</Text>}
            <SubmitButton showFeedback={false}>Continue</SubmitButton>
          </Form>
        </Content>
      </Modal>
    );
  };

  const dom = await render(<Test />);

  const modalText = dom.getByTestId("modal-text");
  const stepTwoText = dom.getByTestId("step-two");
  const continueButton = dom.getByRole("button", {
    name: "Continue",
    exact: true,
  });
  const cancelConfirmCloseModalButton = dom.getByRole("button", {
    name: "Keep editing",
    exact: true,
  });
  const input = dom.getByRole("textbox");

  await userEvent.type(input, "Some changes");

  // The confirmation is armed while the form is dirty
  await userEvent.keyboard("{Escape}");
  await userEvent.click(cancelConfirmCloseModalButton);
  expect(modalText).toBeInTheDocument();

  // Advancing the wizard does not save anything – the unsaved input is still at
  // risk, so the confirmation must stay armed
  await userEvent.click(continueButton);
  await expect.element(stepTwoText).toBeInTheDocument();

  await userEvent.keyboard("{Escape}");
  await expect.element(cancelConfirmCloseModalButton).toBeInTheDocument();
  expect(modalText).toBeInTheDocument();
});

test("Modal closed by its own Form submit needs no confirmation", async () => {
  // Every way a Form submit can end up closing the surrounding Modal – all of
  // them must get through without the "unsaved changes" confirmation, even
  // though the form is dirty at the time of the submit.
  const variants = {
    "synchronously in onSubmit": {
      onSubmit: (close: () => void) => () => close(),
      showFeedback: false,
    },
    "after an awaited async onSubmit": {
      onSubmit: (close: () => void) => async () => {
        await sleep(10);
        close();
      },
      showFeedback: false,
    },
    "in the after-submit callback": {
      onSubmit: (close: () => void) => () => close,
      showFeedback: false,
    },
    "in the after-submit callback, with success feedback": {
      onSubmit: (close: () => void) => () => close,
      showFeedback: true,
    },
  };

  for (const [variant, { onSubmit, showFeedback }] of Object.entries(
    variants,
  )) {
    const Test = () => {
      const controller = useModalController({ isDefaultOpen: true });
      const form = useForm();

      return (
        <Modal controller={controller}>
          <Content>
            <Text data-testid="modal-text">Hello World</Text>
            <Form form={form} onSubmit={onSubmit(() => controller.close())}>
              <Field name="testField">
                <TextField />
              </Field>
              <SubmitButton showFeedback={showFeedback}>Save</SubmitButton>
            </Form>
          </Content>
        </Modal>
      );
    };

    const dom = await render(<Test />);

    const modalText = dom.getByTestId("modal-text");
    const saveButton = dom.getByRole("button", { name: "Save", exact: true });
    const input = dom.getByRole("textbox");

    await userEvent.type(input, "Some changes");
    await userEvent.click(saveButton);

    await vitest.waitFor(() =>
      expect(modalText, variant).not.toBeInTheDocument(),
    );
  }
});

test("Modal with resetted form does not require confirmation", async () => {
  const Test = () => {
    const form = useForm();

    return (
      <Modal isDefaultOpen>
        <Content>
          <Text data-testid="modal-text">Hello World</Text>
          <Form form={form} onSubmit={vitest.fn()}>
            <Field name="testField" defaultValue="">
              <TextField />
            </Field>
            <Action closeModal>
              <Button>Try close</Button>
            </Action>
            <Action onAction={() => form.reset()}>
              <Button>Reset form</Button>
            </Action>
          </Form>
        </Content>
      </Modal>
    );
  };

  const dom = await render(<Test />);

  const modalText = dom.getByTestId("modal-text");
  const tryCloseModalButton = dom.getByRole("button", {
    name: "Try close",
    exact: true,
  });
  const resetFormButton = dom.getByRole("button", {
    name: "Reset form",
    exact: true,
  });
  const input = dom.getByRole("textbox");

  await userEvent.type(input, "Some changes");
  await userEvent.click(resetFormButton);
  await userEvent.click(tryCloseModalButton);
  await expect.element(modalText).not.toBeInTheDocument();
});

test("Modal with dirty form does not require confirmation when using abort button", async () => {
  const Test = () => {
    const form = useForm();

    return (
      <Modal isDefaultOpen>
        <Content>
          <Text data-testid="modal-text">Hello World</Text>
          <Form form={form} onSubmit={vitest.fn()}>
            <Field name="testField">
              <TextField />
            </Field>
          </Form>
        </Content>
        <ActionGroup>
          <Action closeModal>
            <Button>Abort</Button>
          </Action>
          <Action closeOverlay="Modal">
            <Button>Abort #2</Button>
          </Action>
        </ActionGroup>
      </Modal>
    );
  };

  for (const buttonName of ["Abort", "Abort #2"]) {
    const dom = await render(<Test />);

    const modalText = dom.getByTestId("modal-text");
    const abortButton = dom.getByRole("button", {
      name: buttonName,
      exact: true,
    });
    const input = dom.getByRole("textbox");

    await userEvent.type(input, "Some changes");
    await userEvent.click(abortButton);
    await expect.element(modalText).not.toBeInTheDocument();
  }
});

test("Modal with dirty form does not require confirmation when the default is switched off", async () => {
  const Test = () => {
    const form = useForm();

    return (
      <ComponentDefaultsProvider
        defaults={{ Form: { confirmModalCloseOnUnsavedChanges: false } }}
      >
        <Modal isDefaultOpen>
          <Content>
            <Text data-testid="modal-text">Hello World</Text>
            <Form form={form} onSubmit={vitest.fn()}>
              <Field name="testField">
                <TextField />
              </Field>
              <Action closeModal>
                <Button>Try close</Button>
              </Action>
            </Form>
          </Content>
        </Modal>
      </ComponentDefaultsProvider>
    );
  };

  const dom = await render(<Test />);

  const modalText = dom.getByTestId("modal-text");
  const tryCloseModalButton = dom.getByRole("button", {
    name: "Try close",
    exact: true,
  });
  const input = dom.getByRole("textbox");

  await userEvent.type(input, "Some changes");
  await userEvent.click(tryCloseModalButton);
  await expect.element(modalText).not.toBeInTheDocument();
});

test("Modal with dirty form does not require confirmation when the form switches it off", async () => {
  const Test = () => {
    const form = useForm();

    return (
      <Modal isDefaultOpen>
        <Content>
          <Text data-testid="modal-text">Hello World</Text>
          <Form
            form={form}
            onSubmit={vitest.fn()}
            confirmModalCloseOnUnsavedChanges={false}
          >
            <Field name="testField">
              <TextField />
            </Field>
            <Action closeModal>
              <Button>Try close</Button>
            </Action>
          </Form>
        </Content>
      </Modal>
    );
  };

  const dom = await render(<Test />);

  const modalText = dom.getByTestId("modal-text");
  const tryCloseModalButton = dom.getByRole("button", {
    name: "Try close",
    exact: true,
  });
  const input = dom.getByRole("textbox");

  await userEvent.type(input, "Some changes");
  await userEvent.click(tryCloseModalButton);
  await expect.element(modalText).not.toBeInTheDocument();
});

test("Modal with dirty form requires confirmation when the form switches it on against the default", async () => {
  const Test = () => {
    const form = useForm();

    return (
      <ComponentDefaultsProvider
        defaults={{ Form: { confirmModalCloseOnUnsavedChanges: false } }}
      >
        <Modal isDefaultOpen>
          <Content>
            <Text data-testid="modal-text">Hello World</Text>
            <Form
              form={form}
              onSubmit={vitest.fn()}
              confirmModalCloseOnUnsavedChanges
            >
              <Field name="testField">
                <TextField />
              </Field>
              <Action closeModal>
                <Button>Try close</Button>
              </Action>
            </Form>
          </Content>
        </Modal>
      </ComponentDefaultsProvider>
    );
  };

  const dom = await render(<Test />);

  const modalText = dom.getByTestId("modal-text");
  const tryCloseModalButton = dom.getByRole("button", {
    name: "Try close",
    exact: true,
  });
  const input = dom.getByRole("textbox");

  await userEvent.type(input, "Some changes");
  await userEvent.click(tryCloseModalButton);
  expect(modalText).toBeInTheDocument();
  await expect
    .element(dom.getByRole("button", { name: "Keep editing", exact: true }))
    .toBeInTheDocument();
});

test("Modal with confirmOnClose requires confirmation", async () => {
  const dom = await render(
    <Modal isDefaultOpen confirmOnClose>
      <Content>
        <Text data-testid="modal-text">Hello World</Text>
        <Action closeModal>
          <Button>Try close</Button>
        </Action>
      </Content>
    </Modal>,
  );

  const modalText = dom.getByTestId("modal-text");
  const tryCloseModalButton = dom.getByRole("button", {
    name: "Try close",
    exact: true,
  });
  const confirmCloseModalButton = dom.getByRole("button", {
    name: "Close",
    exact: true,
  });
  const cancelConfirmCloseModalButton = dom.getByRole("button", {
    name: "Keep editing",
    exact: true,
  });

  await userEvent.keyboard("{Escape}");
  expect(modalText).toBeInTheDocument();

  await userEvent.click(cancelConfirmCloseModalButton);
  expect(modalText).toBeInTheDocument();

  await userEvent.click(tryCloseModalButton);
  expect(modalText).toBeInTheDocument();

  await userEvent.click(confirmCloseModalButton);
  await expect.element(modalText).not.toBeInTheDocument();
});

test.each([
  {
    closedBy: "a close that bypasses it",
    close: (controller: OverlayController) =>
      controller.close({ bypassConfirmation: true }),
  },
  {
    closedBy: "a close a grant allows",
    close: (controller: OverlayController) => {
      const release = controller.grantCloseWithoutConfirmation();
      controller.close();
      release();
    },
  },
])("Modal does not ask again on reopen after $closedBy", async ({ close }) => {
  let controller: OverlayController | undefined;
  const Test = () => {
    controller = useModalController();
    return (
      <Modal controller={controller} confirmOnClose>
        <Content>
          <Text data-testid="modal-text">Hello World</Text>
        </Content>
      </Modal>
    );
  };

  const dom = await render(<Test />);
  const modalText = dom.getByTestId("modal-text");
  const keepEditingButton = dom.getByRole("button", {
    name: "Keep editing",
    exact: true,
  });
  if (!controller) {
    throw new Error("The modal controller was not created");
  }

  controller.open();
  await expect.element(modalText).toBeInTheDocument();
  await userEvent.keyboard("{Escape}");
  await expect.element(keepEditingButton).toBeInTheDocument();

  close(controller);
  await expect.element(modalText).not.toBeInTheDocument();

  controller.open();
  await expect.element(modalText).toBeInTheDocument();
  expect(controller.showConfirmationModal).toBe(false);
  await sleep(200);
  expect(keepEditingButton).not.toBeInTheDocument();
});

test("Modal does not ask when its withdrawn confirmation is required again", async () => {
  let controller: OverlayController | undefined;
  let setConfirmOnClose: ((confirmOnClose: boolean) => void) | undefined;
  const Test = () => {
    const [confirmOnClose, setConfirmOnCloseState] = useState(true);
    setConfirmOnClose = setConfirmOnCloseState;
    controller = useModalController({ isDefaultOpen: true });
    return (
      <Modal controller={controller} confirmOnClose={confirmOnClose}>
        <Content>
          <Text data-testid="modal-text">
            {confirmOnClose ? "Armed" : "Disarmed"}
          </Text>
        </Content>
      </Modal>
    );
  };

  const dom = await render(<Test />);
  const modalText = dom.getByTestId("modal-text");
  const keepEditingButton = dom.getByRole("button", {
    name: "Keep editing",
    exact: true,
  });
  if (!controller || !setConfirmOnClose) {
    throw new Error("The test component was not rendered");
  }

  await expect.element(modalText).toHaveTextContent("Armed");
  await userEvent.keyboard("{Escape}");
  await expect.element(keepEditingButton).toBeInTheDocument();

  setConfirmOnClose(false);
  await expect.element(modalText).toHaveTextContent("Disarmed");
  await expect.element(keepEditingButton).not.toBeInTheDocument();

  setConfirmOnClose(true);
  await expect.element(modalText).toHaveTextContent("Armed");
  expect(controller.showConfirmationModal).toBe(false);
  await sleep(200);
  expect(keepEditingButton).not.toBeInTheDocument();
  expect(modalText).toBeInTheDocument();
});

test("Modal only requires confirmation while confirmOnClose is enabled", async () => {
  const Test = () => {
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

    return (
      <ModalTrigger>
        <Button>Open Modal</Button>
        <Modal confirmOnClose={hasUnsavedChanges}>
          <Content>
            <Text data-testid="modal-text">Hello World</Text>
            <Button onPress={() => setHasUnsavedChanges(true)}>
              Change something
            </Button>
            <Action closeModal>
              <Button>Try close</Button>
            </Action>
          </Content>
        </Modal>
      </ModalTrigger>
    );
  };

  const dom = await render(<Test />);

  const modalText = dom.getByTestId("modal-text");
  const openModalButton = dom.getByRole("button", {
    name: "Open Modal",
    exact: true,
  });
  const changeButton = dom.getByRole("button", {
    name: "Change something",
    exact: true,
  });
  const tryCloseModalButton = dom.getByRole("button", {
    name: "Try close",
    exact: true,
  });
  const confirmCloseModalButton = dom.getByRole("button", {
    name: "Close",
    exact: true,
  });

  // Nothing to lose yet: the modal closes right away
  await userEvent.click(openModalButton);
  await userEvent.click(tryCloseModalButton);
  await expect.element(modalText).not.toBeInTheDocument();

  await userEvent.click(openModalButton);
  await userEvent.click(changeButton);
  await userEvent.click(tryCloseModalButton);
  expect(modalText).toBeInTheDocument();

  await userEvent.click(confirmCloseModalButton);
  await expect.element(modalText).not.toBeInTheDocument();
});

test("Modal with confirmOnClose is not overruled by a contained Form", async () => {
  const Test = () => {
    const form = useForm();

    return (
      <Modal isDefaultOpen confirmOnClose>
        <Content>
          <Text data-testid="modal-text">Hello World</Text>
          <Form form={form} onSubmit={vitest.fn()}>
            <Field name="testField">
              <TextField />
            </Field>
          </Form>
          <Action closeModal>
            <Button>Try close</Button>
          </Action>
        </Content>
      </Modal>
    );
  };

  const dom = await render(<Test />);

  const modalText = dom.getByTestId("modal-text");
  const tryCloseModalButton = dom.getByRole("button", {
    name: "Try close",
    exact: true,
  });
  const confirmCloseModalButton = dom.getByRole("button", {
    name: "Close",
    exact: true,
  });

  // The clean Form does not require a confirmation, but it must not disable the
  // one requested via the Modal prop either
  await userEvent.click(tryCloseModalButton);
  expect(modalText).toBeInTheDocument();

  await userEvent.click(confirmCloseModalButton);
  await expect.element(modalText).not.toBeInTheDocument();
});

test("Modal with confirmOnClose still closes immediately via ActionGroup and close button", async () => {
  const withActionGroup = await render(
    <Modal isDefaultOpen confirmOnClose>
      <Content>
        <Text data-testid="modal-text">Hello World</Text>
      </Content>
      <ActionGroup>
        <Action closeModal>
          <Button>Abort</Button>
        </Action>
      </ActionGroup>
    </Modal>,
  );

  const modalTextWithActionGroup = withActionGroup.getByTestId("modal-text");
  await userEvent.click(
    withActionGroup.getByRole("button", { name: "Abort", exact: true }),
  );
  await expect.element(modalTextWithActionGroup).not.toBeInTheDocument();

  const withCloseButton = await render(
    <Modal isDefaultOpen confirmOnClose>
      <Heading>Hello World</Heading>
      <Content>
        <Text data-testid="modal-text">Hello World</Text>
      </Content>
    </Modal>,
  );

  const modalTextWithCloseButton = withCloseButton.getByTestId("modal-text");
  await userEvent.click(
    withCloseButton.getByRole("button", { name: "Close", exact: true }),
  );
  await expect.element(modalTextWithCloseButton).not.toBeInTheDocument();
});

test("useOnClosed is called when the closing animation has finished", async () => {
  // Activating animations
  await commands.setReducedMotion("no-preference");

  const onClosed = vitest.fn();

  const ui = (
    <Modal isDefaultOpen>
      <Render>
        {() => {
          useModalController().useOnClosed(onClosed);
        }}
      </Render>
      <Content>
        <Text data-testid="modal-text">Hello World</Text>
      </Content>
      <ActionGroup>
        <Action closeModal>
          <Button>Close</Button>
        </Action>
      </ActionGroup>
    </Modal>
  );

  const dom = await render(ui);

  const closeButton = dom.getByRole("button", {
    name: "Close",
    exact: true,
  });
  const modalText = dom.getByTestId("modal-text");

  expect(modalText).toBeInTheDocument();
  expect(onClosed).not.toHaveBeenCalled();

  // Enter and exit animation share their name, so closing while entering only
  // retimes the running animation: past the exit duration it ends at once and
  // there is nothing to hold. Finish it instead of waiting: a loaded runner
  // can take seconds to play it out.
  for (const entering of document.querySelectorAll("[data-entering]")) {
    entering.getAnimations().forEach((animation) => animation.finish());
  }
  await vitest.waitFor(() =>
    expect(document.querySelector("[data-entering]")).toBeNull(),
  );

  // Hold the close animation as soon as it starts. The observer runs before the
  // next frame, so the assertions below do not race the animation's duration.
  const heldAnimations: Animation[] = [];
  const exitObserver = new MutationObserver((mutations) => {
    for (const { target } of mutations) {
      if (target instanceof Element && target.hasAttribute("data-exiting")) {
        for (const animation of target.getAnimations()) {
          if (animation.playState === "running") {
            animation.pause();
            heldAnimations.push(animation);
          }
        }
      }
    }
  });
  exitObserver.observe(document.body, {
    subtree: true,
    attributeFilter: ["data-exiting"],
  });
  onTestFinished(() => exitObserver.disconnect());

  await userEvent.click(closeButton);

  expect(heldAnimations).not.toHaveLength(0);
  expect(modalText).toBeInTheDocument();
  expect(onClosed).not.toHaveBeenCalled();

  heldAnimations.forEach((animation) => animation.finish());

  await vitest.waitFor(() => expect(modalText).not.toBeInTheDocument());

  // onClosed is just called, when the Modal has unmounted (after close animation)
  expect(onClosed).toHaveBeenCalledOnce();
});

test("Form in Modal is auto-resetted on close", async () => {
  const Test = () => {
    const form = useForm();

    return (
      <ModalTrigger>
        <Button>Open Modal</Button>
        <Modal>
          <Content>
            {form.formState.isDirty && (
              <Text data-testid="is-dirty">is dirty</Text>
            )}
            <Form form={form} onSubmit={vitest.fn()}>
              <Field name="testField" defaultValue="">
                <TextField />
              </Field>
            </Form>
          </Content>
          <ActionGroup>
            <Action closeModal>
              <Button>Close modal</Button>
            </Action>
          </ActionGroup>
        </Modal>
      </ModalTrigger>
    );
  };

  const dom = await render(<Test />);

  const isDirtyText = dom.getByTestId("is-dirty");
  const closeButton = dom.getByRole("button", {
    name: "Close modal",
    exact: true,
  });
  const openModalButton = dom.getByRole("button", {
    name: "Open Modal",
    exact: true,
  });
  const input = dom.getByRole("textbox");

  await userEvent.click(openModalButton);
  await userEvent.fill(input, "Some changes");
  await expect.element(isDirtyText).toBeInTheDocument();
  await userEvent.click(closeButton);
  await userEvent.click(openModalButton);
  await expect.element(input).toBeVisible();
  expect(isDirtyText).not.toBeInTheDocument();
});

test("Form in Modal is not auto-resetted on close when opted-out", async () => {
  const Test = () => {
    const form = useForm();

    return (
      <ModalTrigger>
        <Button>Open Modal</Button>
        <Modal>
          <Content>
            {form.formState.isDirty && (
              <Text data-testid="is-dirty">is dirty</Text>
            )}
            <Form form={form} onSubmit={vitest.fn()} autoReset={false}>
              <Field name="testField" defaultValue="">
                <TextField />
              </Field>
            </Form>
          </Content>
          <ActionGroup>
            <Action closeModal>
              <Button>Close modal</Button>
            </Action>
          </ActionGroup>
        </Modal>
      </ModalTrigger>
    );
  };

  const dom = await render(<Test />);

  const isDirtyText = dom.getByTestId("is-dirty");
  const closeButton = dom.getByRole("button", {
    name: "Close modal",
    exact: true,
  });
  const openModalButton = dom.getByRole("button", {
    name: "Open Modal",
    exact: true,
  });
  const input = dom.getByRole("textbox");

  await userEvent.click(openModalButton);
  await userEvent.fill(input, "Some changes");
  expect(isDirtyText).toBeInTheDocument();
  await userEvent.click(closeButton);
  await userEvent.click(openModalButton);
  await expect.element(isDirtyText).toBeInTheDocument();
});

test("browser extension UI stays interactive while a modal is open", async () => {
  await render(
    <Modal isOpen>
      <Content>
        <Text>Hello World</Text>
      </Content>
    </Modal>,
  );

  const customElement = document.createElement("some-extension-overlay");
  const shadowHost = document.createElement("div");
  shadowHost.attachShadow({ mode: "open" });

  for (const node of [customElement, shadowHost]) {
    node.inert = true;
    node.setAttribute("aria-hidden", "true");
  }
  document.body.append(customElement, shadowHost);

  try {
    await vitest.waitFor(() => {
      for (const node of [customElement, shadowHost]) {
        expect(node.hasAttribute("data-react-aria-top-layer")).toBe(true);
        expect(node.inert).toBe(false);
        expect(node.hasAttribute("aria-hidden")).toBe(false);
      }
    });
  } finally {
    customElement.remove();
    shadowHost.remove();
  }
});

test("unrelated background nodes stay isolated while a modal is open", async () => {
  await render(
    <Modal isOpen>
      <Content>
        <Text>Hello World</Text>
      </Content>
    </Modal>,
  );

  const background = document.createElement("div");
  document.body.append(background);

  try {
    await vitest.waitFor(() => expect(background.inert).toBe(true));
    expect(background.hasAttribute("data-react-aria-top-layer")).toBe(false);
  } finally {
    background.remove();
  }
});

test("mobile Modal is a single scroll container with sticky header and footer", async () => {
  try {
    await page.viewport(375, 500);

    await render(
      <Modal isOpen>
        <Heading>New Squadron</Heading>
        <Content>
          {Array.from({ length: 12 }, (_, index) => (
            <TextField key={index}>
              <Label>Pilot {index + 1}</Label>
            </TextField>
          ))}
          {/* `position: relative`, so without the sticky elements' z-index it
              would paint over the header it scrolls underneath. */}
          <Skeleton />
          {Array.from({ length: 12 }, (_, index) => (
            <TextField key={index}>
              <Label>Gunner {index + 1}</Label>
            </TextField>
          ))}
        </Content>
        <ActionGroup>
          <Action closeModal>
            <Button>Create squadron</Button>
          </Action>
        </ActionGroup>
      </Modal>,
    );

    const dialog = document.querySelector('[role="dialog"]') as HTMLElement;
    const header = dialog.querySelector(
      '[class*="modal--header"]',
    ) as HTMLElement;
    const footer = dialog.querySelector(
      '[class*="action-group"]',
    ) as HTMLElement;

    // the content overflows, and the dialog itself is the scroll container
    await vitest.waitFor(() => {
      expect(dialog.scrollHeight).toBeGreaterThan(dialog.clientHeight);
    });
    expect(getComputedStyle(dialog).overflowY).toBe("auto");

    // at rest the header sticks to the top and the footer to the bottom
    expect(getComputedStyle(header).position).toBe("sticky");
    expect(getComputedStyle(footer).position).toBe("sticky");

    // The dialog is a stacking context, so the sticky z-index above cannot
    // leak out of it into the overlay.
    expect(getComputedStyle(dialog).isolation).toBe("isolate");

    // Scroll the positioned skeleton up under the header: it comes later in the
    // DOM, so the sticky z-index is what keeps the header painted on top.
    const skeleton = dialog.querySelector('[class*="skeleton"]') as HTMLElement;
    dialog.scrollTop +=
      skeleton.getBoundingClientRect().top - header.getBoundingClientRect().top;
    await vitest.waitFor(() => {
      expect(skeleton.getBoundingClientRect().top).toBeCloseTo(
        header.getBoundingClientRect().top,
        0,
      );
    });

    const { x, y, width, height } = skeleton.getBoundingClientRect();
    await vitest.waitFor(() => {
      expect(
        header.contains(
          document.elementFromPoint(x + width / 2, y + height / 2),
        ),
      ).toBe(true);
    });
  } finally {
    await page.viewport(1280, 720);
  }
});

/*
 * An extension built against Flow < 1.2.0 sends the close button without the
 * ClearPropsContext around it, so the host's Heading tunnels it into its
 * content items like a consumer's heading button. This renders that host
 * output.
 */
test("close button of an older remote Modal matches the current one", async () => {
  const closeButtonRect = () =>
    (
      document.querySelector(`.${styles.closeButton}`) as HTMLElement
    ).getBoundingClientRect();

  const dom = await render(
    <Modal isOpen>
      <Heading>Changelog</Heading>
      <Content>Content</Content>
    </Modal>,
  );
  const current = closeButtonRect();

  await dom.rerender(
    <Modal isOpen>
      <ClearPropsContext>
        <Heading className={styles.header}>
          <Div className={styles.headerTitle}>Changelog</Div>
          <Action closeModal>
            <Button
              variant="plain"
              color="secondary"
              aria-label="close"
              className={styles.closeButton}
            >
              <IconClose />
            </Button>
          </Action>
        </Heading>
      </ClearPropsContext>
      <Content>Content</Content>
    </Modal>,
  );

  const closeButton = page.getByRole("button", { name: "close" }).element();
  // the Heading took it over: tunnelled and shrunk to its button size
  expect(closeButton.closest('[class*="heading-content-item"]')).not.toBe(null);
  expect(closeButton.className).toContain("flow--button--size-s");

  const legacy = closeButtonRect();
  expect(legacy.right).toBeCloseTo(current.right, 0);
  expect(legacy.top).toBeCloseTo(current.top, 0);
  expect(legacy.width).toBeCloseTo(current.width, 0);
  expect(legacy.height).toBeCloseTo(current.height, 0);
});

const keyboardModalContent = (
  <>
    <Heading>Keyboard</Heading>
    <Content data-testid="modal-content">Content</Content>
  </>
);

const WithController = () => {
  const controller = useModalController();
  return (
    <>
      <Modal controller={controller}>{keyboardModalContent}</Modal>
      <Button onPress={controller.open}>Open</Button>
    </>
  );
};

const InModalTrigger = () => (
  <ModalTrigger>
    <Button>Open</Button>
    <Modal>{keyboardModalContent}</Modal>
  </ModalTrigger>
);

test.each([
  ["with a controller", WithController],
  ["in a ModalTrigger", InModalTrigger],
])(
  "closed Modal %s neither reads nor watches the visual viewport",
  async (_, Test) => {
    const viewport = window.visualViewport;
    if (!viewport) {
      throw new Error("The test browser has no VisualViewport");
    }
    const addEventListener = vitest.spyOn(viewport, "addEventListener");
    // Pretend the on-screen keyboard is open. Count only the hook's reads:
    // react-aria positions overlays left over from earlier tests with the
    // same getter.
    const readHeight = vitest.fn();
    vitest
      .spyOn(VisualViewport.prototype, "height", "get")
      .mockImplementation(() => {
        if (new Error().stack?.includes("useVirtualKeyboardVisible")) {
          readHeight();
        }
        return window.innerHeight - 300;
      });

    try {
      const dom = await render(<Test />);
      expect(readHeight).not.toHaveBeenCalled();
      expect(addEventListener).not.toHaveBeenCalled();

      await dom.getByRole("button", { name: "Open" }).click();
      await expect.element(dom.getByTestId("modal-content")).toBeVisible();
      expect(addEventListener).toHaveBeenCalledWith(
        "resize",
        expect.any(Function),
      );
      await vitest.waitFor(() =>
        expect(
          document.querySelector(`.${styles.keyboardVisible}`),
        ).not.toBeNull(),
      );
    } finally {
      vitest.restoreAllMocks();
    }
  },
);

describe("accessible name", () => {
  test("is the Heading of the Modal without the close button", async () => {
    const dom = await render(
      <Modal isOpen>
        <Heading>Modal title</Heading>
        <Content>
          <Heading>Nested heading</Heading>
        </Content>
      </Modal>,
    );

    await expect
      .element(dom.getByRole("dialog"))
      .toHaveAccessibleName("Modal title");
  });

  test("is only the Heading of the Modal next to an IllustratedMessage", async () => {
    const dom = await render(
      <Modal isOpen>
        <Heading>Modal title</Heading>
        <Content>
          <IllustratedMessage>
            <Heading>Deletion failed</Heading>
          </IllustratedMessage>
        </Content>
      </Modal>,
    );

    await expect
      .element(dom.getByRole("dialog"))
      .toHaveAccessibleName("Modal title");
  });

  test.each([
    ["in Content", (message: ReactNode) => <Content>{message}</Content>],
    ["directly in the Modal", (message: ReactNode) => message],
  ])("is the Heading of an IllustratedMessage %s", async (_, wrap) => {
    const dom = await render(
      <Modal isOpen>
        {wrap(
          <IllustratedMessage>
            <Heading>Deletion failed</Heading>
            <Text>Please try again later.</Text>
          </IllustratedMessage>,
        )}
      </Modal>,
    );

    await expect
      .element(dom.getByRole("dialog"))
      .toHaveAccessibleName("Deletion failed");
  });
});
