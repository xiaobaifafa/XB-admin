import React, { useEffect, useState } from 'react'
import {
  Alert, Button, Card, Col, Descriptions, Divider, Input, Modal, Popconfirm, Row,
  Select, Space, Statistic, Table, Tabs, Tag, Upload, message,
} from 'antd'
import { PlusOutlined, ReloadOutlined, EditOutlined, DeleteOutlined, UploadOutlined } from '@ant-design/icons'
import {
  xbMachineList, xbMachineSave, xbMachineDrop, xbMachineResetToken, xbMachineToken,
  xbMachineInstall, xbMachineNodes, xbMachineHistory, xbRoutes, xbRouteSave, xbRouteDrop,
  xbGiftTypes, xbGiftTemplates, xbGiftTemplateCreate, xbGiftTemplateUpdate, xbGiftTemplateDelete,
  xbGiftGenerate, xbGiftCodes, xbGiftToggleCode, xbGiftUpdateCode, xbGiftDeleteCode,
  xbGiftUsages, xbGiftStats, xbGiftExportCodes, xbPlugins, xbPluginTypes, xbPluginAction, xbPluginConfig,
  xbPluginSaveConfig, xbPluginUpload, xbTrafficLogs, xbTrafficStats, xbTrafficResetUser,
  xbSystemStatus, xbQueueStats, xbQueueWorkload, xbQueueMasters, xbFailedJobs, xbAuditLogs,
  xbMailTemplates, xbMailTemplate, xbMailTemplateSave, xbMailTemplateReset, xbMailTemplateTest,
  xbThemes, xbThemeConfig, xbThemeSaveConfig, xbThemeDelete, xbThemeUpload,
  xbNodesRaw, xbNodeBatchDelete, xbNodeBatchUpdate, xbNodeBatchResetTraffic, xbNodeResetTraffic, xbNodeGenerateEchKey, xbTrafficUserHistory,
  xbStatSummary, xbTrafficRank, xbServerYesterdayRank, xbStatRecords, xbUserTrafficStats,
} from '@/services/xboard'

const { TextArea } = Input
const parseRows = (result: any): any[] => {
  if (Array.isArray(result)) return result
  if (Array.isArray(result?.masters)) return result.masters
  const data = result?.data
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.data)) return data.data
  if (Array.isArray(data?.items)) return data.items
  if (Array.isArray(data?.masters)) return data.masters
  return []
}
const showJson = (value: any) => JSON.stringify(value ?? {}, null, 2)
const prettyTime = (value: any) => {
  if (!value) return '-'
  const date = typeof value === 'number' ? new Date(value * 1000) : new Date(value)
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString()
}

type JsonTableProps = {
  title: string
  load: (page?: number) => Promise<any>
  serverPaginated?: boolean
  save: (data: any) => Promise<any>
  remove?: (row: any) => Promise<any>
  columns: string[]
  createValue?: Record<string, any>
  extraActions?: (row: any, refresh: () => void) => React.ReactNode
}
const JsonTable: React.FC<JsonTableProps> = ({ title, load, save, remove, columns, createValue, extraActions, serverPaginated = false }) => {
  const [rows, setRows] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [visible, setVisible] = useState(false)
  const [editor, setEditor] = useState('{}')
  const [editing, setEditing] = useState(false)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const refresh = async (nextPage = 1) => {
    setLoading(true)
    try {
      const result: any = await load(nextPage)
      const nextRows = parseRows(result)
      setRows(nextRows)
      setTotal(Number(result?.total ?? nextRows.length))
      setPage(nextPage)
    } catch (error: any) { message.error(error?.message || '加载失败') }
    finally { setLoading(false) }
  }
  useEffect(() => { refresh(1) }, [])
  const open = (row?: any) => {
    setEditing(Boolean(row))
    setEditor(showJson(row ?? createValue ?? {}))
    setVisible(true)
  }
  const submit = async () => {
    try {
      const value = JSON.parse(editor)
      await save(value)
      message.success('保存成功')
      setVisible(false)
      refresh()
    } catch (error: any) {
      message.error(error?.message || 'JSON 格式错误或保存失败')
    }
  }
  const tableColumns = columns.map((key) => ({
    title: key,
    dataIndex: key,
    key,
    ellipsis: true,
    render: (value: any) => typeof value === 'object' && value !== null ? <span title={showJson(value)}>{showJson(value).slice(0, 90)}</span> : String(value ?? '-'),
  }))
  tableColumns.push({
    title: '操作', dataIndex: '__actions', key: '__actions', ellipsis: false,
    render: (_: any, row: any) => <Space wrap>
      <Button size="small" icon={<EditOutlined />} onClick={() => open(row)}>编辑</Button>
      {extraActions?.(row, refresh)}
      {remove && <Popconfirm title="确认删除？" onConfirm={async () => { await remove(row); message.success('已删除'); refresh() }}>
        <Button size="small" danger icon={<DeleteOutlined />}>删除</Button>
      </Popconfirm>}
    </Space>,
  } as any)
  return <Card title={title} extra={<Space><Button icon={<ReloadOutlined />} onClick={() => refresh()}>刷新</Button><Button type="primary" icon={<PlusOutlined />} onClick={() => open()}>新增</Button></Space>}>
    <Table rowKey={(row) => row.id ?? row.code ?? row.name ?? JSON.stringify(row)} size="small" loading={loading} dataSource={rows} columns={tableColumns as any} scroll={{ x: true }} pagination={{ current: page, pageSize: 15, total: serverPaginated ? total : rows.length, showSizeChanger: false, onChange: (nextPage) => serverPaginated ? refresh(nextPage) : setPage(nextPage) }} />
    <Modal title={editing ? '编辑' : '新增'} open={visible} onCancel={() => setVisible(false)} onOk={submit} width={760} okText="保存">
      <Alert type="info" showIcon message="按 XBoard 接口字段编辑 JSON。未知字段请保留，避免覆盖后端配置。" style={{ marginBottom: 12 }} />
      <TextArea value={editor} onChange={(e) => setEditor(e.target.value)} rows={18} spellCheck={false} />
    </Modal>
  </Card>
}

