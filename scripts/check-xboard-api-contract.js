const fs = require('fs')
const assert = require('assert').strict

const service = fs.readFileSync('src/services/xboard.ts', 'utf8')
const userService = fs.readFileSync('src/services/user.ts', 'utf8')
const adminService = fs.readFileSync('src/services/admin.ts', 'utf8')
const userPage = fs.readFileSync('src/pages/user/index.tsx', 'utf8')
const userDrawer = fs.readFileSync('src/pages/user/_Drawer/edit.tsx', 'utf8')
const filterDrawer = fs.readFileSync('src/pages/user/_Drawer/filter.tsx', 'utf8')
const sendMailModal = fs.readFileSync('src/pages/user/_Modal/sendMail.tsx', 'utf8')
const assignOrderModal = fs.readFileSync('src/components/Modal/assignOrder.tsx', 'utf8')
const v2rayDrawer = fs.readFileSync('src/pages/server/manage/_Drawer/v2ray.tsx', 'utf8')
const shadowsocksDrawer = fs.readFileSync('src/pages/server/manage/_Drawer/shadowsocks.tsx', 'utf8')
const trojanDrawer = fs.readFileSync('src/pages/server/manage/_Drawer/trojan.tsx', 'utf8')
const tlsDrawer = fs.readFileSync('src/pages/server/manage/_Drawer/tls.tsx', 'utf8')
const networkDrawer = fs.readFileSync('src/pages/server/manage/_Drawer/network.tsx', 'utf8')
const xboardPage = fs.readFileSync('src/pages/xboard/index.tsx', 'utf8')
const configSystemPage = fs.readFileSync('src/pages/config/system/index.tsx', 'utf8')
const packageJson = fs.readFileSync('package.json', 'utf8')
const packageLock = fs.readFileSync('package-lock.json', 'utf8')
assert(packageJson.includes('"@ant-design/plots": "^2.6.8"'), 'Dashboard charts must depend directly on plots instead of the full charts-and-graphs bundle')
assert(!packageJson.includes('"@ant-design/charts"'), 'The full charts package must not be retained when only plot components are used')
assert(packageJson.includes('"markdown-it": "^14.1.0"'), 'Markdown rendering must use the CommonJS-compatible markdown-it release supported by Webpack 4')
assert(!packageLock.includes('maplibre-gl'), 'The vulnerable legacy MapLibre dependency must not remain in the production lockfile')
const packageManifest = JSON.parse(packageJson)
const lockManifest = JSON.parse(packageLock)
assert(!packageManifest.dependencies?.umi && packageManifest.devDependencies?.umi, 'Umi is build tooling and must remain in devDependencies')
assert(packageManifest.dependencies?.react === '18.3.1' && packageManifest.dependencies?.['react-dom'] === '18.3.1', 'The chart v2 runtime must use React 18 and React DOM 18.');
assert(packageManifest.devDependencies?.['@types/react']?.startsWith('^18.') && packageManifest.devDependencies?.['@types/react-dom']?.startsWith('^18.'), 'React runtime and TypeScript definitions must use the same major version.');
assert(packageManifest.overrides?.['js-cookie'] === '3.0.7', 'The runtime js-cookie override must use the patched release')
assert(packageManifest.overrides?.['path-to-regexp'] === '3.3.0', 'The runtime path-to-regexp override must use the patched release line')
assert(packageManifest.overrides?.['decode-uri-component'] === '0.5.1', 'The Umi query decoder must use the patched URI decoder release.');
assert(lockManifest.packages?.['node_modules/decode-uri-component']?.version === '0.5.1', 'The lockfile must resolve the patched URI decoder.');

