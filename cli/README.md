# @nullwa/ui

39 React components for Tailwind CSS v4, copied into your project, so they are yours to change.

**[See them all live, with examples and their API](https://byrsa-ui.vercel.app)**

![Buttons, fields, a calendar, tabs and other components, in light and dark](https://raw.githubusercontent.com/nullwa/ui/main/public/components.png)

## Start

```bash
bunx @nullwa/ui add button
```

Then use it from your own folder, or as `@/core/ui/button` if your project has an `@/` path:

```tsx
import { Button } from "./core/ui/button";

<Button label="Save changes" state="brand" />;
```

The command also adds what a component borrows: `date-picker` comes with the calendar, the label, the tooltip and the field message. The first time, it sets the project up: the packages, the theme, and Tailwind CSS if it is missing.

`npx @nullwa/ui`, `pnpm dlx @nullwa/ui` and `yarn dlx @nullwa/ui` work the same.

- **Accessible:** built on native elements, for the keyboard and screen readers, with reduced motion respected.
- **Light and dark:** add `class="dark"` to `<html>`.
- **One set of props:** `state`, `size`, `radius` and `variant` mean the same everywhere.
- **Nothing to keep installed:** only `class-variance-authority` and `tailwind-merge`.

[The installation guide](https://byrsa-ui.vercel.app/installation) covers import paths, Vite and the dark theme.

## Components

| Component                                                           | What it does                                                                                               |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| [Accordion](https://byrsa-ui.vercel.app/base/accordion)             | Headings that show or hide sections. One or several open, three looks.                                     |
| [Alert](https://byrsa-ui.vercel.app/base/alert)                     | Page messages in six states, four variants and three sizes, with dismiss.                                  |
| [Avatar](https://byrsa-ui.vercel.app/base/avatar)                   | An image for a person, team or product, with initials when there is none.                                  |
| [Badge](https://byrsa-ui.vercel.app/base/badge)                     | A short label or count, in every colour state.                                                             |
| [Breadcrumb](https://byrsa-ui.vercel.app/base/breadcrumb)           | Where a page sits. Long trails collapse and expand on click.                                               |
| [Button group](https://byrsa-ui.vercel.app/base/button-group)       | Joins buttons into one control, and shares their size, state and variant.                                  |
| [Button](https://byrsa-ui.vercel.app/base/button)                   | Solid, filled, outline, ghost and link, with icons and a loading state.                                    |
| [Calendar](https://byrsa-ui.vercel.app/base/calendar)               | An inline calendar: one day, a range or several, with closed and marked days.                              |
| [Card](https://byrsa-ui.vercel.app/base/card)                       | A box for one subject: media, title, description, actions, or one link over it all.                        |
| [Checkbox](https://byrsa-ui.vercel.app/base/checkbox)               | Animated tick and dash, an indeterminate state, and a card layout.                                         |
| [Code input](https://byrsa-ui.vercel.app/base/code-input)           | One box per character for a code from an email or a text message, or a PIN.                                |
| [Command palette](https://byrsa-ui.vercel.app/base/command-palette) | A search box over the page that finds and runs commands, opened with ⌘K or Ctrl+K.                         |
| [Context menu](https://byrsa-ui.vercel.app/base/context-menu)       | Actions on right-click, the Menu key or a long press, with shortcuts, check marks and submenus.            |
| [Copy button](https://byrsa-ui.vercel.app/base/copy-button)         | Puts a link, a key or a command on the clipboard, and shows a check.                                       |
| [Date picker](https://byrsa-ui.vercel.app/base/date-picker)         | Date, time, datetime or a range: typed or picked, with limits and locales.                                 |
| [Drawer](https://byrsa-ui.vercel.app/base/drawer)                   | A panel sliding in from any edge over a dimmed page, closed by Escape, a click outside or a drag.          |
| [Empty state](https://byrsa-ui.vercel.app/base/empty-state)         | What a list or page shows when it has nothing in it, with the action that fills it.                        |
| [Field message](https://byrsa-ui.vercel.app/base/field-message)     | The line under a field: its hint, or the error that takes its place.                                       |
| [File upload](https://byrsa-ui.vercel.app/base/file-upload)         | A file field like Input: a dropzone, previews, limits, uploads and retry.                                  |
| [Hover card](https://byrsa-ui.vercel.app/base/hover-card)           | A preview of a person or a link, shown while the pointer rests on it or it has keyboard focus.             |
| [Input](https://byrsa-ui.vercel.app/base/input)                     | Prefix and suffix, number stepper, show password, and the browser's own form validation.                   |
| [Kbd](https://byrsa-ui.vercel.app/base/kbd)                         | A key or a shortcut of several keys, set in the text.                                                      |
| [Label](https://byrsa-ui.vercel.app/base/label)                     | Names a field or a group, with required, optional and a link at the end.                                   |
| [Loader](https://byrsa-ui.vercel.app/base/loader)                   | A small animated grid, or a label with the time taken so far.                                              |
| [Modal](https://byrsa-ui.vercel.app/base/modal)                     | A window in the middle of the screen over a dimmed page, for short forms and confirmations.                |
| [Navigation menu](https://byrsa-ui.vercel.app/base/navigation-menu) | A site's main row of links, with panels of described links that open on click or hover.                    |
| [Pagination](https://byrsa-ui.vercel.app/base/pagination)           | Previous, next and the pages around the current one, as buttons or links.                                  |
| [Popover](https://byrsa-ui.vercel.app/base/popover)                 | A panel beside a button for links, settings or a short form, opened on a click.                            |
| [Radio](https://byrsa-ui.vercel.app/base/radio)                     | One choice from a set, as a list or as cards.                                                              |
| [Rating](https://byrsa-ui.vercel.app/base/rating)                   | Stars to pick or show a score, with halves, any icon, and form validation.                                 |
| [Select](https://byrsa-ui.vercel.app/base/select)                   | Select, combobox and menu in one: search, several choices, custom options.                                 |
| [Separator](https://byrsa-ui.vercel.app/base/separator)             | A thin line between groups, across or down, with an optional label in the middle.                          |
| [Skeleton](https://byrsa-ui.vercel.app/base/skeleton)               | Grey stand-ins in the shape of loading content: blocks, text lines, circles, or the size of real content.  |
| [Slider](https://byrsa-ui.vercel.app/base/slider)                   | Progress bar, slider and range picker in one component.                                                    |
| [Switch](https://byrsa-ui.vercel.app/base/switch)                   | An on/off setting that applies at once.                                                                    |
| [Table](https://byrsa-ui.vercel.app/base/table)                     | Sorts its own rows, selects them with select-all and shift-click, scrolls with a sticky header and column. |
| [Tabs](https://byrsa-ui.vercel.app/base/tabs)                       | Underline, segment and pill tabs, with a sliding indicator.                                                |
| [Textarea](https://byrsa-ui.vercel.app/base/textarea)               | Grows with its text up to a limit, counts characters, validates like Input.                                |
| [Theme](https://byrsa-ui.vercel.app/theme)                          | Sets the size, the corners and the locale of every component inside it, in one place.                      |
| [Timeline](https://byrsa-ui.vercel.app/base/timeline)               | Events in order along a line, with dots, icons or avatars, and steps still to come.                        |
| [Toast](https://byrsa-ui.vercel.app/base/toast)                     | Short messages in a corner of the window that stack, pause on hover and go away on their own.              |
| [Toggle](https://byrsa-ui.vercel.app/base/toggle)                   | A button that stays pressed, alone or in a group that picks one or several.                                |
| [Tooltip](https://byrsa-ui.vercel.app/base/tooltip)                 | A short hint for any element, on hover or keyboard focus.                                                  |
| [Tree](https://byrsa-ui.vercel.app/base/tree)                       | Nested items that open and close, to pick one or several with checkboxes that follow their folder.         |

## Commands

| Command                                 | What it does                                                      |
| --------------------------------------- | ----------------------------------------------------------------- |
| `bunx @nullwa/ui add <component...>`    | Adds components and everything they need. `--all` adds every one. |
| `bunx @nullwa/ui update [component...]` | Brings the files you haven't changed to the newest version.       |
| `bunx @nullwa/ui init`                  | Sets the project up without adding a component.                   |
| `bunx @nullwa/ui list`                  | Lists the components, and what each one brings along.             |

| Option         | What it does                                                                                                               |
| -------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `--dir <path>` | Where the files go. `src/core` when there is a `src` folder, else `core`. Remembered.                                      |
| `--css <path>` | The project's main CSS file, when it isn't found by itself.                                                                |
| `--alias`      | Imports with the project's own path, `@/core/ui/button`. On by itself in Next.js when `tsconfig.json` has one. Remembered. |
| `--no-alias`   | Imports with relative paths, `../ui/button`. Remembered.                                                                   |
| `--overwrite`  | Replaces files you have changed. Without it they are left alone.                                                           |
| `--dry-run`    | Shows what would happen, and changes nothing.                                                                              |
| `--no-install` | Leaves the packages to you, and shows the command.                                                                         |

## Updating

```bash
bunx @nullwa/ui@latest update
```

Files you haven't changed are replaced by the newest ones. Files you have changed are left alone, and named when there is a newer version. To take the newer one and lose your changes, name the component and add `--overwrite`.

`byrsa.json` is how it tells them apart, so keep it in your repository. Components added before version 0.2.3 aren't in it: they count as changed until you add or update them once with `--overwrite`.

## What the project needs

React 19 and Tailwind CSS v4. Version 3 of Tailwind has to be upgraded first.

The theme sets the colours, the page's own background and text included, and a type scale 2px smaller than Tailwind's, for the whole project.

## License

MIT
