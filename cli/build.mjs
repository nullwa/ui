/**
 * Copies what the package installs into `cli/files`: the components, their helpers and the theme. The license goes beside them.
 * npm only takes what is in the package's own folder, so the copy is there while it packs: `prepack` makes it, and
 * `postpack` removes it with `--clean`.
 */

import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

//#region Constants

/**
 * The `cli` folder.
 */
const HERE = dirname(fileURLToPath(import.meta.url))

/**
 * The repository, which holds the components.
 */
const REPO = join(HERE, '..')

/**
 * What is published besides the command itself.
 */
const FILES = join(HERE, 'files')

/**
 * The license's copy: npm only takes one that is in the package's own folder.
 */
const LICENSE = join(HERE, 'LICENSE')

//#endregion

//#region Build

// what an earlier run left goes first, so a removed component doesn't stay
rmSync(FILES, { recursive: true, force: true })
rmSync(LICENSE, { force: true })
if (!process.argv.includes('--clean')) build()

//#endregion

//#region Helpers

/**
 * Copies the files, and writes down the versions of the packages they need.
 *
 * @throws {Error} When a component imports a package that isn't in the repository's `package.json`.
 */
function build() {
  mkdirSync(join(FILES, 'styles'), { recursive: true })
  cpSync(join(REPO, 'core/ui'), join(FILES, 'core/ui'), { recursive: true })
  cpSync(join(REPO, 'core/utils'), join(FILES, 'core/utils'), { recursive: true })
  cpSync(join(REPO, 'styles/theme.css'), join(FILES, 'styles/theme.css'))
  cpSync(join(REPO, 'LICENSE'), LICENSE)

  // only the packages the components import, and Tailwind: what the docs and the tests use stays out
  const imported = ['core/ui', 'core/utils'].flatMap((folder) =>
    readdirSync(join(REPO, folder)).flatMap((file) => [...readFileSync(join(REPO, folder, file), 'utf8').matchAll(/^(?:import|export|\}).*? from '([^@./][^'/]*|@[^/']+\/[^'/]+)/gm)].map((m) => m[1]))
  )
  const { dependencies, devDependencies } = JSON.parse(readFileSync(join(REPO, 'package.json'), 'utf8'))
  const known = { ...devDependencies, ...dependencies }
  const versions = {}
  for (const name of [...new Set([...imported, 'tailwindcss', '@tailwindcss/postcss'])].sort()) {
    if (!known[name]) throw new Error(`${name} is imported by a component, but isn't in package.json.`)
    versions[name] = known[name]
  }
  writeFileSync(join(FILES, 'versions.json'), `${JSON.stringify(versions, null, 2)}\n`)
}

//#endregion
