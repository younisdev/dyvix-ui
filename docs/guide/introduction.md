---
title: Introduction
next:
  text: 'Quick Start'
  link: '/guide/quickstart'
---

# Introduction

## What is Dyvix UI?

Dyvix UI is an open-source React component library built to make creating interfaces easier without taking control away from developers.

It brings together reusable components, configuration-driven APIs, built-in animations, and a flexible theming system. You can use components with their defaults, adapt them to your design system, or customize them further when your application needs something different.

**Beautiful by default, customizable by design.** That's the idea behind Dyvix: give you a good starting point without limiting what you can build.

## Built Around Customization

One of the main ideas behind Dyvix is that components shouldn't become difficult to work with just because you need to change something.

- **Configuration-Driven Components:** Configure supported components through structured options and JSON-based APIs instead of writing repetitive setup code.
- **Layered Override System:** Need to change something beyond the available props? Use the override system to customize or replace supported defaults without rebuilding the entire component.
- **Flexible Theming:** Dyvix includes 17 pre-built themes, with theme support varying by component. You can use an existing theme or customize the appearance to better fit your application.
- **Animations with GSAP:** 16 animation presets provide ready-made motion for supported components. You can customize animations, provide your own GSAP timelines, or disable motion when you don't need it.
- **Automatically Generated TypeScript Definitions:** Public component APIs come with generated type definitions, giving you better autocomplete, type checking, and a clearer understanding of available props and configuration options.

## Components That Do More

Dyvix isn't just about how components look. It also provides functionality that would otherwise require additional implementation.

For example, `DyvixModal` supports configurable workflows for forms, authentication, and multi-step interactions. Its validation system handles common rules such as mandatory fields and value matching, while still allowing custom regular expressions.

Other features include:

- **Smart JSON Caching (SJC):** A multi-layer caching system (L1, L2, L3) designed to optimize JSON and CSS delivery.
- **Sortable Tables:** Multi-column sorting through the config-driven table API.
- **Reusable Component Logic:** Built-in validation, state handling, and interaction logic help reduce repetitive code.

## Testing

Testing is an important part of Dyvix's development. The project uses Vitest and React Testing Library to test component behavior, user interactions, and validation workflows.

Tests help catch regressions during refactoring and make it easier to introduce new features without breaking existing functionality. Test coverage continues to grow as components and their APIs evolve.

## Accessibility

Dyvix aims to make its components accessible through appropriate ARIA attributes and keyboard interaction support.

Accessibility support varies between components. We continue working toward WCAG 2.1 AA alignment, and recommend testing components within the context of your own application.

## Browser Support

Dyvix uses browser features such as `IndexedDB` for functionality that depends on them.

The library is primarily tested on Chromium-based browsers. Compatibility with other browsers may vary, so testing in your target environment is recommended.

## Package Size

The Dyvix UI v0.6.3 npm package is **82.6 kB packed**. We aim to keep the library lightweight while continuing to expand its components and functionality.

*Package size may change between releases.*

## Next Steps

Ready to give Dyvix a try?

Start with the [Quick Start](/guide/quickstart) guide to install the library and build your first component, or explore the [Themes](/guide/themes) documentation to see how you can customize its appearance.
