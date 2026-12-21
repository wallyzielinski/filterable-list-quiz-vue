# EV Showroom

You can see a live demo of the original Vue version on [Netlify](https://filterable-list-vue.netlify.app/).

This is a generic version of the production site [EZ-EV](https://www.ez-ev.com/showroom) (no longer live): a filterable list of vehicles with personas, side-by-side comparison and the EV Explorer quiz.

The app is being ported from Vue 2 + jQuery + Gulp to React 19 + TypeScript + Vite, one phase per pull request. The frozen Vue build lives in `legacy/` until the React app reaches parity.

## Requirements

- [Node.js](https://nodejs.org/) 24 (`nvm use` reads `.nvmrc`)
- Yarn 4, supplied by Corepack: run `corepack enable` once
- `python3`, only to serve `legacy/` for the end-to-end tests

## Getting started

```sh
nvm use
corepack enable
yarn install
yarn dev            # http://localhost:5173
```

| Script                               | What it does                            |
| ------------------------------------ | --------------------------------------- |
| `yarn dev`                           | Vite dev server with hot reload         |
| `yarn build`                         | Type-check, then build to `dist/`       |
| `yarn preview`                       | Serve the `dist/` build on port 4173    |
| `yarn typecheck`                     | `tsc -b` for the app, configs and tests |
| `yarn lint`                          | ESLint (typescript-eslint, React Hooks) |
| `yarn format` / `yarn format:check`  | Prettier                                |
| `yarn test:e2e` / `yarn test:e2e:ui` | Playwright suite (see below)            |

## Project layout

```
index.html          Vite entry page
src/
  main.tsx          mounts <App />, loads the stylesheets
  App.tsx
  components/
  icons/            SVGs for the icon sprite
  styles/           SCSS (see Styles)
public/             served as-is from the site root: favicons, /images/*
legacy/             frozen build of the Vue app (removed once React reaches parity)
tests/e2e/          Playwright suite
```

## Styles

The SCSS uses Sass modules (`@use`), not `@import`.

- `main.scss` and `print.scss` both load `_all.scss`, which lists every stylesheet in cascade order. Add a new partial there.
- `___foundations/_index.scss` forwards the shared settings, mixins, functions and tokens. A partial starts with `@use "../___foundations" as *;`.
- Only definitions belong in that index. Files that output CSS are loaded from `_all.scss`.
- `print.scss` is the same stylesheet built with `$print: true`. It is linked with `media="print"`, so it wins over `main.scss` when printing.
- Autoprefixer runs on every build and uses the `browserslist` in `package.json`.

## Icons

Every SVG in `src/icons/` is built into one sprite by `@spiriit/vite-plugin-svg-spritemap`. The symbol id is the file name:

```tsx
<Icon name="bodyType-suv" width={40} height={40} />
```

Icons are decorative (`aria-hidden`), so put the accessible name on the button or link that contains one.

## End-to-end tests

A Playwright suite in `tests/e2e/` describes how the showroom, filters, compare and EV Explorer should behave. It is the parity check for the React port.

```sh
yarn playwright install chromium            # once
yarn test:e2e                               # against legacy/ (the Vue app)
APP_TARGET=react yarn test:e2e              # against the Vite build
```

- `legacy` is the default target until the React app passes the suite. The React target builds the app and serves it with `vite preview`.
- The cars API is mocked with `tests/e2e/fixtures/cars.ts`, so no test touches the network.
- Selectors live in one page object, `tests/e2e/support/app.ts`. A new implementation only needs to change that file.

### Panthor design system

Panthor is an in-development Design System we aim to use cross-departmentally. Through much hard work and exercises, we have come up with a system we think help Designers and Developer speak the same language and ensure smooth transitions from Mockup to Code. These are the core principals and assumptions of Panthor:

1. **Foundations** are the basic building blocks of a design. They are necessary for defining _Elements_ and _Structures_. These should all translate to SASS variables. Examples include:
   - Colors
   - Type (Fonts, Weights, Sizes, Line Heights, etc)
   - Grids & Spacing
   - Motion
2. **Elements** are simply HTML elements. They are necessary for defining _Structures_. Examples include:
   - Inputs
     - `type="text"`
     - `type="radio"`
     - `type="checkbox"`
     - `type="select"`
   - Fieldsets
   - Labels
   - Buttons (`button`, `type="submit"`, `a`, etc)
   - Links
   - Media (`img`, `video`, etc)
   - Tables
   - Copy (`h1`, `h2`, `p`, `caption`, etc)
3. **Structures** are sets of _Elements_ that serve a specific functional purpose. They are necessary for defining Flows. Examples include:
   - Header/Footer
   - Sliders
   - Accordions
   - Cards
   - "Components"
4. **Flows** are pages which define the content presented to the end-user. Examples include:
   - Pages
   - Stepped Forms
   - Dashboards

In code, everything written in SASS should follow this same flow. **Elements** inherit their properties mainly from the Colors, Type, and Grids defined in **Foundations**. **Structures** inherit the properties of the elements contained within them, and adjust styling around those elements by utilizing the same **Foundations**. This helps us enforce the design system from a code perspective, as well as helps maintain the system with low effort.