const MachineTab: React.FC = () => {
  const [rows, setRows] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [editor, setEditor] = useState('{}')
  const [visible, setVisible] = useState(false)
  const [tokenText, setTokenText] = useState('')
  const [tokenVisible, setTokenVisible] = useState(false)
  const [detail, setDetail] = useState<any>()
  const refresh = async () => { setLoading(true); try { setRows(parseRows(await xbMachineList())) } finally { setLoading(false) } }
  useEffect(() => { refresh() }, [])
  const save = async () => { try { await xbMachineSave(JSON.parse(editor)); message.success('保存成功'); setVisible(false); refresh() } catch (e: any) { message.error(e?.message || 'JSON 格式错误') } }
  const cols: any[] = [
    { title: 'ID', dataIndex: 'id' }, { title: '名称', dataIndex: 'name' }, { title: '备注', dataIndex: 'notes' },
    { title: '关联节点', dataIndex: 'servers_count' }, { title: '状态', dataIndex: 'is_active', render: (v: any) => <Tag color={v ? 'green' : 'default'}>{v ? '启用' : '停用'}</Tag> },
    { title: '最近在线', dataIndex: 'last_seen_at', render: prettyTime },
    { title: '操作', render: (_: any, row: any) => <Space wrap>
      <Button size="small" onClick={() => { setEditor(showJson(row)); setVisible(true) }}>编辑</Button>
      <Button size="small" onClick={async () => { const r: any = await xbMachineInstall(row.id); setTokenText(r?.data?.command || showJson(r)); setTokenVisible(true) }}>安装命令</Button>
      <Button size="small" onClick={async () => { const r: any = await xbMachineToken(row.id); setTokenText(r?.data?.token || showJson(r)); setTokenVisible(true) }}>查看 Token</Button>
      <Button size="small" onClick={async () => { const r: any = await xbMachineResetToken(row.id); setTokenText(r?.data?.token || showJson(r)); setTokenVisible(true); refresh() }}>重置 Token</Button>
      <Button size="small" onClick={async () => { const [nodes, history] = await Promise.all([xbMachineNodes(row.id), xbMachineHistory(row.id)]); setDetail({ machine: row, nodes: nodes?.data, history: history?.data }); }}>节点/负载</Button>
      <Popconfirm title="删除机器并解除关联节点？" onConfirm={async () => { await xbMachineDrop(row.id); refresh() }}><Button size="small" danger>删除</Button></Popconfirm>
    </Space> },
  ]
  return <Card title="机器管理" extra={<Space><Button onClick={refresh} icon={<ReloadOutlined />}>刷新</Button><Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditor(showJson({ name: '', notes: '', is_active: true })); setVisible(true) }}>添加机器</Button></Space>}>
    <Table rowKey="id" loading={loading} dataSource={rows} columns={cols} scroll={{ x: true }} />
    <Modal title="机器配置 JSON" open={visible} onCancel={() => setVisible(false)} onOk={save} width={700}><TextArea rows={12} value={editor} onChange={e => setEditor(e.target.value)} /></Modal>
    <Modal title="机器信息" open={!!detail} onCancel={() => setDetail(undefined)} footer={null} width={760}>
      {detail && <><Descriptions bordered size="small" column={2}><Descriptions.Item label="机器">{detail.machine.name}</Descriptions.Item><Descriptions.Item label="节点数">{detail.nodes?.length ?? 0}</Descriptions.Item></Descriptions><h4>关联节点</h4><pre>{showJson(detail.nodes)}</pre><h4>最近 24 小时负载历史</h4><pre>{showJson(detail.history)}</pre></>}
    </Modal>
    <Modal title="敏感信息" open={tokenVisible} onCancel={() => setTokenVisible(false)} footer={<Button onClick={() => { navigator.clipboard?.writeText(tokenText); message.success('已复制') }}>复制</Button>}><TextArea rows={6} value={tokenText} readOnly /></Modal>
  </Card>
}