assert(packageManifest.overrides?.immer === '9.0.21', 'The critical Immer prototype-pollution fix must be pinned.');
assert(packageManifest.overrides?.['node-fetch'] === '2.7.0', 'The legacy isomorphic-fetch chain must use a patched CommonJS node-fetch release.');
assert(packageManifest.overrides?.uuid === '11.1.1', 'The vulnerable UUID transitive dependency must use a patched release.');
assert(!packageManifest.devDependencies?.cpx && !packageManifest.devDependencies?.yorkie, 'Unused legacy copy and Git hook tools must not remain in the dependency graph.');
assert(fs.existsSync('.husky/pre-commit') && fs.existsSync('.husky/commit-msg'), 'The maintained Husky hooks must remain available after removing Yorkie.');
assert(lockManifest.packages?.['node_modules/immer']?.version === '9.0.21', 'The lockfile must resolve patched Immer.');
assert(lockManifest.packages?.['node_modules/node-fetch']?.version === '2.7.0', 'The lockfile must resolve patched node-fetch.');
assert(lockManifest.packages?.['node_modules/uuid']?.version === '11.1.1', 'The lockfile must resolve patched UUID.');
assert(lockManifest.packages?.['node_modules/markdown-it']?.version?.startsWith('14.'), 'The lockfile must resolve the Webpack 4-compatible CommonJS Markdown parser line')
assert(lockManifest.packages?.['node_modules/react']?.version === '18.3.1' && lockManifest.packages?.['node_modules/react-dom']?.version === '18.3.1', 'The lockfile must contain matching React 18 runtime packages.');
assert(lockManifest.packages?.['node_modules/linkify-it']?.version === '5.0.2', 'The lockfile must contain the CommonJS-compatible linkify-it release.');
assert(lockManifest.packages?.['node_modules/js-cookie']?.version === '3.0.7', 'The lockfile must install patched js-cookie')
assert(lockManifest.packages?.['node_modules/path-to-regexp']?.version === '3.3.0', 'The lockfile must install patched path-to-regexp')
assert(lockManifest.packages?.['node_modules/nanoid']?.version === '3.3.20', 'The Markdown editor must resolve to the patched CommonJS Nano ID release')
assert(Object.entries(lockManifest.packages || {}).filter(([path]) => path.endsWith('/decode-uri-component') || path === 'node_modules/decode-uri-component').every(([, entry]) => entry.dev === true), 'The legacy query decoder must remain confined to build-time dependencies')
const umiConfig = fs.readFileSync('config/config.ts', 'utf8')
assert(umiConfig.includes("'markdown-it$': path.resolve(__dirname, '../node_modules/markdown-it/dist/index.cjs.js')"), 'Markdown parser must resolve to its CommonJS entry for Webpack 4')
assert(packageManifest.overrides?.['decode-uri-component'] === '0.5.1', 'The Umi query decoder must use the patched URI decoder release.')
assert(lockManifest.packages?.['node_modules/decode-uri-component']?.version === '0.5.1', 'The lockfile must resolve the patched URI decoder.')
const umiConfig = fs.readFileSync('config/config.ts', 'utf8')
assert(umiConfig.includes("'markdown-it$': path.resolve(__dirname, '../node_modules/markdown-it/dist/index.cjs.js')"), 'Markdown parser must resolve to its CommonJS entry for Webpack 4')
assert(umiConfig.includes("'linkify-it$': path.resolve(__dirname, '../node_modules/linkify-it/build/index.cjs.js')"), 'Linkify parser must resolve to its CommonJS entry for Webpack 4')
assert(umiConfig.includes("'decode-uri-component$': path.resolve(__dirname, '../src/vendor/decode-uri-component.cjs')"), 'Umi runtime must use the patched CommonJS URI decoder.')
for (const packagePath of ['@ant-design/plots', '@ant-design/plots/node_modules/@ant-design/charts-util']) {
  assert(umiConfig.includes('../node_modules/' + packagePath), 'Umi must transpile modern syntax in ' + packagePath)
}
assert(!packageLock.includes('node_modules/@ant-design/graphs'), 'Unused relationship graph dependencies must not be bundled into the admin application')

