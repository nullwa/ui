import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { expect, test } from '@playwright/test'

/** #region Tests */

test('add brings the borrowed components, the helpers and the theme', () => {
  const project = makeProject({ 'app/globals.css': "@import 'tailwindcss';\n\nbody { margin: 0 }\n", 'bun.lock': '' }, { tailwindcss: '^4.0.0' })
  const { output, status } = run(project, 'add', 'datepicker')
  expect(status).toBe(0)
  expect(readdirSync(join(project, 'core/ui')).sort()).toEqual(['calendar.tsx', 'date-picker.tsx', 'field-message.tsx', 'label.tsx', 'tooltip.tsx'])
  expect(existsSync(join(project, 'core/utils/tw-merge.ts'))).toBe(true)
  expect(readFileSync(join(project, 'app/globals.css'), 'utf8')).toBe("@import 'tailwindcss';\n@import '../core/theme.css';\n\nbody { margin: 0 }\n")
  expect(output).toMatch(/bun add .*class-variance-authority@0\.7 .*tailwind-merge@3/)
  expect(existsSync(join(project, 'postcss.config.mjs'))).toBe(false)
})

test('every import of every component leads to a file', () => {
  const project = makeProject({ 'src/index.css': '' })
  expect(run(project, 'add', '--all').status).toBe(0)
  for (const folder of ['src/core/ui', 'src/core/utils']) {
    for (const file of readdirSync(join(project, folder))) {
      const text = readFileSync(join(project, folder, file), 'utf8')
      expect(text, file).not.toMatch(/from '@\//)
      for (const [, from] of text.matchAll(/ from '(\.[^']+)'/g)) {
        const path = join(project, folder, from)
        expect(existsSync(`${path}.tsx`) || existsSync(`${path}.ts`), `${file} imports ${from}`).toBe(true)
      }
    }
  }
})

test('init sets up Tailwind when it is missing, and a second run changes nothing', () => {
  const project = makeProject({ 'src/index.css': 'body { margin: 0 }\n', 'package-lock.json': '{}' })
  const { output } = run(project, 'init')
  expect(output).toMatch(/npm install tailwindcss@4 @tailwindcss\/postcss@4/)
  expect(readFileSync(join(project, 'postcss.config.mjs'), 'utf8')).toContain("'@tailwindcss/postcss': {}")
  expect(readFileSync(join(project, 'src/index.css'), 'utf8')).toBe("@import 'tailwindcss';\n@import './core/theme.css';\n\nbody { margin: 0 }\n")
  expect(run(project, 'init').output).not.toMatch(/^[+~]/m)
})

test('files you changed are kept, unless you ask', () => {
  const project = makeProject({ 'app/globals.css': '' })
  run(project, 'add', 'button')
  const button = join(project, 'core/ui/button.tsx')
  const original = readFileSync(button, 'utf8')
  writeFileSync(button, '// mine\n')
  expect(run(project, 'add', 'modal').output).toContain('core/ui/button.tsx')
  expect(readFileSync(button, 'utf8')).toBe('// mine\n')
  run(project, 'add', 'button', '--overwrite')
  expect(readFileSync(button, 'utf8')).toBe(original)
})

test('update brings untouched files to this version, and only names the ones you changed', () => {
  const project = makeProject({ 'app/globals.css': '' })
  run(project, 'add', 'modal')
  const file = (name: string) => join(project, 'core', name)
  const original = readFileSync(file('ui/button.tsx'), 'utf8')
  expect(run(project, 'update').output).toContain('Everything is up to date.')

  // your own change, with nothing newer in the library: nothing to say, and --overwrite doesn't lose it
  writeFileSync(file('ui/modal.tsx'), '// mine\n')
  expect(run(project, 'update', '--overwrite').output).toContain('Everything is up to date.')
  expect(readFileSync(file('ui/modal.tsx'), 'utf8')).toBe('// mine\n')

  // what an older version left: the file, and its fingerprint in byrsa.json
  const older = (name: string) => {
    const config = JSON.parse(readFileSync(join(project, 'byrsa.json'), 'utf8')) as { files: Record<string, string> }
    config.files[name] = createHash('sha256').update('// old\n').digest('hex').slice(0, 16)
    writeFileSync(join(project, 'byrsa.json'), JSON.stringify(config))
  }
  writeFileSync(file('ui/button.tsx'), '// old\n')
  older('ui/button.tsx')
  older('ui/modal.tsx')
  expect(run(project, 'update', '--dry-run').output).toContain('~ core/ui/button.tsx')
  expect(readFileSync(file('ui/button.tsx'), 'utf8')).toBe('// old\n')
  const { output } = run(project, 'update')
  expect(output).toContain('Updated 1 file.')
  expect(output).toMatch(/differ from the newest version[^]*core\/ui\/modal\.tsx/)
  expect(readFileSync(file('ui/button.tsx'), 'utf8')).toBe(original)
  expect(readFileSync(file('ui/modal.tsx'), 'utf8')).toBe('// mine\n')

  run(project, 'update', 'modal', '--overwrite')
  expect(readFileSync(file('ui/modal.tsx'), 'utf8')).toContain('Modal')
  expect(run(project, 'update', 'table').output).toContain('Not in core yet: table')
})