const GiftTab: React.FC = () => {
  const [codes, setCodes] = useState<any[]>([])
  const [usages, setUsages] = useState<any[]>([])
  const [stats, setStats] = useState<any>()
  const [types, setTypes] = useState<any>({})
  const [codeLoading, setCodeLoading] = useState(false)
  const [codeTotal, setCodeTotal] = useState(0)
  const [codePage, setCodePage] = useState(1)
  const [usageTotal, setUsageTotal] = useState(0)
  const [usagePage, setUsagePage] = useState(1)
  const [generateVisible, setGenerateVisible] = useState(false)
  const [codeEditorVisible, setCodeEditorVisible] = useState(false)
  const [codeEditor, setCodeEditor] = useState('{}')
  const [generateText, setGenerateText] = useState(showJson({ template_id: 1, count: 10, prefix: 'GC', max_usage: 1 }))
  const [filter, setFilter] = useState('')
  const [tab, setTab] = useState('templates')
  useEffect(() => { xbGiftTypes().then(r => setTypes(r?.data || {})); xbGiftStats().then(r => setStats(r?.data)) }, [])
  const refreshCodes = async (page = 1) => {
    setCodeLoading(true)
    try {
      const result: any = await xbGiftCodes({ page, per_page: 20, ...(filter ? { batch_id: filter } : {}) })
      setCodes(parseRows(result)); setCodeTotal(Number(result?.total || 0)); setCodePage(page)
    } finally { setCodeLoading(false) }
  }
  const refreshUsages = async (page = 1) => {
    const result: any = await xbGiftUsages({ page, per_page: 20 })
    setUsages(parseRows(result)); setUsageTotal(Number(result?.total || 0)); setUsagePage(page)
  }
  useEffect(() => { if (tab === 'codes') refreshCodes(); if (tab === 'usages') refreshUsages() }, [tab])
  const templates = <JsonTable title="礼品卡模板" load={(page) => xbGiftTemplates({ page, per_page: 15 })} serverPaginated columns={['id','name','type_name','status','codes_count','used_count','sort']} createValue={{ name: '', description: '', type: 1, status: true, conditions: {}, rewards: {}, limits: {}, special_config: {}, theme_color: '#1890ff', sort: 0 }} save={async (v) => v.id ? xbGiftTemplateUpdate(v) : xbGiftTemplateCreate(v)} remove={row => xbGiftTemplateDelete(row.id)} />
  return <Card title="礼品卡管理">
    <Alert type="info" message="礼品卡类型" description={showJson(types)} style={{marginBottom:12}} />
    <Row gutter={12} style={{ marginBottom: 16 }}>
      {Object.entries(stats?.total_stats || {}).map(([key, value]) => <Col xs={12} md={4} key={key}><Card size="small"><Statistic title={key} value={Number(value || 0)} /></Card></Col>)}
    </Row>
    <Tabs activeKey={tab} onChange={setTab}>
      <Tabs.TabPane tab="模板" key="templates">{templates}</Tabs.TabPane>
      <Tabs.TabPane tab="兑换码" key="codes">
        <Space style={{ marginBottom: 12 }}><Input placeholder="按批次号筛选" value={filter} onChange={e => setFilter(e.target.value)} /><Button onClick={() => refreshCodes(1)}>查询</Button><Button type="primary" onClick={() => setGenerateVisible(true)}>批量生成</Button></Space>
        <Table rowKey="id" loading={codeLoading} dataSource={codes} scroll={{ x: true }} columns={[
          { title:'ID',dataIndex:'id' },{ title:'兑换码',dataIndex:'code' },{ title:'模板',dataIndex:'template_name' },{ title:'批次',dataIndex:'batch_id' },{ title:'状态',dataIndex:'status_name' },{ title:'使用者',dataIndex:'user_email' },{ title:'使用次数',render:(_:any,r:any)=>`${r.usage_count}/${r.max_usage}` },{ title:'操作',render:(_:any,r:any)=><Space wrap>
            <Button size="small" onClick={()=>{setCodeEditor(showJson({id:r.id,expires_at:r.expires_at,max_usage:r.max_usage}));setCodeEditorVisible(true)}}>编辑</Button>
            <Popconfirm
              title="确认导出本批次兑换码？"
              description="导出文件包含可直接兑换奖励的密钥，请妥善保管，避免泄露。"
              onConfirm={async()=>{try{const blob:any=await xbGiftExportCodes(r.batch_id);const file=blob instanceof Blob?blob:new Blob([blob],{type:'text/plain'});const url=window.URL.createObjectURL(file);const link=document.createElement('a');link.href=url;link.download=`gift_cards_${r.batch_id}.txt`;link.click();window.setTimeout(()=>window.URL.revokeObjectURL(url),1000)}catch(e:any){message.error(e?.message||'导出失败')}}}
            >
              <Button size="small">导出批次</Button>
            </Popconfirm>
            {Number(r.status)===3 ? <Button size="small" onClick={async()=>{await xbGiftToggleCode(r.id,'enable');refreshCodes(codePage)}}>启用</Button> : Number(r.status)===0 ? <Button size="small" onClick={async()=>{await xbGiftToggleCode(r.id,'disable');refreshCodes(codePage)}}>禁用</Button> : null}
            <Popconfirm title="确认删除兑换码？" onConfirm={async()=>{await xbGiftDeleteCode(r.id);refreshCodes()}}><Button size="small" danger>删除</Button></Popconfirm>
          </Space> }
        ]} pagination={{current:codePage,pageSize:20,total:codeTotal,onChange:refreshCodes}} />
      </Tabs.TabPane>
      <Tabs.TabPane tab="使用记录" key="usages"><Table rowKey="id" dataSource={usages} scroll={{ x: true }} pagination={{current:usagePage,pageSize:20,total:usageTotal,onChange:refreshUsages}} columns={['id','code','template_name','user_email','invite_user_email','rewards_given','invite_rewards','created_at'].map(k=>({title:k,dataIndex:k,render:(v:any)=>typeof v==='object'?showJson(v):String(v??'-')}))} /></Tabs.TabPane>
      <Tabs.TabPane tab="统计" key="stats"><pre>{showJson(stats)}</pre><Button onClick={async()=>setStats((await xbGiftStats())?.data)}>刷新统计</Button></Tabs.TabPane>
    </Tabs>
    <Modal title="编辑兑换码" open={codeEditorVisible} onCancel={()=>setCodeEditorVisible(false)} onOk={async()=>{try{await xbGiftUpdateCode(JSON.parse(codeEditor));message.success('兑换码已更新');setCodeEditorVisible(false);refreshCodes(codePage)}catch(e:any){message.error(e?.message||'JSON 格式错误或更新失败')}}} width={620}>
      <Alert type="info" message="可修改 expires_at（Unix 时间戳）和 max_usage。兑换码状态只能通过启用/禁用操作变更，不能直接覆盖已使用状态。" style={{marginBottom:12}} />
      <TextArea rows={8} value={codeEditor} onChange={e=>setCodeEditor(e.target.value)} />
    </Modal>
    <Modal title="批量生成兑换码" open={generateVisible} onCancel={()=>setGenerateVisible(false)} onOk={async()=>{try{const r=await xbGiftGenerate(JSON.parse(generateText));message.success(r?.data?.message||'生成成功');setGenerateVisible(false);setTab('codes');refreshCodes()}catch(e:any){message.error(e?.message||'生成失败')}}} width={650}><Alert type="warning" message="单次最多生成 10000 个兑换码，请确认模板 ID 和数量。" /><TextArea rows={10} value={generateText} onChange={e=>setGenerateText(e.target.value)} /></Modal>
  </Card>
}

