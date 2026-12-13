# Scripts

The package is written in TypeScript and built with `tsc`: `dist` is what gets published.

## Development

### `npm run build`

```sh
tsc
```

Compiles `src` to `dist`.

### `npm run dev`

```sh
tsc --watch --preserveWatchOutput
```

Rebuilds on change: what a project linked with `ra-cli lib pull` reads.

### `npm run ts:check`

```sh
tsc --noEmit
```

Types only, no output.

## Release

### `npm run changeset:add`

```sh
changeset
```

Asks for the bump (patch, minor, major) and a summary, and writes them in `.changeset/`.

### `npm run changeset:bump`

```sh
changeset version
```

Consumes the files in `.changeset/`: bumps `version` in `package.json` and adds the summary to `CHANGELOG.md`.

### `npm run build:release`

```sh
npm run build && npm pack && changeset publish && git push --follow-tags
```

Stops at the first step that fails.

| Step                     | Does                                                             |
| ------------------------ | ---------------------------------------------------------------- |
| `npm run build`          | compiles `src` to `dist`, what the package publishes             |
| `npm pack`               | writes the `.tgz` that would be published, to check its contents |
| `changeset publish`      | publishes the version in `package.json` to npm and tags it       |
| `git push --follow-tags` | pushes the commits and the tag                                   |

Needs to be logged in to npm with an account that can publish `outgrid`.