test('adding a component updates an untouched one it borrows', () => {
  const project = makeProject({ 'app/globals.css': '' })
  run(project, 'add', 'button')
  const button = join(project, 'core/ui/button.tsx')
  const original = readFileSync(button, 'utf8')
  writeFileSync(button, '// old\n')
  const config = JSON.parse(readFileSync(join(project, 'byrsa.json'), 'utf8')) as { files: Record<string, string> }
  config.files['ui/button.tsx'] = createHash('sha256').update('// old\n').digest('hex').slice(0, 16)
  writeFileSync(join(project, 'byrsa.json'), JSON.stringify(config))
  expect(run(project, 'add', 'modal').output).toContain('~ core/ui/button.tsx')
  expect(readFileSync(button, 'utf8')).toBe(original)
})

test('every component is on the npm page, and its docs page shows how to add it', () => {
  const page = readFileSync('cli/README.md', 'utf8')
  for (const file of readdirSync('core/ui')) {
    const name = file.replace('.tsx', '')
    expect(page).toContain(`/base/${name})`)
    expect(readFileSync(`docs/base/${name}.mdx`, 'utf8'), name).toContain(`bunx @nullwa/ui add ${name}\n`)
  }
})

test('imports use the project’s own path in Next.js, and where it is asked for', () => {
  const tsconfig = '{\n  // paths\n  "compilerOptions": { "paths": { "@/*": ["./src/*"], }, },\n}'
  const imports = (project: string) => readFileSync(join(project, 'src/core/ui/modal.tsx'), 'utf8')
  const next = makeProject({ 'src/app/globals.css': '', 'tsconfig.json': tsconfig }, { next: '^16.0.0' })
  expect(run(next, 'add', 'modal').output).toContain("import { Modal } from '@/core/ui/modal'")
  expect(imports(next)).toContain("from '@/core/utils/tw-merge'")
  // turned off, untouched files are rewritten, and it is remembered
  run(next, 'update', '--no-alias')
  expect(imports(next)).toContain("from '../utils/tw-merge'")
  expect(run(next, 'update').output).toContain('Everything is up to date.')

  const vite = makeProject({ 'src/index.css': '', 'tsconfig.json': tsconfig }, { vite: '^7.0.0' })
  run(vite, 'add', 'modal')
  expect(imports(vite)).toContain("from '../utils/tw-merge'")
  expect(run(vite, 'update', '--alias').output).toContain('resolve.alias')
  expect(imports(vite)).toContain("from '@/core/utils/tw-merge'")

  const none = makeProject({ 'app/globals.css': '' })
  expect(run(none, 'add', 'modal', '--alias').output).toContain('No import path')
  expect(existsSync(join(none, 'core'))).toBe(false)
})

test('a chosen folder is remembered', () => {
  const project = makeProject({ 'app/globals.css': '' })
  run(project, 'init', '--dir', 'lib/byrsa')
  run(project, 'add', 'ToggleGroup')
  expect(existsSync(join(project, 'lib/byrsa/ui/toggle.tsx'))).toBe(true)
  expect(existsSync(join(project, 'core'))).toBe(false)
})

