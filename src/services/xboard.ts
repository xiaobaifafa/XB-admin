import { request } from 'umi'
import { adminApiPrefix, apiContentType } from '@/default'
import { stringify } from 'qs'

const admin = (path: string, options: Record<string, any> = {}) =>
  request(`${adminApiPrefix}/${path.replace(/^\/+/, '')}`, options)
const json = (data: any) => ({ headers: { 'Content-Type': apiContentType }, data })

export const xbMachineList = () => admin('server/machine/fetch', { method: 'GET' })
export const xbMachineSave = (data: any) => admin('server/machine/save', { method: 'POST', ...json(data) })
export const xbMachineDrop = (id: number) => admin('server/machine/drop', { method: 'POST', ...json({ id }) })
export const xbMachineResetToken = (id: number) => admin('server/machine/resetToken', { method: 'POST', ...json({ id }) })
export const xbMachineToken = (id: number) => admin('server/machine/getToken', { method: 'GET', params: { id } })
export const xbMachineInstall = (id: number) => admin('server/machine/installCommand', { method: 'GET', params: { id } })
export const xbMachineNodes = (machine_id: number) => admin('server/machine/nodes', { method: 'GET', params: { machine_id } })
export const xbMachineHistory = (machine_id: number) => admin('server/machine/history', { method: 'GET', params: { machine_id, range_hours: 24 } })

export const xbNodesRaw = () => admin('server/manage/getNodes', { method: 'GET' })
export const xbNodeSaveRaw = (body: any) => {
  const data: any = { ...body }
  data.type = data.type === 'v2ray' ? 'vmess' : data.type
  data.group_ids = data.group_ids || data.group_id || []
  delete data.group_id
  ;['cipher', 'tls', 'network', 'networkSettings', 'tlsSettings', 'allow_insecure', 'server_name'].forEach((key) => delete data[key])
  return admin('server/manage/save', { method: 'POST', headers: { 'Content-Type': apiContentType }, data })
}
export const xbNodeBatchDelete = (ids: number[]) => admin('server/manage/batchDelete', { method: 'POST', headers: { 'Content-Type': apiContentType }, data: { ids } })
export const xbNodeBatchUpdate = (data: any) => admin('server/manage/batchUpdate', { method: 'POST', headers: { 'Content-Type': apiContentType }, data })
export const xbNodeResetTraffic = (id: number) => admin('server/manage/resetTraffic', { method: 'POST', headers: { 'Content-Type': apiContentType }, data: { id } })
export const xbNodeBatchResetTraffic = (ids: number[]) => admin('server/manage/batchResetTraffic', { method: 'POST', headers: { 'Content-Type': apiContentType }, data: { ids } })
export const xbNodeGenerateEchKey = (public_name: string) => admin('server/manage/generateEchKey', { method: 'GET', params: { public_name } })

export const xbRoutes = () => admin('server/route/fetch', { method: 'GET' })
export const xbRouteSave = (data: any) => admin('server/route/save', { method: 'POST', ...json(data) })
export const xbRouteDrop = (id: number) => admin('server/route/drop', { method: 'POST', ...json({ id }) })

export const xbGiftTypes = () => admin('gift-card/types', { method: 'GET' })
export const xbGiftTemplates = (params: any = {}) => admin('gift-card/templates', { method: 'GET', params })
export const xbGiftTemplateCreate = (data: any) => admin('gift-card/create-template', { method: 'POST', ...json(data) })
export const xbGiftTemplateUpdate = (data: any) => admin('gift-card/update-template', { method: 'POST', ...json(data) })
export const xbGiftTemplateDelete = (id: number) => admin('gift-card/delete-template', { method: 'POST', ...json({ id }) })
export const xbGiftGenerate = (data: any) => admin('gift-card/generate-codes', { method: 'POST', ...json(data) })
export const xbGiftCodes = (params: any = {}) => admin('gift-card/codes', { method: 'GET', params })
export const xbGiftToggleCode = (id: number, action: 'enable' | 'disable') => admin('gift-card/toggle-code', { method: 'POST', ...json({ id, action }) })
export const xbGiftUpdateCode = (data: any) => admin('gift-card/update-code', { method: 'POST', ...json(data) })
export const xbGiftDeleteCode = (id: number) => admin('gift-card/delete-code', { method: 'POST', ...json({ id }) })
export const xbGiftUsages = (params: any = {}) => admin('gift-card/usages', { method: 'GET', params })
export const xbGiftStats = (params: any = {}) => admin('gift-card/statistics', { method: 'GET', params })

