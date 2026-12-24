# Pinkppuccin

A pink theme for Visual Studio Code, inspired by [Catppuccin](https://catppuccin.com). It comes in two versions:

- **Pinkppuccin:** dark plum with pink accents
- **Pinkppuccin Light:** the same colours on a pale pink background (coming in the next version)

## Install

1. Search for "Pinkppuccin" in the Extensions view, or open it [in the Marketplace](https://marketplace.visualstudio.com/items?itemName=mamir.pinkppuccin), and click **Install**.
2. Run **Preferences: Color Theme** from the Command Palette (`Cmd+Shift+P` on macOS, `Ctrl+Shift+P` on Windows and Linux).
3. Choose **Pinkppuccin** or **Pinkppuccin Light**.

## Follow the system's light and dark mode

Add this to your `settings.json`:

```json
"window.autoDetectColorScheme": true,
"workbench.preferredDarkColorTheme": "Pinkppuccin",
"workbench.preferredLightColorTheme": "Pinkppuccin Light"
```

## Easy to read

Code, menus, tabs and terminal text have a contrast of at least 4.5:1 against their background, the level that the WCAG accessibility guidelines ask for. The tests check this for both versions.

## Contributing

Found something that is hard to read or has the wrong colour? [Open an issue](https://github.com/musaAmir/Pinkppuccin/issues).

The light theme is made from the dark one. Change `themes/Pinkppuccin-color-theme.json`, then run:

```sh
npm run build
npm test
```

## Credit

Based on the [Catppuccin](https://github.com/catppuccin/vscode) palette and theme, used under the MIT license. Pinkppuccin is not made by or connected to the Catppuccin project.
