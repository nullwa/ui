#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, posix, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

/** #region Constants */

/**
 * The folder this file is in.
 */
const HERE = dirname(fileURLToPath(import.meta.url))

/**
 * `true` when it runs from the library's own repository, `false` when it runs from the published package.
 * In the repository the files are read where they are written, so there is nothing to build first.
 */
const IN_REPO = existsSync(join(HERE, '../core/ui')) && existsSync(join(HERE, '../styles/theme.css'))

/**
 * Where the components and the theme are read from.
 */
const SOURCE = IN_REPO ? join(HERE, '..') : join(HERE, 'files')

/**
 * The project the command was run in.
 */
const PROJECT = process.cwd()

/**
 * Where a folder chosen with `--dir` is remembered.
 */
const CONFIG = 'byrsa.json'

/**
 * The packages every component needs, through the class helper.
 */
const BASE = ['class-variance-authority', 'tailwind-merge']

/**
 * The main CSS file of common setups: Next.js, Vite, Remix and React Router, Astro.
 */
const STYLESHEETS = ['app/globals.css', 'app/global.css', 'app/app.css', 'app/tailwind.css', 'styles/globals.css', 'styles/global.css', 'index.css', 'style.css', 'styles.css', 'main.css', 'App.css'].flatMap((file) => [`src/${file}`, file])

/**
 * The files PostCSS reads its setup from.
 */
const POSTCSS = ['postcss.config.mjs', 'postcss.config.js', 'postcss.config.cjs', 'postcss.config.ts', '.postcssrc', '.postcssrc.json']

/**
 * The lockfile of each package manager.
 */
const LOCKFILES = { 'bun.lock': 'bun', 'bun.lockb': 'bun', 'pnpm-lock.yaml': 'pnpm', 'yarn.lock': 'yarn', 'package-lock.json': 'npm' }

/**
 * What `--help` prints.
 */
const HELP = `@nullwa/byrsa-ui: adds BYRSA's React components to your project

  byrsa-ui add <component...>   adds components, and everything they need
  byrsa-ui init                 sets the project up, without a component
  byrsa-ui list                 lists the components

  --all            with add: every component
  --dir <path>     where the files go (default: src/core or core)
  --css <path>     the project's main CSS file
  --overwrite      replaces files you have changed
  --dry-run        shows what would happen, and changes nothing
  --no-install     doesn't install packages, and shows the command
`

/** #endregion */

/** #region Library */

/**
 * Reads every component and helper of the library, with what each one imports.
 *
 * @returns The files by path, such as `core/ui/button.tsx`.
 */
function readLibrary() {
  const files = new Map()
  for (const folder of ['core/ui', 'core/utils']) {
    for (const file of readdirSync(join(SOURCE, folder))) {
      const path = `${folder}/${file}`
      const text = read(join(SOURCE, path))
      const imports = [...text.matchAll(/^(?:import|export|\}).*? from '([^']+)'/gm)].map((m) => m[1])
      files.set(path, {
        path,
        name: file.replace(/\.tsx?$/, ''),
        text,
        borrows: imports.filter((from) => from.startsWith('@/')).map((from) => from.slice(2)),
        packages: imports
          .filter((from) => !/^[@.]?\//.test(from))
          .map((from) =>
            from
              .split('/')
              .slice(0, from.startsWith('@') ? 2 : 1)
              .join('/')
          ),
        parts: [...text.matchAll(/^export \{ ([^}]+) \}/gm)].flatMap((m) => m[1].split(', ')).filter((part) => /^[A-Z]/.test(part)),
      })
    }
  }
  return files
}

/**
 * Finds the component someone means.
 * `date-picker`, `DatePicker` and `datepicker` are the same, and a part finds its component: `ToggleGroup` is in `toggle`.
 *
 * @param library Every file of the library.
 * @param wanted What was typed.
 * @returns The component's file.
 * @throws {Problem} When there is no such component.
 */