const orderChartSource = fs.readFileSync('src/pages/dashboard/_Overview/_OrderChart/index.tsx', 'utf8')
const serverRankChartSource = fs.readFileSync('src/pages/dashboard/_ServerRank/_ServerRankChart/index.tsx', 'utf8')
assert(orderChartSource.includes("from '@ant-design/plots'"), 'Order chart must import only the plot package')
assert(serverRankChartSource.includes("from '@ant-design/plots'"), 'Server rank chart must import only the plot package')
const decodeUriComponent = require('../src/vendor/decode-uri-component.cjs')
assert.strictEqual(decodeUriComponent('hello%20world'), 'hello world')
assert.strictEqual(decodeUriComponent('a%FF%20b'), 'a%FF b')
assert.strictEqual(decodeUriComponent('%E0%A4%A'), '%E0%A4%A')
const malformedUriRun = '%C0'.repeat(10000)
assert.strictEqual(decodeUriComponent(malformedUriRun).length, malformedUriRun.length)
assert.throws(() => decodeUriComponent(null), TypeError)

const contracts = JSON.parse(fs.readFileSync('contracts/xboard-admin-api.json', 'utf8'))

for (const [fn, contract] of Object.entries(contracts)) {
  const line = service.split('\n').find((item) => item.startsWith(`export const ${fn} =`))
  assert(line, `Missing service export: ${fn}`)
  assert(line.includes(`admin('${contract.path}'`), `${fn} endpoint mismatch: expected ${contract.path}`)
  assert(line.includes(`method: '${contract.method}'`), `${fn} method mismatch: expected ${contract.method}`)
  if (contract.payload) assert(line.includes(contract.payload), `${fn} missing payload key: ${contract.payload}`)
}

assert(userService.includes("'/api/v1/passport/auth/logout'"), 'Client logout API path is missing')
assert(userService.includes("method: 'POST'"), 'Client logout API must use POST')
assert(service.includes("params: { batch_id: batchId }"), 'Gift export must send batch_id')
assert(service.includes("export const xbInviteStats = (params: any = {}) => admin('user/inviteStats', { method: 'GET', params })"), 'Invite statistics API must pass server query parameters')
const invitePage = fs.readFileSync('src/pages/invite/index.tsx', 'utf8')
assert(invitePage.includes('sort_by: nextSortBy, sort_order: nextSortOrder'), 'Invite page must send server-side sort parameters')
assert(invitePage.includes('sorter: true'), 'Invite statistics sortable columns must use server-side sorting')

for (const prop of ['siteProps', 'subscribeProps', 'inviteProps', 'frontendProps', 'serverProps', 'emailProps', 'telegramProps', 'appProps']) {
  assert(configSystemPage.includes(`{${prop} && <`), `System config form must mount only after ${prop} has loaded`)
}
assert(configSystemPage.includes("frontendAdminPath: configsResult.data.safe?.secure_path ?? ''"), 'Displayed admin path must match the exact active secure_path setting')
for (const key of ['safe_mode_enable', 'email_verify', 'email_gmail_limit_enable', 'email_whitelist_enable', 'email_whitelist_suffix', 'captcha_enable', 'recaptcha_key', 'recaptcha_site_key']) {
  assert(configSystemPage.includes(`configsResult.data.safe.${key}`), `Site security setting ${key} must be read from the XB safe config group`)
}

