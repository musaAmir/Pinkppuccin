// Makes themes/Pinkppuccin-Light-color-theme.json from the dark theme, so the two
// always colour the same things. Change the dark theme, then run:
//
//   npm run build
//
// Every colour in the dark theme must have a light partner in PALETTE.
const fs = require('node:fs')
const path = require('node:path')

const DARK = path.join(__dirname, '../themes/Pinkppuccin-color-theme.json')
const LIGHT = path.join(__dirname, '../themes/Pinkppuccin-Light-color-theme.json')

const PALETTE = {
  // Surfaces, from the window frame to the editor and up to borders
  '#1c1723': '#f2e1ec',
  '#201b28': '#f8ebf3',
  '#231e2d': '#fef7fb',
  '#312334': '#f3dcea',
  '#453247': '#efd2e4',
  '#58415a': '#e6bed8',
  '#6d5270': '#dcaccb',
  // Text, from faint to strong
  '#6c7086': '#a893a9',
  '#9399b2': '#705f77',
  '#a6adc8': '#66566e',
  '#bac2de': '#5b4b64',
  '#dcd1f4': '#43334f',
  '#ffffff': '#2b1f35',
  // Pinks, purples and reds
  '#f5c2e7': '#a92d78',
  '#ffd6fb': '#8f2164',
  '#f9afc4': '#97405f',
  '#fa87ba': '#b32472',
  '#f38ba8': '#bd1a48',
  '#eba0ac': '#a53a4c',
  '#f2cdcd': '#94504d',
  '#f5e0dc': '#8f4c3d',
  '#e294d5': '#9c3190',
  '#d0a0e0': '#8a3aa3',
  '#ce89eb': '#9128b8',
  '#cba6f7': '#6c43bd',
  '#bf89fa': '#7431cf',
  '#b574ec': '#7d2bc4',
  '#000000': '#000000',
}

// Places where swapping the colour isn't enough.
const OVERRIDES = {
  // Shadows stay dark in a light theme
  'widget.shadow': '#43334f33',
  'scrollbar.shadow': '#43334f33',
  // Half see-through colours are too faint on a light surface
  'focusBorder': '#a92d78cc',
  'input.placeholderForeground': '#43334fcc',
  'titleBar.inactiveForeground': '#43334fcc',
  // Text on filled buttons and badges
  'button.foreground': '#fef7fb',
  'activityBarBadge.foreground': '#fef7fb',
  'activityErrorBadge.foreground': '#fef7fb',
  'activityWarningBadge.foreground': '#fef7fb',
  'debugView.exceptionLabelForeground': '#fef7fb',
  'extensionButton.prominentForeground': '#fef7fb',
  'extensionBadge.remoteForeground': '#fef7fb',
  'inputValidation.errorForeground': '#fef7fb',
  'inputValidation.infoForeground': '#fef7fb',
  'inputValidation.warningForeground': '#fef7fb',
  'statusBar.debuggingForeground': '#fef7fb',
  'statusBarItem.remoteForeground': '#fef7fb',
  'statusBarItem.remoteHoverForeground': '#fef7fb',
  'statusBarItem.offlineForeground': '#fef7fb',
  'statusBarItem.offlineHoverForeground': '#fef7fb',
  // "Black" and "white" in a terminal keep their meaning
  'terminal.ansiBlack': '#43334f',
  'terminal.ansiBrightBlack': '#705f77',
  'terminal.ansiWhite': '#7a6a80',
  'terminal.ansiBrightWhite': '#5b4b64',
}

function toLight(color) {
  const base = color.slice(0, 7).toLowerCase()
  if (!PALETTE[base]) throw new Error(color + ' has no light partner in PALETTE')
  return PALETTE[base] + color.slice(7).toLowerCase()
}

function build(dark) {
  const swap = (value) => {
    if (typeof value === 'string') return value.startsWith('#') ? toLight(value) : value
    if (Array.isArray(value)) return value.map(swap)
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, swap(child)]))
    }
    return value
  }
  Object.keys(OVERRIDES).forEach((key) => {
    if (!dark.colors[key]) throw new Error(key + ' is not in the dark theme')
  })
  const light = swap(dark)
  return Object.assign(light, {
    name: 'Pinkppuccin Light',
    type: 'light',
    colors: Object.assign(light.colors, OVERRIDES),
  })
}

const asFile = (theme) => JSON.stringify(theme, null, 2) + '\n'

if (require.main === module) {
  fs.writeFileSync(LIGHT, asFile(build(JSON.parse(fs.readFileSync(DARK, 'utf8')))))
}

module.exports = { DARK, LIGHT, asFile, build }
