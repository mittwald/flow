import { describe, expect, test } from "vitest";
import { readCatalog } from "../catalog/read";
import { listTransformNames } from "./runTransform";
import { declaredPackages, packageEntries, remoteExports } from "./remoteScope";

/**
 * `@mittwald/flow-remote-react-components` mirrors the component API, so most
 * catalogue entries apply to it as well — but only most. The remote package
 * exports the `@flr-generate` components and nothing else: no prop types, no
 * error classes, and only three entries against the main package's nine. An
 * entry that claims the remote package anyway either promises a codemod run
 * that does nothing there (noise that reads as coverage) or, worse, describes
 * an API the package does not have.
 *
 * So the rule is not decided per entry, it is derived: an entry may claim the
 * remote package exactly when something it targets exists there. `targets` is
 * hand-maintained — the catalogue schema has no such field — which is exactly
 * what makes this a check instead of a second guess: `remotePackage` in the
 * frontmatter is asserted against, never read into, the computation below.
 */
const targets: Record<string, string[]> = {
  "segmented-control-deprecated": ["SegmentedControl", "Segment"],
  "align-to-combine": ["Align", "AlignProps"],
  "color-deprecated": ["Color"],
  "button-color-accent-to-success": ["Button", "SubmitButton"],
  "color-props-brand-palette": [
    "Badge",
    "Avatar",
    "Icon",
    "Color",
    "AccentBox",
  ],
  "tooltip-trigger-delay-type": ["TooltipTrigger"],
  "select-exclude-from-tab-order-removed": ["Select"],
  "modal-unsaved-changes-confirmation": ["Modal"],
  // `flags` never reached the remote package; the provider replacing it does.
  "flags-to-component-defaults-provider": ["flags"],
  "table-column-width-props": ["TableColumn"],
  "table-render-prop-removed": ["Table"],
  "table-cell-render-prop-removed": ["TableCell"],
  "color-primary-to-default": [
    "Breadcrumb",
    "HeaderNavigation",
    "Heading",
    "IllustratedMessage",
    "Link",
  ],
  "password-tools-rule": ["Rule", "AsyncRule", "SyncRule"],
  "cartesian-chart-restructured": [
    "CartesianChart",
    "XAxis",
    "typedCartesianChart",
  ],
  "accent-box-color-to-background-color": ["AccentBox"],
  "categorical-colors-own-palette": [
    "Area",
    "Bar",
    "Line",
    "LegendItem",
    "DonutChart",
    "ProgressBar",
    "typedCartesianChart",
  ],
  "code-block-syntax-highlighter-removed": ["CodeBlock"],
  "muted-action-error-to-abort-action-error": [
    "MutedActionError",
    "AbortActionError",
  ],
  "form-resets-after-modal-close": ["Form"],
  "image-rounded-corners-default": ["Image"],
  "markdown-remote-plugin-props-removed": [
    "Markdown",
    "CoachMark",
    "PopoverContent",
    "TunnelEntry",
    "XAxis",
    "YAxis",
  ],
  "accordion-variant-deprecated": ["Accordion"],
  "overlay-controller-add-on-close-return-type": ["OverlayController"],
  "cartesian-chart-empty-view": ["CartesianChart"],
  "option-value-inferred-from-mixed-children": ["Option"],
  "list-item-callbacks-without-hooks": ["ListItem", "typedList"],
  "action-prop-to-on-action": ["Action", "ActionProps"],
  // `Popover` itself is not `@flr-generate` and not in `flr-universal`,
  // so only the two components that inherit its props reach the remote
  // package.
  "popover-open-state-props": ["ContextualHelp", "ContextMenu"],
  "button-props-interfaces": [
    "ResetButtonProps",
    "SubmitButtonProps",
    "ButtonProps",
    "RemoteButtonElementProps",
  ],
  "use-design-tokens-build-metadata-removed": ["useDesignTokens"],
  "color-tokens-brand-theme-neutral": ["useDesignTokens"],
  "blur-token-levels": ["useDesignTokens"],
  "text-color-body-and-highlight": ["useDesignTokens"],
  "tabs-navigation-usage-to-tab-navigation": ["Tabs", "TabNavigation"],
  "imports-to-package-root": [],
  "renamed-css-export": [],
  "password-tools-subpath-renamed": [],
  "tabler-icons-no-longer-transitive": [],
};

/**
 * These are about the package layout itself rather than about names in it, so
 * there is nothing to look up in `remoteExports`.
 */
const notNameScoped = new Set([
  "imports-to-package-root",
  "renamed-css-export",
  "password-tools-subpath-renamed",
  "tabler-icons-no-longer-transitive",
]);

/**
 * The one transform that is not a migration: it ports an app onto
 * `@mittwald/flow-remote-react-components`. No version range calls for it, so
 * it has no catalogue entry — run it deliberately, not as part of an upgrade.
 *
 * Named here rather than folded into `codemodIds` below, so the set assertion
 * in "every transform file is accounted for" stays exact instead of silently
 * widening to admit any orphan transform.
 */
const notAMigration = ["to-remote-package"];

const catalog = readCatalog();
const remotePackageById = new Map(
  catalog.map((entry) => [entry.id, entry.remotePackage]),
);
const catalogIds = catalog.map((entry) => entry.id);

describe("a catalogue entry claims the remote package only where it applies", () => {
  test("every entry is listed", () => {
    expect(catalogIds.toSorted()).toEqual(Object.keys(targets).toSorted());
  });

  test.for(catalogIds.filter((id) => !notNameScoped.has(id)))("%s", (id) => {
    const remotePackage = remotePackageById.get(id);
    const reachable = (targets[id] ?? []).some((target) =>
      remoteExports().has(target),
    );

    expect({ id, remotePackage }).toEqual({ id, remotePackage: reachable });
  });
});

const codemodIds = catalog
  .filter((entry) => entry.action === "codemod")
  .map((entry) => entry.id);

/**
 * `remotePackage` in the frontmatter and a transform's own `flowPackages` array
 * are two independently maintained facts. The check above holds `remotePackage`
 * against the remote package's real export surface; this one holds it against
 * what the transform itself claims to touch. Both have to agree, or
 * `remotePackage` is not derived from anything — it is just a second guess that
 * happens to match today.
 */
describe("a transform's own scoping agrees with the catalogue's remotePackage claim", () => {
  test.for(codemodIds)("%s", (id) => {
    const claimsRemote = declaredPackages(id).includes(
      "@mittwald/flow-remote-react-components",
    );
    expect(claimsRemote).toBe(remotePackageById.get(id));
  });
});

const transformNames = listTransformNames();

/**
 * `catalog.test.ts` iterates the catalogue, so it only notices an orphan
 * transform whose directory happens to equal a catalogue id. This iterates
 * `src/migrations` and `src/tools` instead, so a transform with no matching id
 * — or an id gone unnoticed because it collided with an existing directory —
 * cannot hide.
 */
describe("every transform file is accounted for", () => {
  test("the set of files in src/migrations and src/tools matches the codemod ids", () => {
    expect(new Set(transformNames)).toEqual(
      new Set([...codemodIds, ...notAMigration]),
    );
  });
});

describe("every scoped entry is one a consumer can import", () => {
  test.for(transformNames)("%s", (name) => {
    for (const entry of declaredPackages(name)) {
      expect(packageEntries).toContain(entry);
    }
  });
});