assert(v2rayDrawer.includes('setTLSSettings(node?.tlsSettings)'), 'V2Ray editor must hydrate existing TLS settings')
assert(v2rayDrawer.includes('setNetworkSettings(node?.networkSettings)'), 'V2Ray editor must hydrate existing network settings')
assert(networkDrawer.includes('setEditorValue(defaultSettings ? JSON.stringify(defaultSettings, null, 2) : \'\')'), 'Network editor must hydrate existing transport settings')
assert(tlsDrawer.includes('setServerName(defaultSettings?.serverName ?? \'\')'), 'TLS editor must initialize the existing server name')
assert(tlsDrawer.includes('setAllowInsecure(Number(defaultSettings?.allowInsecure ?? 0))'), 'TLS editor must initialize allow_insecure')
assert(shadowsocksDrawer.includes('type="text"\n              ref={serverPortRef}'), 'Shadowsocks server_port must accept XBoard port ranges')
assert(trojanDrawer.includes('type="text"\n              ref={serverPortRef}'), 'Trojan server_port must accept XBoard port ranges')
assert(!xboardPage.includes('status:r.status'), 'Gift-card editor must not allow direct status rewrites')
assert(xboardPage.includes('导出文件包含可直接兑换奖励的密钥'), 'Gift-card code export must warn before exporting redeemable secrets')
assert(xboardPage.includes('window.setTimeout(()=>window.URL.revokeObjectURL(url),1000)'), 'Gift-card export object URL must be revoked after download starts')
assert(adminService.includes('body.filter.length === 0'), 'Bulk ban service must reject empty filters')
assert(adminService.includes("scope: 'filtered'"), 'Bulk ban service must explicitly send filtered scope')
assert(userPage.includes('await userBatchBan({ filter })'), 'Bulk ban UI must await the backend response')
assert(userPage.includes('filter.length === 0'), 'Bulk ban UI must reject empty filters')
assert(adminService.includes("scope: filter === undefined ? 'all' : 'filtered'"), 'Bulk email/export must declare an explicit scope')
assert(adminService.includes('筛选发送必须提供非空筛选条件'), 'Bulk email must reject empty filters')
assert(adminService.includes('筛选导出必须提供非空筛选条件'), 'Bulk export must reject empty filters')
assert(userPage.includes('确认导出全部用户数据？'), 'Full user export must require explicit confirmation')
assert(sendMailModal.includes('当前收件范围：全部用户'), 'Bulk email modal must clearly disclose all-user scope')
assert(sendMailModal.includes('再次确认：向全部用户发送邮件？'), 'All-user email delivery must require a second explicit confirmation')
assert(sendMailModal.includes('if (submitting) return'), 'Bulk email submission must prevent duplicate clicks')
assert(sendMailModal.includes('await userSendMail({ filter, subject, content })'), 'Bulk email modal must await delivery request')
assert(adminService.includes("balance: Number(item.balance || 0) * 100"), 'User list adapter must convert backend major units to cents')
assert(adminService.includes('payload.balance = Number(payload.balance) / 100'), 'User update adapter must convert cents back to major units')
assert(adminService.includes('payload.commission_balance = Number(payload.commission_balance) / 100'), 'Commission update adapter must convert cents back to major units')
assert(userDrawer.includes('defaultValue={(balance / 100).toFixed(2)}'), 'User balance input must display cents as major units')
assert(userDrawer.includes('setBalance(Number(e.target.value).valueOf() * 100)'), 'User balance input must store cents')
assert(userDrawer.includes('if (submitting) return'), 'User edit must prevent duplicate submissions')
assert(userDrawer.includes('loading={submitting} disabled={submitting}'), 'User edit must expose submission state')
assert(userDrawer.includes("message.error(error?.message || '用户更新失败')"), 'User edit must display backend validation failures')
assert(filterDrawer.includes("['email', 'remarks'].includes(value)"), 'Email/remarks filters must default to LIKE')
assert(filterDrawer.includes("value === 'expired_at'"), 'Expiry filters must default to a greater-than-or-equal comparison')
assert(filterDrawer.includes('value={item.condition}'), 'Filter condition controls must reflect the stored condition')
assert(filterDrawer.includes('<Option value="=">=</Option>'), 'Equality filter option must submit the equality operator')
assert(filterDrawer.includes('newItem.key = value') && filterDrawer.includes("newItem.value = ''"), 'Changing a filter field must clear stale values')
assert(filterDrawer.includes('value={item.value}'), 'Filter value controls must remain synchronized with filter state')
assert(filterDrawer.includes('filterData.reduce((max, item) => Math.max(max, item.index), 0) + 1'), 'Filter row identifiers must remain unique after deleting rows')
assert(userDrawer.includes('defaultValue={(commissionBalance / 100).toFixed(2)}'), 'Commission balance input must display cents as major units')
assert(assignOrderModal.includes('if (submitting) return'), 'Manual order submit must guard against duplicate clicks')
assert(assignOrderModal.includes('confirmLoading={submitting}'), 'Manual order modal must expose submission state')
assert(assignOrderModal.includes('!Number.isInteger(totalAmount) || (totalAmount as number) < 0'), 'Manual order validation must reject negative or fractional minor units')
assert(assignOrderModal.includes('Math.round(Number(e.target.value) * 100)'), 'Manual order amount must round decimal currency to integer minor units')
assert(assignOrderModal.includes('useState<number | undefined>(undefined)'), 'Manual order amount must require explicit input rather than defaulting to zero')