function findComponent(library, wanted) {
  const plain = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, '')
  const components = [...library.values()].filter((file) => file.path.startsWith('core/ui/'))
  const found = components.find((file) => plain(file.name) === plain(wanted)) ?? components.find((file) => file.parts.some((part) => plain(part) === plain(wanted)))
  if (found) return found
  const close = components.filter((file) => isClose(plain(wanted), plain(file.name))).map((file) => file.name)
  throw new Problem(`There is no component named "${wanted}".${close.length ? ` Did you mean ${close.join(' or ')}?` : ''}\nRun "bunx @nullwa/byrsa-ui list" to see them all.`)
}

/**
 * Collects files with everything they import from the library, and what that imports.
 *
 * @param library Every file of the library.
 * @param start The files to begin with.
 * @returns Each file once, the first ones first.
 */
function withBorrowed(library, start) {
  const all = new Set(start)
  // a set also goes over what is added on the way
  for (const file of all) {
    for (const from of file.borrows) all.add(library.get(`${from}.tsx`) ?? library.get(`${from}.ts`))
  }
  return [...all]
}

/** #endregion */

/** #region Project */

/**
 * Reads what matters about the project.
 *
 * @param options The options of the command.
 * @returns Its packages, its package manager, and where the files go.
 * @throws {Problem} When it isn't a React project, or uses Tailwind CSS v3.
 */
function readProject(options) {
  if (!existsSync(join(PROJECT, 'package.json'))) throw new Problem('There is no package.json here. Run this in the root of your project.')
  const { dependencies, devDependencies, peerDependencies } = JSON.parse(read(join(PROJECT, 'package.json')))
  const packages = { ...peerDependencies, ...devDependencies, ...dependencies }

  if (!packages.react) throw new Problem('This project doesn’t use React.')
  if (major(packages.react) < 19) warn('The components need React 19, and this project has an older version.')
  if (major(packages.tailwindcss) < 4) throw new Problem('The components need Tailwind CSS v4, and this project has v3.\nUpgrade it first: https://tailwindcss.com/docs/upgrade-guide')

  const remembered = existsSync(join(PROJECT, CONFIG)) ? JSON.parse(read(join(PROJECT, CONFIG))).dir : undefined
  const dir = inside(options.dir ?? remembered ?? (existsSync(join(PROJECT, 'src')) ? 'src/core' : 'core'), '--dir')
  return { packages, manager: findManager(), dir }
}

/**
 * Finds the package manager: from the lockfile, here or in a folder above, else from the command that was used.
 *
 * @returns `bun`, `pnpm`, `yarn` or `npm`.
 */
function findManager() {
  for (let folder = PROJECT; ; folder = dirname(folder)) {
    const lock = Object.keys(LOCKFILES).find((file) => existsSync(join(folder, file)))
    if (lock) return LOCKFILES[lock]
    if (folder === dirname(folder)) break
  }
  const agent = process.env.npm_config_user_agent?.split('/')[0]
  return ['bun', 'pnpm', 'yarn'].includes(agent) ? agent : 'npm'
}

/**
 * Finds the project's main CSS file: the one that imports Tailwind, else the first with a usual name.
 *
 * @param chosen The file given with `--css`.
 * @returns Its path in the project, or `undefined` when there is none.
 * @throws {Problem} When the chosen file doesn't exist.
 */
function findStylesheet(chosen) {
  if (chosen) {
    if (!existsSync(join(PROJECT, inside(chosen, '--css')))) throw new Problem(`There is no ${chosen}.`)
    return slashes(chosen)
  }
  const found = STYLESHEETS.filter((file) => existsSync(join(PROJECT, file)))
  return found.find((file) => TAILWIND.test(read(join(PROJECT, file)))) ?? found[0]
}

/** #endregion */

/** #region Changes */

