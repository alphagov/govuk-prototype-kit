const url = require('node:url')

const matchRoutes = require('./match-routes')

function autoRoutes (app) {
  // Strip .html, .htm and .njk if provided
  app.get(/\.(html|htm|njk)$/i, (req, res) => {
    let path = req.path
    const parts = path.split('.')
    parts.pop()
    path = parts.join('.')
    res.redirect(path)
  })

  // Auto render any view that exists

  // App folder routes get priority
  app.get(/^([^.]+)$/, async (req, res, next) => {
    await matchRoutes(req, res, next)
  })

  // Redirect all POSTs to GETs - this allows users to use POST for autoStoreData
  app.post(/^\/([^.]+)$/, (req, res) => {
    res.redirect(url.format({
      pathname: '/' + req.params[0],
      query: req.query
    })
    )
  })
}

module.exports = autoRoutes