const PluginTab: React.FC = () => {
  const [rows,setRows]=useState<any[]>([])
  const [loading,setLoading]=useState(false)
  const [pluginTypes,setPluginTypes]=useState<any[]>([])
  const [config,setConfig]=useState<any>()
  const [configText,setConfigText]=useState('{}')
  const [readme,setReadme]=useState('')
  const refresh=async()=>{setLoading(true);try{setRows(parseRows(await xbPlugins()))}finally{setLoading(false)}}
  useEffect(()=>{refresh();xbPluginTypes().then((result:any)=>setPluginTypes(parseRows(result)))},[])
  const action=async(a:string,code:string)=>{try{await xbPluginAction(a,code);message.success('操作成功');refresh()}catch(e:any){message.error(e?.message||'操作失败')}}
  return <Card title="插件管理" extra={<Space><Upload accept=".zip" showUploadList={false} beforeUpload={async file=>{try{await xbPluginUpload(file);message.success('上传成功');refresh()}catch(e:any){message.error('上传失败')}return false}}><Button icon={<UploadOutlined />}>上传插件 ZIP</Button></Upload><Button icon={<ReloadOutlined />} onClick={refresh}>刷新</Button></Space>}>
    <Alert type="warning" showIcon message="插件包会在服务器端执行代码" description="只上传和安装你已审查、信任的插件来源。不要安装来历不明的 ZIP 包。" style={{marginBottom:12}} />
    {pluginTypes.length > 0 && <Alert type="info" message="插件类型" description={showJson(pluginTypes)} style={{marginBottom:12}} />}
    <Table rowKey="code" loading={loading} dataSource={rows} scroll={{x:true}} columns={[
      {title:'插件',dataIndex:'name',render:(v:any,r:any)=><><b>{v}</b><div>{r.code}</div></>},{title:'版本',dataIndex:'version'},{title:'类型',dataIndex:'type'},{title:'作者',dataIndex:'author'},{title:'状态',render:(_:any,r:any)=><Space><Tag color={r.is_installed?'blue':'default'}>{r.is_installed?'已安装':'未安装'}</Tag>{r.is_enabled&&<Tag color="green">运行中</Tag>}{r.need_upgrade&&<Tag color="orange">可升级</Tag>}</Space>},{title:'操作',render:(_:any,r:any)=><Space wrap>
        {!r.is_installed&&<Button size="small" onClick={()=>action('install',r.code)}>安装</Button>}
        {r.is_installed&&!r.is_enabled&&<Button size="small" onClick={()=>action('enable',r.code)}>启用</Button>}
        {r.is_installed&&r.is_enabled&&<Button size="small" onClick={()=>action('disable',r.code)}>禁用</Button>}
        {r.is_installed&&<Button size="small" onClick={()=>action('upgrade',r.code)}>升级</Button>}
        <Button size="small" onClick={async()=>{try{const result:any=await xbPluginConfig(r.code);setReadme(r.readme||'');setConfig({code:r.code,config:result?.data||r.config});setConfigText(showJson(result?.data||r.config))}catch(e:any){message.error(e?.message||'读取插件配置失败')}}}>配置</Button>
        {r.can_be_deleted&&<Popconfirm title="确认删除插件？" onConfirm={()=>action('delete',r.code)}><Button danger size="small">删除</Button></Popconfirm>}
        {r.is_installed&&!r.is_enabled&&<Popconfirm title="确认卸载插件？" onConfirm={()=>action('uninstall',r.code)}><Button danger size="small">卸载</Button></Popconfirm>}
      </Space>}
    ]}/>
    <Modal title={config?.code ? `插件配置：${config.code}` : '插件配置'} open={!!config} onCancel={()=>setConfig(undefined)} onOk={async()=>{try{await xbPluginSaveConfig(config.code,JSON.parse(configText));message.success('配置已保存');setConfig(undefined)}catch(e:any){message.error(e?.message||'JSON 格式错误或保存失败')}}} width={760}>
      {readme&&<Alert type="info" message="插件说明" description={<pre style={{whiteSpace:'pre-wrap',maxHeight:180,overflow:'auto'}}>{readme}</pre>} />}
      <TextArea rows={16} value={configText} onChange={e=>setConfigText(e.target.value)} />
    </Modal>
  </Card>
}

