# app-alert



<!-- Auto Generated Below -->


## Properties

| Property      | Attribute      | Description                                                            | Type          | Default     |
| ------------- | -------------- | ---------------------------------------------------------------------- | ------------- | ----------- |
| `columns`     | `columns`      | Number of columns to distribute items across. Allowed values: 1, 2, 3. | `1 \| 2 \| 3` | `3`         |
| `heading`     | `heading`      | Mandatory - Heading text                                               | `string`      | `undefined` |
| `hideHeading` | `hide-heading` | Hide the Heading visually.                                             | `boolean`     | `false`     |


## Slots

| Slot        | Description                                                                                     |
| ----------- | ----------------------------------------------------------------------------------------------- |
|             | Service items displayed in the grid. Provide one or more `gcds-ext-mws-services-item` elements. |
| `"heading"` | Custom heading content.                                                                         |


## Dependencies

### Depends on

- gcds-sr-only
- gcds-heading
- gcds-grid

### Graph
```mermaid
graph TD;
  gcds-ext-mws-services --> gcds-sr-only
  gcds-ext-mws-services --> gcds-heading
  gcds-ext-mws-services --> gcds-grid
  gcds-grid --> gcds-container
  style gcds-ext-mws-services fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
