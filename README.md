# V2Board Admin 源码版本
> 服务端版本请使用 [xflash-panda/v2board](https://github.com/xflash-panda/v2board), 不要使用原版


## Getting Started

安装依赖

```bash
$ yarn
```

本地开发调试

```bash
$ yarn start
```

构建

```bash
$ yarn build
```
## Runtime configuration

The production build copies `env.example.js` to `dist/env.js`. For a standalone deployment, edit `dist/env.js` to set the site title, API host, theme, and background. The generated HTML loads this file synchronously before the application bundle reads `window.settings`.

When the backend injects `window.settings`, the runtime defaults preserve those existing values rather than replacing them.

## Dependency installation

Use Yarn to install dependencies and commit the generated `yarn.lock` file. The lockfile is intentionally not ignored so builds can be reproduced with a frozen dependency tree.

## License

This repository currently does not include a `LICENSE` file. Do not assume that public availability grants permission to redistribute, relicense, or use the code commercially. Confirm the rights and license terms with the original copyright holder before redistribution or commercial deployment.
