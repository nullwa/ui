/**
 * Prints the version to publish next; the release workflow runs it with the version that is on npm.
 * It is the one in `package.json` when that is newer, and otherwise the published one with its last number raised.
 * So a small release needs nothing, and a bigger one starts by changing `package.json`.
 */

import { readFileSync } from 'node:fs'

/** #region Version */

/**
 * The version on npm.
 */
const published = parse(process.argv[2])

/**
 * The version in `package.json`.
 */
const own = parse(JSON.parse(readFileSync(new URL('package.json', import.meta.url), 'utf8')).version)

// the first number that differs decides
const difference = own.map((part, i) => part - published[i]).find((part) => part !== 0) ?? 0
console.log((difference > 0 ? own : [published[0], published[1], published[2] + 1]).join('.'))

/** #endregion */

/** #region Helpers */

/**
 * Splits a version into its numbers.
 *
 * @param version The version, such as `0.1.0`.
 * @returns Its three numbers.
 * @throws {Error} When it isn't three numbers, so nothing is published under a wrong version.
 */
function parse(version) {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version?.trim() ?? '')
  if (!match) throw new Error(`"${version}" is not a version like 0.1.0.`)
  return match.slice(1).map(Number)
}

/** #endregion */
