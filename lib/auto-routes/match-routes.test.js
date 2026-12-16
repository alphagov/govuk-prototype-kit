/* eslint-env jest */

const matchRoutes = require('./match-routes')

jest.mock('./render-path')
const renderPath = require('./render-path')

afterEach(() => {
  jest.restoreAllMocks()
})

const res = {}
const next = jest.fn()

describe('matchRoutes', () => {
  it("should match index if there's no path", async () => {
    const req = { path: '' }

    await matchRoutes(req, res, next)
    expect(renderPath).toHaveBeenCalledWith('index', res, next)
  })
  it('should remove first slash from path', async () => {
    const req = { path: '/start-now' }

    await matchRoutes(req, res, next)
    expect(renderPath).toHaveBeenCalledWith('start-now', res, next)
  })
  it('should decode URLs', async () => {
    const req = { path: '/hello%2Dworld' }

    await matchRoutes(req, res, next)
    expect(renderPath).toHaveBeenCalledWith('hello-world', res, next)
  })
})
