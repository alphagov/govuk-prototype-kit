const request = require('supertest')

process.env.IS_INTEGRATION_TEST = 'true'

// When matchRoutes gets called, return the matched URL
jest.mock('../../lib/utils', () => ({
  ...jest.requireActual('../../lib/utils'),
  matchRoutes (req, res) {
    return res.send(req.url)
  }
}))

const app = require('../../server.js')

describe('Auto routes', () => {
  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('stripping file extensions off routes', () => {
    it.each([
      ['/.html', '/'],
      ['/index.html', '/index'],
      ['/index.htm', '/index'],
      ['/index.njk', '/index'],
      ['/start-now.html', '/start-now'],
      ['/start-now.htm', '/start-now'],
      ['/start-now.njk', '/start-now'],
      ['/nested/view.html', '/nested/view'],
      ['/nested/view.htm', '/nested/view'],
      ['/nested/view.njk', '/nested/view']
    ])('should redirect %s to %s', async (route, expected) => {
      const response = await request(app).get(route)
      expect(response.status).toBe(302)
      expect(response.text).toBe(`Found. Redirecting to ${expected}`)
    })
    it.each([
      // URLs embedded into paths
      '//example.com',
      '///example.com',
      '////example.com',
      '/%2F%2Fexample.com', // encoded //
      '/%5C%5Cexample.com', // encoded \\
      '/%2F%5Cexample.com' // encoded /\
    ])('should not redirect to %s', async (route) => {
      const response = await request(app).get(route)
      expect(response.status).toBe(404)
      expect(response.text).toContain('Error: template not found')
    })
  })
  describe('matching routes', () => {
    it.each([
      '/',
      '/start-now',
      '/nested/view'
    ])('should try to match against the route %s', async (route) => {
      const response = await request(app).get(route)
      expect(response.status).toBe(200)
      expect(response.text).toBe(route)
    })
  })
  describe('redirecting POST to GET', () => {
    it.each([
      '/index',
      '/index?query=hello',
      '/start-now',
      '/start-now?query=hello',
      '/nested/view',
      '/nested/view?query=hello'
    ])('should redirect POST -> GET for %s', async (route) => {
      const response = await request(app).post(route)
      expect(response.status).toBe(302)
      expect(response.text).toBe(`Found. Redirecting to ${route}`)
    })
    it('should not redirect POST -> GET for /', async () => {
      const response = await request(app).post('/')
      expect(response.status).toBe(404)
    })
  })
})
