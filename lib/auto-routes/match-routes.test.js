/* eslint-env jest */

const matchRoutes = require('./match-routes')

afterEach(() => {
  jest.restoreAllMocks()
})

describe('matchRoutes', () => {
  it("should match index if there's no path", async () => {
    const req = { path: '' }
    const res = { render: jest.fn() }

    await matchRoutes(req, res)
    expect(res.render).toHaveBeenCalledWith('index', expect.any(Object), expect.any(Function))
  })
  it('should remove first slash from path', async () => {
    const req = { path: '/start-now' }
    const res = { render: jest.fn() }

    await matchRoutes(req, res)
    expect(res.render).toHaveBeenCalledWith('start-now', expect.any(Object), expect.any(Function))
  })
  it('should decode URLs', async () => {
    const req = { path: '/hello%2Dworld' }
    const res = { render: jest.fn() }

    await matchRoutes(req, res)
    expect(res.render).toHaveBeenCalledWith('hello-world', expect.any(Object), expect.any(Function))
  })
  describe('matches outside view directory', () => {
    it('should not match with path that continues the expected one', async () => {
      const req = { path: '/%2e%2e/views-different-directory/another-file' }
      const res = { render: jest.fn() }
      const next = jest.fn()

      await matchRoutes(req, res, next)
      expect(res.render).not.toHaveBeenCalled()
      expect(next).toHaveBeenCalled()
    })
    it('should not match with a regular URI', async () => {
      const req = { path: '../../file/that/doesnt/exist/in/views/directory/readme.txt' }
      const res = { render: jest.fn() }
      const next = jest.fn()

      await matchRoutes(req, res, next)
      expect(res.render).not.toHaveBeenCalled()
      expect(next).toHaveBeenCalled()
    })
    it('should not match with an encoded URI', async () => {
      const req = { path: '/%2e%2e/%2e%2e/%2e%2e/%2e%2e/%2e%2e/%2e%2e/%2e%2e/%2e%2e/file/that/doesnt/exist/in/views/directory/readme.txt' }
      const res = { render: jest.fn() }
      const next = jest.fn()

      await matchRoutes(req, res, next)
      expect(res.render).not.toHaveBeenCalled()
      expect(next).toHaveBeenCalled()
    })
  })
})
