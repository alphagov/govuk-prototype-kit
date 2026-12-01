const fse = require('fs-extra')
const path = require('path')
const Store = require('express-session').Store

const noop = () => {}
class FileStore extends Store {
  constructor (options) {
    super()
    this.options = options || {}
    this.path = this.options.path || './sessions'
  }

  async set (sessionId, session, callback = noop) {
    try {
      // Delete any expired sessions before creating a new session
      const storedSessionFiles = await fse.readdir(this.path)
      await Promise.all(storedSessionFiles.map(async sessionFile => {
        const storedSessionId = sessionFile.replace('.json', '')
        try {
          const storedSession = await fse.readJson(path.join(this.path, sessionFile), {
            reviver: unescapeString
          })
          if (isExpired(storedSession)) {
            await this.destroy(storedSessionId)
          }
        } catch (err) {
          if (storedSessionId) {
            // destroy broken sessions
            await this.destroy(storedSessionId)
          }
        }
      }))
    } catch (err) {
      if (err.code !== 'ENOENT') {
        callback(err)
      }
    }

    // Now create/update the session
    try {
      await fse.ensureDir(this.path, { recursive: true })
      const filename = path.join(this.path, sessionId + '.json')
      await fse.writeJson(filename, session, {
        replacer: escapeString
      })
      callback()
    } catch (err) {
      callback(err)
    }
  }

  async get (sessionId, callback = noop) {
    try {
      const filename = path.join(this.path, sessionId + '.json')
      const session = await fse.readJson(filename, {
        reviver: unescapeString
      })
      callback(null, session)
    } catch (err) {
      if (!err.code) {
        // destroy broken session
        await this.destroy(sessionId, () => callback(null, null))
      } else if (err.code === 'ENOENT') {
        callback(null, null)
      } else {
        callback(err)
      }
    }
  }

  async destroy (sessionId, callback = noop) {
    try {
      const filename = path.join(this.path, sessionId + '.json')
      await fse.remove(filename)
      callback()
    } catch (err) {
      callback(err)
    }
  }
}

/**
 * Revives JSON strings from Base64 encoding when parsing JSON
 *
 * @param {string} key - The property being revived when parsing JSON
 * @param {any} value - The value being revived
 * @returns The revived value
 */
function unescapeString (key, value) {
  if (typeof value === 'string') {
    return Buffer.from(value, 'base64').toString()
  }

  return value
}

/**
 * Replaces strings with their base 64 encoding when stringifying JSON
 *
 * @param {string} key - The property being stringified
 * @param {any} value - The value for that property
 * @returns A base 64 representation of the value if a string, otherwise the value
 */
function escapeString (key, value) {
  if (typeof value === 'string') {
    return Buffer.from(value).toString('base64')
  }

  return value
}

function isExpired (session) {
  if (session && session.cookie && session.cookie.expires) {
    const expiryDate = new Date(session.cookie.expires)
    if (expiryDate.valueOf() < Date.now()) {
      return true
    }
  }
}

module.exports = FileStore
