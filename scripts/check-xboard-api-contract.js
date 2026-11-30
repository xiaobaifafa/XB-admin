const fs = require('fs')
const assert = require('assert').strict

const service = fs.readFileSync('src/services/xboard.ts', 'utf8')
const userService = fs.readFileSync('src/services/user.ts', 'utf8')
const adminService = fs.readFileSync('src/services/admin.ts', 'utf8')
const userPage = fs.readFileSync('src/pages/user/index.tsx', 'utf8')
const v2rayDrawer = fs.readFileSync('src/pages/server/manage/_Drawer/v2ray.tsx', 'utf8')
const tlsDrawer = fs.readFileSync('src/pages/server/manage/_Drawer/tls.tsx', 'utf8')
const networkDrawer = fs.readFileSync('src/pages/server/manage/_Drawer/network.tsx', 'utf8')
const xboardPage = fs.readFileSync('src/pages/xboard/index.tsx', 'utf8')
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

assert(v2rayDrawer.includes('setTLSSettings(node?.tlsSettings)'), 'V2Ray editor must hydrate existing TLS settings')
assert(v2rayDrawer.includes('setNetworkSettings(node?.networkSettings)'), 'V2Ray editor must hydrate existing network settings')
assert(networkDrawer.includes('setEditorValue(defaultSettings ? JSON.stringify(defaultSettings, null, 2) : \'\')'), 'Network editor must hydrate existing transport settings')
assert(tlsDrawer.includes('setServerName(defaultSettings?.serverName ?? \'\')'), 'TLS editor must initialize the existing server name')
assert(tlsDrawer.includes('setAllowInsecure(Number(defaultSettings?.allowInsecure ?? 0))'), 'TLS editor must initialize allow_insecure')
assert(!xboardPage.includes('status:r.status'), 'Gift-card editor must not allow direct status rewrites')
assert(adminService.includes('body.filter.length === 0'), 'Bulk ban service must reject empty filters')
assert(adminService.includes("scope: 'filtered'"), 'Bulk ban service must explicitly send filtered scope')
assert(userPage.includes('await userBatchBan({ filter })'), 'Bulk ban UI must await the backend response')
assert(userPage.includes('filter.length === 0'), 'Bulk ban UI must reject empty filters')
assert(adminService.includes("scope: filter === undefined ? 'all' : 'filtered'"), 'Bulk email/export must declare an explicit scope')
assert(adminService.includes('筛选发送必须提供非空筛选条件'), 'Bulk email must reject empty filters')
assert(adminService.includes('筛选导出必须提供非空筛选条件'), 'Bulk export must reject empty filters')

console.log(`Verified ${Object.keys(contracts).length} XBoard admin API service contracts and the logout client route.`)
