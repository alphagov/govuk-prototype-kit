/* eslint-env jest */

const { sessionFileStoreQuietLogFn, hasNewVersion, matchRoutes } = require('./index.js')

afterEach(() => {
  jest.useRealTimers()
  jest.clearAllMocks()
})

describe('sessionFileStoreQuietLogFn', () => {
  it('hides messages about deleting expired sessions', () => {
    jest.spyOn(global.console, 'log').mockImplementation()

    const SessionFileStore = require('../session-file-store')

    jest.useFakeTimers({ doNotFake: ['performance'] })

    const testStore = new SessionFileStore({
      logFn: sessionFileStoreQuietLogFn,
      reapInterval: 0.01
    })

    jest.runOnlyPendingTimers()

    clearTimeout(testStore.options.reapIntervalObject)

    expect(console.log).not.toHaveBeenCalled()
  })
})

describe('hasNewVersion', () => {
  [
    { installed: '13.1.0', latest: undefined, result: false },
    { installed: '13.1.0', latest: '13.1.0', result: false },
    { installed: '13.1.1', latest: '13.1.0', result: false },
    { installed: '13.2.0', latest: '13.1.0', result: false },
    { installed: '14.1.0', latest: '13.1.0', result: false },
    { installed: '13.1.0', latest: '13.1.1', result: true },
    { installed: '13.1.0', latest: '13.2.0', result: true },
    { installed: '13.1.0', latest: '14.1.0', result: true },
    { installed: '13.2.4-rc1', latest: '13.2.4-rc1', result: false },
    { installed: '13.2.3-rc1', latest: '13.2.4-rc1', result: true },
    { installed: '13.2.4-rc1', latest: '13.2.4-rc2', result: true },
    { installed: '13.2.4-rc1', latest: '13.2.4', result: true },
    { installed: '13.2.4', latest: '13.2.4-rc1', result: false },
    { installed: '5.0.0-internal.0', latest: '4.7.0', result: false },
    { installed: '4.7.0', latest: '5.0.0-internal.0', result: true },
    { installed: '4.7.0-internal.0', latest: '5.0.0', result: true },
    { installed: '5.0.0', latest: '4.7.0-internal.0', result: false },
    { installed: '1.0.9', latest: '1.0.10', result: true },
    { installed: '1.9.0', latest: '1.10.0', result: true },
    { installed: '9.0.0', latest: '10.0.0', result: true },
    { installed: 'nonsense', latest: 'not.a.version.number', result: false }
  ].forEach(({
    installed,
    latest,
    result
  }) => it(`should return ${result} when installed version is ${installed} and latest version is ${latest}`, () => {
    expect(hasNewVersion(installed, latest)).toEqual(result)
  }))
})

jest.mock('./paths', () => {
  const path = require('node:path')
  return {
    ...jest.requireActual('./paths'),
    appViewsDir: path.resolve(path.join('system', 'kit', 'app', 'views'))
  }
})

