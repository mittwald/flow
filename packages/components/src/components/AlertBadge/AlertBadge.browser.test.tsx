import { expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { AlertBadge } from "@/components/AlertBadge";
import { hydrateServerMarkup } from "@/lib/dev/hydrateServerMarkup";

test("A pressable alert badge calls onPress", async () => {
  const onPress = vi.fn();

  await render(
    <AlertBadge status="warning" onPress={onPress}>
      Update available
    </AlertBadge>,
  );

  await page.getByRole("button", { name: "Update available" }).click();

  expect(onPress).toHaveBeenCalledOnce();
});

test("An alert badge without onPress renders no button", async () => {
  await render(<AlertBadge status="warning">Update available</AlertBadge>);

  await expect.element(page.getByRole("button")).not.toBeInTheDocument();
});

test.each([
  { variant: "", badge: <AlertBadge status="danger">Failed</AlertBadge> },
  {
    variant: " that can be pressed",
    badge: (
      <AlertBadge status="danger" onPress={() => undefined}>
        Failed
      </AlertBadge>
    ),
  },
])(
  "A server-rendered alert badge$variant hydrates in a paragraph",
  async ({ badge }) => {
    expect(await hydrateServerMarkup(<p>{badge}</p>)).toEqual([]);
  },
);
