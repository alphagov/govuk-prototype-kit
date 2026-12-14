const semver = require('semver')
const validateNpmPackageName = require('validate-npm-package-name')

function packageNameIsValid (name) {
  // Do not allow the old legacy npm package names
  // https://github.com/npm/validate-npm-package-name#legacy-names
  return validateNpmPackageName(name).validForNewPackages
}

function versionIsValid (version) {
  // is optional
  if (version === undefined || version === null) {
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

function returnToIsValid (path) {
  // is optional
  if (path === undefined) {
    return true
  }

  // is a well formed uri path
  if (encodeURIComponent(path) === path) {
    return true
  }

  return false
}

function validatePluginsStatusHandler (req, res, next) {
  const {
    package: packageName,
    version
  } = req.body || {}

  if (!packageNameIsValid(packageName)) {
    return res.status(422).send('Package name not valid')
  }

  if (!versionIsValid(version)) {
    return res.status(422).send('Version is not valid, must be a semantic version string or a dist tag.')
  }

  next()
}

function validateGetPluginsModeHandler (req, res, next) {
  const {
    package: packageName,
    version,
    returnTo
  } = req.query || {}

  if (!packageNameIsValid(packageName)) {
    return res.status(422).send('Package name not valid')
  }

  if (!versionIsValid(version)) {
    return res.status(422).send('Version is not valid, must be a semantic version string or a dist tag.')
  }

  if (!returnToIsValid(returnTo)) {
    return res.status(422).send('returnTo is not valid')
  }

  next()
}

function validatePostPluginsModeHandler (req, res, next) {
  const {
    package: packageName,
    version
  } = req.body || {}

  // Only allow the request if the client indicates it expects a JSON as a response
  if (req.accepts('json') !== 'json') {
    return res.status(406).send('Only the \'application/json\' content type is supported.')
  }

  // Only allow the request if the client indicates what was sent should be JSON
  if (!req.is('json')) {
    return res.status(415).send('Only \'Content-Type: application/json\' is supported.')
  }

  if (!packageNameIsValid(packageName)) {
    return res.status(422).send('Package name not valid')
  }

  if (!versionIsValid(version)) {
    return res.status(422).send('Version is not valid, must be a semantic version string or a dist tag.')
  }

  next()
}

module.exports = {
  validatePluginsStatusHandler,
  validateGetPluginsModeHandler,
  validatePostPluginsModeHandler
}
