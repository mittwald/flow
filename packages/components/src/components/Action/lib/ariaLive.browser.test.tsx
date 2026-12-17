import { render } from "vitest-browser-react";
import { beforeEach, expect, test } from "vitest";
import { clearAnnouncer } from "@react-aria/live-announcer";
import { useAriaAnnounceSuspense } from "@/components/Action/lib/ariaLive";

const SuspenseFallback = () => {
  useAriaAnnounceSuspense();
  return null;
};

const politeAnnouncements = () =>
  document.querySelectorAll("[data-live-announcer] [aria-live='polite'] > *");

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

beforeEach(() => {
  clearAnnouncer("polite");
});

test("several pending fallbacks announce loading once", async () => {
  await render(
    <>
      {Array.from({ length: 5 }, (_, i) => (
        <SuspenseFallback key={i} />
      ))}
    </>,
  );

  await expect.poll(() => politeAnnouncements().length).toBe(1);
  await wait(1000);
  expect(politeAnnouncements()).toHaveLength(1);
});

test("a new loading phase announces again", async () => {
  const { rerender } = await render(<SuspenseFallback />);
  await expect.poll(() => politeAnnouncements().length).toBe(1);

  await rerender(<></>);
  await rerender(<SuspenseFallback />);

  await expect.poll(() => politeAnnouncements().length).toBe(2);
});