console.log(`Verified ${Object.keys(contracts).length} XBoard admin API service contracts and the logout client route.`)

assert(adminService.includes("'!=': 'neq'"), 'Not-equal filters must map to a true neq operator')
assert(adminService.includes("'<>': 'neq'"), 'Not-equal aliases must map to neq')
const orderAssignService = adminService.slice(adminService.indexOf('export async function orderAssign'), adminService.indexOf('export async function coupons'))
assert(orderAssignService.includes('const period = (body as any).period ?? (body as any).cycle'), 'Manual order assignment must send backend-supported legacy period keys')
assert(!orderAssignService.includes('legacyPlanPeriods[(body as any).cycle]'), 'Manual order assignment must not convert period before backend validation')

for (const [fn, contract] of Object.entries(contracts)) {
  const line = service.split('\n').find((item) => item.startsWith(`export const ${fn} =`))
  assert(line, `Missing service export: ${fn}`)
  assert(line.includes(`admin('${contract.path}'`), `${fn} endpoint mismatch: expected ${contract.path}`)
  assert(line.includes(`method: '${contract.method}'`), `${fn} method mismatch: expected ${contract.method}`)
  if (contract.payload) assert(line.includes(contract.payload), `${fn} missing payload key: ${contract.payload}`)
}

assert(userService.includes("'/api/v1/passport/auth/logout'"), 'Client logout API path is missing')
assert(userService.includes("method: 'POST'"), 'Client logout API must use POST')
assert(service.includes("params: { batch_id: batchId }"), 'Gift export must send batch_id')
assert(service.includes("export const xbInviteStats = (params: any = {}) => admin('user/inviteStats', { method: 'GET', params })"), 'Invite statistics API must pass server query parameters')


for (const prop of ['siteProps', 'subscribeProps', 'inviteProps', 'frontendProps', 'serverProps', 'emailProps', 'telegramProps', 'appProps']) {
  assert(configSystemPage.includes(`{${prop} && <`), `System config form must mount only after ${prop} has loaded`)
}
assert(configSystemPage.includes("frontendAdminPath: configsResult.data.safe?.secure_path ?? ''"), 'Displayed admin path must match the exact active secure_path setting')
for (const key of ['safe_mode_enable', 'email_verify', 'email_gmail_limit_enable', 'email_whitelist_enable', 'email_whitelist_suffix', 'captcha_enable', 'recaptcha_key', 'recaptcha_site_key']) {
  assert(configSystemPage.includes(`configsResult.data.safe.${key}`), `Site security setting ${key} must be read from the XB safe config group`)
}