/**
 * Collects the changes to the project, to make them at the end or only show them.
 *
 * @param options The options of the command.
 * @returns The files to write, those already there, and those left alone because they were changed.
 */
function startChanges(options) {
  const changes = { write: new Map(), same: [], kept: [] }
  return {
    ...changes,
    /**
     * Adds a file of the library, unless the project has its own version of it.
     *
     * @param path Where it goes in the project.
     * @param text What it contains.
     */
    copy(path, text) {
      const target = join(PROJECT, path)
      if (!existsSync(target)) changes.write.set(path, { text, isNew: true })
      else if (read(target) === text) changes.same.push(path)
      else if (options.overwrite) changes.write.set(path, { text, isNew: false })
      else changes.kept.push(path)
    },
    /**
     * Changes a file of the project itself.
     *
     * @param path The file.
     * @param text Its new text.
     */
    edit(path, text) {
      changes.write.set(path, { text, isNew: !existsSync(join(PROJECT, path)) })
    },
  }
}

/**
 * Plans the theme: its file, and the lines in the main CSS file that load Tailwind and then the theme.
 *
 * @param project The project.
 * @param changes The changes so far.
 * @param options The options of the command.
 * @returns What is left for the person to do, if anything.
 */
function planTheme(project, changes, options) {
  const theme = `${project.dir}/theme.css`
  changes.copy(theme, read(join(SOURCE, 'styles/theme.css')))

  const found = findStylesheet(options.css)
  const file = found ?? (existsSync(join(PROJECT, 'src')) ? 'src/globals.css' : 'globals.css')
  const css = found ? read(join(PROJECT, found)) : ''
  const from = posix.relative(posix.dirname(file), theme)
  const line = `@import '${from.startsWith('.') ? from : `./${from}`}';`
  if (!css.includes(`${from}'`) && !css.includes(`${from}"`)) {
    // the theme changes Tailwind's own values, so it comes after it; imports have to be at the top of the file
    const last = [...css.matchAll(new RegExp(TAILWIND, 'g'))].at(-1)
    const at = last ? last.index + last[0].length : 0
    changes.edit(file, last ? `${css.slice(0, at)}\n${line}${css.slice(at)}` : `@import 'tailwindcss';\n${line}\n${css && `\n${css}`}`)
  }
  return found ? undefined : `Import ${file} once, where your app starts.`
}

/**
 * Plans Tailwind for a project without it, through PostCSS, which Next.js and Vite both read.
 *
 * @param project The project.
 * @param changes The changes so far.
 * @returns The packages to install, and what is left for the person to do, if anything.
 */
function planTailwind(project, changes) {
  if (project.packages.tailwindcss) return { packages: [] }
  const packages = ['tailwindcss', '@tailwindcss/postcss']
  const config = POSTCSS.find((file) => existsSync(join(PROJECT, file)))
  if (config) return { packages, todo: read(join(PROJECT, config)).includes('@tailwindcss/postcss') ? undefined : `Add '@tailwindcss/postcss': {} to the plugins in ${config}.` }
  changes.edit('postcss.config.mjs', "const config = {\n  plugins: {\n    '@tailwindcss/postcss': {},\n  },\n}\n\nexport default config\n")
  return { packages }
}

/**
 * Turns the library's own imports into relative ones.
 * They work in any folder, and the project needs no `@/` path.
 *
 * @param file A file of the library.
 * @returns Its text.
 */
function withRelativeImports(file) {
  const folder = posix.dirname(file.path)
  return file.text.replace(/( from ')@\/([^']+)'/g, (_, start, to) => {
    const path = posix.relative(folder, to)
    return `${start}${path.startsWith('.') ? path : `./${path}`}'`
  })
}

/**
 * Installs packages with the project's package manager.
 *
 * @param project The project.
 * @param packages Their names.
 * @param options The options of the command.
 * @returns The command left to run, or `undefined` when they are installed.
 */
