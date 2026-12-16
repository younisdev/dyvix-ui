---
title: Dyvix Context Menu
---

# Dyvix Context Menu

DyvixContextMenu is an animated context menu that opens at the cursor when its parent element is right-clicked. It supports two usage patterns:

- **Config-driven mode** for rendering menu items, groups, and separators from structured data.
- **Composable mode** for building custom menu layouts using sub-components.

## Trigger area and positioning

`DyvixContextMenu` does not render its own visible trigger. Instead, it attaches the context-menu listener to its immediate DOM parent. Place the component as a direct child of the element that should act as the right-click target:

```tsx
import { useState } from 'react';
import { DyvixContextMenu, type DyvixContextMenuConfigItems } from 'dyvix-ui';

export default function ContextMenuTriggerExample() {
  const [lastAction, setLastAction] = useState('No action selected');

  const items: DyvixContextMenuConfigItems[] = [
    {
      type: 'group',
      items: [
        { label: 'Refresh', onClick: () => setLastAction('Refresh') },
        { label: 'Add item', onClick: () => setLastAction('Add item') }
      ]
    },
    { type: 'separator' },
    {
      type: 'group',
      items: [
        {
          label: 'Archive',
          disabled: true,
          onClick: () => setLastAction('Archive')
        },
        { label: 'Delete', onClick: () => setLastAction('Delete') }
      ]
    }
  ];

  return (
    <section
      style={{
        minHeight: 160,
        padding: 24,
        border: '1px dashed currentColor'
      }}
    >
      <p>Right-click this panel.</p>
      <p>Last action: {lastAction}</p>
      <DyvixContextMenu animation="flip" items={items} />
    </section>
  );
}
```

In this example, the `<section>` is the trigger area because it is the menu's immediate parent. Right-clicking that section prevents the browser's native context menu, stops the event from propagating, and opens the Dyvix menu at the mouse position. The menu uses fixed positioning and is shifted left or upward when it would otherwise overflow the viewport.

## Close interactions

An open menu closes when:

- The primary mouse button is pressed outside the menu.
- The `Escape` key is pressed.
- An enabled item is activated and its `onClick` handler does not call `event.preventDefault()`.

A disabled item does not run its `onClick` handler and does not close the menu. When an item has both `href` and `onClick`, calling `event.preventDefault()` in `onClick` prevents both the menu close behavior and the anchor navigation.

## Attributes

- `items`
  - : `DyvixContextMenuConfigItems[]`. Defines the menu content in config-driven mode. Required when `children` is not provided, and cannot be combined with `children`.
- `children`
  - : `ReactNode`. Defines the menu content in composable mode. Required when `items` is not provided, and cannot be combined with `items`.
- `animation`
  - : `DyvixContextMenuAnimation | null`. Controls the entrance and exit animation. Supports `fade`, `bubble`, `zoom`, `unfold`, `glitch`, `pulse`, `aurora`, `drop`, `flip`, `glide`, `drift`, `float`, `swing`, `slideRight`, `spiral`, and `bounce`. See the [Animation List](/guide/animations) for animation details. When no theme is selected, omitting this prop or passing `null` disables preset animation. When `theme` is `Singularity` and no animation is supplied, the theme's configured `bubble` default animation is used.
- `theme`
  - : `'Singularity' | null`. Selects the available context-menu theme. Omit this prop or pass `null` to use the default styles.
- `overrides`
  - : `DyvixContextMenuOverride`. An object of typed CSS variables applied to the menu wrapper for customization.
- `className`
  - : `string`. Adds a custom class to the inner menu element.
- `style`
  - : `React.CSSProperties`. Inline styles split between the wrapper and inner menu element by the component's layout style handling.
- `timeline`
  - : `gsap.core.Timeline | null`. An external `gsap.timeline()` instance to which the component adds its entrance animation. No timeline is provided by default.

The component also accepts standard `HTMLAttributes<HTMLDivElement>` and forwards a ref to the outer menu wrapper `HTMLDivElement` when the menu is mounted.

## Config-driven API

Pass an array to `items`. The array can contain item, group, and separator entries in any order.

### Item config

```tsx
import type { DyvixContextMenuItemConfig } from 'dyvix-ui';

const openItem: DyvixContextMenuItemConfig = {
  type: 'item',
  label: 'Open',
  href: '#open',
  disabled: false,
  onClick: (event) => {
    console.log('Open clicked', event.currentTarget.textContent);
  }
};
```

- `type`
  - : `'item'`. Optional for item entries; omitting it is equivalent to `'item'`.
- `label`
  - : `ReactNode`. Required content rendered inside the item.
- `href`
  - : `string`. Optional URL. When present, the item renders as an anchor instead of a `div`; the `href` attribute is applied only when the item is not disabled.
- `onClick`
  - : `(event: React.MouseEvent<HTMLElement>) => void`. Optional activation handler.
- `disabled`
  - : `boolean`. Defaults to `false`. Disabled items render with `aria-disabled`, do not activate, and do not close the menu.

### Group config

```tsx
import type { DyvixContextMenuGroupConfig } from 'dyvix-ui';

const fileActions: DyvixContextMenuGroupConfig = {
  type: 'group',
  separated: true,
  items: [{ label: 'Open' }, { label: 'Rename' }, { label: 'Move' }]
};
```

- `type`
  - : `'group'`. Required for group entries.
- `items`
  - : `DyvixContextMenuItemConfig[]`. Required non-empty list of item entries. Group configs contain items directly; nested group configs are not part of the exported type.
- `separated`
  - : `boolean`. Defaults to `false`. When `true`, separators are inserted between the group's items.

### Separator config

