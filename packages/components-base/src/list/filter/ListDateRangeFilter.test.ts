import { CalendarDate } from "@internationalized/date";
import { describe, expect, test, vi } from "vitest";
import { fakeContext, type FakeContextOptions } from "../testing/fakeContext";
import { ListDateRangeFilter } from "./ListDateRangeFilter";
import { ListFilter } from "./ListFilter";
import type { InitialTableState } from "@tanstack/table-core";

interface Run {
  name: string;
}

const filterWith = (onChange = vi.fn()) => {
  const filter = new ListDateRangeFilter<Run, "name">(fakeContext<Run>(), {
    property: "name",
    mode: "dateRange",
    onChange,
  });
  return { filter, onChange };
};

const january = {
  start: new CalendarDate(2026, 1, 1),
  end: new CalendarDate(2026, 1, 31),
};
const march = { start: new CalendarDate(2026, 3, 1), end: undefined };

const persistedFilter = (
  options: FakeContextOptions,
  defaultSelected?: unknown[],
) => {
  const context = fakeContext<Run>(options);
  const filter = new ListDateRangeFilter<Run, "name">(context, {
    property: "name",
    mode: "dateRange",
    defaultSelected: defaultSelected as never,
  });
  const initialState: InitialTableState = {};
  filter.updateInitialState(initialState);
  context.columnFilters = (initialState.columnFilters ?? []).map((f) => ({
    ...f,
  }));
  return { context, filter };
};

describe("ListDateRangeFilter", () => {
  /*
   * The list resets its batches and its loader on this notification. Without
   * it, a list with a loader kept showing the rows of the range before.
   */
  test("tells its listeners a range was set", () => {
    const { filter, onChange } = filterWith();
    const range = { start: new CalendarDate(2026, 3, 10), end: undefined };

    filter.setValue(range);

    expect(filter.getValue()).toBe(range);
    expect(onChange).toHaveBeenCalledWith([range]);
  });

  test("stores the range itself", () => {
    const { context, filter } = persistedFilter({});
    filter.setValue(january);

    ListFilter.storeFilters(context, [filter], { autosave: true });

    expect(context.stored).toEqual([
      { key: "activeFilters", value: { name: ["2026-01-01/2026-01-31"] } },
    ]);
  });

  test("restores a stored range and has no changes against it", () => {
    const { filter } = persistedFilter({
      storedActiveFilters: { name: ["2026-01-01/2026-01-31"] },
    });

    expect(filter.getValue()).toEqual(january);
    expect(filter.hasChanges()).toBe(false);

    filter.setValue(march);
    expect(filter.hasChanges()).toBe(true);
  });

  test("applies defaultSelected and has no changes against it", () => {
    const { filter } = persistedFilter({}, [january]);

    expect(filter.getValue()).toEqual(january);
    expect(filter.hasChanges()).toBe(false);
  });

  test("prefers a stored range over defaultSelected", () => {
    const { filter } = persistedFilter(
      { storedActiveFilters: { name: ["2026-03-01/.."] } },
      [january],
    );

    expect(filter.getValue()).toEqual(march);
  });

  test("prefers a stored empty selection over defaultSelected", () => {
    const { filter } = persistedFilter({ storedActiveFilters: { name: [] } }, [
      january,
    ]);

    expect(filter.getValue()).toBeNull();
    expect(filter.hasChanges()).toBe(false);
  });

  test("resets to the stored range, or else to defaultSelected", () => {
    const stored = persistedFilter({
      storedActiveFilters: { name: ["2026-03-01/.."] },
    });
    stored.filter.setValue(january);
    stored.filter.resetValues();
    expect(stored.filter.getValue()).toEqual(march);

    const defaulted = persistedFilter({}, [january]);
    defaulted.filter.setValue(march);
    defaulted.filter.resetValues();
    expect(defaulted.filter.getValue()).toEqual(january);
  });

  /* What a date range filter stored before it stored ranges. */
  test("leaves an unreadable stored entry inactive and unchanged", () => {
    const { filter } = persistedFilter({
      storedActiveFilters: { name: ["FilterValueId@@name@@1713505428"] },
    });

    expect(filter.isActive()).toBe(false);
    expect(filter.hasChanges()).toBe(false);
  });
});
