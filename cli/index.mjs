#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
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
 * Where the folder of the files is remembered, and what each file was when it was installed.
 * With that, an update can tell a file someone changed from one that is only older.
 */
const CONFIG = 'byrsa.json'

/**
 * The theme's name in the project.
 */
const THEME = 'theme.css'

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
 * The files a project keeps its import paths in, such as `@/*`.
 */
const TSCONFIGS = ['tsconfig.json', 'tsconfig.app.json', 'jsconfig.json']

/**
 * The lockfile of each package manager.
 */
const LOCKFILES = { 'bun.lock': 'bun', 'bun.lockb': 'bun', 'pnpm-lock.yaml': 'pnpm', 'yarn.lock': 'yarn', 'package-lock.json': 'npm' }

/**
 * What `--help` prints.
 */
const HELP = `@nullwa/ui: adds BYRSA's React components to your project

  bunx @nullwa/ui add <component...>   adds components, and everything they need
  bunx @nullwa/ui init                 sets the project up, without a component
  bunx @nullwa/ui update [component]   brings files you haven't changed to this version
  bunx @nullwa/ui list                 lists the components

  --all            with add: every component
  --dir <path>     where the files go (default: src/core or core)
  --css <path>     the project's main CSS file
  --alias          imports with the project's own path, such as @/core/ui/button
  --no-alias       imports with relative paths, such as ../ui/button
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
  throw new Problem(`There is no component named "${wanted}".${close.length ? ` Did you mean ${close.join(' or ')}?` : ''}\nRun "bunx @nullwa/ui list" to see them all.`)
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
 * @returns Its packages, its package manager, where the files go, how they are imported, and the hash each one was installed with.
 * @throws {Problem} When it isn't a React project, uses Tailwind CSS v3, or has no import path for `--alias`.
 */
function readProject(options) {
  if (!existsSync(join(PROJECT, 'package.json'))) throw new Problem('There is no package.json here. Run this in the root of your project.')
  const { dependencies, devDependencies, peerDependencies } = JSON.parse(read(join(PROJECT, 'package.json')))
  const packages = { ...peerDependencies, ...devDependencies, ...dependencies }

  if (!packages.react) throw new Problem('This project doesn’t use React.')
  if (major(packages.react) < 19) warn('The components need React 19, and this project has an older version.')
  if (major(packages.tailwindcss) < 4) throw new Problem('The components need Tailwind CSS v4, and this project has v3.\nUpgrade it first: https://tailwindcss.com/docs/upgrade-guide')

  const remembered = existsSync(join(PROJECT, CONFIG)) ? JSON.parse(read(join(PROJECT, CONFIG))) : {}
  const dir = inside(options.dir ?? remembered.dir ?? (existsSync(join(PROJECT, 'src')) ? 'src/core' : 'core'), '--dir')
  // in another folder there is nothing installed yet
  const installed = dir === remembered.dir ? remembered.files : undefined

  // Next.js reads the path from tsconfig by itself; elsewhere it may need more, so there it has to be asked for
  const path = findAlias(dir)
  const usesAlias = options.noAlias ? false : (options.alias ?? remembered.alias ?? (!remembered.dir && !!packages.next && !!path))
  if (usesAlias && !path) throw new Problem(`No import path in ${TSCONFIGS.join(', ')} covers ${dir}.\nAdd one to its compilerOptions, such as "paths": { "@/*": ["./*"] }, or use --no-alias.`)
  return { packages, manager: findManager(), dir, alias: usesAlias ? path : undefined, installed: { ...installed } }
}

/**
 * Finds how the project's own import path writes the folder of the files.
 *
 * @param dir The folder, such as `src/core`.
 * @returns The folder's import path, such as `@/core`, or `undefined` when no path covers it.
 */
function findAlias(dir) {
  for (const file of TSCONFIGS.filter((name) => existsSync(join(PROJECT, name)))) {
    // comments and trailing commas are allowed in it; strings are matched first, since `"@/*"` looks like a comment
    const json = read(join(PROJECT, file))
      .replace(/"(?:\\.|[^"\\])*"|\/\/.*|\/\*[^]*?\*\//g, (part) => (part.startsWith('"') ? part : ''))
      .replace(/,(\s*[}\]])/g, '$1')
    const { baseUrl = '.', paths = {} } = JSON.parse(json).compilerOptions ?? {}
    for (const [name, [target] = []] of Object.entries(paths)) {
      if (!name.endsWith('/*') || !target?.endsWith('*')) continue
      const folder = posix.join(baseUrl, target.slice(0, -1))
      if (folder === './') return `${name.slice(0, -1)}${dir}`
      if (dir.startsWith(folder)) return `${name.slice(0, -1)}${dir.slice(folder.length)}`
    }
  }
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
 * @param project The project.
 * @param options The options of the command.
 * @returns The files to write, those already there, and those left alone because they were changed.
 */
function startChanges(project, options) {
  const changes = { write: new Map(), same: [], kept: [] }
  return {
    ...changes,
    /**
     * Adds a file of the library, or brings it to this version, unless someone changed it.
     *
     * @param name Where it goes in the project's folder for them, such as `ui/button.tsx`.
     * @param text What it contains.
     */
    copy(name, text) {
      const path = `${project.dir}/${name}`
      const isNew = !existsSync(join(PROJECT, path))
      const current = isNew ? undefined : read(join(PROJECT, path))
      // the library's file is still the one that was installed: any difference is the person's own
      const nothingNew = project.installed[name] === hash(text)
      const untouched = !isNew && project.installed[name] === hash(current)
      const replace = options.overwrite && !(options.update && nothingNew)

      if (current !== text && !isNew && !untouched && !replace) return changes.kept.push({ path, nothingNew })
      if (current === text) changes.same.push(path)
      else changes.write.set(path, { text, isNew })
      project.installed[name] = hash(text)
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
  const theme = `${project.dir}/${THEME}`
  changes.copy(THEME, read(join(SOURCE, 'styles/theme.css')))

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
 * Writes the library's own imports the way the project does: with its import path, or as relative ones.
 *
 * @param file A file of the library.
 * @param project The project.
 * @returns Its text.
 */
function withImports(file, project) {
  const folder = posix.dirname(file.path)
  return file.text.replace(/( from ')@\/([^']+)'/g, (_, start, to) => {
    if (project.alias) return `${start}${project.alias}/${to.replace(/^core\//, '')}'`
    const path = posix.relative(folder, to)
    return `${start}${path.startsWith('.') ? path : `./${path}`}'`
  })
}

