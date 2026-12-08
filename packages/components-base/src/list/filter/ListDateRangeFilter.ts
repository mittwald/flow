import { ListFilter } from "./ListFilter";
import {
  applyDateRangeColumnDef,
  isListDateRange,
  parseListDateRange,
  serializeListDateRange,
  type ListDateRange,
} from "./dateRange";
import type { ListSettingsOperationOptions } from "../settings/types";
import type { PropertyName } from "../types";
import type { ColumnDef, InitialTableState } from "@tanstack/table-core";

/**
 * A filter over a span of days rather than over a set of values.
 *
 * Everything except the control that picks the range: the table column, the
 * comparison and the stored value are the same in every binding, and what a
 * calendar looks like is not. A binding subclasses this to add its own calendar
 * options.
 *
 * A range is not one of a known set of values, so it cannot be stored by id
 * like the values of other filters: it is stored as itself, and anything stored
 * that does not read as a range leaves the filter inactive.
 */
export class ListDateRangeFilter<
  T = never,
  TProp extends PropertyName<T> = never,
  TRendered = unknown,
> extends ListFilter<T, TProp, never, TRendered> {
  public override updateTableColumnDef(def: ColumnDef<T>): void {
    applyDateRangeColumnDef(def);
  }

  public override getValue(): ListDateRange | null {
    const value = super.getValue();
    return isListDateRange(value) ? value : null;
  }

  public setValue(range: ListDateRange | null): void {
    this.getTableColumn().setFilterValue(range);
    this.notifyFilterUpdated(range ? [range] : []);
  }

  public override getStoredValue(): string[] {
    const range = this.getValue();
    return range ? [serializeListDateRange(range)] : [];
  }

  public override updateInitialState(initialState: InitialTableState): void {
    const range = this.getInitialRange({
      autosave: this.autosave,
      manualSave: this.manualSave,
    });

    if (range) {
      initialState.columnFilters = [
        ...(initialState.columnFilters ?? []),
        { id: this.property as string, value: range },
      ];
    }
  }

  public override hasChanges(): boolean {
    const initial = this.getInitialRange({ autosave: false });
    return (
      this.getStoredValue()[0] !==
      (initial ? serializeListDateRange(initial) : undefined)
    );
  }

  public override resetValues(): void {
    this.setValue(this.getInitialRange({ autosave: false }));
  }

  /* A stored entry wins over the default, even one that stores no range. */
  private getInitialRange(
    options: ListSettingsOperationOptions,
  ): ListDateRange | null {
    const stored = this.getStoredSelectedIds(options);

    if (stored) {
      return parseListDateRange(stored[0]);
    }

    const defaultRange = this.defaultSelectedValues?.[0]?.value;
    return isListDateRange(defaultRange) ? defaultRange : null;
  }
}

export default ListDateRangeFilter;
