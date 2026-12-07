import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import * as Aria from "react-aria-components";
import { Button } from "@/components/Button";
import { FileField } from "@/components/FileField";
import { FieldDescription } from "@/components/FieldDescription";
import { FieldError } from "@/components/FieldError";
import { Label } from "@/components/Label";
import { Form, typedField } from "@/integrations/react-hook-form";
import { useForm } from "react-hook-form";

/*
 * A list row with an href is a react-aria GridListItem link, and react-aria
 * suppresses the default action of every click inside such a row. Opening the
 * file dialog *is* the default action of FileInput's click on its hidden input,
 * so unless that click stops propagating, the dialog never opens — silently.
 */
test("Hidden input's click keeps its default action inside a link row", async () => {
  render(
    <Aria.GridList aria-label="Files">
      <Aria.GridListItem href="#" textValue="Certificate">
        <FileField>
          <Button>Select file</Button>
        </FileField>
      </Aria.GridListItem>
    </Aria.GridList>,
  );

  const trigger = page.getByRole("button", { name: "Select file" });
  await expect.element(trigger).toBeInTheDocument();

  const input = document.querySelector<HTMLInputElement>('input[type="file"]');
  let inputClick: MouseEvent | undefined;
  input?.addEventListener("click", (event) => {
    inputClick = event;
  });

  await trigger.click();

  expect(inputClick).toBeDefined();
  expect(inputClick?.defaultPrevented).toBe(false);
});

test("Tab moves from the trigger to the next control, past the hidden input", async () => {
  render(
    <>
      <FileField>
        <Button aria-label="Attach file">+</Button>
      </FileField>
      <input aria-label="Next" />
    </>,
  );

  const trigger = page.getByRole("button", { name: "Attach file" });
  await expect.element(trigger).toBeInTheDocument();

  trigger.element().focus();
  await userEvent.tab();
  await expect.element(page.getByLabelText("Next")).toHaveFocus();
  expect(page.getByRole("button").all()).toHaveLength(1);
});

test("A native invalid submit focuses the trigger, not the hidden input", async () => {
  render(
    <form onSubmit={(event) => event.preventDefault()}>
      <FileField isInvalid validationBehavior="native">
        <Button>Select file</Button>
      </FileField>
      <Button type="submit">Submit</Button>
    </form>,
  );

  await userEvent.click(page.getByRole("button", { name: "Submit" }));

  await expect
    .element(page.getByRole("button", { name: "Select file" }))
    .toHaveFocus();
});

test("react-hook-form focuses the trigger of a FileField with an error", async () => {
  const TestForm = () => {
    const form = useForm();
    const Field = typedField(form);
    return (
      <Form form={form} onSubmit={() => undefined}>
        <Field name="file" rules={{ required: "Is required!" }}>
          <FileField>
            <Button>Select file</Button>
          </FileField>
        </Field>
        <Button type="submit">Submit</Button>
      </Form>
    );
  };
  render(<TestForm />);

  await userEvent.click(page.getByRole("button", { name: "Submit" }));

  await expect
    .element(page.getByRole("button", { name: "Select file" }))
    .toHaveFocus();
});

test("The trigger's name holds the label and the button text", async () => {
  render(
    <FileField>
      <Label>Avatar</Label>
      <Button>Select file</Button>
    </FileField>,
  );

  await expect
    .element(
      page.getByRole("button", { name: "Avatar (optional) Select file" }),
    )
    .toBeInTheDocument();
});

test("The trigger is described by the description, the error and the consumer's ids", async () => {
  render(
    <>
      <span id="hint">Max 2 MB</span>
      <FileField isInvalid aria-describedby="hint">
        <Label>Avatar</Label>
        <Button>Select file</Button>
        <FieldDescription>PNG or JPEG</FieldDescription>
        <FieldError>Too large</FieldError>
      </FileField>
    </>,
  );

  const trigger = page.getByRole("button", {
    name: "Avatar (optional) Select file",
  });
  await expect
    .element(trigger)
    .toHaveAccessibleDescription(
      'PNG or JPEG Status "error" Too large Max 2 MB',
    );
});

test("Without label and description the trigger keeps its own name only", async () => {
  render(
    <FileField>
      <Button>Select file</Button>
    </FileField>,
  );

  const trigger = page.getByRole("button", { name: "Select file" });
  await expect.element(trigger).toBeInTheDocument();
  expect(trigger.element().hasAttribute("aria-labelledby")).toBe(false);
  expect(trigger.element().hasAttribute("aria-describedby")).toBe(false);
});
