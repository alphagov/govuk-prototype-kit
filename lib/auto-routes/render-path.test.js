/* eslint-env jest */

const renderPath = require('./render-path')

jest.mock('../utils/paths', () => {
  const path = require('node:path')
  return {
    appViewsDir: path.resolve(path.join('system', 'kit', 'app', 'views'))
  }
})

const resSetMock = jest.fn()
const resEndMock = jest.fn()
const resRenderMock = jest.fn((urlPath, model, callback) => {
  if (urlPath === 'index') {
    return callback(null, '<h1>Hello, world</h1>')
  }
  if (urlPath === 'start-now') {
    return callback(null, '<button>Start now</button>')
  }
  if (urlPath === 'nested/parent/index') {
    return callback(null, '<h1>Nested parent index</h1>')
  }
  if (urlPath === 'template-with-syntax-error') {
    return callback(new Error('Template syntax error'))
  }
  callback(new Error('template not found'), null)
})

const next = jest.fn()
const res = {
  set: resSetMock,
  end: resEndMock,
  render: resRenderMock
}

describe('renderPath', () => {
  afterEach(() => {
    jest.clearAllMocks()
  })
  describe('successful render', () => {
    it('should render path that exists', async () => {
      await renderPath('start-now', res, next)

      expect(next).not.toHaveBeenCalled()
      expect(resSetMock).toHaveBeenCalledWith({ 'Content-type': 'text/html; charset=utf-8' })
      expect(resEndMock).toHaveBeenCalledWith('<button>Start now</button>')
    })
    it('should find implicit index path from parent directory', async () => {
      await renderPath('nested/parent', res, next)

      expect(next).not.toHaveBeenCalled()
      expect(resSetMock).toHaveBeenCalledWith({ 'Content-type': 'text/html; charset=utf-8' })
      expect(resEndMock).toHaveBeenCalledWith('<h1>Nested parent index</h1>')
    })
    it('should set locals for index path', async () => {
      const model = {
        serviceNameFileLocation: 'app/config.json'
      }

      await renderPath('index', res, next)
      expect(res.render).toHaveBeenCalledWith('index', model, expect.any(Function))
      expect(next).not.toHaveBeenCalled()
    })
  })
  describe('errored render', () => {
    it('should pass an error on if not related to template not found', async () => {
      await renderPath('template-with-syntax-error', res, next)
      expect(next).toHaveBeenCalledWith(new Error('Template syntax error'))
      expect(resSetMock).not.toHaveBeenCalled()
      expect(resEndMock).not.toHaveBeenCalled()
    })
    it('should 404 if no template exists', async () => {
      await renderPath('template-that-does-not-exist', res, next)
      expect(next).toHaveBeenCalledWith()
      expect(resSetMock).not.toHaveBeenCalled()
      expect(resEndMock).not.toHaveBeenCalled()
    })
    it('should 404 if path tries continues the expected view directory', async () => {
      const urlPath = '../views-different-directory/another-file'

      await renderPath(urlPath, res, next)
      expect(next).toHaveBeenCalledWith()
      expect(res.render).not.toHaveBeenCalled()
    })
    it('should 404 if path tries traversal', async () => {
      const urlPath = '../../../../../../../file/that/doesnt/exist/in/views/directory/readme.txt'

      await renderPath(urlPath, res, next)
      expect(next).toHaveBeenCalledWith()
      expect(res.render).not.toHaveBeenCalled()
    })
  })
})
