const semver = require('semver')
const validateNpmPackageName = require('validate-npm-package-name')

function packageNameIsValid (name) {
  // Do not allow the old legacy npm package names
  // https://github.com/npm/validate-npm-package-name#legacy-names
  return validateNpmPackageName(name).validForNewPackages
}

function versionIsValid (version) {
  // Version can be undefined as will do the default behaviour e.g. latest
  if (version === undefined) {
    return true
  }

  // If the version is not empty then it can be:
  // ... a valid semver e.g. `1.0.0`
  if (semver.valid(version)) {
    return true
  }

  // ... or dist tag e.g. `latest`
  // npm has no specification for the dist tags format but in code
  // checks if the characters are none that require URI encoding to be safe
  // https://github.com/npm/npm-package-arg/blob/31dc824945365794c9569037805a0727026647d4/lib/npa.js#L468-L470
  if (encodeURIComponent(version) === version) {
    return true
  }

  return false
}

module.exports = function validateGetPluginsModeHandler (req, res, next) {
  const packageName = req.query?.package || req.body?.package
  const version = req.query?.version || req.body?.version

  if (!packageNameIsValid(packageName)) {
    return res.status(422).send('Package name not valid')
  }

  if (!versionIsValid(version)) {
    return res.status(422).send('Version is not valid, must be a semantic version string or a dist tag.')
  }

  next()
}