function install(project, packages, options) {
  const versions = JSON.parse(read(join(SOURCE, IN_REPO ? 'package.json' : 'versions.json')))
  const known = IN_REPO ? { ...versions.devDependencies, ...versions.dependencies } : versions
  // the newest of the same major version (or the same minor one, before 1.0), as `^` would take
  const wanted = packages.map((name) => `${name}@${/^\D*(0\.\d+|\d+)/.exec(known[name])[1]}`)
  const args = [project.manager === 'npm' ? 'install' : 'add', ...wanted]
  const command = `${project.manager} ${args.join(' ')}`
  if (options.noInstall || options.dryRun) return command
  console.log(`\n${command}`)
  // on Windows npm, pnpm and yarn are scripts, which only a shell can start; the names above need no quoting
  const { status } = spawnSync(project.manager, args, { cwd: PROJECT, stdio: 'inherit', shell: process.platform === 'win32' && project.manager !== 'bun' })
  return status === 0 ? undefined : command
}

/** #endregion */

/** #region Commands */

/**
 * Lists the components, and what each one brings along.
 */
function list() {
  const library = readLibrary()
  for (const file of library.values()) {
    if (!file.path.startsWith('core/ui/')) continue
    const borrowed = withBorrowed(library, [file])
      .slice(1)
      .filter((other) => other.path.startsWith('core/ui/'))
    console.log(`${file.name.padEnd(18)}${borrowed.length ? `with ${borrowed.map((other) => other.name).join(', ')}` : ''}`.trimEnd())
  }
}

/**
 * Adds components to the project, and sets it up if it isn't yet.
 * Everything is checked first, so a wrong name changes nothing.
 *
 * @param names The components; none only sets the project up.
 * @param options The options of the command.
 * @throws {Problem} When something is wrong with the project or a name, or the packages couldn't be installed.
 */
function add(names, options) {
  const library = readLibrary()
  const chosen = options.all ? [...library.values()].filter((file) => file.path.startsWith('core/ui/')) : names.map((name) => findComponent(library, name))
  const files = withBorrowed(library, [...chosen, library.get('core/utils/tw-merge.ts')])
  const project = readProject(options)

  const changes = startChanges(options)
  for (const file of files) changes.copy(file.path.replace(/^core/, project.dir), withRelativeImports(file))
  const todo = [planTheme(project, changes, options)]
  const tailwind = planTailwind(project, changes)
  todo.push(tailwind.todo)
  if (options.dir) changes.edit(CONFIG, `${JSON.stringify({ dir: project.dir }, null, 2)}\n`)

  for (const [path, { text, isNew }] of changes.write) {
    if (!options.dryRun) {
      mkdirSync(dirname(join(PROJECT, path)), { recursive: true })
      writeFileSync(join(PROJECT, path), text)
    }
    console.log(`${isNew ? '+' : '~'} ${path}`)
  }
  if (changes.same.length) console.log(`= ${changes.same.length} already there: ${changes.same.map((path) => basename(path)).join(', ')}`)
  if (changes.kept.length) warn(`Left alone, because they differ from the library's: ${changes.kept.join(', ')}\n  Use --overwrite to replace them.`)

  const missing = [...new Set([...tailwind.packages, ...BASE, ...files.flatMap((file) => file.packages)])].filter((name) => !project.packages[name])
  const left = missing.length ? install(project, missing, options) : undefined
  if (left && !options.dryRun && !options.noInstall) throw new Problem(`The files are in, but the packages couldn't be installed. Run:\n  ${left}`)

  if (left) todo.unshift(`Install the packages: ${left}`)
  const steps = todo.filter(Boolean)
  if (steps.length) console.log(`\nLeft to do:\n${steps.map((step) => `- ${step}`).join('\n')}`)
  if (options.dryRun) return console.log('\nNothing was changed.')
  console.log(chosen.length ? `\nReady: ${chosen.map((file) => `${file.parts.join(', ')} in ${file.path.replace(/^core/, project.dir)}`).join('\n       ')}` : '\nReady. Add a component with "bunx @nullwa/byrsa-ui add button".')
}

