/**
 * Writes `CHANGELOG.md` from the commits, and prints the part about the new version; the release workflow runs it.
 * Each version tag starts a section, and only commits that change what is published are listed.
 */

import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

/** #region Constants */

/**
 * What a release is made of, from the root of the repository.
 */
const PATHS = [':/core', ':/styles/theme.css', ':/cli']

/**
 * Where a commit can be read.
 */
const COMMITS = 'https://github.com/nullwa/ui/commit'

/**
 * The heading for each type of commit, in the order they are shown.
 */
const HEADINGS = { feat: 'New', fix: 'Fixed', perf: 'Changed', refactor: 'Changed', other: 'Changed' }

/**
 * The types that change nothing for the people who use the components.
 */
const HIDDEN = ['docs', 'test', 'chore', 'ci', 'build', 'style']

/** #endregion */

/** #region Changelog */

/**
 * The versions already released, the newest first.
 */
const tags = git('tag', '--list', 'v*', '--merged', 'HEAD', '--sort=-v:refname').filter((tag) => /^v\d+\.\d+\.\d+$/.test(tag))

/**
 * The new version, still without a tag, and then every one before it.
 */
const sections = [`v${process.argv[2]}`, ...tags].map((version, i) => section(version, i === 0 ? 'HEAD' : version, tags[i]))

writeFileSync('CHANGELOG.md', `# Changelog\n\n${sections.map(({ title, text }) => `## ${title}\n\n${text}\n`).join('\n')}`)
console.log(sections[0].text)

/** #endregion */

/** #region Helpers */

/**
 * Writes the section of one version.
 *
 * @param version Its name, such as `v0.1.1`.
 * @param to Its last commit.
 * @param from The version before it; without one, it is the first.
 * @returns Its title, with the date, and its text.
 */
function section(version, to, from) {
  const title = `${version} (${git('log', '-1', '--format=%cs', to)[0]})`
  if (!from) return { title, text: 'First version.' }

  const groups = new Map([...new Set(['Breaking', ...Object.values(HEADINGS)])].map((heading) => [heading, []]))
  for (const line of git('log', '--no-merges', '--format=%h %s', `${from}..${to}`, '--', ...PATHS)) {
    const [, hash, subject] = /^(\S+) (.*)$/.exec(line)
    // a message without a type is shown as it is
    const { type = 'other', scope, breaking, what = subject } = /^(?<type>\w+)(?:\((?<scope>[^)]*)\))?(?<breaking>!)?: (?<what>.+)$/.exec(subject)?.groups ?? {}
    if (HIDDEN.includes(type) && !breaking) continue
    const text = what[0].toUpperCase() + what.slice(1)
    groups.get(breaking ? 'Breaking' : (HEADINGS[type] ?? 'Changed')).push(`- ${scope ? `**${scope}:** ` : ''}${text} ([${hash}](${COMMITS}/${hash}))`)
  }
  const text = [...groups].filter(([, lines]) => lines.length).map(([heading, lines]) => `### ${heading}\n\n${lines.join('\n')}`)
  return { title, text: text.join('\n\n') || 'Small changes inside, nothing new to know.' }
}

/**
 * Runs git.
 *
 * @param args What comes after `git`.
 * @returns The lines it printed.
 * @throws {Error} When git fails.
 */
function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8' }).split('\n').filter(Boolean)
}

/** #endregion */
