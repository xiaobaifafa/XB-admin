import { request } from 'umi'
import { apiContentType, adminApiPrefix } from '@/default'
import { stringify } from 'qs'

const adminRequest = <T = any>(uri: string, options?: Record<string, any>) =>
  request<T>(`${adminApiPrefix}${uri.startsWith('/') ? uri : `/${uri}`}`, options)

const toXBFilters = (filters?: any[]) => filters?.map((filter) => {
  if (filter.id) return filter
  const operators: Record<string, string> = { '=': 'eq', '==': 'eq', '>': 'gt', '>=': 'gte', '<': 'lt', '<=': 'lte', like: 'like', '!=': 'neq', '<>': 'neq' }
  return { id: filter.key, value: `${operators[filter.condition] ?? 'like'}:${filter.value}` }
})

const toXBSimpleFilters = (filters?: any[]) => filters?.map((filter) => {
  if (filter.id) return filter
  return { id: filter.key, value: filter.value }
})

const legacyPlanPeriods: Record<string, string> = {
  month_price: 'monthly', quarter_price: 'quarterly', half_year_price: 'half_yearly',
  year_price: 'yearly', two_year_price: 'two_yearly', three_year_price: 'three_yearly',
  onetime_price: 'onetime', reset_price: 'reset_traffic',
}

const toXBNode = (body: Record<string, any>, type: string) => {
  // Keep XBoard-only protocol options when this legacy editor updates a node.
  const protocol: Record<string, any> = { ...(body.protocol_settings || {}) }
  if (type === 'shadowsocks') {
    protocol.cipher = body.cipher ?? protocol.cipher
  }
  if (type === 'trojan') {
    const existingTlsSettings = protocol.tls_settings || {}
    const allowInsecure = body.allow_insecure === undefined
      ? (protocol.allow_insecure ?? existingTlsSettings.allow_insecure ?? false)
      : Boolean(body.allow_insecure)
    const serverName = body.server_name ?? protocol.server_name ?? existingTlsSettings.server_name
    protocol.network = body.network || protocol.network || 'tcp'
    protocol.server_name = serverName
    protocol.allow_insecure = allowInsecure
    protocol.tls_settings = {
      ...existingTlsSettings,
      server_name: serverName,
      allow_insecure: allowInsecure,
    }
  }
  if (type === 'v2ray') {
    const existingTlsSettings = protocol.tls_settings || {}
    const tlsSettings = body.tlsSettings
    protocol.tls = Number(body.tls ?? protocol.tls ?? 0)
    protocol.network = body.network || protocol.network || 'tcp'
    protocol.network_settings = body.networkSettings ?? protocol.network_settings ?? {}
    if (tlsSettings) {
      protocol.tls_settings = {
        ...existingTlsSettings,
        server_name: tlsSettings.server_name ?? tlsSettings.serverName ?? existingTlsSettings.server_name,
        allow_insecure: tlsSettings.allow_insecure ?? tlsSettings.allowInsecure ?? existingTlsSettings.allow_insecure,
      }
    }
  }

  const node: Record<string, any> = {
    id: body.id,
    type: type === 'v2ray' ? 'vmess' : type,
    name: body.name,
    rate: Number(body.rate ?? 1),
    host: body.host,
    port: body.port,
    // XBoard accepts string port/range values; coercing with Number() corrupts ranges.
    server_port: body.server_port,
    tags: body.tags || [],
    group_ids: body.group_id || body.group_ids || [],
    parent_id: body.parent_id || null,
    show: body.show ?? 1,
    protocol_settings: protocol,
  }

  // These fields exist in XBoard but are not exposed by the V2Board-era editor.
  ;[
    'route_ids',
    'machine_id',
    'enabled',
    'excludes',
    'ips',
    'rate_time_enable',
    'rate_time_ranges',
    'custom_outbounds',
    'custom_routes',
    'cert_config',
    'transfer_enable',
  ].forEach((field) => {
    if (body[field] !== undefined) node[field] = body[field]
  })

  return node
}

const fromXBNode = (node: any) => {
  const protocol = node.protocol_settings || {}
  return {
    ...node, type: node.type === 'vmess' ? 'v2ray' : node.type,
    group_id: node.group_ids || node.group_id || [], cipher: protocol.cipher,
    tls: protocol.tls, network: protocol.network, networkSettings: protocol.network_settings,
    tlsSettings: protocol.tls_settings ? {
      serverName: protocol.tls_settings.server_name,
      allowInsecure: protocol.tls_settings.allow_insecure,
    } : undefined,
    allow_insecure: Number(protocol.allow_insecure ?? protocol.tls_settings?.allow_insecure ?? 0),
    server_name: protocol.server_name ?? protocol.tls_settings?.server_name,
  }
}

