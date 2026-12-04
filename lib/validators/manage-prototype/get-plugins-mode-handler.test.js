/* eslint-env jest */

const validateGetPluginsModeHandler = require('./get-plugins-mode-handler.js')

// Mock the express functions that the middleware may call
const mockResStatus = jest.fn()
const mockResSend = jest.fn()
let res
let req
const next = jest.fn()

describe('getPluginsModeHandler validator', () => {
  beforeEach(() => {
    res = {
      status: mockResStatus.mockReturnValue({
        send: mockResSend
      })
    }
    req = {
      query: {}
    }
  })
  afterEach(() => {
    jest.clearAllMocks()
  })

  // Since the data can be supplied via res.query or res.body, test both...
  describe.each(['query', 'body'])('req.%s', (userInputKey) => {
    describe('packageName', () => {
      it('errors if undefined', () => {
        validateGetPluginsModeHandler(req, res, next)
        expect(mockResStatus).toHaveBeenCalledWith(422)
        expect(mockResSend).toHaveBeenCalledWith('Package name not valid')
      })
      it('errors on attempted XSS', () => {
        req[userInputKey] = {
          package: '%3cscript%3ealert(\'Hello+world\')%3b%3c%2fscript%3e'
        }

        validateGetPluginsModeHandler(req, res, next)
        expect(mockResStatus).toHaveBeenCalledWith(422)
        expect(mockResSend).toHaveBeenCalledWith('Package name not valid')
      })
    })

    describe('version', () => {
      it('does not error if undefined', () => {
        req[userInputKey] = {
          package: 'govuk-frontend',
          version: undefined
        }

        validateGetPluginsModeHandler(req, res, next)
        expect(next).toHaveBeenCalled()
        expect(mockResSend).not.toHaveBeenCalled()
      })
      it('errors on invalid semver', () => {
        req[userInputKey] = {
          package: 'govuk-frontend',
          version: '1.%.0'
        }

        validateGetPluginsModeHandler(req, res, next)
        expect(mockResStatus).toHaveBeenCalledWith(422)
        expect(mockResSend).toHaveBeenCalledWith('Version is not valid, must be a semantic version string or a dist tag.')
      })
      it('errors on invalid dist tag', () => {
        req[userInputKey] = {
          package: 'govuk-frontend',
          version: 'latest/*'
        }

        validateGetPluginsModeHandler(req, res, next)
        expect(mockResStatus).toHaveBeenCalledWith(422)
        expect(mockResSend).toHaveBeenCalledWith('Version is not valid, must be a semantic version string or a dist tag.')
      })
      it('errors on attempted XSS', () => {
        req[userInputKey] = {
          package: 'govuk-frontend',
          version: '%3cscript%3ealert(\'Hello+world\')%3b%3c%2fscript%3e'
        }

        validateGetPluginsModeHandler(req, res, next)
        expect(mockResStatus).toHaveBeenCalledWith(422)
        expect(mockResSend).toHaveBeenCalledWith('Version is not valid, must be a semantic version string or a dist tag.')
      })
    })
  })
})
