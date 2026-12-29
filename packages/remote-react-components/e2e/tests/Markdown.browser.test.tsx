import { renderRemoteTest } from "./renderRemoteTest";
import { expect, test, vi } from "vitest";

test("Markdown is rendered", async () => {
  const dom = await renderRemoteTest("standard");
  const markdown = dom.getByTestId("markdown");
  await expect.element(markdown).toBeInTheDocument();
  expect(markdown.element().innerHTML).toMatchInlineSnapshot(
    `"<p class="flow--text flow--text--align-start">This is <strong>important</strong></p>"`,
  );
});

test("remarkRehypeOptions set on the remote element do not reach the host", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  const dom = await renderRemoteTest("undeclaredRemarkRehypeOptions");
  const markdown = dom.getByTestId("markdown");
  await expect.element(dom.getByTestId("status")).toHaveTextContent("sent");

  expect(markdown.element().querySelector("iframe")).toBeNull();
  expect(markdown.element().querySelector("#footnote-label")?.tagName).toBe(
    "H2",
  );
  await vi.waitFor(() =>
    expect(warn).toHaveBeenCalledWith(
      "The 'remarkRehypeOptions' prop of 'Markdown' is not available to remote components and is ignored. Remove it.",
    ),
  );
});
