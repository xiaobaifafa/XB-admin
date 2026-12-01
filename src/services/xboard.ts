import { request } from 'umi'
import { adminApiPrefix, apiContentType } from '@/default'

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
export const xbGiftExportCodes = (batchId: string) => admin('gift-card/export-codes', { method: 'GET', params: { batch_id: batchId }, responseType: 'blob', parseResponse: true })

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
export const xbQueueMasters = () => admin('system/getQueueMasters', { method: 'GET' })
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

export const xbStatSummary = () => admin('stat/getStats', { method: 'GET' })
export const xbTrafficRank = (params: any = {}) => admin('stat/getTrafficRank', { method: 'GET', params })
export const xbServerYesterdayRank = () => admin('stat/getServerYesterdayRank', { method: 'GET' })
export const xbStatRecords = (params: any = {}) => admin('stat/getStatRecord', { method: 'GET', params })
export const xbUserTrafficStats = (params: any = {}) => admin('stat/getStatUser', { method: 'GET', params })

export const xbPaymentShow = (id: number) => admin('payment/show', { method: 'POST', ...json({ id }) })
export const xbPaymentSort = (ids: number[]) => admin('payment/sort', { method: 'POST', ...json({ ids }) })
export const xbCouponShow = (id: number) => admin('coupon/show', { method: 'POST', ...json({ id }) })
export const xbNoticeShow = (id: number) => admin('notice/show', { method: 'POST', ...json({ id }) })
export const xbNoticeSort = (ids: number[]) => admin('notice/sort', { method: 'POST', ...json({ ids }) })
export const xbOrderDetail = (params: { id: number }) => admin('order/detail', { method: 'POST', ...json(params) })
export const xbUserDestroy = (params: { id: number }) => admin('user/destroy', { method: 'POST', ...json(params) })
export const xbConfigTestSendMail = (params: Record<string, any> = {}) => admin('config/testSendMail', { method: 'POST', ...json(params) })
export const xbInviteStats = (params: any = {}) => admin('user/inviteStats', { method: 'GET', params })
