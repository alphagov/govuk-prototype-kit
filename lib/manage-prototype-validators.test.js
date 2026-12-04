/* eslint-env jest */

const {
  validatePluginsStatusHandler,
  validateGetPluginsModeHandler,
  validatePostPluginsModeHandler
} = require('./manage-prototype-validators.js')

// Mock the express functions that the middleware may call
const mockResStatus = jest.fn()
const mockResSend = jest.fn()
let res
let req
const next = jest.fn()

describe.each([
  ['validatePluginsStatusHandler', 'body', validatePluginsStatusHandler],
  ['validateGetPluginsModeHandler', 'query', validateGetPluginsModeHandler],
  ['validatePostPluginsModeHandler', 'body', validatePostPluginsModeHandler]
])('%s (%s)', (name, source, validate) => {
  beforeEach(() => {
    res = {
      status: mockResStatus.mockReturnValue({
        send: mockResSend
      })
    }
    req = {
      [source]: {}
    }
  })
  afterEach(() => {
    jest.clearAllMocks()
  })

  // Since the data can be supplied via res[source] or res.body, test both...
  describe('packageName', () => {
    it('should error if undefined', () => {
      validate(req, res, next)
      expect(mockResStatus).toHaveBeenCalledWith(422)
      expect(mockResSend).toHaveBeenCalledWith('Package name not valid')
    })
    it('should error on attempted XSS', () => {
      req[source] = {
        package: '%3cscript%3ealert(\'Hello+world\')%3b%3c%2fscript%3e'
      }

      validate(req, res, next)
      expect(mockResStatus).toHaveBeenCalledWith(422)
      expect(mockResSend).toHaveBeenCalledWith('Package name not valid')
    })
  })

  describe('version', () => {
    it('should not error if undefined', () => {
      req[source] = {
        package: 'govuk-frontend',
        version: undefined
      }

      validate(req, res, next)
      expect(next).toHaveBeenCalled()
      expect(mockResSend).not.toHaveBeenCalled()
    })
    it('should not error if null', () => {
      req[source] = {
        package: 'govuk-frontend',
        version: null
      }

      validate(req, res, next)
      expect(next).toHaveBeenCalled()
      expect(mockResSend).not.toHaveBeenCalled()
    })
    it('should error on invalid semver', () => {
      req[source] = {
        package: 'govuk-frontend',
        version: '1.%.0'
      }

      validate(req, res, next)
      expect(mockResStatus).toHaveBeenCalledWith(422)
      expect(mockResSend).toHaveBeenCalledWith('Version is not valid, must be a semantic version string or a dist tag.')
    })
    it('should error on invalid dist tag', () => {
      req[source] = {
        package: 'govuk-frontend',
        version: 'latest/*'
      }

      validate(req, res, next)
      expect(mockResStatus).toHaveBeenCalledWith(422)
      expect(mockResSend).toHaveBeenCalledWith('Version is not valid, must be a semantic version string or a dist tag.')
    })
    it('should error on attempted XSS', () => {
      req[source] = {
        package: 'govuk-frontend',
        version: '%3cscript%3ealert(\'Hello+world\')%3b%3c%2fscript%3e'
      }

      validate(req, res, next)
      expect(mockResStatus).toHaveBeenCalledWith(422)
      expect(mockResSend).toHaveBeenCalledWith('Version is not valid, must be a semantic version string or a dist tag.')
    })
  })
})

describe('validateGetPluginsModeHandler (query)', () => {
  describe('returnTo', () => {
    it('should not error if path', () => {
      req.query = {
        package: 'govuk-frontend',
        returnTo: 'homepage'
      }

      validateGetPluginsModeHandler(req, res, next)
      expect(next).toHaveBeenCalled()
      expect(mockResSend).not.toHaveBeenCalled()
    })
    it('should not error if undefined', () => {
      req.query = {
        package: 'govuk-frontend'
      }

      validateGetPluginsModeHandler(req, res, next)
      expect(next).toHaveBeenCalled()
      expect(mockResSend).not.toHaveBeenCalled()
    })
    it('should error on attempted XSS', () => {
      req.query = {
        package: 'govuk-frontend',
        returnTo: '%3cscript%3ealert(\'Hello+world\')%3b%3c%2fscript%3e'
      }

      validateGetPluginsModeHandler(req, res, next)
      expect(mockResStatus).toHaveBeenCalledWith(422)
      expect(mockResSend).toHaveBeenCalledWith('returnTo is not valid')
    })
  })
})