/** #endregion */

/** #region Helpers */

/**
 * Something the person can put right, shown as a message and not as a crash.
 */
class Problem extends Error {}

/**
 * The line that loads Tailwind, or one of its parts.
 */
const TAILWIND = /@import\s+(?:url\()?['"]tailwindcss(?:\/[^'"]*)?['"][^;]*;/

/**
 * Tells whether a name was probably meant, for a suggestion.
 *
 * @param typed What was typed.
 * @param name The name of a component.
 * @returns `true` when one contains the other or they are at most two letters apart, `false` otherwise.
 */
function isClose(typed, name) {
  if (typed.length < 3) return false
  if (name.includes(typed) || typed.includes(name)) return true
  // the edit distance, one row at a time
  let row = Array.from({ length: name.length + 1 }, (_, i) => i)
  for (let i = 1; i <= typed.length; i++) {
    const next = [i]
    for (let j = 1; j <= name.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (typed[i - 1] === name[j - 1] ? 0 : 1))
    row = next
  }
  return row[name.length] <= 2
}

/**
 * Reads a text file, with the same line endings on every system.
 *
 * @param path The file.
 * @returns Its text.
 */
function read(path) {
  return readFileSync(path, 'utf8').replace(/\r\n/g, '\n')
}

/**
 * Finds the major version a range asks for.
 *
 * @param range A version from `package.json`, such as `^19.3.0`.
 * @returns The number, or `NaN` for one without, such as `latest` or `catalog:`.
 */
function major(range) {
  return Number.parseInt(/^\D{0,2}(\d+)/.exec(range ?? '')?.[1] ?? '', 10)
}

/**
 * Writes a path with forward slashes, as in CSS and in the messages.
 *
 * @param path The path.
 * @returns The path, without a `./` before it or a `/` after it.
 */
function slashes(path) {
  return posix.normalize(path.replace(/\\/g, '/')).replace(/\/$/, '')
}

/**
 * Checks that a chosen path is in the project.
 *
 * @param path The path.
 * @param option The option it was given with.
 * @returns The path, with forward slashes.
 * @throws {Problem} When it is outside the project.
 */
function inside(path, option) {
  const from = slashes(relative(PROJECT, resolve(PROJECT, path)))
  if (!from || from === '.' || from.startsWith('..') || /^[a-z]:/i.test(from)) throw new Problem(`${option} has to be a path inside the project.`)
  return from
}

/**
 * Shows a warning.
 *
 * @param text What to say.
 */
function warn(text) {
  console.warn(`! ${text}`)
}

/** #endregion */

/** #region Start */

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      'all': { type: 'boolean' },
      'dir': { type: 'string' },
      'css': { type: 'string' },
      'overwrite': { type: 'boolean' },
      'dry-run': { type: 'boolean' },
      'no-install': { type: 'boolean' },
      'help': { type: 'boolean', short: 'h' },
    },
  })
  const [command, ...names] = positionals
  const options = { ...values, dryRun: values['dry-run'], noInstall: values['no-install'] }

  if (values.help || !command) console.log(HELP)
  else if (command === 'list') list()
  else if (command === 'init') add([], options)
  else if (command === 'add') {
    if (!names.length && !values.all) throw new Problem('Say what to add, such as "bunx @nullwa/byrsa-ui add button", or use --all.')
    add(names, options)
  } else throw new Problem(`There is no command "${command}". Run "bunx @nullwa/byrsa-ui --help" to see them.`)
} catch (error) {
  // a wrong option is the person's to put right too; anything else is a bug, and shows where it is
  if (!(error instanceof Problem) && !error.code?.startsWith('ERR_PARSE_ARGS')) throw error
  console.error(error.message)
  process.exitCode = 1
}

/** #endregion */