export async function stat(options?: Record<string, any>) {
  return adminRequest<API.Admin.StatResult>('/stat/getOverride', {
    method: 'GET',
    ...(options || {}),
  })
}

export async function orderStat(options?: Record<string, any>) {
  const result = await adminRequest<any>('/stat/getOrder', { method: 'GET', ...(options || {}) })
  if (!result?.data?.list) return result
  const data = result.data.list.reduce((rows: any[], item: any) => rows.concat([
    { type: '收款金额', date: item.date, value: item.paid_total },
    { type: '收款笔数', date: item.date, value: item.paid_count },
    { type: '佣金金额', date: item.date, value: item.commission_total },
    { type: '佣金笔数', date: item.date, value: item.commission_count },
  ]), [])
  return { ...result, data } as API.Admin.OrderStatResult
}

export async function serverLastRank(options?: Record<string, any>) {
  const result = await adminRequest<any>('/stat/getServerLastRank', { method: 'GET', ...(options || {}) })
  if (!result?.data || !Array.isArray(result.data)) return result
  return {
    ...result,
    data: result.data.map((item: any) => ({
      ...item,
      server_id: Number(item.server_id ?? item.id ?? 0),
      server_type: item.server_type ?? item.type ?? '',
      server_name: item.server_name ?? item.name ?? item.server?.name ?? String(item.id ?? ''),
      total: item.total ?? item.value ?? (Number(item.u || 0) + Number(item.d || 0)),
    })),
  } as API.Admin.ServerLastRankResult
}

export async function configs(options?: Record<string, any>) {
  const result = await adminRequest<any>('/config/fetch', { method: 'GET', ...(options || {}) })
  if (!result?.data) return result
  const data = { ...result.data }
  data.site = { ...(data.site || {}), ...(data.safe || {}) }
  data.frontend = { ...(data.frontend || {}), frontend_admin_path: data.frontend?.frontend_admin_path ?? data.safe?.secure_path }
  return { ...result, data } as API.Admin.ConfigsResult
}

export async function plans(options?: Record<string, any>) {
  const result = await adminRequest<any>('/plan/fetch', { method: 'GET', ...(options || {}) })
  if (!result?.data) return result
  return { ...result, data: result.data.map((plan: any) => {
    const legacyPrices: Record<string, any> = {}
    Object.entries(legacyPlanPeriods).forEach(([legacy, period]) => { legacyPrices[legacy] = plan.prices?.[period] == null ? null : Math.round(Number(plan.prices[period]) * 100) })
    return {
      ...plan,
      ...legacyPrices,
      count: Number(plan.count ?? plan.users_count ?? 0),
    }
  }) } as API.Admin.PlansResult
}

export async function planUpdate(body: API.Admin.PlanUpdateParams, options?: Record<string, any>) {
  return adminRequest<API.Admin.PlanUpdateResult>('/plan/update', {
    method: 'POST',
    headers: {
      'Content-Type': apiContentType,
    },
    data: body,
    ...(options || {}),
  })
}

export async function planDrop(body: API.Admin.PlanDropParams, options?: Record<string, any>) {
  return adminRequest<API.Admin.PlanDropParams>('/plan/drop', {
    method: 'POST',
    headers: {
      'Content-Type': apiContentType,
    },
    data: body,
    ...(options || {}),
  })
}

export async function planSort(body: API.Admin.PlanSortParams, options?: Record<string, any>) {
  const ids = (body as any).plan_ids || (body as any).ids || []
  return adminRequest<API.Admin.PlanSortResult>('/plan/sort', {
    method: 'POST', headers: { 'Content-Type': apiContentType }, data: { ids }, ...(options || {}),
  })
}

export async function planSave(body: Partial<API.Admin.PlanSaveParams>, options?: Record<string, any>) {
  const data: Record<string, any> = { ...(body as any), prices: { ...((body as any).prices || {}) } }
  Object.entries(legacyPlanPeriods).forEach(([legacy, period]) => {
    const value = data[legacy]
    if (value !== undefined && value !== null && value !== '') data.prices[period] = Number(value) / 100
    delete data[legacy]
  })
  return adminRequest<API.Admin.PlanSaveResult>('/plan/save', {
    method: 'POST', headers: { 'Content-Type': apiContentType }, data, ...(options || {}),
  })
}

