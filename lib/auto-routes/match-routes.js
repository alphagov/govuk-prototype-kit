const path = require('node:path')

const { appViewsDir } = require('../utils/paths')

async function matchRoutes (req, res, next) {
  let path = decodeURI(req.path).normalize()

  // Remove the first slash, render won't work with it
  path = path.substr(1)

  // If it's blank, render the root index
  if (path === '') {
    path = 'index'
  }

  await renderPath(path, res, next)
}

// Try to match a request to a template, for example a request for /test
// would look for /app/views/test.html
// and /app/views/test/index.html

async function renderPath (urlPath, res, next) {
  const model = {}
  if (urlPath === 'index') {
    model.serviceNameFileLocation = 'app/config.json'
  }

  // If the path resolves outside the users' view directory then do not render.
  const resolvedPath = path.resolve(appViewsDir, urlPath)
  if (!resolvedPath.startsWith(appViewsDir + path.sep)) {
    return next()
  }

  // Try to render the path
  res.render(urlPath, model, async (error, html) => {
    if (!error) {
      // Success - send the response
      res.set({ 'Content-type': 'text/html; charset=utf-8' })
      res.end(html)
      return
    }
    if (!error.message.startsWith('template not found')) {
      // We got an error other than template not found - call next with the error
      next(error)
      return
    }
    if (!urlPath.endsWith('/index')) {
      // Maybe it's a folder - try to render [path]/index.njk
      await renderPath(urlPath + '/index', res, next)
      return
    }
    // We got template not found both times - call next to trigger the 404 page
    next()
  })
}

module.exports = matchRoutes
