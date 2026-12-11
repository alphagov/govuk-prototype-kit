/* eslint-env jest */

const {
  validatePluginsStatusHandler,
  validateGetPluginsModeHandler,
  validatePostPluginsModeHandler
} = require('./validators.js')

// Mock the express functions that the middleware may call
const mockResStatus = jest.fn()
const mockResSend = jest.fn()
let res
let req
const next = jest.fn()

describe('validators', () => {
  beforeEach(() => {
    res = {
      status: mockResStatus.mockReturnValue({
        send: mockResSend
      })
    }
    req = {}
  })
  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('validatePluginsStatusHandler', () => {
    sharedPackageNameTests('body', validatePluginsStatusHandler)
    sharedVersionTests('body', validatePluginsStatusHandler)
  })

  describe('validateGetPluginsModeHandler', () => {
    sharedPackageNameTests('query', validateGetPluginsModeHandler)
    sharedVersionTests('query', validateGetPluginsModeHandler)

    describe('returnTo', () => {
      describe('should continue', () => {
        it('when path is correct', () => {
          req.query = {
            package: 'govuk-frontend',
            returnTo: 'homepage'
          }

          validateGetPluginsModeHandler(req, res, next)
          expect(next).toHaveBeenCalled()
          expect(mockResSend).not.toHaveBeenCalled()
        })
        it('when undefined', () => {
          req.query = {
            package: 'govuk-frontend'
          }

          validateGetPluginsModeHandler(req, res, next)
          expect(next).toHaveBeenCalled()
          expect(mockResSend).not.toHaveBeenCalled()
        })
      })
      describe('should error', () => {
        it('on attempted XSS', () => {
          req.query = {
            package: 'govuk-frontend',
            returnTo: '%3cscript%3ealert(\'Hello+world\')%3b%3c%2fscript%3e'
          }

          validateGetPluginsModeHandler(req, res, next)
          expect(mockResStatus).toHaveBeenCalledWith(422)
          expect(mockResSend).toHaveBeenCalledWith('returnTo is not valid')
        })
        it('on attempted path traversal', () => {
          req.query = {
            package: 'govuk-frontend',
            returnTo: '../../path/to/file'
          }

          validateGetPluginsModeHandler(req, res, next)
          expect(mockResStatus).toHaveBeenCalledWith(422)
          expect(mockResSend).toHaveBeenCalledWith('returnTo is not valid')
        })
        it('on attempted external redirect', () => {
          req.query = {
            package: 'govuk-frontend',
            returnTo: 'https://google.com'
          }

          validateGetPluginsModeHandler(req, res, next)
          expect(mockResStatus).toHaveBeenCalledWith(422)
          expect(mockResSend).toHaveBeenCalledWith('returnTo is not valid')
        })
      })
    })
  })

  describe('validatePostPluginsModeHandler', () => {
    sharedPackageNameTests('body', validatePostPluginsModeHandler)
    sharedVersionTests('body', validatePostPluginsModeHandler)
  })
})

function sharedPackageNameTests (source, validate) {
  describe('packageName', () => {
    describe('should continue', () => {
      it('with correct package format', () => {
        req[source] = {
          package: 'govuk-frontend'
        }

        validate(req, res, next)
        expect(next).toHaveBeenCalled()
        expect(mockResSend).not.toHaveBeenCalled()
      })
      it('with correct package format with namespaces', () => {
        req[source] = {
          package: '@govuk-prototype-kit/step-by-step'
        }

        validate(req, res, next)
        expect(next).toHaveBeenCalled()
        expect(mockResSend).not.toHaveBeenCalled()
      })
    })
    describe('should error', () => {
      it('when undefined', () => {
        validate(req, res, next)
        expect(mockResStatus).toHaveBeenCalledWith(422)
        expect(mockResSend).toHaveBeenCalledWith('Package name not valid')
      })
      it('when the package name is formatted incorrectly', () => {
        req[source] = {
          package: 'govuk -frontend'
        }

        validate(req, res, next)
        expect(mockResStatus).toHaveBeenCalledWith(422)
        expect(mockResSend).toHaveBeenCalledWith('Package name not valid')
      })
      it('when attempting XSS', () => {
        req[source] = {
          package: '%3cscript%3ealert(\'Hello+world\')%3b%3c%2fscript%3e'
        }

        validate(req, res, next)
        expect(mockResStatus).toHaveBeenCalledWith(422)
        expect(mockResSend).toHaveBeenCalledWith('Package name not valid')
      })
      it('when attempting path traversal', () => {
        req[source] = {
          package: '../../path/to/file'
        }

        validate(req, res, next)
        expect(mockResStatus).toHaveBeenCalledWith(422)
        expect(mockResSend).toHaveBeenCalledWith('Package name not valid')
      })
    })
  })
}

function sharedVersionTests (source, validate) {
  describe('version', () => {
    describe('should continue', () => {
      it('when undefined', () => {
        req[source] = {
          package: 'govuk-frontend',
          version: undefined
        }

        validate(req, res, next)
        expect(next).toHaveBeenCalled()
        expect(mockResSend).not.toHaveBeenCalled()
      })
      it('when null', () => {
        req[source] = {
          package: 'govuk-frontend',
          version: null
        }

        validate(req, res, next)
        expect(next).toHaveBeenCalled()
        expect(mockResSend).not.toHaveBeenCalled()
      })
      it('when valid semver format', () => {
        req[source] = {
          package: 'govuk-frontend',
          version: '1.0.0'
        }

        validate(req, res, next)
        expect(next).toHaveBeenCalled()
        expect(mockResSend).not.toHaveBeenCalled()
      })
      it('when valid dist tag format', () => {
        req[source] = {
          package: 'govuk-frontend',
          version: 'latest'
        }

        validate(req, res, next)
        expect(next).toHaveBeenCalled()
        expect(mockResSend).not.toHaveBeenCalled()
      })
    })
    describe('should error', () => {
      it('invalid semver', () => {
        req[source] = {
          package: 'govuk-frontend',
          version: '1.%.0'
        }

        validate(req, res, next)
        expect(mockResStatus).toHaveBeenCalledWith(422)
        expect(mockResSend).toHaveBeenCalledWith('Version is not valid, must be a semantic version string or a dist tag.')
      })
      it('invalid dist tag', () => {
        req[source] = {
          package: 'govuk-frontend',
          version: 'latest/*'
        }

        validate(req, res, next)
        expect(mockResStatus).toHaveBeenCalledWith(422)
        expect(mockResSend).toHaveBeenCalledWith('Version is not valid, must be a semantic version string or a dist tag.')
      })
      it('when attempting XSS', () => {
        req[source] = {
          package: 'govuk-frontend',
          version: '%3cscript%3ealert(\'Hello+world\')%3b%3c%2fscript%3e'
        }

        validate(req, res, next)
        expect(mockResStatus).toHaveBeenCalledWith(422)
        expect(mockResSend).toHaveBeenCalledWith('Version is not valid, must be a semantic version string or a dist tag.')
      })
      it('when attempting path traversal', () => {
        req[source] = {
          package: 'govuk-frontend',
          version: '../../path/to/file'
        }

        validate(req, res, next)
        expect(mockResStatus).toHaveBeenCalledWith(422)
        expect(mockResSend).toHaveBeenCalledWith('Version is not valid, must be a semantic version string or a dist tag.')
      })
    })
  })
}
