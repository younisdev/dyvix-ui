<div align="center">
  <img src="https://raw.githubusercontent.com/younisdev/dyvix-ui/main/src/static/logo.png" width="275" height="275" alt="Dyvix UI Logo" />
  <h1>Dyvix UI</h1>
</div>
<h4 align="center">
  An open-source React component library built around configuration, customization, and motion. <br />Beautiful by default, customizable by design.
</h4>
<p align="center">
  <img src="https://img.shields.io/npm/v/dyvix-ui?color=bf5af2&style=flat-square" alt="NPM Version" />
  <a href="https://socket.dev/npm/package/dyvix-ui">
    <img src="https://socket.dev/api/badge/npm/package/dyvix-ui" alt="Socket Security" />
  </a>
  <img src="https://img.shields.io/npm/l/dyvix-ui?color=0ea5e9&style=flat-square" alt="License" />
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/younisdev/dyvix-ui/main/src/static/demo.gif" alt="Dyvix UI Demo" width="350" height="300" />
</p>

## Features

- 🎨 **17 Pre-built Themes** — A growing theme library with theme availability varying by component.
- ✨ **16 Animation Presets** — GSAP-powered animations with support for custom timelines and animation customization.
- 🔧 **Config-Driven & Composable APIs** — Choose between configuration-driven and composable APIs where supported.
- 🎛️ **Layered Override System** — Customize or replace supported component defaults without rebuilding components from scratch.
- 📘 **Generated TypeScript Definitions** — Automatically generated types provide better autocomplete, type checking, and API discoverability.
- ⚡ **Smart JSON Caching (SJC)** — Multi-layer (L1, L2, L3) caching designed to optimize JSON and CSS delivery.
- 🗂️ **Sortable Tables** — Built-in multi-column sorting through the config-driven table API.
- 🧩 **Advanced Modal Engine** — Configurable workflows with field validation, presets, file uploads, and multi-step interactions.
- 🧪 **Tested Components** — Vitest and React Testing Library help verify component behavior and user interactions.
- ♿ **Accessibility Support** — ARIA attributes and keyboard interaction support on supported components.

## Why Dyvix?

Dyvix isn't just a collection of pre-styled components. It gives developers different ways to work with their UI without locking them into a particular design or implementation.

Start with sensible defaults, configure components through structured APIs, customize supported behavior and styles through overrides, or bring your own animations and visual identity.

## Installation

Dyvix UI requires **React 19 or later** and **React DOM 19 or later**.

```bash
npm install dyvix-ui
```

## Basic Usage

### Form Modal Engine

```jsx
import { DyvixModal } from 'dyvix-ui';

function ModalExample() {
  return (
    <DyvixModal
      title="Register"
      type="form"
      animation="bubble"
      Id="register-modal"
      className="modal"
      theme="Singularity"
      elements={[
        {
          type: 'text',
          placeholder: ['First Name', 'Last Name'],
          id: 'name',
          name: ['firstName', 'lastName'],
          amount: 2
        },
        {
          type: 'email',
          placeholder: 'Email',
          validation: ['email'],
          id: 'email',
          name: 'email',
          amount: 1
        },
        {
          type: 'password',
          placeholder: 'Password',
          validation: ['password'],
          id: 'password',
          name: 'password',
          amount: 1
        }
      ]}
      onSubmit={(data) => console.log(data)}
    />
  );
}
```

### Global Notifications

```jsx
import { DyvixToastContainer, dyvixToast } from 'dyvix-ui';

function ToastExample() {
  function notify() {
    dyvixToast.success('This is a new message');
  }

  return (
    <>
      <DyvixToastContainer
        position="top-right"
        duration={5000}
        animation="fade"
      />
      <button onClick={notify}>Notify</button>
    </>
  );
}
```

### Dual-API Table Support

The table component supports both configuration-driven and composable APIs. Configuration-driven mode includes built-in multi-column sorting.

```jsx
import {
  DyvixTable,
  DyvixTableHeader,
  DyvixTableBody,
  DyvixTableRow,
  DyvixTableHead,
  DyvixTableCell
} from 'dyvix-ui';

function DualApiTableExample() {
  return (
    <>
      {/* Config-driven Mode */}
      <DyvixTable
        theme="Crimson"
        columns={[
          { key: 'name', label: 'Name', sortable: true },
          { key: 'type', label: 'Type' }
        ]}
        data={[
          { name: 'Lion', type: 'Wild' },
          { name: 'Hawk', type: 'Bird' }
        ]}
      />

      {/* Composable Mode */}
      <DyvixTable>
        <DyvixTableHeader>
          <DyvixTableRow>
            <DyvixTableHead>Name</DyvixTableHead>
            <DyvixTableHead>Type</DyvixTableHead>
          </DyvixTableRow>
        </DyvixTableHeader>
        <DyvixTableBody>
          <DyvixTableRow>
            <DyvixTableCell>Lion</DyvixTableCell>
            <DyvixTableCell>Wild</DyvixTableCell>
          </DyvixTableRow>
        </DyvixTableBody>
      </DyvixTable>
    </>
  );
}
```

## Customization

Dyvix is designed to give you control over how components look and behave.

- **Themes:** Choose from the available pre-built themes or customize component appearance.
- **Overrides:** Adjust supported component defaults through the override system.
- **Animations:** Use built-in animation presets, customize supported animation settings, or provide your own GSAP timelines.
- **Configuration:** Use structured configuration options to control supported component behavior.

See the documentation for component-specific customization options and examples.

## TypeScript Support

Dyvix includes automatically generated TypeScript definitions for its public component APIs.

These definitions provide editor autocomplete and type checking, making it easier to discover available props, configuration options, and supported customization APIs.

## Testing

Dyvix uses **Vitest** and **React Testing Library** to test component behavior, user interactions, and validation workflows.

The test suites help catch regressions during refactoring and provide a foundation for maintaining component reliability as the library evolves.

## Accessibility

Dyvix aims to make components accessible through appropriate ARIA attributes and keyboard interaction support.

Accessibility support varies between components. We continue working toward WCAG 2.1 AA alignment, and recommend testing components within the context of your application.

## Package Size

The Dyvix UI v0.6.3 npm package has a packed size of **81.9 kB**.

Package size may change between releases.

## Documentation & Live Demos

Explore the [Full Documentation & Live Demos](https://dyvix-ui.vercel.app/).

## Contributing

Contributions, bug reports, and meaningful feature suggestions are welcome!

Before opening a pull request, check our [Contributing Guide](CONTRIBUTING.md).

You can also help expand Dyvix through our open contribution trackers:

- Add new [themes](https://github.com/younisdev/dyvix-ui/issues/14).
- Add new [animations](https://github.com/younisdev/dyvix-ui/issues/15).
