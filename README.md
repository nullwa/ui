<p align="center">
  <img src="public/brand/byrsa-logo-brand.png" alt="BYRSA logo" width="72" />
</p>

<h1 align="center">BYRSA</h1>

<p align="center">
  React components and design tokens for BYRSA interfaces.<br />
  Semantic colour tokens, a 14px type scale, and light and dark themes from one file.
</p>

---

## Components

Each component is a single file in [`core/ui`](core/ui). Copy the file and it works, beyond the shared setup below. Twenty-two components need other files, so copy those too:

| Component       | Also copy                                                                                                                                                                                                                                                 |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Alert           | [`button.tsx`](core/ui/button.tsx)                                                                                                                                                                                                                        |
| Button group    | [`button.tsx`](core/ui/button.tsx)                                                                                                                                                                                                                        |
| Checkbox        | [`field-message.tsx`](core/ui/field-message.tsx) and [`validation.ts`](core/utils/validation.ts)                                                                                                                                                          |
| Command palette | [`kbd.tsx`](core/ui/kbd.tsx), [`dialog.ts`](core/utils/dialog.ts) and [`scroll-lock.ts`](core/utils/scroll-lock.ts)                                                                                                                                       |
| Context menu    | [`separator.tsx`](core/ui/separator.tsx) and [`position.ts`](core/utils/position.ts)                                                                                                                                                                      |
| Copy button     | [`button.tsx`](core/ui/button.tsx)                                                                                                                                                                                                                        |
| Date picker     | [`calendar.tsx`](core/ui/calendar.tsx), [`field-message.tsx`](core/ui/field-message.tsx), [`label.tsx`](core/ui/label.tsx), [`tooltip.tsx`](core/ui/tooltip.tsx) and [`position.ts`](core/utils/position.ts)                                              |
| Drawer          | [`button.tsx`](core/ui/button.tsx), [`modal.tsx`](core/ui/modal.tsx), [`dialog.ts`](core/utils/dialog.ts) and [`scroll-lock.ts`](core/utils/scroll-lock.ts)                                                                                               |
| File upload     | [`button.tsx`](core/ui/button.tsx), [`field-message.tsx`](core/ui/field-message.tsx), [`label.tsx`](core/ui/label.tsx), [`tooltip.tsx`](core/ui/tooltip.tsx) and [`position.ts`](core/utils/position.ts)                                                  |
| Input           | [`field-message.tsx`](core/ui/field-message.tsx), [`label.tsx`](core/ui/label.tsx), [`tooltip.tsx`](core/ui/tooltip.tsx), [`position.ts`](core/utils/position.ts) and [`validation.ts`](core/utils/validation.ts)                                         |
| Label           | [`tooltip.tsx`](core/ui/tooltip.tsx) and [`position.ts`](core/utils/position.ts)                                                                                                                                                                          |
| Modal           | [`button.tsx`](core/ui/button.tsx), [`dialog.ts`](core/utils/dialog.ts) and [`scroll-lock.ts`](core/utils/scroll-lock.ts)                                                                                                                                 |
| Navigation menu | [`position.ts`](core/utils/position.ts)                                                                                                                                                                                                                   |
| Popover         | [`button.tsx`](core/ui/button.tsx) and [`position.ts`](core/utils/position.ts)                                                                                                                                                                            |
| Radio           | [`checkbox.tsx`](core/ui/checkbox.tsx), [`field-message.tsx`](core/ui/field-message.tsx), [`label.tsx`](core/ui/label.tsx), [`tooltip.tsx`](core/ui/tooltip.tsx), [`position.ts`](core/utils/position.ts) and [`validation.ts`](core/utils/validation.ts) |
| Select          | [`field-message.tsx`](core/ui/field-message.tsx), [`label.tsx`](core/ui/label.tsx), [`separator.tsx`](core/ui/separator.tsx), [`tooltip.tsx`](core/ui/tooltip.tsx) and [`position.ts`](core/utils/position.ts)                                            |
| Slider          | [`field-message.tsx`](core/ui/field-message.tsx), [`label.tsx`](core/ui/label.tsx), [`tooltip.tsx`](core/ui/tooltip.tsx) and [`position.ts`](core/utils/position.ts)                                                                                      |
| Switch          | [`checkbox.tsx`](core/ui/checkbox.tsx), [`field-message.tsx`](core/ui/field-message.tsx) and [`validation.ts`](core/utils/validation.ts)                                                                                                                  |
| Table           | [`checkbox.tsx`](core/ui/checkbox.tsx), [`field-message.tsx`](core/ui/field-message.tsx) and [`validation.ts`](core/utils/validation.ts)                                                                                                                  |
| Textarea        | [`field-message.tsx`](core/ui/field-message.tsx), [`label.tsx`](core/ui/label.tsx), [`tooltip.tsx`](core/ui/tooltip.tsx), [`position.ts`](core/utils/position.ts) and [`validation.ts`](core/utils/validation.ts)                                         |
| Toggle          | [`button.tsx`](core/ui/button.tsx) and [`button-group.tsx`](core/ui/button-group.tsx)                                                                                                                                                                     |
| Tooltip         | [`position.ts`](core/utils/position.ts)                                                                                                                                                                                                                   |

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
| Textarea        | Grows with its text up to a limit, counts characters, validates like Input.                                |
| Context menu    | Actions on right-click, the Menu key or a long press, with shortcuts, check marks and submenus.            |
| Date picker     | Date, time, datetime or a range: typed or picked, with limits and locales.                                 |
| Calendar        | An inline calendar: one day, a range or several, with closed and marked days.                              |
| Drawer          | A panel sliding in from any edge over a dimmed page, closed by Escape, a click outside or a drag.          |
| Empty state     | What a list or page shows when it has nothing in it, with the action that fills it.                        |
| Modal           | A window in the middle of the screen over a dimmed page, for short forms and confirmations.                |
| File upload     | A file field like Input: a dropzone, previews, limits, uploads and retry.                                  |
| Loader          | A small animated grid, or a label with the time taken so far.                                              |
| Separator       | A thin line between groups, across or down, with an optional label in the middle.                          |
| Radio           | One choice from a set, as a list or as cards.                                                              |
| Skeleton        | Grey stand-ins in the shape of loading content: blocks, text lines, circles, or the size of real content.  |
| Select          | Select, combobox and menu in one: search, several choices, custom options.                                 |
| Slider          | Progress bar, slider and range picker in one component.                                                    |
| Switch          | An on/off setting that applies at once.                                                                    |
| Navigation menu | A site's main row of links, with panels of described links that open on click or hover.                    |
| Pagination      | Previous, next and the pages around the current one, as buttons or links.                                  |
| Popover         | A panel beside a button for links, settings or a short form, opened on a click.                            |
| Table           | Sorts its own rows, selects them with select-all and shift-click, scrolls with a sticky header and column. |
| Tabs            | Underline, segment and pill tabs, with a sliding indicator.                                                |
| Toast           | Short messages in a corner of the window that stack, pause on hover and go away on their own.              |
| Toggle          | A button that stays pressed, alone or in a group that picks one or several.                                |
| Tooltip         | A short hint for any element, on hover or keyboard focus.                                                  |

