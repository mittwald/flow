import * as RemoteComponents from "@/index";
import * as RemoteReactHookForm from "@/integrations/react-hook-form";
import { renderLocal, renderRemote } from "@/tests/lib/environments";
import * as LocalComponents from "@mittwald/flow-react-components";
import * as LocalReactHookForm from "@mittwald/flow-react-components/react-hook-form";
import { useForm } from "react-hook-form";
import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";

const environments = [
  {
    toString: () => "Local",
    render: renderLocal,
    components: { ...LocalComponents, ...LocalReactHookForm },
  },
  {
    toString: () => "Remote",
    render: renderRemote,
    components: { ...RemoteComponents, ...RemoteReactHookForm },
  },
] as const;

type Components = (typeof environments)[number]["components"];

interface UrlFormProps {
  components: Components;
  onSubmit: () => void;
  noValidate?: boolean;
}

const UrlForm = (props: UrlFormProps) => {
  const { onSubmit, noValidate } = props;
  const { Field, Form, Label, SubmitButton, TextField } = props.components;
  const form = useForm({ defaultValues: { url: "" } });

  return (
    <Form form={form} onSubmit={onSubmit} noValidate={noValidate}>
      <Field name="url">
        <TextField type="url">
          <Label>URL</Label>
        </TextField>
      </Field>
      <SubmitButton data-testid="submit">Submit</SubmitButton>
    </Form>
  );
};

const getRenderedForm = () => document.querySelector("form");

test.each(environments)(
  "native constraint validation does not block the submit (%s)",
  async ({ render, components }) => {
    const onSubmit = vi.fn();
    await render(<UrlForm components={components} onSubmit={onSubmit} />);

    await page.getByLabelText("URL").fill("asd");
    await page.getByTestId("submit").click();

    await expect.poll(() => onSubmit).toHaveBeenCalledTimes(1);
    expect(getRenderedForm()?.noValidate).toBe(true);
  },
);

test.each(environments)(
  "noValidate={false} turns native constraint validation back on (%s)",
  async ({ render, components }) => {
    await render(
      <UrlForm components={components} onSubmit={vi.fn()} noValidate={false} />,
    );

    await expect.poll(() => getRenderedForm()?.noValidate).toBe(false);
  },
);
