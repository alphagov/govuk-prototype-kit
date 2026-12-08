const { restoreStarterFiles, log, uninstallPlugin } = require('../../utils')

const {
  loadTemplatesPage,
  managePluginsPagePath,
  performPluginAction,
  provePluginTemplatesInstalled,
  provePluginTemplatesUninstalled,
  provePluginInstalled,
  provePluginUninstalled
} = require('../plugin-utils')

const dependentPlugin = '@govuk-prototype-kit/common-templates'
const dependentPluginName = 'Common Templates'
const dependencyPlugin = 'govuk-frontend'
const dependencyPluginName = 'GOV.UK Frontend'

describe('Plugins that depend on other plugins', async () => {
  afterEach(restoreStarterFiles)

  it('should install GOV.UK Frontend when Common Templates is installed', () => {
    log('Make sure both plugins are uninstalled before we start')
    cy.task('waitUntilAppRestarts')
    uninstallPlugin(dependentPlugin)
    uninstallPlugin(dependencyPlugin)
    provePluginUninstalled(dependentPlugin, dependentPluginName)
    provePluginUninstalled(dependencyPlugin, dependencyPluginName)

    log('Install Common Templates')
    cy.task('waitUntilAppRestarts')
    cy.visit(`${managePluginsPagePath}/install?package=${encodeURIComponent(dependentPlugin)}`)
    // Should list the dependency plugin
    cy.get('li').contains(dependencyPluginName)
    cy.get('#plugin-action-button').click()
    performPluginAction('install', dependentPlugin, dependentPluginName)

    //   ------------------------

    log('Check Common Templates is installed')
    provePluginInstalled(dependentPlugin, dependentPluginName)

    //   ------------------------

    log('Check GOV.UK Frontend is also installed')
    provePluginInstalled(dependencyPlugin, dependencyPluginName)

    //   ------------------------

    log('Check Common Template templates are available')
    loadTemplatesPage()
    provePluginTemplatesInstalled(dependentPlugin)
  })

  it.only('should uninstall Common Templates when GOV.UK Frontend is uninstalled', () => {
    log('Make sure both plugins are installed before we start')
    cy.task('waitUntilAppRestarts')
    provePluginInstalled(dependentPlugin, dependentPluginName)
    provePluginInstalled(dependencyPlugin, dependencyPluginName)
    provePluginTemplatesInstalled(dependentPlugin)

    log('Uninstall GOV.UK Frontend')
    cy.task('waitUntilAppRestarts')
    cy.visit(`${managePluginsPagePath}/uninstall?package=${encodeURIComponent(dependencyPlugin)}`)
    // Should list the dependency plugin
    cy.get('li').contains(dependentPluginName)
    cy.get('#plugin-action-button').click()
    performPluginAction('uninstall', dependencyPlugin, dependencyPluginName)

    //   ------------------------

    log('Check GOV.UK Frontend is uninstalled')
    provePluginUninstalled(dependencyPlugin, dependencyPluginName)

    //   ------------------------

    log('Check Common Templates is also uninstalled')
    provePluginUninstalled(dependentPlugin, dependentPluginName)

    //   ------------------------

    log('Check Common Template templates are no longer available')
    loadTemplatesPage()
    provePluginTemplatesUninstalled(dependentPlugin)
  })
})