/**
 * Makes the planned changes, remembers what was installed, and says what was done.
 *
 * @param project The project.
 * @param changes The changes.
 * @param options The options of the command.
 */
function makeChanges(project, changes, options) {
  const files = Object.fromEntries(Object.entries(project.installed).sort(([a], [b]) => (a < b ? -1 : 1)))
  const config = `${JSON.stringify({ dir: project.dir, alias: !!project.alias, files }, null, 2)}\n`
  if (!existsSync(join(PROJECT, CONFIG)) || read(join(PROJECT, CONFIG)) !== config) changes.edit(CONFIG, config)

  for (const [path, { text, isNew }] of changes.write) {
    if (!options.dryRun) {
      mkdirSync(dirname(join(PROJECT, path)), { recursive: true })
      writeFileSync(join(PROJECT, path), text)
    }
    console.log(`${isNew ? '+' : '~'} ${path}`)
  }
  if (changes.same.length) console.log(`= ${changes.same.length} already there: ${changes.same.map((path) => basename(path)).join(', ')}`)
}

/**
 * Installs the packages that are missing, and lists what is left to do.
 *
 * @param project The project.
 * @param packages The packages the files need.
 * @param todo What is left for the person to do; empty ones are skipped.
 * @param options The options of the command.
 * @throws {Problem} When the packages couldn't be installed.
 */
function finish(project, packages, todo, options) {
  const missing = [...new Set(packages)].filter((name) => !project.packages[name])
  const left = missing.length ? install(project, missing, options) : undefined
  if (left && !options.dryRun && !options.noInstall) throw new Problem(`The files are in, but the packages couldn't be installed. Run:\n  ${left}`)

  const steps = [left && `Install the packages: ${left}`, ...todo].filter(Boolean)
  if (steps.length) console.log(`\nLeft to do:\n${steps.map((step) => `- ${step}`).join('\n')}`)
  if (options.dryRun) console.log('\nNothing was changed.')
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

  const changes = startChanges(project, options)
  for (const file of files) changes.copy(inFolder(file), withImports(file, project))
  const todo = [planTheme(project, changes, options)]
  const tailwind = planTailwind(project, changes)
  todo.push(tailwind.todo)
  if (options.alias && project.packages.vite) todo.push(VITE)
  makeChanges(project, changes, options)
  if (changes.kept.length) warn(`Left alone, because they differ from the library's: ${changes.kept.map(({ path }) => path).join(', ')}\n  Use --overwrite to replace them.`)

  finish(project, [...tailwind.packages, ...BASE, ...files.flatMap((file) => file.packages)], todo, options)
  if (options.dryRun) return
  console.log(chosen.length ? `\nReady: ${chosen.map((file) => (project.alias ? `import { ${file.parts.join(', ')} } from '${project.alias}/ui/${file.name}'` : `${file.parts.join(', ')} in ${project.dir}/${inFolder(file)}`)).join('\n       ')}` : '\nReady. Add a component with "bunx @nullwa/ui add button".')
}