const TrafficTab: React.FC = () => {
  const [rows,setRows]=useState<any[]>([])
  const [stats,setStats]=useState<any>()
  const [userId,setUserId]=useState('')
  const [reason,setReason]=useState('')
  const [loading,setLoading]=useState(false)
  const [total,setTotal]=useState(0)
  const [current,setCurrent]=useState(1)
  const [userHistory,setUserHistory]=useState<any>()
  const refresh=async(page=1)=>{setLoading(true);try{const [logs,stat]=await Promise.all([xbTrafficLogs({page,per_page:20}),xbTrafficStats()]);setRows(parseRows(logs));setTotal(Number(logs?.pagination?.total||0));setCurrent(page);setStats(stat?.data)}finally{setLoading(false)}}
  useEffect(()=>{refresh()},[])
  return <Card title="流量重置管理" extra={<Button icon={<ReloadOutlined />} onClick={() => refresh(1)}>刷新</Button>}>
    <Row gutter={12} style={{marginBottom:16}}>{Object.entries(stats||{}).map(([k,v])=><Col xs={12} md={6} key={k}><Card size="small"><Statistic title={k} value={Number(v||0)}/></Card></Col>)}</Row>
    <Space wrap style={{marginBottom:12}}><Input placeholder="用户 ID" value={userId} onChange={e=>setUserId(e.target.value)} style={{width:140}}/><Input placeholder="重置原因（可选）" value={reason} onChange={e=>setReason(e.target.value)} style={{width:240}}/><Popconfirm title={`确认重置用户 ${userId} 的流量？`} onConfirm={async()=>{if(!/^\d+$/.test(userId)){message.error('请输入有效用户 ID');return}try{await xbTrafficResetUser({user_id:Number(userId),reason});message.success('流量重置成功');refresh()}catch(e:any){message.error(e?.message||'重置失败')}}}><Button danger>手动重置用户流量</Button></Popconfirm></Space>
    <Table rowKey="id" loading={loading} dataSource={rows} scroll={{x:true}} pagination={{current,pageSize:20,total,onChange:refresh}} columns={[
      ...['id','user_id','user_email','reset_type_name','reset_time','old_traffic','new_traffic','trigger_source_name','metadata'].map(k=>({title:k,dataIndex:k,render:(v:any)=>typeof v==='object'?showJson(v):k.endsWith('_time')?prettyTime(v):String(v??'-')})),
      {title:'操作',render:(_:any,r:any)=><Button size="small" onClick={async()=>{try{setUserHistory((await xbTrafficUserHistory(Number(r.user_id)))?.data)}catch(e:any){message.error(e?.message||'读取用户历史失败')}}}>用户历史</Button>}
    ]}/>
    <Modal title="用户流量重置历史" open={!!userHistory} onCancel={()=>setUserHistory(undefined)} footer={null} width={700}><pre style={{whiteSpace:'pre-wrap'}}>{showJson(userHistory)}</pre></Modal>
  </Card>
}

const SystemTab: React.FC = () => {
  const [status,setStatus]=useState<any>()
  const [queue,setQueue]=useState<any>()
  const [workload,setWorkload]=useState<any[]>([])
  const [audit,setAudit]=useState<any[]>([])
  const [failed,setFailed]=useState<any[]>([])
  const [masters,setMasters]=useState<any[]>([])
  const [auditTotal,setAuditTotal]=useState(0)
  const [failedTotal,setFailedTotal]=useState(0)
  const [auditPage,setAuditPage]=useState(1)
  const [failedPage,setFailedPage]=useState(1)
  const [loading,setLoading]=useState(false)
  const loadAudit=async(page:number)=>{
    const result:any=await xbAuditLogs({current:page,page_size:20})
    setAudit(parseRows(result));setAuditTotal(Number(result?.total||0));setAuditPage(page)
  }
  const loadFailed=async(page:number)=>{
    const result:any=await xbFailedJobs({current:page,page_size:20})
    setFailed(parseRows(result));setFailedTotal(Number(result?.total||0));setFailedPage(page)
  }
  const refresh=async()=>{
    setLoading(true)
    try{
      const [s,q,w,m]=await Promise.all([xbSystemStatus(),xbQueueStats(),xbQueueWorkload(),xbQueueMasters()])
      setStatus(s?.data);setQueue(q?.data);setWorkload(parseRows(w));setMasters(parseRows(m))
      await Promise.all([loadAudit(1),loadFailed(1)])
    }catch(error:any){message.error(error?.message||'系统状态加载失败')}
    finally{setLoading(false)}
  }
  useEffect(()=>{refresh()},[])
  return <Card title="系统状态与审计" extra={<Button icon={<ReloadOutlined />} onClick={refresh} loading={loading}>刷新</Button>}>
    <Row gutter={[12,12]} style={{marginBottom:16}}>
      <Col xs={12} md={6}><Card size="small"><Statistic title="计划任务" value={status?.schedule?'正常':'异常'} /></Card></Col>
      <Col xs={12} md={6}><Card size="small"><Statistic title="Horizon" value={status?.horizon?'正常':'异常'} /></Card></Col>
      <Col xs={12} md={6}><Card size="small"><Statistic title="失败任务" value={queue?.failedJobs??0}/></Card></Col>
      <Col xs={12} md={6}><Card size="small"><Statistic title="最近任务" value={queue?.recentJobs??0}/></Card></Col>
      <Col xs={12} md={6}><Card size="small"><Statistic title="每分钟处理任务" value={queue?.jobsPerMinute??0}/></Card></Col>
      <Col xs={12} md={6}><Card size="small"><Statistic title="进程数" value={queue?.processes??0}/></Card></Col>
      <Col xs={12} md={6}><Card size="small"><Statistic title="暂停 Supervisor" value={queue?.pausedMasters??0}/></Card></Col>
    </Row>
    <Tabs>
      <Tabs.TabPane tab="队列负载" key="workload"><Table rowKey={(r:any)=>r.name} dataSource={workload} columns={Object.keys(workload[0]||{}).map(k=>({title:k,dataIndex:k}))}/></Tabs.TabPane>
      <Tabs.TabPane tab="审计日志" key="audit"><Table rowKey="id" dataSource={audit} scroll={{x:true}} pagination={{current:auditPage,pageSize:20,total:auditTotal,onChange:loadAudit}} columns={['id','admin_id','action','uri','ip','created_at','request_data'].map(k=>({title:k,dataIndex:k,render:(v:any)=>typeof v==='object'?showJson(v):String(v??'-')}))}/></Tabs.TabPane>
      <Tabs.TabPane tab="失败任务" key="failed"><Table rowKey={(r:any)=>r.id||r.uuid} dataSource={failed} scroll={{x:true}} pagination={{current:failedPage,pageSize:20,total:failedTotal,onChange:loadFailed}} columns={Object.keys(failed[0]||{}).map(k=>({title:k,dataIndex:k,render:(v:any)=>typeof v==='object'?showJson(v):String(v??'-')}))}/></Tabs.TabPane>
      <Tabs.TabPane tab="Supervisor" key="masters"><Table rowKey={(r:any)=>r.name||r.pid} dataSource={masters} columns={Object.keys(masters[0]||{}).map(k=>({title:k,dataIndex:k,render:(v:any)=>typeof v==='object'?showJson(v):String(v??'-')}))}/></Tabs.TabPane>
      <Tabs.TabPane tab="队列统计" key="queue"><pre>{showJson(queue)}</pre></Tabs.TabPane>
    </Tabs>
  </Card>
}