test('a dry run and every mistake leave the project alone', () => {
  const project = makeProject({ 'app/globals.css': '' })
  const before = readdirSync(project)
  expect(run(project, 'add', 'button', '--dry-run').status).toBe(0)
  const typo = run(project, 'add', 'button', 'datepiker')
  expect(typo.status).toBe(1)
  expect(typo.output).toContain('Did you mean date-picker?')
  expect(run(project, 'init', '--dir', '../outside').status).toBe(1)
  expect(run(project, 'add', 'button', '--css', 'nope.css').status).toBe(1)
  expect(readdirSync(project)).toEqual(before)

  const old = makeProject({}, { tailwindcss: '^3.4.0' })
  expect(run(old, 'add', 'button').output).toContain('Tailwind CSS v4')
  expect(readdirSync(old)).toEqual(['package.json'])
})

test('a release raises the last number, unless package.json is ahead', () => {
  const { version } = JSON.parse(readFileSync('cli/package.json', 'utf8')) as { version: string }
  const next = (published: string) => spawnSync(process.execPath, ['cli/next-version.mjs', published], { encoding: 'utf8' })
  const [major, minor, patch] = version.split('.').map(Number)
  expect(next(version).stdout.trim()).toBe(`${major}.${minor}.${patch + 1}`)
  expect(next(`${major}.${minor}.${patch + 9}`).stdout.trim()).toBe(`${major}.${minor}.${patch + 10}`)
  expect(next('0.0.9').stdout.trim()).toBe(version)
  expect(next('').status).not.toBe(0)
})

test('the changelog lists what changed for people, by version', () => {
  const repo = makeProject({})
  const git = (...args: string[]) => expect(spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...args], { cwd: repo }).status, args.join(' ')).toBe(0)
  const commit = (path: string, message: string) => {
    mkdirSync(dirname(join(repo, path)), { recursive: true })
    writeFileSync(join(repo, path), message)
    git('add', '-A')
    git('commit', '-m', message)
  }
  git('init')
  commit('core/a.ts', 'feat: start')
  git('tag', 'v0.1.0')
  commit('core/a.ts', 'fix(button): keep the focus')
  git('tag', 'v0.1.1')
  commit('core/b.ts', 'feat: add Rating')
  commit('core/b.ts', 'refactor!: rename a prop')
  commit('cli/a.md', 'docs: explain')
  commit('docs/a.md', 'feat: a docs page')

  const { stdout, status } = spawnSync(process.execPath, [join(process.cwd(), 'cli/changelog.mjs'), '0.2.0'], { cwd: repo, encoding: 'utf8' })
  expect(status).toBe(0)
  expect(stdout.replace(/ \(\[.*\)/g, '')).toBe('### Breaking\n\n- Rename a prop\n\n### New\n\n- Add Rating\n')
  const file = readFileSync(join(repo, 'CHANGELOG.md'), 'utf8')
  expect(file.match(/^## v[\d.]+/gm)).toEqual(['## v0.2.0', '## v0.1.1', '## v0.1.0'])
  expect(file).toContain('- **button:** Keep the focus')
})

/** #endregion */

/** #region Helpers */

/**
 * Makes an empty React project in the test's own folder.
 *
 * @param files Its files, by path.
 * @param dependencies Its packages, besides React.
 * @returns Its folder.
 */
function makeProject(files: Record<string, string>, dependencies: Record<string, string> = {}) {
  const project = test.info().outputPath(`project-${Object.keys(dependencies).join('') || 'plain'}`)
  const all = { ...files, 'package.json': JSON.stringify({ dependencies: { react: '^19.0.0', ...dependencies } }) }
  for (const [path, text] of Object.entries(all)) {
    mkdirSync(dirname(join(project, path)), { recursive: true })
    writeFileSync(join(project, path), text)
  }
  return project
}

/**
 * Runs the command in a project, without installing packages.
 *
 * @param project The project's folder.
 * @param args What comes after `@nullwa/ui`.
 * @returns What it printed, and its exit code.
 */
function run(project: string, ...args: string[]) {
  const { stdout, stderr, status } = spawnSync(process.execPath, [join(process.cwd(), 'cli/index.mjs'), ...args, '--no-install'], { cwd: project, encoding: 'utf8', env: { ...process.env, npm_config_user_agent: '' } })
  return { output: stdout + stderr, status }
}

/** #endregion */