export async function configSave(body: API.Admin.ConfigSaveParams, options?: Record<string, any>) {
  return adminRequest<API.Admin.ConfigSaveResult>('/config/save', {
    method: 'POST',
    headers: {
      'Content-Type': apiContentType,
    },
    data: body,
    ...(options || {}),
  })
}

export async function themeTemplates(options?: Record<string, any>) {
  return adminRequest<API.Admin.ThemeTemplatesResult>('/config/getThemeTemplate', {
    method: 'GET',
    ...(options || {}),
  })
}

export async function emailTemplates(options?: Record<string, any>) {
  return adminRequest<API.Admin.EmailTemplatesResult>('/config/getEmailTemplate', {
    method: 'GET',
    ...(options || {}),
  })
}

export async function setTelegramWebhook(
  body: API.Admin.SetTelegramWeboohookParams,
  options?: Record<string, any>,
) {
  return adminRequest<API.Admin.SetTelegramWeboohookResult>('/config/setTelegramWebhook', {
    method: 'POST',
    headers: {
      'Content-Type': apiContentType,
    },
    data: body,
    ...(options || {}),
  })
}

export async function payments(options?: Record<string, any>) {
  return adminRequest<API.Admin.PaymentsResult>('/payment/fetch', {
    method: 'GET',
    ...(options || {}),
  })
}

export async function paymentDrop(
  body: API.Admin.PaymentDropParams,
  options?: Record<string, any>,
) {
  return adminRequest<API.Admin.PaymentDropResult>('/payment/drop', {
    method: 'POST',
    headers: {
      'Content-Type': apiContentType,
    },
    data: body,
    ...(options || {}),
  })
}

export async function paymentMethods(options?: Record<string, any>) {
  return adminRequest<API.Admin.PaymentMethodsResult>('/payment/getPaymentMethods', {
    method: 'GET',
    ...(options || {}),
  })
}

export async function paymentForm(
  body: API.Admin.PaymentFormParams,
  options?: Record<string, any>,
) {
  return adminRequest<API.Admin.PaymentFormResult>('/payment/getPaymentForm', {
    method: 'POST',
    headers: {
      'Content-Type': apiContentType,
    },
    data: body,
    ...(options || {}),
  })
}

export async function paymentSave(
  body: API.Admin.PaymentSaveParams,
  options?: Record<string, any>,
) {
  return adminRequest<API.Admin.PaymentSaveResult>('/payment/save', {
    method: 'POST',
    headers: {
      'Content-Type': apiContentType,
    },
    data: body,
    ...(options || {}),
  })
}

export async function groups(options?: Record<string, any>) {
  return adminRequest<API.Admin.GroupsResult>('/server/group/fetch', {
    method: 'GET',
    ...(options || {}),
  })
}

export async function nodes(options?: Record<string, any>) {
  const result = await adminRequest<any>('/server/manage/getNodes', { method: 'GET', ...(options || {}) })
  if (!result?.data) return result
  return { ...result, data: result.data.map(fromXBNode) } as API.Admin.NodesResult
}

export async function nodeUpdate(_type: string, body: API.Admin.NodeUpdateParams, options?: Record<string, any>) {
  return adminRequest<API.Admin.NodeUpdateResult>('/server/manage/update', {
    method: 'POST', headers: { 'Content-Type': apiContentType }, data: body, ...(options || {}),
  })
}

export async function nodeDrop(_type: string, body: API.Admin.NodeDropParams, options?: Record<string, any>) {
  return adminRequest<API.Admin.NodeDropResult>('/server/manage/drop', {
    method: 'POST', headers: { 'Content-Type': apiContentType }, data: body, ...(options || {}),
  })
}

export async function nodeCopy(_type: string, body: API.Admin.NodeCopyParams, options?: Record<string, any>) {
  return adminRequest<API.Admin.NodeCopyResult>('/server/manage/copy', {
    method: 'POST', headers: { 'Content-Type': apiContentType }, data: body, ...(options || {}),
  })
}

