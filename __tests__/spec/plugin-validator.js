/* eslint-env jest */

const path = require('node:path')
const { spawnSync } = require('node:child_process')
const { styleText } = require('node:util')

const CLI_PATH = path.join('bin', 'cli')
const FIXTURES_DIRECTORY = path.resolve('__tests__', 'fixtures', 'mockPlugins')

function getFixtureDirectory (filePath) {
  const resolvedDirectory = path.resolve(FIXTURES_DIRECTORY, filePath)
  // Check when the fixtures path resolves that it still is within the fixtures directory
  if (!resolvedDirectory.startsWith(FIXTURES_DIRECTORY + path.sep)) {
    throw new Error('Invalid fixture location')
  }
  return resolvedDirectory
}

function runShellCommand (fixtureDirectoryName) {
  const result = spawnSync(
    process.execPath,
    [CLI_PATH, 'validate-plugin', getFixtureDirectory(fixtureDirectoryName)],
    { encoding: 'utf8' }
  )

  return {
    stdout: result.stdout,
    stderr: result.stderr,
    exitCode: result.status
  }
}

describe('plugin-validator', () => {
  it('should work', () => {
    const result = runShellCommand('valid-plugin')

    expect(result.stdout).toEqual(`
Config file exists, validating contents.
Validating whether config paths meet criteria.

${styleText('green', 'The plugin config is valid.')}

`)
  })

  it('should return list of path errors found', () => {
    const result = runShellCommand('invalid-plugin')

    expect(result.exitCode).toEqual(100)
    expect(result.stderr).toEqual(`
${styleText('red', 'Error: In section sass, the path \'/sass/_step-by-step-navigation.scss\' does not exist')}
${styleText('red', 'Error: In section sass, the path \'/sass/_step-by-step-navigation-header.scss\' does not exist')}
${styleText('red', 'Error: In section sass, the path \'/sass/_step-by-step-navigation-related.scss\' does not exist')}
${styleText('red', 'Error: In section scripts, the path \'javascripts/step-by-step-navigation.js\' does not start with a \'/\'')}
${styleText('red', 'Error: In section scripts, the path \'javascripts/step-by-step-polyfills.js\' does not start with a \'/\'')}
${styleText('red', 'Error: In section scripts, the path \'javascripts/modules/foo-module-one.js\' does not start with a \'/\'')}
${styleText('red', 'Error: In section templates, the path \'/templates/step-by-step-navigation.html\' does not exist')}
${styleText('red', 'Error: In section templates, the path \'/templates/start-with-step-by-step.html\' does not exist')}
${styleText('red', 'Error: The nunjucks file \'za-bar.njk\' does not exist')}

`)
  })

  it('should return list of invalid keys', () => {
    const result = runShellCommand('plugin-invalid-keys')

    expect(result.exitCode).toEqual(100)
    expect(result.stderr).toEqual(`
${styleText('red', 'Error: The following invalid keys exist in your config: scss,unknown-key')}

`)
  })

  it('should return error because config does not exist', () => {
    const result = runShellCommand('plugin-no-config')

    expect(result.exitCode).toEqual(100)
    expect(result.stderr).toEqual(`
${styleText('red', 'Error: The plugin does not have a govuk-prototype-kit.config.json file, all plugins must have this file to be valid.')}

`)
  })

  it('should return error because config is not a valid json', () => {
    const result = runShellCommand('plugin-invalid-json')

    expect(result.exitCode).toEqual(100)
    expect(result.stderr).toEqual(`
${styleText('red', 'Error: Your govuk-prototype-kit.config.json file is not valid json.')}

`)
  })

  it('should return error because config is empty', () => {
    const result = runShellCommand('plugin-empty-config')

    expect(result.exitCode).toEqual(100)
    expect(result.stderr).toEqual(`
${styleText('red', 'Error: There are no contents in your govuk-prototype.config file!')}

`)
  })
})
