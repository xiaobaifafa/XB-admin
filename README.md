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


## XBoard compatibility

This React admin is adapted for the current XBoard (XB) backend. The admin API prefix is read
from `window.settings.secure_path`, and administration requests use
`/api/v2/{secure_path}/...`. Login uses XBoard's V1 passport endpoint and stores its
returned Bearer token in the current browser session.

### Build and deploy into XBoard

1. Install dependencies and run `npm run build`.
2. The post-build step copies `env.example.js` to `dist/env.js` and generates
   `dist/manifest.json` in the format consumed by the current XBoard
   `resources/views/admin.blade.php`.
3. Copy the contents of `dist/` into XBoard's `public/assets/admin/` directory.
4. Open the configured XBoard admin URL. The existing Blade view reads the manifest and
   loads the React bundles from `/assets/admin/`.

The production public path is fixed to `/assets/admin/` so lazy-loaded chunks and static
assets resolve correctly. Keep the generated `dist/assets/` directory; it may contain
required static assets.

### Compatibility scope and limitations

The adapter translates the shared administration workflows and legacy request/response
formats for plans, nodes, user filters, order statistics, tickets, and knowledge-base
details. The node editor in this React project exposes Shadowsocks, VMess, and Trojan only;
XBoard protocols not represented by those editors (including VLESS, Hysteria, TUIC, AnyTLS,
Mieru, SOCKS, and Naive) are not editable from this UI. The legacy VMess AlterID, custom-rule,
and DNS editor controls are omitted because the current XBoard node model does not persist those
legacy fields. Existing XBoard protocol settings and supported node-level options are preserved
when a node is edited through this UI. XBoard-only modules such as machines, plugins, gift cards,
audit logs, and traffic-reset management are not added by this layer.

XBoard's current V1 routes do not expose a matching logout endpoint. The logout action
therefore clears the Bearer token from this browser session; it does not revoke the token
server-side.
