const { posix } = require('node:path')

// Ported from the NHS Prototype Kit
// https://github.com/nhsuk/nhsuk-prototype-kit-package/pull/487/

/**
 * Middleware that checks that the paths in the URL is safe
 *
 * Checks for path traversal sections in the path
 *
 * @param {Request} req
 * @param {Response} res
 * @param {Function} next
 */
function safeRoutes (req, res, next) {
  let path

  try {
    path = decodeURIComponent(req.path)
  } catch {
    const error = new Error('Page not found')
    error.status = 404
    throw error
  }

  if (
    // Handle paths with encoded null byte
    // e.g. `secret.njk` via `secret.njk%00.html`
    path.includes('\0') ||
    // Handle `/nhsuk-frontend/assets/..\..\`
    path.includes('\\') ||
    // Handle `/nhsuk-frontend/assets/../../`
    posix.normalize(path) !== path
  ) {
    const error = new Error('Page not found')
    error.status = 404
    throw error
  }

  next()
}

module.exports = {
  safeRoutes
}