/**
 * Brings the components in the project to this version of the library, with anything new they borrow.
 * A file someone changed is left alone, and named when the library has a newer one.
 *
 * @param names The components to update; none updates everything, the theme included.
 * @param options The options of the command.
 * @throws {Problem} When a component isn't in the project, or the packages couldn't be installed.
 */
function update(names, options) {
  const library = readLibrary()
  const project = readProject(options)
  const isThere = (file) => existsSync(join(PROJECT, project.dir, inFolder(file)))

  const chosen = names.map((name) => findComponent(library, name))
  const absent = chosen.filter((file) => !isThere(file)).map((file) => file.name)
  if (absent.length) throw new Problem(`Not in ${project.dir} yet: ${absent.join(', ')}.\nAdd it with "bunx @nullwa/ui add ${absent.join(' ')}".`)
  const present = [...library.values()].filter(isThere)
  if (!present.length) throw new Problem(`There are no components in ${project.dir}. Add one with "bunx @nullwa/ui add button", or say where they are with --dir.`)

  const files = withBorrowed(library, chosen.length ? chosen : present)
  const changes = startChanges(project, { ...options, update: true })
  for (const file of files) changes.copy(inFolder(file), withImports(file, project))
  // only the file: whoever has the theme already loads it, perhaps in a way of their own
  if (!chosen.length && existsSync(join(PROJECT, project.dir, THEME))) changes.copy(THEME, read(join(SOURCE, 'styles/theme.css')))

  const updated = changes.write.size
  makeChanges(project, changes, options)
  const behind = changes.kept.filter(({ nothingNew }) => !nothingNew).map(({ path }) => path)
  if (behind.length)
    warn(`These differ from the newest version. They were left alone, because you changed them or added them before updates were tracked:\n  ${behind.join('\n  ')}\n  To take the newest one and lose your changes: bunx @nullwa/ui update <component> --overwrite`)

  finish(project, files.flatMap((file) => file.packages), options.alias && project.packages.vite ? [VITE] : [], options)
  if (options.dryRun) return
  if (updated) console.log(`\nUpdated ${updated} ${updated === 1 ? 'file' : 'files'}.`)
  else if (!behind.length) console.log('Everything is up to date.')
}

/** #endregion */

/** #region Helpers */

/**
 * Something the person can put right, shown as a message and not as a crash.
 */
class Problem extends Error {}

/**
 * What is left to do in a Vite project that uses its import path.
 */
const VITE = 'If Vite doesn’t know the import path yet, add it to resolve.alias in vite.config too.'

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
 * Finds where a file of the library goes in the project's folder for them.
 *
 * @param file The file.
 * @returns Its path without `core/`, such as `ui/button.tsx`.
 */
function inFolder(file) {
  return file.path.replace(/^core\//, '')
}

/**
 * Makes a short fingerprint of a text, to see later whether it changed.
 *
 * @param text The text.
 * @returns 16 characters, the same for the same text.
 */
function hash(text) {
  return createHash('sha256').update(text).digest('hex').slice(0, 16)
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
      'alias': { type: 'boolean' },
      'no-alias': { type: 'boolean' },
      'overwrite': { type: 'boolean' },
      'dry-run': { type: 'boolean' },
      'no-install': { type: 'boolean' },
      'help': { type: 'boolean', short: 'h' },
    },
  })
  const [command, ...names] = positionals
  const options = { ...values, dryRun: values['dry-run'], noInstall: values['no-install'], noAlias: values['no-alias'] }

  if (values.help || !command) console.log(HELP)
  else if (command === 'list') list()
  else if (command === 'init') add([], options)
  else if (command === 'update') update(names, options)
  else if (command === 'add') {
    if (!names.length && !values.all) throw new Problem('Say what to add, such as "bunx @nullwa/ui add button", or use --all.')
    add(names, options)
  } else throw new Problem(`There is no command "${command}". Run "bunx @nullwa/ui --help" to see them.`)
} catch (error) {
  // a wrong option is the person's to put right too; anything else is a bug, and shows where it is
  if (!(error instanceof Problem) && !error.code?.startsWith('ERR_PARSE_ARGS')) throw error
  console.error(error.message)
  process.exitCode = 1
}

/** #endregion */
