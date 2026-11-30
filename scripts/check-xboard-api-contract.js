const fs = require('fs')
const assert = require('assert').strict

const service = fs.readFileSync('src/services/xboard.ts', 'utf8')
const adminRoutes = fs.readFileSync('Newxb/app/Http/Routes/V2/AdminRoute.php', 'utf8')
const passportRoutes = fs.readFileSync('Newxb/app/Http/Routes/V1/PassportRoute.php', 'utf8')

const contracts = [
  ['xbGiftExportCodes', 'gift-card', 'export-codes', 'GET', 'get', 'GiftCardController', 'exportCodes', 'batch_id'],
  ['xbQueueMasters', 'system', 'getQueueMasters', 'GET', 'get', null, null, null],
  ['xbStatSummary', 'stat', 'getStats', 'GET', 'get', 'StatController', 'getStats', null],
  ['xbTrafficRank', 'stat', 'getTrafficRank', 'GET', 'get', 'StatController', 'getTrafficRank', null],
  ['xbServerYesterdayRank', 'stat', 'getServerYesterdayRank', 'GET', 'get', 'StatController', 'getServerYesterdayRank', null],
  ['xbStatRecords', 'stat', 'getStatRecord', 'GET', 'get', 'StatController', 'getStatRecord', null],
  ['xbUserTrafficStats', 'stat', 'getStatUser', 'GET', 'any', 'StatController', 'getStatUser', null],
  ['xbPaymentShow', 'payment', 'show', 'POST', 'post', 'PaymentController', 'show', 'id'],
  ['xbPaymentSort', 'payment', 'sort', 'POST', 'post', 'PaymentController', 'sort', 'ids'],
  ['xbCouponShow', 'coupon', 'show', 'POST', 'post', 'CouponController', 'show', 'id'],
  ['xbNoticeShow', 'notice', 'show', 'POST', 'post', 'NoticeController', 'show', 'id'],
  ['xbNoticeSort', 'notice', 'sort', 'POST', 'post', 'NoticeController', 'sort', 'ids'],
  ['xbOrderDetail', 'order', 'detail', 'POST', 'post', 'OrderController', 'detail', 'id'],
  ['xbUserDestroy', 'user', 'destroy', 'POST', 'post', 'UserController', 'destroy', 'id'],
  ['xbConfigTestSendMail', 'config', 'testSendMail', 'POST', 'post', 'ConfigController', 'testSendMail', null],
]

for (const [fn, group, path, method, routeMethod, controller, action, payloadKey] of contracts) {
  const line = service.split('\n').find((item) => item.startsWith(`export const ${fn} =`))
  assert(line, `Missing service export: ${fn}`)
  assert(line.includes(`admin('${group}/${path}'`), `${fn} points to the wrong endpoint`)
  assert(line.includes(`method: '${method}'`), `${fn} uses the wrong HTTP method`)
  if (payloadKey) assert(line.includes(payloadKey), `${fn} does not pass required payload key ${payloadKey}`)

  const groupMarker = `'prefix' => '${group}'`
  const groupStart = adminRoutes.indexOf(groupMarker)
  assert(groupStart >= 0, `Missing backend route group: ${group}`)
  const nextGroup = adminRoutes.indexOf("'prefix' => '", groupStart + groupMarker.length)
  const groupBlock = adminRoutes.slice(groupStart, nextGroup < 0 ? adminRoutes.length : nextGroup)
  if (controller) {
    const route = new RegExp(`\\$router->${routeMethod}\\('/${path}', \\[\\s*${controller}::class, \\s*'${action}'\\]\\);`)
    assert(route.test(groupBlock), `Backend route missing or mismatched: ${method} ${group}/${path}`)
  } else {
    assert(groupBlock.includes(`$router->get('/${path}', '\\\\Laravel\\\\Horizon\\\\Http\\\\Controllers\\\\MasterSupervisorController@index');`),
      `Backend Horizon route missing: ${group}/${path}`)
  }
}

assert(passportRoutes.includes("$router->post('/auth/logout', [AuthController::class, 'logout']);"),
  'Backend token-revocation logout route is missing')
assert(service.includes("export const xbGiftExportCodes = (batchId: string)") &&
  service.includes("params: { batch_id: batchId }"), 'Gift export batch_id contract is incorrect')

console.log(`Verified ${contracts.length} XBoard admin API contracts and the V1 logout route.`)