const resSetMock = jest.fn()
const resEndMock = jest.fn()
const resRenderMock = jest.fn((urlPath, model, callback) => {
  if (urlPath === 'index') {
    return callback(null, '<h1>Index</h1>')
  }
  if (urlPath === 'café') {
    return callback(null, '<h1>Café</h1>')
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

describe('matchRoutes', () => {
  describe('index', () => {
    it("should match index if there's no path", async () => {
      const req = { path: '' }

      await matchRoutes(req, res, next)

      expect(resRenderMock).toHaveBeenCalledWith('index', expect.any(Object), expect.any(Function))
      expect(resSetMock).toHaveBeenCalledWith({ 'Content-type': 'text/html; charset=utf-8' })
      expect(resEndMock).toHaveBeenCalledWith('<h1>Index</h1>')
      expect(next).not.toHaveBeenCalled()
    })
    it('should match index if /index', async () => {
      const req = { path: '/index' }

      await matchRoutes(req, res, next)

      expect(resRenderMock).toHaveBeenCalledWith('index', expect.any(Object), expect.any(Function))
      expect(resSetMock).toHaveBeenCalledWith({ 'Content-type': 'text/html; charset=utf-8' })
      expect(resEndMock).toHaveBeenCalledWith('<h1>Index</h1>')
      expect(next).not.toHaveBeenCalled()
    })
    it('should set locals for index path', async () => {
      const model = {
        serviceNameFileLocation: 'app/config.json'
      }
      const req = { path: '/index' }

      await matchRoutes(req, res, next)

      expect(resRenderMock).toHaveBeenCalledWith('index', model, expect.any(Function))
      expect(next).not.toHaveBeenCalled()
    })
    it('should find implicit index path from parent directory', async () => {
      const req = { path: '/nested/parent' }

      await matchRoutes(req, res, next)

      expect(next).not.toHaveBeenCalled()
      expect(resSetMock).toHaveBeenCalledWith({ 'Content-type': 'text/html; charset=utf-8' })
      expect(resEndMock).toHaveBeenCalledWith('<h1>Nested parent index</h1>')
    })
  })
  it('should remove first slash from path', async () => {
    const req = { path: '/start-now' }

    await matchRoutes(req, res, next)

    expect(resRenderMock).toHaveBeenCalledWith('start-now', expect.any(Object), expect.any(Function))
    expect(resSetMock).toHaveBeenCalledWith({ 'Content-type': 'text/html; charset=utf-8' })
    expect(resEndMock).toHaveBeenCalledWith('<button>Start now</button>')
    expect(next).not.toHaveBeenCalled()
  })
  it('should decode URLs', async () => {
    const req = { path: '/start%2Dnow' }

    await matchRoutes(req, res, next)

    expect(resRenderMock).toHaveBeenCalledWith('start-now', expect.any(Object), expect.any(Function))
    expect(resSetMock).toHaveBeenCalledWith({ 'Content-type': 'text/html; charset=utf-8' })
    expect(resEndMock).toHaveBeenCalledWith('<button>Start now</button>')
    expect(next).not.toHaveBeenCalled()
  })
  it('should normalize URLs that combine characters', async () => {
    const req = { path: '/cafe%CC%81' }

    await matchRoutes(req, res, next)

    expect(resRenderMock).toHaveBeenCalledWith('café', expect.any(Object), expect.any(Function))
    expect(resSetMock).toHaveBeenCalledWith({ 'Content-type': 'text/html; charset=utf-8' })
    expect(resEndMock).toHaveBeenCalledWith('<h1>Café</h1>')
    expect(next).not.toHaveBeenCalled()
  })
  it('should pass an error on if not related to template not found', async () => {
    const req = { path: '/template-with-syntax-error' }

    await matchRoutes(req, res, next)

    expect(next).toHaveBeenCalledWith(new Error('Template syntax error'))
    expect(resSetMock).not.toHaveBeenCalled()
    expect(resEndMock).not.toHaveBeenCalled()
  })
  it('should 404 if no template exists', async () => {
    const req = { path: '/template-that-does-not-exist' }

    await matchRoutes(req, res, next)

    expect(next).toHaveBeenCalledWith()
    expect(resSetMock).not.toHaveBeenCalled()
    expect(resEndMock).not.toHaveBeenCalled()
  })
  describe('matches outside view directory', () => {
    it('should not match with path that continues the expected one', async () => {
      const req = { path: '/%2e%2e/views-different-directory/another-file' }

      await matchRoutes(req, res, next)

      expect(resRenderMock).not.toHaveBeenCalled()
      expect(next).toHaveBeenCalled()
    })
    it('should not match with a regular URI', async () => {
      const req = { path: '../../file/that/doesnt/exist/in/views/directory/readme.txt' }

      await matchRoutes(req, res, next)

      expect(resRenderMock).not.toHaveBeenCalled()
      expect(next).toHaveBeenCalled()
    })
    it('should not match with an encoded URI', async () => {
      const req = { path: '/%2e%2e/%2e%2e/%2e%2e/%2e%2e/%2e%2e/%2e%2e/%2e%2e/%2e%2e/file/that/doesnt/exist/in/views/directory/readme.txt' }

      await matchRoutes(req, res, next)

      expect(resRenderMock).not.toHaveBeenCalled()
      expect(next).toHaveBeenCalled()
    })
  })
})