export async function nodeSort(body: API.Admin.NodeSortParams, options?: Record<string, any>) {
  const sorts = ((body as any).sorts || []).map((item: any, index: number) => ({ id: Number(item.value), order: index + 1 }))
  return adminRequest<API.Admin.NodeSortResult>('/server/manage/sort', {
    method: 'POST', headers: { 'Content-Type': apiContentType }, data: sorts, ...(options || {}),
  })
}

export async function groupSave(body: API.Admin.GroupSaveParams, options?: Record<string, any>) {
  return adminRequest<API.Admin.GroupSaveResult>('/server/group/save', {
    method: 'POST',
    headers: {
      'Content-Type': apiContentType,
    },
    data: body,
    ...(options || {}),
  })
}

export async function groupDrop(body: API.Admin.GroupDropParams, options?: Record<string, any>) {
  return adminRequest<API.Admin.GroupDropResult>('/server/group/drop', {
    method: 'POST',
    headers: {
      'Content-Type': apiContentType,
    },
    data: body,
    ...(options || {}),
  })
}

export async function shodowsocksNodeSave(body: Partial<API.Admin.ShadowsocksNodeSaveParams>, options?: Record<string, any>) {
  return adminRequest<API.Admin.ShadowsocksNodeSaveResult>('/server/manage/save', {
    method: 'POST', headers: { 'Content-Type': apiContentType }, data: toXBNode(body as any, 'shadowsocks'), ...(options || {}),
  })
}

export async function trojanNodeSave(body: Partial<API.Admin.TrojanNodeSaveParams>, options?: Record<string, any>) {
  return adminRequest<API.Admin.TrojanNodeSaveResult>('/server/manage/save', {
    method: 'POST', headers: { 'Content-Type': apiContentType }, data: toXBNode(body as any, 'trojan'), ...(options || {}),
  })
}

export async function V2rayNodeSave(body: Partial<API.Admin.V2rayNodeSaveParams>, options?: Record<string, any>) {
  return adminRequest<API.Admin.V2rayNodeSaveResult>('/server/manage/save', {
    method: 'POST', headers: { 'Content-Type': apiContentType }, data: toXBNode(body as any, 'v2ray'), ...(options || {}),
  })
}

export async function notices(options?: Record<string, any>) {
  return adminRequest<API.Admin.NoticesResult>('/notice/fetch', {
    method: 'GET',
    ...(options || {}),
  })
}

export async function noticeSave(body: API.Admin.NoticeSaveParams, options?: Record<string, any>) {
  return adminRequest<API.Admin.NoticeSaveResult>('/notice/save', {
    method: 'POST',
    headers: {
      'Content-Type': apiContentType,
    },
    data: body,
    ...(options || {}),
  })
}

export async function noticeDrop(body: API.Admin.NoticeDropParams, options?: Record<string, any>) {
  return adminRequest<API.Admin.NoticeDropResult>('/notice/drop', {
    method: 'POST',
    headers: {
      'Content-Type': apiContentType,
    },
    data: body,
    ...(options || {}),
  })
}

export async function knowledges(options?: Record<string, any>) {
  return adminRequest<any>('/knowledge/fetch', {
    method: 'GET',
    ...(options || {}),
  })
}

export async function knowledgeDetail(params: { id: number }, options?: Record<string, any>) {
  return adminRequest<any>('/knowledge/fetch', {
    method: 'GET', params, ...(options || {}),
  })
}

export async function knowledgeSort(body: API.Admin.KnowledgeSortParams, options?: Record<string, any>) {
  return adminRequest<API.Admin.KnowledgeSortResult>('/knowledge/sort', {
    method: 'POST', headers: { 'Content-Type': apiContentType },
    data: { ids: (body as any).knowledge_ids || (body as any).ids || [] }, ...(options || {}),
  })
}

export async function knowledgeShow(
  body: API.Admin.KnowledgeShowParams,
  options?: Record<string, any>,
) {
  return adminRequest<API.Admin.KnowledgeShowResult>('/knowledge/show', {
    method: 'POST',
    headers: {
      'Content-Type': apiContentType,
    },
    data: body,
    ...(options || {}),
  })
}

export async function knowledgeSave(
  body: API.Admin.KnowledgeSaveParams,
  options?: Record<string, any>,
) {
  return adminRequest<API.Admin.KnowledgeSaveResult>('/knowledge/save', {
    method: 'POST',
    headers: {
      'Content-Type': apiContentType,
    },
    data: body,
    ...(options || {}),
  })
}

