# gcds-ext-mws-most-requested

The Canada.ca "Most requested" pattern as a GCDS extension component. Authors give a heading and a list of links. The component supplies the markup and the styles.

```html
<gcds-ext-mws-most-requested heading="Most requested">
  <gcds-ext-mws-most-requested-item href="/en/services/benefits/ei.html">Employment Insurance and leave</gcds-ext-mws-most-requested-item>
  <gcds-ext-mws-most-requested-item href="/en/government/change-address.html">Change your address</gcds-ext-mws-most-requested-item>
</gcds-ext-mws-most-requested>
```

The component is a port of the GCWeb source `components/gc-most-requested/`. It keeps the layout and the behaviour. It uses `--gcds-*` custom properties for colour, spacing and type.

## Edge cases from GCWeb

- **Exactly two items.** GCWeb uses `:has(> li:nth-child(2):last-child)` to give each item 50% of the width. The component counts the items into `data-gcds-item-count`.
- **Stacked instances.** GCWeb uses `:has(~ .gc-most-requested)` to change the background of the first instance. Shadow DOM CSS cannot select a sibling host, so JavaScript sets `data-gcds-stacked`. A `MutationObserver` finds siblings that a script adds later.
- **AEM nesting guard.** GCWeb removes the band in `.container:not(.responsivegrid) .gc-most-requested`. The component sets `data-gcds-misnested` with `host.closest(...)`. The GCWeb comment on this rule says "To validate once implemented in MWS".

## Rich link content

The component projects each item into a named slot. It does not copy the item text. Author markup stays intact, so `Sign in to <span lang="fr">Mon dossier</span>` keeps its `lang` attribute. The composed structure is:

```
ul > li > gcds-ext-mws-most-requested-item > a > author content
```

The slot names follow the identity of each item element. They stay correct when an author reorders or removes items.

## Token differences

The port keeps the visual result close to GCWeb. Some values do not match exactly:

| GCWeb value | GCDS token | Difference |
| --- | --- | --- |
| `#f5f5f5` band grey | `--gcds-color-grayscale-50` (`#f2f2f2`) | 3 RGB steps for each channel |
| `$state-info-bg` (stacked) | `--gcds-alert-info-background` | GCWeb value not found (see open questions) |
| `.container` max width about 1170px | `--gcds-container-size-xl` (1140px) | 30px narrower |
| ILP base `line-height: 1.8em` (32.4px) | `--gcds-line-heights-text` (28.8px) | −3.6px |

## Open questions

1. The GCWeb files that we read do not define `$state-info-bg`. Confirm the background token for stacked instances.
2. The French name is the GCWeb text "En demande". The French description in `component.meta.json` is new and needs a review by a French content specialist.


<!-- Auto Generated Below -->


## Properties

| Property               | Attribute      | Description                | Type      | Default     |
| ---------------------- | -------------- | -------------------------- | --------- | ----------- |
| `heading` _(required)_ | `heading`      | Heading text (required)    | `string`  | `undefined` |
| `hideHeading`          | `hide-heading` | Hide the heading visually. | `boolean` | `false`     |


## Slots

| Slot        | Description                   |
| ----------- | ----------------------------- |
|             | Most requested item elements. |
| `"heading"` | Custom heading content.       |


## Dependencies

### Depends on

- gcds-sr-only

### Graph
```mermaid
graph TD;
  gcds-ext-mws-most-requested --> gcds-sr-only
  style gcds-ext-mws-most-requested fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