Every component takes the same props for its look, so they line up on a page:

- `state`: `default`, `brand`, `info`, `success`, `warning` or `error`.
- `size`: `sm`, `md` or `lg`. Fields and buttons share heights: 28, 32 and 36px.
- `radius`: `none` (the default), `sm`, `md`, `lg`, and `rounded` where it fits.

They are built on native elements (`<button>`, `<input>`, `role='slider'`…), work with the keyboard and screen readers, and respect reduced motion.

## Using a component in your project

The components need React 19, Tailwind CSS v4, and these two packages:

```bash
npm install class-variance-authority tailwind-merge
```

Then copy three things:

1. **The tokens.** [`styles/theme.css`](styles/theme.css) defines the colours, type scale and dark theme. Import it after Tailwind in your global CSS.
2. **The class helper.** [`core/utils/tw-merge.ts`](core/utils/tw-merge.ts), which every component imports from `@/core/utils/tw-merge`. Keep that path, or change the import.
3. **The component.** Any file from [`core/ui`](core/ui), and the extra files if it's in the table above. Keep the same folders, or change the import.

```tsx
import { Button } from "@/core/ui/button";

<Button label="Save changes" state="brand" />;
```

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
| [`styles`](styles)                         | `theme.css` (tokens), `global.css` (docs styles), `overrides.css`. |
| [`docs`](docs)                             | The docs pages, in MDX. `docs/base` has one page per component.    |
| [`components/stories`](components/stories) | The playground and examples for each component.                    |
| [`components`](components)                 | Docs-only pieces: the landing page, colour swatches, previews.     |
| [`app`](app)                               | The Next.js app: docs routes, search, social images, icons.        |
| [`public/brand`](public/brand)             | The BYRSA logo, in colour and mono.                                |

## Adding a component

1. **Write it in one file** in `core/ui`, so it can be copied alone. Use `cva` for its variants, with `state`, `size` and `radius` like the others, and `radius: 'none'` by default.
2. **Export its parts by name** (`Accordion` and `AccordionItem`), not as `Accordion.Item`: Next.js server components can't read properties of a client component.
3. **Add a story** in `components/stories/<name>.story.tsx`, with `defineStory` from `@/lib/story`. Examples render on the server, so they can't use hooks or pass functions.
4. **Add a docs page** in `docs/base/<name>.mdx`, and list it in `docs/base/meta.json`.
