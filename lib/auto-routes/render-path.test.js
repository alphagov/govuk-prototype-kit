/* eslint-env jest */

const renderPath = require('./render-path')

afterEach(() => {
  jest.restoreAllMocks()
})

const next = jest.fn()

describe('renderPath', () => {
  describe('matches outside view directory', () => {
    it('should not match with path that continues the expected one', async () => {
      const urlPath = '/%2e%2e/views-different-directory/another-file'
      const res = { render: jest.fn() }

      await renderPath(urlPath, res, next)
      expect(res.render).not.toHaveBeenCalled()
      expect(next).toHaveBeenCalled()
    })
    it('should not match with a regular URI', async () => {
      const urlPath = '../../file/that/doesnt/exist/in/views/directory/readme.txt'
      const res = { render: jest.fn() }

      await renderPath(urlPath, res, next)
      expect(res.render).not.toHaveBeenCalled()
      expect(next).toHaveBeenCalled()
    })
    it('should not match with an encoded URI', async () => {
      const urlPath = '/%2e%2e/%2e%2e/%2e%2e/%2e%2e/%2e%2e/%2e%2e/%2e%2e/%2e%2e/file/that/doesnt/exist/in/views/directory/readme.txt'
      const res = { render: jest.fn() }

      await renderPath(urlPath, res, next)
      expect(res.render).not.toHaveBeenCalled()
      expect(next).toHaveBeenCalled()
    })
  })
})