const MailTab: React.FC = () => {
  const [rows,setRows]=useState<any[]>([])
  const [editor,setEditor]=useState<any>()
  const [text,setText]=useState('{}')
  const refresh=async()=>setRows(parseRows(await xbMailTemplates()))
  useEffect(()=>{refresh()},[])
  return <Card title="邮件模板管理" extra={<Button onClick={refresh}>刷新</Button>}>
    <Table rowKey="name" dataSource={rows} columns={[
      {title:'模板',dataIndex:'label'},{title:'标识',dataIndex:'name'},{title:'自定义',dataIndex:'customized',render:(v:any)=><Tag color={v?'blue':'default'}>{v?'已自定义':'默认模板'}</Tag>},{title:'主题',dataIndex:'subject'},{title:'更新时间',dataIndex:'updated_at',render:prettyTime},
      {title:'操作',render:(_:any,r:any)=><Space><Button size="small" onClick={async()=>{const result:any=await xbMailTemplate(r.name);setEditor(r.name);setText(showJson(result?.data||{}))}}>编辑</Button><Button size="small" onClick={async()=>{await xbMailTemplateTest({name:r.name});message.success('测试邮件已发送')}}>测试发送</Button><Popconfirm title="恢复系统默认模板？" onConfirm={async()=>{await xbMailTemplateReset(r.name);refresh()}}><Button size="small">重置默认</Button></Popconfirm></Space>}
    ]}/>
    <Modal title={`邮件模板：${editor||''}`} open={!!editor} onCancel={()=>setEditor(undefined)} onOk={async()=>{try{const value=JSON.parse(text);await xbMailTemplateSave({name:editor,subject:value.subject,content:value.content});message.success('保存成功');setEditor(undefined);refresh()}catch(e:any){message.error(e?.message||'JSON 格式错误或保存失败')}}} width={780}><Alert type="info" message="支持模板变量占位符，保存前请保留 required_vars 中要求的变量。" /><TextArea rows={18} value={text} onChange={e=>setText(e.target.value)}/></Modal>
  </Card>
}

const ThemeTab: React.FC = () => {
  const [themes,setThemes]=useState<any[]>([])
  const [active,setActive]=useState('')
  const [editor,setEditor]=useState<any>()
  const [text,setText]=useState('{}')
  const refresh=async()=>{const r:any=await xbThemes();const items=r?.data?.themes||{};setThemes(Array.isArray(items)?items:Object.entries(items).map(([name,config]:any)=>({...config,name})));setActive(r?.data?.active||'')}
  useEffect(()=>{refresh()},[])
  return <Card title="主题管理" extra={<Space><Upload accept=".zip" showUploadList={false} beforeUpload={async file=>{try{await xbThemeUpload(file);message.success('主题上传成功');refresh()}catch(e:any){message.error(e?.message||'上传失败')}return false}}><Button icon={<UploadOutlined />}>上传主题 ZIP</Button></Upload><Button onClick={refresh}>刷新</Button></Space>}>
    <Alert type="info" message={`当前启用主题：${active||'-'}。主题切换以 XBoard 后端当前暴露的接口为准。`} style={{marginBottom:12}}/>
    <Table rowKey={(r:any)=>r.name||r.code} dataSource={themes} columns={[
      {title:'主题',dataIndex:'name'},{title:'当前状态',render:(_:any,r:any)=>(r.name||r.code)===active?<Tag color="green">当前使用</Tag>:'-'},{title:'操作',render:(_:any,r:any)=><Space><Button size="small" onClick={async()=>{const name=r.name||r.code;const x:any=await xbThemeConfig(name);setEditor(name);setText(showJson(x?.data||{}))}}>配置</Button>{r.can_delete && <Popconfirm title="确认删除主题？" onConfirm={async()=>{await xbThemeDelete(r.name||r.code);refresh()}}><Button size="small" danger>删除</Button></Popconfirm>}</Space>}
    ]}/>
    <Modal title={`主题配置：${editor||''}`} open={!!editor} onCancel={()=>setEditor(undefined)} onOk={async()=>{try{await xbThemeSaveConfig(editor,JSON.parse(text));message.success('保存成功');setEditor(undefined)}catch(e:any){message.error(e?.message||'保存失败')}}} width={760}><TextArea rows={18} value={text} onChange={e=>setText(e.target.value)}/></Modal>
  </Card>
}