export const xbPlugins = (params: any = {}) => admin('plugin/getPlugins', { method: 'GET', params })
export const xbPluginTypes = () => admin('plugin/types', { method: 'GET' })
export const xbPluginAction = (action: string, code: string) => admin(`plugin/${action}`, { method: 'POST', ...json({ code }) })
export const xbPluginConfig = (code: string) => admin('plugin/config', { method: 'GET', params: { code } })
export const xbPluginSaveConfig = (code: string, config: any) => admin('plugin/config', { method: 'POST', ...json({ code, config }) })
export const xbPluginUpload = (file: File) => {
  const data = new FormData()
  data.append('file', file)
  return admin('plugin/upload', { method: 'POST', data })
}

export const xbTrafficLogs = (params: any = {}) => admin('traffic-reset/logs', { method: 'GET', params })
export const xbTrafficStats = (params: any = {}) => admin('traffic-reset/stats', { method: 'GET', params })
export const xbTrafficUserHistory = (userId: number) => admin(`traffic-reset/user/${userId}/history`, { method: 'GET' })
export const xbTrafficResetUser = (data: any) => admin('traffic-reset/reset-user', { method: 'POST', ...json(data) })

export const xbSystemStatus = () => admin('system/getSystemStatus', { method: 'GET' })
export const xbQueueStats = () => admin('system/getQueueStats', { method: 'GET' })
export const xbQueueWorkload = () => admin('system/getQueueWorkload', { method: 'GET' })
export const xbFailedJobs = (params: any = {}) => admin('system/getHorizonFailedJobs', { method: 'GET', params })
export const xbAuditLogs = (params: any = {}) => admin('system/getAuditLog', { method: 'GET', params })

export const xbMailTemplates = () => admin('mail/template/list', { method: 'GET' })
export const xbMailTemplate = (name: string) => admin('mail/template/get', { method: 'GET', params: { name } })
export const xbMailTemplateSave = (data: any) => admin('mail/template/save', { method: 'POST', ...json(data) })
export const xbMailTemplateReset = (name: string) => admin('mail/template/reset', { method: 'POST', ...json({ name }) })
export const xbMailTemplateTest = (data: any) => admin('mail/template/test', { method: 'POST', ...json(data) })

export const xbThemes = () => admin('theme/getThemes', { method: 'GET' })
export const xbThemeConfig = (name: string) => admin('theme/getThemeConfig', { method: 'POST', ...json({ name }) })
export const xbThemeSaveConfig = (name: string, config: any) => admin('theme/saveThemeConfig', { method: 'POST', ...json({ name, config }) })
export const xbThemeDelete = (name: string) => admin('theme/delete', { method: 'POST', ...json({ name }) })
export const xbThemeUpload = (file: File) => {
  const data = new FormData()
  data.append('file', file)
  return admin('theme/upload', { method: 'POST', data })
}

/**
 * Aggregate inviter statistics from XBoard's canonical user and order APIs.
 * A referred user is counted as paid when at least one order is not pending (0)
 * or cancelled (2).
 */
