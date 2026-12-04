const { restoreStarterFiles, log } = require('../../utils')
const {
  loadPluginsPage,
  loadInstalledPluginsPage
} = require('../plugin-utils')

const dependentPlugin = 'plugin-bar'

describe('Install and uninstall Local Plugin via UI Test', async () => {
  afterEach(restoreStarterFiles)

  it('shows the "Plugin Bar" plugin on the main plugin page', () => {
    log('Load the plugin page')
    loadPluginsPage()

    log('Check if the plugin is on the page')
    cy.get(`[data-plugin-package-name="${dependentPlugin}"]`)
      .should('exist')
  })

  it(`does not show uninstall button for the ${dependentPlugin} plugin on the installed plugin page`, () => {
    log('Load the plugin page')
    loadInstalledPluginsPage()

    log('Check if the plugin is on the page')
    cy.get(`[data-plugin-package-name="${dependentPlugin}"]`)
      .should('exist')

    log('Check the uninstall button is hidden')
    cy.get(`[data-plugin-package-name="${dependentPlugin}"] button`)
      .should('not.exist')
  })
})