export async function knowledgeDrop(
  body: API.Admin.KnowledgeDropParams,
  options?: Record<string, any>,
) {
  return adminRequest<API.Admin.KnowledgeDropResult>('/knowledge/drop', {
    method: 'POST',
    headers: {
      'Content-Type': apiContentType,
    },
    data: body,
    ...(options || {}),
  })
}

export async function tickets(params: API.Admin.TicketsParams, options?: Record<string, any>) {
  return adminRequest<API.Admin.TicketsResult>('/ticket/fetch', {
    method: 'GET', params: { ...params, filter: toXBSimpleFilters((params as any).filter) }, ...(options || {}),
  })
}

export async function ticketClose(
  body: API.Admin.TicketCloseParams,
  options?: Record<string, any>,
) {
  return adminRequest<API.Admin.TicketCloseResult>('/ticket/close', {
    method: 'POST',
    headers: {
      'Content-Type': apiContentType,
    },
    data: body,
    ...(options || {}),
  })
}

export async function ticket(params: API.Admin.TicketParams, options?: Record<string, any>) {
  const result = await adminRequest<any>('/ticket/fetch', { method: 'GET', params: { ...params }, ...(options || {}) })
  if (!result?.data?.messages) return result
  return {
    ...result,
    data: {
      ...result.data,
      message: result.data.messages.map((item: any) => ({
        ...item, is_me: Number(item.user_id) !== Number(result.data.user_id),
      })),
    },
  } as API.Admin.TicketResult
}

export async function ticketReply(
  body: API.Admin.TicketReplyParams,
  options?: Record<string, any>,
) {
  return adminRequest<API.Admin.TicketReplyResult>('/ticket/reply', {
    method: 'POST',
    headers: {
      'Content-Type': apiContentType,
    },
    data: body,
    ...(options || {}),
  })
}

