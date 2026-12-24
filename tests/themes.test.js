// Run with: npm test
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { DARK, LIGHT, asFile, build } = require('../scripts/build-light-theme.js')

const manifest = require('../package.json')
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'))
const themes = [read(DARK), read(LIGHT)]

const parts = (color) => [1, 3, 5, 7].map((at) => (color.length > at ? parseInt(color.slice(at, at + 2), 16) : 255))
function blend(front, back) {
  const [f, b] = [parts(front), parts(back)]
  const alpha = f[3] / 255
  return '#' + [0, 1, 2].map((i) => Math.round(f[i] * alpha + b[i] * (1 - alpha)).toString(16).padStart(2, '0')).join('')
}
function luminance(color) {
  const [r, g, b] = parts(color).slice(0, 3).map((value) => {
    const channel = value / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
// WCAG contrast. `layers` are backgrounds, the bottom one first.
function contrast(front, ...layers) {
  const back = layers.reduce((below, layer) => blend(layer, below))
  const [low, high] = [luminance(back), luminance(blend(front, back))].sort((a, b) => a - b)
  return (high + 0.05) / (low + 0.05)
}

// Text needs 4.5:1. The last name in each row is the background.
const TEXT = [
  ['foreground', 'disabledForeground', 'sideBar.foreground', 'sideBarTitle.foreground', 'list.hoverForeground',
    'list.highlightForeground', 'list.errorForeground', 'list.warningForeground', 'list.deemphasizedForeground',
    'gitDecoration.addedResourceForeground', 'gitDecoration.modifiedResourceForeground', 'gitDecoration.deletedResourceForeground',
    'gitDecoration.untrackedResourceForeground', 'gitDecoration.ignoredResourceForeground', 'gitDecoration.conflictingResourceForeground',
    'gitDecoration.renamedResourceForeground', 'gitDecoration.submoduleResourceForeground', 'sideBar.background'],
  ['tab.inactiveForeground', 'tab.inactiveBackground'],
  ['tab.activeForeground', 'tab.activeBackground'],
  ['tab.hoverForeground', 'tab.hoverBackground'],
  ['activityBar.foreground', 'activityBar.inactiveForeground', 'activityBar.background'],
  ['editor.foreground', 'editorLineNumber.foreground', 'editorLineNumber.activeForeground', 'editorCodeLens.foreground',
    'editorGhostText.foreground', 'editorError.foreground', 'editorWarning.foreground', 'editorInfo.foreground', 'editor.background'],
  ['editorHoverWidget.foreground', 'editorHoverWidget.background'],
  ['editorSuggestWidget.foreground', 'editorSuggestWidget.highlightForeground', 'editorSuggestWidget.background'],
  ['editorSuggestWidget.foreground', 'editorSuggestWidget.highlightForeground', 'editorSuggestWidget.selectedBackground'],
  ['input.foreground', 'input.placeholderForeground', 'input.background'],
  ['button.foreground', 'button.background'],
  ['button.foreground', 'button.hoverBackground'],
  ['button.secondaryForeground', 'button.secondaryBackground'],
  ['button.secondaryForeground', 'button.secondaryHoverBackground'],
  ['badge.foreground', 'badge.background'],
  ['activityBarBadge.foreground', 'activityBarBadge.background'],
  ['activityErrorBadge.foreground', 'activityErrorBadge.background'],
  ['activityWarningBadge.foreground', 'activityWarningBadge.background'],
  ['list.activeSelectionForeground', 'list.activeSelectionBackground'],
  ['list.focusForeground', 'list.focusBackground'],
  ['quickInput.foreground', 'pickerGroup.foreground', 'quickInput.background'],
  ['quickInputList.focusForeground', 'quickInputList.focusBackground'],
  ['titleBar.activeForeground', 'titleBar.activeBackground'],
  ['titleBar.inactiveForeground', 'titleBar.inactiveBackground'],
  ['statusBar.foreground', 'statusBarItem.errorForeground', 'statusBarItem.warningForeground', 'statusBar.background'],
  ['statusBar.debuggingForeground', 'statusBar.debuggingBackground'],
  ['statusBarItem.remoteForeground', 'statusBarItem.remoteBackground'],
  ['statusBarItem.remoteHoverForeground', 'statusBarItem.remoteHoverBackground'],
  ['statusBarItem.offlineForeground', 'statusBarItem.offlineBackground'],
  ['inputValidation.errorForeground', 'inputValidation.errorBackground'],
  ['inputValidation.warningForeground', 'inputValidation.warningBackground'],
  ['inputValidation.infoForeground', 'inputValidation.infoBackground'],
  ['chat.slashCommandForeground', 'chat.slashCommandBackground'],
  ['foreground', 'chat.requestBubbleBackground'],
  ['foreground', 'chat.requestBubbleHoverBackground'],
  ['chat.editedFileForeground', 'chat.linesAddedForeground', 'chat.linesRemovedForeground', 'chat.requestBackground'],
  ['keybindingLabel.foreground', 'keybindingLabel.background'],
  ['textPreformat.foreground', 'textPreformat.background'],
  ['panelTitle.activeForeground', 'panelTitle.inactiveForeground', 'terminal.foreground', 'panel.background'],
  ['menu.foreground', 'menu.background'],
  ['menu.selectionForeground', 'menu.selectionBackground'],
  ...['Black', 'Red', 'Green', 'Yellow', 'Blue', 'Magenta', 'Cyan', 'White']
    .flatMap((name) => ['ansi' + name, 'ansiBright' + name])
    .map((name) => ['terminal.' + name, 'panel.background']),
]

// Icons and edges need 3:1.
const SHAPES = [
  ['focusBorder', 'editor.background'],
  ['focusBorder', 'sideBar.background'],
  ['editorCursor.foreground', 'editor.background'],
  ['debugIcon.breakpointForeground', 'debugIcon.breakpointUnverifiedForeground', 'editor.background'],
  ['debugIcon.startForeground', 'debugIcon.pauseForeground', 'debugIcon.stopForeground', 'debugIcon.disconnectForeground',
    'debugIcon.stepBackForeground', 'debugIcon.restartForeground', 'debugToolBar.background'],
  ['testing.iconPassed', 'testing.iconFailed', 'testing.iconQueued', 'testing.iconSkipped', 'sideBar.background'],
  ['notebook.focusedCellBorder', 'editor.background'],
]

for (const theme of themes) {
  const { colors } = theme
  const base = colors['editor.background']

  for (const [kind, rows, least] of [['text', TEXT, 4.5], ['icons and edges', SHAPES, 3]]) {
    test(`${theme.name}: ${kind} can be seen`, () => {
      const weak = rows.flatMap((row) => row.slice(0, -1).map((name) => {
        const back = row[row.length - 1]
        assert.ok(colors[name] && colors[back], `${name} or ${back} is missing`)
        return [name, back, contrast(colors[name], base, colors[back])]
      })).filter(([, , ratio]) => ratio < least)
      assert.deepEqual(weak, [])
    })
  }

  test(`${theme.name}: code can be read`, () => {
    const weak = theme.tokenColors
      .filter((rule) => rule.settings.foreground && contrast(rule.settings.foreground, base) < 4.5)
      .map((rule) => rule.name)
    assert.deepEqual(weak, [])
  })

  test(`${theme.name}: inlay hints can be read`, () => {
    for (const kind of ['', 'type', 'parameter']) {
      const name = (part) => 'editorInlayHint.' + (kind ? kind + part[0].toUpperCase() + part.slice(1) : part)
      assert.ok(contrast(colors[name('foreground')], base, colors[name('background')]) >= 4.5, name('foreground'))
    }
  })

  test(`${theme.name}: hover, focus and selection differ from what is around them`, () => {
    const differs = (name, back) => assert.ok(contrast(colors[name], base, colors[back]) >= 1.08, name)
    differs('list.hoverBackground', 'sideBar.background')
    differs('list.focusBackground', 'list.hoverBackground')
    differs('editor.inactiveSelectionBackground', 'editor.background')
    differs('editor.selectionBackground', 'editor.background')
    differs('scrollbarSlider.activeBackground', 'editor.background')
  })
}

test('the light theme is up to date with the dark one', () => {
  assert.equal(fs.readFileSync(LIGHT, 'utf8'), asFile(build(read(DARK))), 'run: npm run build')
})

test('package.json points at the themes and the icon', () => {
  const listed = manifest.contributes.themes
  assert.deepEqual(listed.map((theme) => [theme.label, theme.uiTheme]), [['Pinkppuccin', 'vs-dark'], ['Pinkppuccin Light', 'vs']])
  for (const theme of listed) assert.equal(read(path.join(__dirname, '..', theme.path)).name, theme.label)
  const icon = fs.readFileSync(path.join(__dirname, '..', manifest.icon))
  assert.ok(icon.readUInt32BE(16) >= 128 && icon.readUInt32BE(16) === icon.readUInt32BE(20))
})
