const { safeRoutes } = require('./safe-routes')

describe('check-routes', () => {
  it.each([
    '/',
    '/simple',
    '/nested/',
    '/nested/page.html',
    '/with%20spaces',
    '/nhsuk-frontend/assets/images/favicon.svg'
  ])('lets the request through for `%s`', (path) => {
    const next = jest.fn()

    safeRoutes({ path }, null, next)

    expect(next).toHaveBeenCalled()
  })

  it.each([
    '/nested/../simple',
    '/nested/./simple',
    '/nhsuk-frontend/assets/../../simple',
    '/nhsuk-frontend/assets/%2e%2e/%2e%2e/simple',
    '/nhsuk-frontend/assets/%2E%2E/%2E%2E/simple',
    '/nhsuk-frontend/assets/..%2f..%2fsimple',
    '/nhsuk-frontend/assets/..%5c..%5csimple',
    `/${'%2e%2e/'.repeat(8)}file/that/doesnt/exist/readme.txt`,
    '/simple%00.html',
    '/%E0%A4%A',
    // URLs embedded into paths
    'http://example.com',
    '://example.com',
    '//example.com',
    '///example.com',
    '////example.com',
    '/%2F%2Fexample.com', // encoded //
    '/%5C%5Cexample.com', // encoded \\
    '/%2F%5Cexample.com' // encoded /\
  ])('throws an error for `%s`', (path) => {
    const next = jest.fn()

    try {
      safeRoutes({ path }, null, next)
    } catch (error) {
      expect(error.message).toBe('Page not found')
      expect(error.status).toBe(404)
    }

    expect(next).not.toHaveBeenCalled()
  })
})