assert(v2rayDrawer.includes('setTLSSettings(node?.tlsSettings)'), 'V2Ray editor must hydrate existing TLS settings')
assert(v2rayDrawer.includes('setNetworkSettings(node?.networkSettings)'), 'V2Ray editor must hydrate existing network settings')
assert(networkDrawer.includes('setEditorValue(defaultSettings ? JSON.stringify(defaultSettings, null, 2) : \'\')'), 'Network editor must hydrate existing transport settings')
assert(tlsDrawer.includes('setServerName(defaultSettings?.serverName ?? \'\')'), 'TLS editor must initialize the existing server name')
assert(tlsDrawer.includes('setAllowInsecure(Number(defaultSettings?.allowInsecure ?? 0))'), 'TLS editor must initialize allow_insecure')
assert(shadowsocksDrawer.includes('type="text"\n              ref={serverPortRef}'), 'Shadowsocks server_port must accept XBoard port ranges')
assert(trojanDrawer.includes('type="text"\n              ref={serverPortRef}'), 'Trojan server_port must accept XBoard port ranges')
assert(!xboardPage.includes('status:r.status'), 'Gift-card editor must not allow direct status rewrites')
assert(xboardPage.includes('导出文件包含可直接兑换奖励的密钥'), 'Gift-card code export must warn before exporting redeemable secrets')
assert(xboardPage.includes('window.setTimeout(()=>window.URL.revokeObjectURL(url),1000)'), 'Gift-card export object URL must be revoked after download starts')
assert(adminService.includes('body.filter.length === 0'), 'Bulk ban service must reject empty filters')
assert(adminService.includes("scope: 'filtered'"), 'Bulk ban service must explicitly send filtered scope')
assert(userPage.includes('await userBatchBan({ filter })'), 'Bulk ban UI must await the backend response')
assert(userPage.includes('filter.length === 0'), 'Bulk ban UI must reject empty filters')
assert(adminService.includes("scope: filter === undefined ? 'all' : 'filtered'"), 'Bulk email/export must declare an explicit scope')
assert(adminService.includes('筛选发送必须提供非空筛选条件'), 'Bulk email must reject empty filters')
assert(adminService.includes('筛选导出必须提供非空筛选条件'), 'Bulk export must reject empty filters')
assert(userPage.includes('确认导出全部用户数据？'), 'Full user export must require explicit confirmation')
assert(sendMailModal.includes('当前收件范围：全部用户'), 'Bulk email modal must clearly disclose all-user scope')
assert(sendMailModal.includes('再次确认：向全部用户发送邮件？'), 'All-user email delivery must require a second explicit confirmation')
assert(sendMailModal.includes('if (submitting) return'), 'Bulk email submission must prevent duplicate clicks')
assert(sendMailModal.includes('await userSendMail({ filter, subject, content })'), 'Bulk email modal must await delivery request')
assert(adminService.includes("balance: Number(item.balance || 0) * 100"), 'User list adapter must convert backend major units to cents')
assert(adminService.includes('payload.balance = Number(payload.balance) / 100'), 'User update adapter must convert cents back to major units')
assert(adminService.includes('payload.commission_balance = Number(payload.commission_balance) / 100'), 'Commission update adapter must convert cents back to major units')
assert(userDrawer.includes('defaultValue={(balance / 100).toFixed(2)}'), 'User balance input must display cents as major units')
assert(userDrawer.includes('setBalance(Number(e.target.value).valueOf() * 100)'), 'User balance input must store cents')
assert(userDrawer.includes('if (submitting) return'), 'User edit must prevent duplicate submissions')
assert(userDrawer.includes('loading={submitting} disabled={submitting}'), 'User edit must expose submission state')
assert(userDrawer.includes("message.error(error?.message || '用户更新失败')"), 'User edit must display backend validation failures')
assert(filterDrawer.includes("['email', 'remarks'].includes(value)"), 'Email/remarks filters must default to LIKE')
assert(filterDrawer.includes("value === 'expired_at'"), 'Expiry filters must default to a greater-than-or-equal comparison')
assert(filterDrawer.includes('value={item.condition}'), 'Filter condition controls must reflect the stored condition')
assert(filterDrawer.includes('<Option value="=">=</Option>'), 'Equality filter option must submit the equality operator')
assert(filterDrawer.includes('newItem.key = value') && filterDrawer.includes("newItem.value = ''"), 'Changing a filter field must clear stale values')
assert(filterDrawer.includes('value={item.value}'), 'Filter value controls must remain synchronized with filter state')
assert(filterDrawer.includes('filterData.reduce((max, item) => Math.max(max, item.index), 0) + 1'), 'Filter row identifiers must remain unique after deleting rows')
assert(userDrawer.includes('defaultValue={(commissionBalance / 100).toFixed(2)}'), 'Commission balance input must display cents as major units')
assert(assignOrderModal.includes('if (submitting) return'), 'Manual order submit must guard against duplicate clicks')
assert(assignOrderModal.includes('confirmLoading={submitting}'), 'Manual order modal must expose submission state')
assert(assignOrderModal.includes('!Number.isInteger(totalAmount) || (totalAmount as number) < 0'), 'Manual order validation must reject negative or fractional minor units')
assert(assignOrderModal.includes('Math.round(Number(e.target.value) * 100)'), 'Manual order amount must round decimal currency to integer minor units')