const StatisticsTab: React.FC = () => {
  const [summary,setSummary]=useState<any>()
  const [rank,setRank]=useState<any[]>([])
  const [yesterday,setYesterday]=useState<any[]>([])
  const [records,setRecords]=useState<any[]>([])
  const [userRows,setUserRows]=useState<any[]>([])
  const [rankType,setRankType]=useState<'node'|'user'>('node')
  const [userId,setUserId]=useState('')
  const [loading,setLoading]=useState(false)
  const refresh=async()=>{
    setLoading(true)
    try{
      const [s,r,y,rec]=await Promise.all([
        xbStatSummary(),
        xbTrafficRank({type:rankType,start_time:Math.floor(Date.now()/1000)-7*86400,end_time:Math.floor(Date.now()/1000)}),
        xbServerYesterdayRank(),
        xbStatRecords(),
      ])
      setSummary(s?.data||{})
      setRank(parseRows(r))
      setYesterday(parseRows(y))
      setRecords(parseRows(rec))
    }catch(e:any){message.error(e?.message||'统计加载失败')}
    finally{setLoading(false)}
  }
  useEffect(()=>{refresh()},[rankType])
  const loadUser=async()=>{
    if(!/^\d+$/.test(userId)){message.error('请输入有效用户 ID');return}
    try{const r:any=await xbUserTrafficStats({user_id:Number(userId),pageSize:50});setUserRows(parseRows(r))}catch(e:any){message.error(e?.message||'用户流量记录加载失败')}
  }
  const cards=['todayIncome','currentMonthIncome','lastMonthIncome','totalUsers','activeUsers','currentMonthNewUsers','onlineUsers','onlineDevices','onlineNodes','ticketPendingTotal','commissionPendingTotal']
  return <Card title="XBoard 统计中心" extra={<Button icon={<ReloadOutlined />} onClick={refresh} loading={loading}>刷新统计</Button>}>
    <Row gutter={[12,12]} style={{marginBottom:16}}>
      {cards.map(key=><Col xs={12} md={6} lg={4} key={key}><Card size="small"><Statistic title={key} value={Number(summary?.[key]||0)} /></Card></Col>)}
    </Row>
    <Descriptions bordered size="small" column={3} style={{marginBottom:16}}>
      <Descriptions.Item label="今日流量">{showJson(summary?.todayTraffic)}</Descriptions.Item>
      <Descriptions.Item label="本月流量">{showJson(summary?.monthTraffic)}</Descriptions.Item>
      <Descriptions.Item label="累计流量">{showJson(summary?.totalTraffic)}</Descriptions.Item>
    </Descriptions>
    <Tabs>
      <Tabs.TabPane tab="近 7 天流量排行" key="rank">
        <Space style={{marginBottom:12}}><Select value={rankType} onChange={setRankType} options={[{value:'node',label:'节点排行'},{value:'user',label:'用户排行'}]} /></Space>
        <Table rowKey={(r:any)=>r.id} dataSource={rank} columns={['id','name','value','previousValue','change','timestamp'].map(k=>({title:k,dataIndex:k,render:(v:any)=>String(v??'-')}))}/>
      </Tabs.TabPane>
      <Tabs.TabPane tab="昨日节点排行" key="yesterday">
        <Table rowKey={(r:any)=>r.id||r.server_id} dataSource={yesterday} columns={Object.keys(yesterday[0]||{}).map(k=>({title:k,dataIndex:k,render:(v:any)=>typeof v==='object'?showJson(v):String(v??'-')}))}/>
      </Tabs.TabPane>
      <Tabs.TabPane tab="统计记录" key="records"><pre>{showJson(records)}</pre></Tabs.TabPane>
      <Tabs.TabPane tab="用户流量明细" key="user">
        <Space style={{marginBottom:12}}><Input value={userId} onChange={e=>setUserId(e.target.value)} placeholder="用户 ID"/><Button onClick={loadUser}>查询</Button></Space>
        <Table rowKey={(r:any)=>r.id||r.record_at} dataSource={userRows} columns={Object.keys(userRows[0]||{}).map(k=>({title:k,dataIndex:k,render:(v:any)=>String(v??'-')}))}/>
      </Tabs.TabPane>
    </Tabs>
  </Card>
}