export const xbInviteStats = async () => {
  const users: any[] = []
  let current = 1
  let total = 0
  do {
    const page: any = await admin('user/fetch', { method: 'GET', params: { current, pageSize: 1000 } })
    const data = Array.isArray(page?.data) ? page.data : []
    users.push(...data)
    total = Number(page?.total ?? users.length)
    current += 1
  } while (users.length < total && current <= 201)

  const inviterMap = new Map<number, any>()
  const inviteeIds: number[] = []
  const userById = new Map(users.map((user) => [Number(user.id), user]))
  users.forEach((user) => {
    const inviterId = Number(user.invite_user_id || 0)
    if (inviterId > 0) {
      inviteeIds.push(Number(user.id))
      const row = inviterMap.get(inviterId) || {
        inviter_id: inviterId,
        inviter_email: userById.get(inviterId)?.email || user.invite_user?.email || `用户 #${inviterId}`,
        invite_count: 0,
        paid_count: 0,
        unpaid_count: 0,
      }
      row.invite_count += 1
      inviterMap.set(inviterId, row)
    }
  })

  const paidUsers = new Set<number>()
  for (let offset = 0; offset < inviteeIds.length; offset += 100) {
    const ids = inviteeIds.slice(offset, offset + 100)
    let pageNumber = 1
    let batchTotal = 0
    let batchRead = 0
    do {
      const page: any = await admin('order/fetch', {
        method: 'GET',
        params: { current: pageNumber, pageSize: 1000, filter: [{ id: 'user_id', value: ids }] },
        paramsSerializer: (params) => stringify(params, { arrayFormat: 'indices' }),
      })
      const data = Array.isArray(page?.data) ? page.data : []
      data.forEach((order: any) => {
        if (![0, 2].includes(Number(order.status))) paidUsers.add(Number(order.user_id))
      })
      batchRead += data.length
      batchTotal = Number(page?.total ?? batchRead)
      pageNumber += 1
    } while (batchRead < batchTotal && pageNumber <= 201)
  }

  users.forEach((user) => {
    const inviterId = Number(user.invite_user_id || 0)
    const row = inviterMap.get(inviterId)
    if (row && paidUsers.has(Number(user.id))) row.paid_count += 1
  })
  inviterMap.forEach((row) => {
    row.unpaid_count = row.invite_count - row.paid_count
    row.paid_rate = row.invite_count ? Number((row.paid_count / row.invite_count * 100).toFixed(1)) : 0
  })

  return {
    data: Array.from(inviterMap.values()).sort((a, b) => b.invite_count - a.invite_count),
    meta: { users_loaded: users.length, total_users: total, complete: users.length >= total },
  }
}

export const xbConfigTestSendMail = (data: any) => admin('config/testSendMail', { method: 'POST', headers: { 'Content-Type': apiContentType }, data })
export const xbOrderDetail = (data: any) => admin('order/detail', { method: 'POST', headers: { 'Content-Type': apiContentType }, data })
export const xbUserDestroy = (data: any) => admin('user/destroy', { method: 'POST', headers: { 'Content-Type': apiContentType }, data })
export const xbStatSummary = () => admin('stat/getStats', { method: 'GET' })
export const xbServerYesterdayRank = () => admin('stat/getServerYesterdayRank', { method: 'GET' })
export const xbUserTrafficStats = (params: any) => admin('stat/getStatUser', { method: 'GET', params })
export const xbStatRanking = (params: any = {}) => admin('stat/getRanking', { method: 'GET', params })
export const xbStatRecords = (params: any = {}) => admin('stat/getStatRecord', { method: 'GET', params })
export const xbTrafficRank = (params: any = {}) => admin('stat/getTrafficRank', { method: 'GET', params })
export const xbNoticeUpdate = (data: any) => admin('notice/update', { method: 'POST', headers: { 'Content-Type': apiContentType }, data })
export const xbNoticeShow = (id: number) => admin('notice/show', { method: 'POST', headers: { 'Content-Type': apiContentType }, data: { id } })
export const xbNoticeSort = (ids: number[]) => admin('notice/sort', { method: 'POST', headers: { 'Content-Type': apiContentType }, data: { ids } })
export const xbCouponShow = (id: number) => admin('coupon/show', { method: 'POST', headers: { 'Content-Type': apiContentType }, data: { id } })
export const xbCouponUpdate = (data: any) => admin('coupon/update', { method: 'POST', headers: { 'Content-Type': apiContentType }, data })
export const xbKnowledgeCategories = () => admin('knowledge/getCategory', { method: 'GET' })
export const xbPaymentShow = (id: number) => admin('payment/show', { method: 'POST', headers: { 'Content-Type': apiContentType }, data: { id } })
export const xbPaymentSort = (ids: number[]) => admin('payment/sort', { method: 'POST', headers: { 'Content-Type': apiContentType }, data: { ids } })
export const xbQueueMasters = () => admin('system/getQueueMasters', { method: 'GET' })
export const xbGiftExportCodes = (batch_id: string) => admin('gift-card/export-codes', { method: 'GET', params: { batch_id }, responseType: 'blob', parseResponse: true })
export const xbTrafficUserHistory = (userId: number) => admin(`traffic-reset/user/${userId}/history`, { method: 'GET' })
