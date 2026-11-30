# XBoard Admin React 前端
> 本仓库是适配 XBoard（XB）后端的 React 管理后台前端，不包含后端服务。


## Getting Started

环境要求：Node.js 18。

安装依赖（与 GitHub Actions 构建环境一致）

```bash
npm install --legacy-peer-deps
```

本地开发调试

```bash
npm run start
```

生产构建

```bash
npm run build
```
## Runtime configuration

The production build copies `env.example.js` to `dist/env.js`. For a standalone deployment, edit `dist/env.js` to set the site title, API host, theme, and background. The generated HTML loads this file synchronously before the application bundle reads `window.settings`.

When the backend injects `window.settings`, the runtime defaults preserve those existing values rather than replacing them.

## Dependency installation

当前仓库尚未提交依赖锁文件。为复现已通过的 CI 安装方式，请使用 `npm install --legacy-peer-deps`。后续生成并提交锁文件后，再切换到锁文件安装。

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

### XBoard native administration modules

The sidebar includes a dedicated **邀请记录** page with inviter, invitee count, paid invitee count,
unpaid invitee count, and conversion rate. The report is calculated from XBoard's user
`invite_user_id` relationships and order records.

The dedicated **邀请记录** page uses the companion backend endpoint
`GET /api/v2/{secure_path}/user/inviteStats`. Merge and deploy
[xiaobaifafa/Newxb PR #1](https://github.com/xiaobaifafa/Newxb/pull/1) before using this page.

The **XBoard 原生功能** page adds:
- Statistics center, node traffic ranking, and per-user traffic history
- Full node JSON editor for every XBoard protocol, ECH key generation, batch enable/disable,
  visibility changes, machine assignment, traffic reset, and batch deletion
- Machine management, machine token/install commands, associated nodes, and load history
- Server route-rule management
- Gift-card templates, code generation, code management, export, usage records, and statistics
- Plugin install/upgrade/enable/disable/configuration/upload/delete workflows
- Traffic reset logs, statistics, manual reset, and per-user reset history
- System status, queue statistics/workload/supervisors, failed jobs, and audit logs
- Mail template editing, test sending, and restoring defaults
- Theme listing, upload, configuration, and deletion

The legacy node drawers provide guided editing for Shadowsocks, VMess, and Trojan. The full
XBoard JSON editor is available from every node's action menu for VLESS, Hysteria, TUIC, AnyTLS,
Mieru, SOCKS, Naive, HTTP, and advanced protocol fields such as Reality, ECH, uTLS, multiplex,
custom routes, route groups, machine assignment, and time-based rate settings. Use the JSON editor
carefully and retain required fields.

Some advanced configuration editors intentionally use the backend's raw JSON structures rather
than recreating every specialized form control. Live browser/API testing against a deployed XBoard
instance is still required before claiming full runtime parity.

The companion Newxb backend PR adds `POST /api/v1/passport/auth/logout`, which revokes the
current Sanctum token server-side. Deploy that backend change to enable server-side revocation.
The frontend also clears its browser-session credential in a `finally` block, so local logout
still occurs if the backend endpoint is unavailable.