```tsx
import type { DyvixContextMenuSeparatorConfig } from 'dyvix-ui';

const separator: DyvixContextMenuSeparatorConfig = { type: 'separator' };
```

A separator entry has only the required `type: 'separator'` property. Use it between top-level items or groups.

### Config-driven example

```tsx
import { useState } from 'react';
import { DyvixContextMenu } from 'dyvix-ui';

export default function ConfigDrivenContextMenuExample() {
  const [selected, setSelected] = useState('none');

  return (
    <div style={{ minHeight: 140, padding: 24 }}>
      Right-click here. Selected: {selected}
      <DyvixContextMenu
        animation="flip"
        items={[
          {
            type: 'group',
            items: [
              { label: 'Refresh', onClick: () => setSelected('refresh') },
              { label: 'Add item', onClick: () => setSelected('add') }
            ]
          },
          { type: 'separator' },
          {
            type: 'group',
            items: [
              {
                label: 'Archive',
                disabled: true,
                onClick: () => setSelected('archive')
              },
              { label: 'Delete', onClick: () => setSelected('delete') }
            ]
          }
        ]}
      />
    </div>
  );
}
```

## Composable API

Use `children` to compose the menu with `DyvixContextMenu.Group`, `DyvixContextMenu.Item`, and `DyvixContextMenu.Separator`. The same sub-components are also exported as `DyvixContextMenuGroup`, `DyvixContextMenuItem`, and `DyvixContextMenuSeparator`.

```tsx
import { useState } from 'react';
import { DyvixContextMenu } from 'dyvix-ui';

export default function ComposableContextMenuExample() {
  const [selected, setSelected] = useState('none');

  return (
    <div style={{ minHeight: 140, padding: 24 }}>
      Right-click here. Selected: {selected}
      <DyvixContextMenu animation="flip">
        <DyvixContextMenu.Group>
          <DyvixContextMenu.Item onClick={() => setSelected('refresh')}>
            Refresh
          </DyvixContextMenu.Item>
          <DyvixContextMenu.Item onClick={() => setSelected('add')}>
            Add item
          </DyvixContextMenu.Item>
        </DyvixContextMenu.Group>

        <DyvixContextMenu.Separator />

        <DyvixContextMenu.Group>
          <DyvixContextMenu.Item
            disabled
            onClick={() => setSelected('archive')}
          >
            Archive
          </DyvixContextMenu.Item>
          <DyvixContextMenu.Item onClick={() => setSelected('delete')}>
            Delete
          </DyvixContextMenu.Item>
        </DyvixContextMenu.Group>
      </DyvixContextMenu>
    </div>
  );
}
```

### DyvixContextMenuItem

`DyvixContextMenuItem` accepts standard `HTMLAttributes<HTMLDivElement>` plus:

- `children`
  - : `ReactNode`. Content rendered inside the item.
- `className`
  - : `string`. Adds a custom class to the item element.
- `href`
  - : `string`. Renders the item as an anchor when present; the `href` attribute is applied only when the item is not disabled.
- `onClick`
  - : `(event: React.MouseEvent<HTMLElement>) => void`. Runs when an enabled item is activated.
- `disabled`
  - : `boolean`. Defaults to `false`. Prevents activation and menu close behavior.
- `style`
  - : `React.CSSProperties`. Inline styles split between the item wrapper and item element.
- `overrides`
  - : `DyvixContextMenuItemOverride`. Typed CSS variables for item colors, backgrounds, and border radii.

The item element receives `role="menuitem"`, `tabIndex={-1}`, and `aria-disabled` when disabled.

### DyvixContextMenuGroup

`DyvixContextMenuGroup` accepts standard `HTMLAttributes<HTMLDivElement>` plus:

- `children`
  - : `ReactNode`. Required grouped menu content, normally items and separators.
- `className`
  - : `string`. Adds a custom class to the group element.
- `style`
  - : `React.CSSProperties`. Inline styles split between the group wrapper and group element.
- `overrides`
  - : `DyvixContextMenuGroupOverride & DyvixContextMenuItemOverride & DyvixContextMenuSeparatorOverride`. Typed CSS variables for the group and descendants.

The group wrapper receives `role="group"`.

### DyvixContextMenuSeparator

`DyvixContextMenuSeparator` accepts standard `HTMLAttributes<HTMLDivElement>` plus:

- `className`
  - : `string`. Adds a custom class to the separator element.
- `style`
  - : `React.CSSProperties`. Inline styles split between the separator wrapper and separator element.
- `overrides`
  - : `DyvixContextMenuSeparatorOverride`. Typed CSS variables for separator height and background.

The rendered separator element receives `role="separator"`.

## Overrides and type exports

`DyvixContextMenuOverride` combines the generated base, default, wrapper, item, group, and separator override interfaces. The component, sub-components, and API types are exported from `dyvix-ui`:

```tsx
import type {
  DyvixContextMenuAnimation,
  DyvixContextMenuBaseProps,
  DyvixContextMenuConfigItems,
  DyvixContextMenuGroupConfig,
  DyvixContextMenuGroupOverride,
  DyvixContextMenuGroupProps,
  DyvixContextMenuItemConfig,
  DyvixContextMenuItemOverride,
  DyvixContextMenuItemProps,
  DyvixContextMenuOverride,
  DyvixContextMenuProps,
  DyvixContextMenuPropsWithChildren,
  DyvixContextMenuPropsWithItems,
  DyvixContextMenuSeparatorConfig,
  DyvixContextMenuSeparatorOverride,
  DyvixContextMenuSeparatorProps,
  DyvixContextMenuThemes
} from 'dyvix-ui';
```
