const fs = require('fs')
const assert = require('assert').strict

const service = fs.readFileSync('src/services/xboard.ts', 'utf8')
const userService = fs.readFileSync('src/services/user.ts', 'utf8')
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

console.log(`Verified ${Object.keys(contracts).length} XBoard admin API service contracts and the logout client route.`)
