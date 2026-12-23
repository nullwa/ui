# @nullwa/ui

Adds BYRSA's React components to your project. The files are copied in, so they are yours to change.

```bash
bunx @nullwa/ui add date-picker
```

This adds the date picker, the components it borrows (calendar, label, tooltip, field message), their helpers, the packages they use and the theme. The first time, it also sets the project up. `npx @nullwa/ui`, `pnpm dlx @nullwa/ui` and `yarn dlx @nullwa/ui` work the same.

## Commands

| Command                              | What it does                                                      |
| ------------------------------------ | ----------------------------------------------------------------- |
| `bunx @nullwa/ui add <component...>` | Adds components and everything they need. `--all` adds every one. |
| `bunx @nullwa/ui init`               | Sets the project up without adding a component.                   |
| `bunx @nullwa/ui list`               | Lists the components, and what each one brings along.             |

## Options

| Option         | What it does                                                                        |
| -------------- | ----------------------------------------------------------------------------------- |
| `--dir <path>` | Where the files go. `src/core` when there is a `src` folder, else `core`. Remembered. |
| `--css <path>` | The project's main CSS file, when it isn't found by itself.                         |
| `--overwrite`  | Replaces files you have changed. Without it they are left alone.                    |
| `--dry-run`    | Shows what would happen, and changes nothing.                                       |
| `--no-install` | Leaves the packages to you, and shows the command.                                  |

## What the project needs

React 19 and Tailwind CSS v4. Tailwind is installed and set up when it is missing; version 3 has to be upgraded first.

The theme sets the colours, and a type scale 2px smaller than Tailwind's, for the whole project. Add `class="dark"` to `<html>` for the dark theme.

## License

MIT
