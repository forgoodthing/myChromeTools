# Browser Step Recorder

Chromium extension plus local helper service for recording browser steps and exporting HTML/PDF documentation.

## Workspace

- `packages/shared`: shared session and export contracts
- `packages/extension`: Manifest V3 extension
- `packages/helper`: local helper service for export rendering

## Install

```bash
npm install
```

## Run Tests

```bash
npm run test
```

## Build

```bash
npm run build
```

Build outputs:

- Extension bundle: `packages/extension/dist`
- Helper bundle: `packages/helper/dist`

## Start Helper Service

```bash
npm run build -w @recorder/helper
npm run start -w @recorder/helper
```

The helper binds to `127.0.0.1:4317`.

## Load the Extension

1. Run `npm run build -w @recorder/extension`
2. Open Chromium extensions page
3. Enable developer mode
4. Load unpacked from `packages/extension/dist`

## Export Location

The current helper shell returns paths under `exports/<session-id>/`.

## Known Limitations

- Restricted pages such as `chrome://` and `edge://` cannot be recorded normally.
- Cross-origin iframe coverage is not implemented yet.
- The current export renderer is a functional shell, not the final rich document layout.
