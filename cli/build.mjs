/**
 * Copies what the package installs into `cli/files`: the components, their helpers and the theme. The license goes beside them.
 * It runs by itself before the package is packed or published, so the files are always the current ones.
 */

import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** #region Build */

/**
 * The `cli` folder.
 */
const HERE = dirname(fileURLToPath(import.meta.url))

/**
 * The repository, which holds the components.
 */
const REPO = join(HERE, '..')

/**
 * What is published; made again from nothing each time, so a removed component doesn't stay.
 */
const FILES = join(HERE, 'files')

rmSync(FILES, { recursive: true, force: true })
mkdirSync(join(FILES, 'styles'), { recursive: true })
cpSync(join(REPO, 'core/ui'), join(FILES, 'core/ui'), { recursive: true })
cpSync(join(REPO, 'core/utils'), join(FILES, 'core/utils'), { recursive: true })
cpSync(join(REPO, 'styles/theme.css'), join(FILES, 'styles/theme.css'))
// npm only takes a license that is in the package's own folder
cpSync(join(REPO, 'LICENSE'), join(HERE, 'LICENSE'))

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

/** #endregion */
