<p align="center">
  <img src="public/brand/byrsa-logo-brand.png" alt="BYRSA logo" width="72" />
</p>

<h1 align="center">BYRSA</h1>

<p align="center">
  React components and design tokens for BYRSA interfaces.<br />
  Semantic colour tokens, a 14px type scale, and light and dark themes from one file.
</p>

<p align="center">
  <a href="https://byrsa-ui.vercel.app">See the components live</a>
</p>

<img src="public/components.png" alt="Buttons, fields, a calendar, tabs and other components, in light and dark" />

---

## Components

Each component is a single file in [`core/ui`](core/ui). Some are built from others: the date picker uses the calendar, and shares its label with Input and Select. The [`@nullwa/ui` command](#using-a-component-in-your-project) brings those along, and `bunx @nullwa/ui list` shows which.

| Component       | What it does                                                                                               |
| --------------- | ---------------------------------------------------------------------------------------------------------- |
| Accordion       | Headings that show or hide sections. One or several open, three looks.                                     |
| Alert           | Page messages in six states, four variants and three sizes, with dismiss.                                  |
| Avatar          | An image for a person, team or product, with initials when there is none.                                  |
| Badge           | A short label or count, in every colour state.                                                             |
| Breadcrumb      | Where a page sits. Long trails collapse and expand on click.                                               |
| Button          | Solid, filled, outline, ghost and link, with icons and a loading state.                                    |
| Button group    | Joins buttons into one control, and shares their size, state and variant.                                  |
| Copy button     | Puts a link, a key or a command on the clipboard, and shows a check.                                       |
| Card            | A box for one subject: media, title, description, actions, or one link over it all.                        |
| Command palette | A search box over the page that finds and runs commands, opened with ⌘K or Ctrl+K.                         |
| Checkbox        | Animated tick and dash, an indeterminate state, and a card layout.                                         |
| Label           | Names a field or a group, with required, optional and a link at the end.                                   |
| Field message   | The line under a field: its hint, or the error that takes its place.                                       |
| Kbd             | A key or a shortcut of several keys, set in the text.                                                      |
| Input           | Prefix and suffix, number stepper, show password, and the browser's own form validation.                   |
| Code input      | One box per character for a code from an email or a text message, or a PIN.                                |
| Textarea        | Grows with its text up to a limit, counts characters, validates like Input.                                |
| Context menu    | Actions on right-click, the Menu key or a long press, with shortcuts, check marks and submenus.            |
| Date picker     | Date, time, datetime or a range: typed or picked, with limits and locales.                                 |
| Calendar        | An inline calendar: one day, a range or several, with closed and marked days.                              |
| Drawer          | A panel sliding in from any edge over a dimmed page, closed by Escape, a click outside or a drag.          |
| Empty state     | What a list or page shows when it has nothing in it, with the action that fills it.                        |
| Modal           | A window in the middle of the screen over a dimmed page, for short forms and confirmations.                |
| File upload     | A file field like Input: a dropzone, previews, limits, uploads and retry.                                  |
| Hover card      | A preview of a person or a link, shown while the pointer rests on it or it has keyboard focus.             |
| Loader          | A small animated grid, or a label with the time taken so far.                                              |
| Separator       | A thin line between groups, across or down, with an optional label in the middle.                          |
| Radio           | One choice from a set, as a list or as cards.                                                              |
| Rating          | Stars to pick or show a score, with halves, any icon, and form validation.                                 |
| Skeleton        | Grey stand-ins in the shape of loading content: blocks, text lines, circles, or the size of real content.  |
| Select          | Select, combobox and menu in one: search, several choices, custom options.                                 |
| Slider          | Progress bar, slider and range picker in one component.                                                    |
| Switch          | An on/off setting that applies at once.                                                                    |
| Navigation menu | A site's main row of links, with panels of described links that open on click or hover.                    |
| Pagination      | Previous, next and the pages around the current one, as buttons or links.                                  |
| Popover         | A panel beside a button for links, settings or a short form, opened on a click.                            |
| Table           | Sorts its own rows, selects them with select-all and shift-click, scrolls with a sticky header and column. |
| Tabs            | Underline, segment and pill tabs, with a sliding indicator.                                                |
| Timeline        | Events in order along a line, with dots, icons or avatars, and steps still to come.                        |
| Toast           | Short messages in a corner of the window that stack, pause on hover and go away on their own.              |
| Toggle          | A button that stays pressed, alone or in a group that picks one or several.                                |
| Tooltip         | A short hint for any element, on hover or keyboard focus.                                                  |
| Tree            | Nested items that open and close, to pick one or several with checkboxes that follow their folder.         |

Every component takes the same props for its look, so they line up on a page:

- `state`: `default`, `brand`, `info`, `success`, `warning` or `error`.
- `size`: `sm`, `md` (the default) or `lg`. Fields and buttons share heights: 28, 32 and 36px.
- `radius`: `none`, `sm` (the default), `md`, `lg`, and `rounded` where it fits.

`ThemeProvider` sets the size and the radius for a whole app, or a part of it. It is optional: without it, components use the defaults above. A component's own prop still wins:

```tsx
<ThemeProvider size='compact' radius='soft'>
  <App />
</ThemeProvider>
```

- `size`: `compact`, `normal` or `wide`, for `sm`, `md` and `lg`.
- `radius`: `sharp`, `soft`, `smooth`, `round` or `pill`, for `none`, `sm`, `md`, `lg` and `rounded`.
- `locale`: how numbers and dates are written, `en-US` by default.

In right-to-left languages, set `dir='rtl'` on `<html>`: the components mirror with it.

They are built on native elements (`<button>`, `<input>`, `role='slider'`…), work with the keyboard and screen readers, and respect reduced motion.

## Using a component in your project

```bash
bunx @nullwa/ui add date-picker
```

This copies the date picker into your project with everything it needs: the components it borrows (calendar, label, tooltip, field message), their helpers, the packages and the theme. The first time, it also sets up Tailwind CSS v4 if it is missing, and imports the theme in your main CSS file. The project needs React 19.

| Command                                 | What it does                                                      |
| --------------------------------------- | ----------------------------------------------------------------- |
| `bunx @nullwa/ui add <component...>`    | Adds components and everything they need. `--all` adds every one. |
| `bunx @nullwa/ui update [component...]` | Brings the files you haven't changed to the newest version.       |
| `bunx @nullwa/ui init`                  | Sets the project up without adding a component.                   |
| `bunx @nullwa/ui list`                  | Lists the components, and what each one brings along.             |

The files go in `src/core`, or `core` without a `src` folder; `--dir` picks another. They are yours to change: adding a component again leaves files you have changed alone, unless you pass `--overwrite`. `bunx @nullwa/ui@latest update` brings the ones you haven't changed to the newest version. The rest is in the [installation guide](https://byrsa-ui.vercel.app/installation).

```tsx
import { Button } from "./core/ui/button";

<Button label="Save changes" state="brand" />;
```

To do it by hand, install `class-variance-authority` and `tailwind-merge`, import [`styles/theme.css`](styles/theme.css) after Tailwind, and copy the component with the files it imports, in the same folders.

Every component starts with `'use client'`, so it can be imported straight into a Next.js server component.

## Running the docs

The docs site is built with [Next.js](https://nextjs.org) and [Fumadocs](https://fumadocs.dev). Every component page has a live playground, examples with their code, and the full API.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

| Script                | What it does                          |
| --------------------- | ------------------------------------- |
| `npm run dev`         | Starts the docs with hot reload.      |
| `npm run build`       | Builds the site for production.       |
| `npm run start`       | Serves the production build.          |
| `npm run types:check` | Generates route types and runs `tsc`. |

Set `NEXT_PUBLIC_SITE_URL` in production, so social preview images get absolute URLs.

> The playground's controls are read from the components' TypeScript types once, when the dev server starts. After changing a component's props, restart the dev server to see the new controls.

## Project structure

| Path                                       | What it holds                                                      |
| ------------------------------------------ | ------------------------------------------------------------------ |
| [`core/ui`](core/ui)                       | The components, one file each.                                     |
| [`core/utils`](core/utils)                 | `tm()`, the Tailwind class merger, and `cva` for variants.         |
| [`cli`](cli)                               | The `@nullwa/ui` command that adds components to a project.        |
| [`styles`](styles)                         | `theme.css` (tokens), `global.css` (docs styles), `overrides.css`. |
| [`docs`](docs)                             | The docs pages, in MDX. `docs/base` has one page per component.    |
| [`components/stories`](components/stories) | The playground and examples for each component.                    |
| [`components`](components)                 | Docs-only pieces: the landing page, colour swatches, previews.     |
| [`app`](app)                               | The Next.js app: docs routes, search, social images, icons.        |
| [`public/brand`](public/brand)             | The BYRSA logo, in colour and mono.                                |

## Adding a component

1. **Write it in one file** in `core/ui`. Import only from `@/core` and packages: the `@nullwa/ui` command finds what to bring along from those imports. Use `cva` for its variants, with `state`, `size` and `radius` like the others. Pass the last two through `useSize` and `useRadius` from `@/core/utils/theme`: they apply the theme, and the defaults without one.
2. **Export its parts by name** (`Accordion` and `AccordionItem`), not as `Accordion.Item`: Next.js server components can't read properties of a client component.
3. **Add a story** in `components/stories/<name>.story.tsx`, with `defineStory` from `@/lib/story`. Examples render on the server, so they can't use hooks or pass functions.
4. **Add a docs page** in `docs/base/<name>.mdx`, and list it in `docs/base/meta.json`.

## Publishing the command

The [`cli`](cli) folder is the npm package. The components and the theme are only in [`core`](core) and [`styles`](styles): publishing copies them into the package, and removes the copy right after.

To release, change `version` in [`cli/package.json`](cli/package.json) and push to `main`. [`release.yml`](.github/workflows/release.yml) runs the type check, the lint and all the tests, and if they pass it publishes to npm and GitHub Packages, and adds a tag and a release with the version.

Without a new version nothing is published: changes to [`core`](core), [`styles/theme.css`](styles/theme.css) or [`cli`](cli) are only tested, and wait for the next release.

The changelog is made from the commit messages. It is in each release on GitHub, and as `CHANGELOG.md` in the npm package:

| Commit                                          | In the changelog |
| ----------------------------------------------- | ---------------- |
| `feat: …`                                       | New              |
| `fix: …`                                        | Fixed            |
| `refactor: …`, `perf: …`, or no type            | Changed          |
| `feat!: …`, or any type with `!`                | Breaking         |
| `docs`, `test`, `chore`, `ci`, `build`, `style` | Left out         |

To try it before publishing, run it from any project by its path: `bun <path to this repository>/cli/index.mjs add button`.

## License

[MIT](LICENSE)
