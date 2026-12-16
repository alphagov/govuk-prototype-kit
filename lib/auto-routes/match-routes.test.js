/* eslint-env jest */

const matchRoutes = require('./match-routes')

jest.mock('./render-path')
const renderPath = require('./render-path')

const res = {}
const next = jest.fn()

describe('matchRoutes', () => {
  afterEach(() => {
    jest.clearAllMocks()
  })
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
  it('should normalize URLs that combine characters', async () => {
    const req = { path: '/cafe%CC%81' }

    await matchRoutes(req, res, next)
    expect(renderPath).toHaveBeenCalledWith('café', res, next)
  })
})