export async function userInfo(params: API.Admin.UserInfoParams, options?: Record<string, any>) {
  return adminRequest<API.Admin.UserInfoResult>('/user/getUserInfoById', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

export async function users(params: API.Admin.UsersParams, options?: Record<string, any>) {
  const query: any = { ...params, filter: toXBFilters((params as any).filter) }
  if ((params as any).sort) query.sort = [{ id: (params as any).sort, desc: (params as any).sort_type === 'DESC' }]
  delete query.sort_type
  const result = await adminRequest<any>('/user/fetch', {
    method: 'GET', params: query, paramsSerializer: (urlParams: Record<string, any>) => stringify(urlParams, {}), ...(options || {}),
  })
  if (!result?.data) return result
  return { ...result, data: result.data.map((item: any) => ({
    ...item,
    balance: Number(item.balance || 0) * 100,
    commission_balance: Number(item.commission_balance || 0) * 100,
    plan_name: item.plan_name ?? item.plan?.name,
  })) } as API.Admin.UsersResult
}

export async function userDumpCSV(body: API.Admin.UserDumpCSVParams, options?: Record<string, any>) {
  const filter = (body as any).filter
  if (filter !== undefined && (!Array.isArray(filter) || filter.length === 0)) {
    throw new Error('筛选导出必须提供非空筛选条件')
  }
  return adminRequest('/user/dumpCSV', {
    method: 'POST', responseType: 'blob', parseResponse: true,
    data: { ...(body as any), scope: filter === undefined ? 'all' : 'filtered', filter: toXBFilters(filter) }, ...(options || {}),
  })
}

export async function userSendMail(body: API.Admin.UserSendMailParams, options?: Record<string, any>) {
  const filter = (body as any).filter
  if (filter !== undefined && (!Array.isArray(filter) || filter.length === 0)) {
    throw new Error('筛选发送必须提供非空筛选条件')
  }
  return adminRequest<API.Admin.UserSendMailResult>('/user/sendMail', {
    method: 'POST', headers: { 'Content-Type': apiContentType },
    data: { ...(body as any), scope: filter === undefined ? 'all' : 'filtered', filter: toXBFilters(filter) }, ...(options || {}),
  })
}

export async function userGenerate(
  body: API.Admin.UserGenerateParams,
  options?: Record<string, any>,
) {
  return adminRequest<API.Admin.UserGenerateResult>('/user/generate', {
    method: 'POST',
    headers: {
      'Content-Type': apiContentType,
    },
    data: body,
    ...(options || {}),
  })
}

export async function userBatchBan(body: API.Admin.UserBatchBanParams, options?: Record<string, any>) {
  if (!Array.isArray(body.filter) || body.filter.length === 0) {
    throw new Error('请先设置非空筛选条件，避免误封全部用户')
  }
  return adminRequest<API.Admin.UserBatchBanResult>('/user/ban', {
    method: 'POST', headers: { 'Content-Type': apiContentType },
    data: { ...(body as any), scope: 'filtered', filter: toXBFilters((body as any).filter) }, ...(options || {}),
  })
}

export async function userUpdate(body: API.Admin.UserUpdateParams, options?: Record<string, any>) {
  const payload: any = { ...(body as any) }
  if (payload.balance !== undefined) payload.balance = Number(payload.balance) / 100
  if (payload.commission_balance !== undefined) payload.commission_balance = Number(payload.commission_balance) / 100
  return adminRequest<API.Admin.UserUpdateResult>('/user/update', {
    method: 'POST', headers: { 'Content-Type': apiContentType }, data: payload, ...(options || {}),
  })
}

export async function userResetSecret(
  body: API.Admin.UserResetSecertParams,
  options?: Record<string, any>,
) {
  return adminRequest<API.Admin.UserUpdateResult>('/user/resetSecret', {
    method: 'POST',
    headers: {
      'Content-Type': apiContentType,
    },
    data: body,
    ...(options || {}),
  })
}

export async function orderAssign(body: API.Admin.OrderAssignParams, options?: Record<string, any>) {
  // Newxb validates legacy period keys (month_price, year_price, etc.) before
  // PlanService converts them to canonical storage values.
  const period = (body as any).period ?? (body as any).cycle
  return adminRequest<API.Admin.OrderAssignResult>('/order/assign', {
    method: 'POST', headers: { 'Content-Type': apiContentType },
    data: { ...(body as any), period }, ...(options || {}),
  })
}

export async function coupons(params: API.Admin.CouponsParams, options?: Record<string, any>) {
  return adminRequest<API.Admin.CouponsResult>('/coupon/fetch', {
    method: 'GET', params: { ...params, filter: toXBSimpleFilters((params as any).filter) },
    paramsSerializer: (urlParams: Record<string, any>) => stringify(urlParams, {}), ...(options || {}),
  })
}

export async function couponDrop(body: API.Admin.CouponDropParams, options?: Record<string, any>) {
  return adminRequest<API.Admin.CouponDropResult>('/coupon/drop', {
    method: 'POST',
    headers: {
      'Content-Type': apiContentType,
    },
    data: body,
    ...(options || {}),
  })
}

export async function couponGenerate(body: Partial<API.Admin.CouponGenerateParams>, options?: Record<string, any>) {
  const data: any = { ...(body as any), started_at: (body as any).started_at ?? (body as any).startd_at }
  delete data.startd_at
  return adminRequest<API.Admin.CouponGenerateResult>('/coupon/generate', {
    method: 'POST', headers: { 'Content-Type': apiContentType }, data, ...(options || {}),
  })
}

export async function orders(params: API.Admin.OrdersParams, options?: Record<string, any>) {
  const result = await adminRequest<any>('/order/fetch', {
    method: 'GET', params: { ...params, filter: toXBFilters((params as any).filter) },
    paramsSerializer: (urlParams: Record<string, any>) => stringify(urlParams, {}), ...(options || {}),
  })
  if (!result?.data) return result
  return { ...result, data: result.data.map((item: any) => ({ ...item, cycle: item.period ?? item.cycle })) } as API.Admin.OrdersResult
}

export async function orderPaid(body: API.Admin.OrderPaidParams, options?: Record<string, any>) {
  return adminRequest<API.Admin.OrderPaidResult>('/order/paid', {
    method: 'POST',
    headers: {
      'Content-Type': apiContentType,
    },
    data: body,
    ...(options || {}),
  })
}

export async function orderCancel(
  body: API.Admin.OrderCancelParams,
  options?: Record<string, any>,
) {
  return adminRequest<API.Admin.OrderCancelResult>('/order/cancel', {
    method: 'POST',
    headers: {
      'Content-Type': apiContentType,
    },
    data: body,
    ...(options || {}),
  })
}

export async function orderUpdate(
  body: API.Admin.OrderUpdateParams,
  options?: Record<string, any>,
) {
  return adminRequest<API.Admin.OrderUpdateResult>('/order/update', {
    method: 'POST',
    headers: {
      'Content-Type': apiContentType,
    },
    data: body,
    ...(options || {}),
  })
}