const NodeOperationsTab: React.FC = () => {
  const [rows, setRows] = useState<any[]>([])
  const [selected, setSelected] = useState<number[]>([])
  const [loading, setLoading] = useState(false)
  const [machineId, setMachineId] = useState('')
  const [publicName, setPublicName] = useState('ech.example.com')
  const [ech, setEch] = useState<any>()
  const refresh = async () => {
    setLoading(true)
    try { setRows(parseRows(await xbNodesRaw())) } finally { setLoading(false) }
  }
  useEffect(() => { refresh() }, [])
  const run = async (action: () => Promise<any>, success: string) => {
    if (!selected.length) { message.warning('请先选择节点'); return }
    try { await action(); message.success(success); setSelected([]); refresh() }
    catch (error: any) { message.error(error?.message || '操作失败') }
  }
  return <Card title="节点批量维护" extra={<Button icon={<ReloadOutlined />} onClick={refresh}>刷新节点</Button>}>
    <Alert type="info" showIcon message="XBoard 原生节点维护操作" description="可批量启停、显示/隐藏、关联机器、重置流量或删除节点。节点协议的完整配置请在节点列表的“XBoard 完整配置编辑”中修改。" style={{marginBottom:12}} />
    <Space wrap style={{marginBottom:12}}>
      <Button disabled={!selected.length} onClick={()=>run(()=>xbNodeBatchUpdate({ids:selected,enabled:true}),'已批量启用')}>批量启用</Button>
      <Button disabled={!selected.length} onClick={()=>run(()=>xbNodeBatchUpdate({ids:selected,enabled:false}),'已批量停用')}>批量停用</Button>
      <Button disabled={!selected.length} onClick={()=>run(()=>xbNodeBatchUpdate({ids:selected,show:1}),'已批量显示')}>批量显示</Button>
      <Button disabled={!selected.length} onClick={()=>run(()=>xbNodeBatchUpdate({ids:selected,show:0}),'已批量隐藏')}>批量隐藏</Button>
      <Input placeholder="机器 ID（0 表示解除关联）" value={machineId} onChange={e=>setMachineId(e.target.value)} style={{width:190}} />
      <Button disabled={!selected.length || !/^\d+$/.test(machineId)} onClick={()=>run(()=>xbNodeBatchUpdate({ids:selected,machine_id:Number(machineId)||null}),'机器关联已更新')}>批量关联机器</Button>
      <Popconfirm title={`确定重置所选 ${selected.length} 个节点的流量？`} onConfirm={()=>run(()=>xbNodeBatchResetTraffic(selected),'节点流量已重置')}><Button danger disabled={!selected.length}>批量重置流量</Button></Popconfirm>
      <Popconfirm title={`确定删除所选 ${selected.length} 个节点？此操作不可撤销。`} onConfirm={()=>run(()=>xbNodeBatchDelete(selected),'节点已批量删除')}><Button danger disabled={!selected.length}>批量删除</Button></Popconfirm>
    </Space>
    <Table rowKey="id" loading={loading} dataSource={rows} rowSelection={{selectedRowKeys:selected,onChange:(keys)=>setSelected(keys as number[])}} scroll={{x:true}} columns={[
      {title:'ID',dataIndex:'id'},{title:'协议',dataIndex:'type'},{title:'名称',dataIndex:'name'},{title:'地址',dataIndex:'host'},{title:'端口',dataIndex:'port'},{title:'机器 ID',dataIndex:'machine_id'},{title:'启用',dataIndex:'enabled',render:(v:any)=><Tag color={v?'green':'default'}>{v?'是':'否'}</Tag>},{title:'显示',dataIndex:'show',render:(v:any)=><Tag color={Number(v)?'blue':'default'}>{Number(v)?'是':'否'}</Tag>},{title:'权限组',dataIndex:'group_ids',render:(v:any)=>Array.isArray(v)?v.join(', '):String(v??'-')},
      {title:'操作',render:(_:any,row:any)=><Popconfirm title="确认重置该节点流量？" onConfirm={async()=>{try{await xbNodeResetTraffic(Number(row.id));message.success('节点流量已重置');refresh()}catch(e:any){message.error(e?.message||'重置失败')}}}><Button size="small" danger>重置流量</Button></Popconfirm>}
    ]} />
    <Divider />
    <h4>生成 ECH 密钥</h4>
    <Space wrap><Input value={publicName} onChange={e=>setPublicName(e.target.value)} placeholder="ECH public name" style={{width:260}}/><Button onClick={async()=>{try{setEch((await xbNodeGenerateEchKey(publicName))?.data)}catch(e:any){message.error(e?.message||'生成失败')}}}>生成 ECH Key</Button></Space>
    {ech&&<><pre style={{whiteSpace:'pre-wrap',marginTop:12}}>{showJson(ech)}</pre><Button onClick={()=>{navigator.clipboard?.writeText(showJson(ech));message.success('已复制')}}>复制密钥</Button></>}
  </Card>
}

const XBoardAdminPage: React.FC = () => (
  <div className="p-0 p-lg-4">
    <Alert type="info" showIcon message="XBoard 原生功能扩展" description="以下页面直接调用当前 Newxb 后端 AdminRoute 中的 XBoard 专属接口。复杂配置采用 JSON 编辑方式，保留后端字段，不会擅自简化配置结构。" style={{marginBottom:16}} />
    <Tabs defaultActiveKey="machines" destroyInactiveTabPane>
      <Tabs.TabPane tab="统计中心" key="statistics"><StatisticsTab /></Tabs.TabPane>
      <Tabs.TabPane tab="节点批量维护" key="node-ops"><NodeOperationsTab /></Tabs.TabPane>
      <Tabs.TabPane tab="机器管理" key="machines"><MachineTab /></Tabs.TabPane>
      <Tabs.TabPane tab="路由规则" key="routes"><JsonTable title="服务器路由规则" load={xbRoutes} save={xbRouteSave} remove={r=>xbRouteDrop(r.id)} columns={['id','remarks','action','action_value','match']} createValue={{remarks:'',match:[],action:'proxy',action_value:''}} /></Tabs.TabPane>
      <Tabs.TabPane tab="礼品卡" key="gift"><GiftTab /></Tabs.TabPane>
      <Tabs.TabPane tab="插件" key="plugins"><PluginTab /></Tabs.TabPane>
      <Tabs.TabPane tab="流量重置" key="traffic"><TrafficTab /></Tabs.TabPane>
      <Tabs.TabPane tab="系统审计" key="system"><SystemTab /></Tabs.TabPane>
      <Tabs.TabPane tab="邮件模板" key="mail"><MailTab /></Tabs.TabPane>
      <Tabs.TabPane tab="主题管理" key="themes"><ThemeTab /></Tabs.TabPane>
    </Tabs>
  </div>
)
export default XBoardAdminPage
