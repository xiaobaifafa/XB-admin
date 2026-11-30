import React, { useEffect, useState } from 'react'
import { Alert, Button, Card, Input, Table, Space, message } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import { xbInviteStats } from '@/services/xboard'

const InvitePage: React.FC = () => {
  const [rows, setRows] = useState<any[]>([])
  const [meta, setMeta] = useState<any>()
  const [loading, setLoading] = useState(false)
  const [keyword, setKeyword] = useState('')
  const refresh = async () => {
    setLoading(true)
    try {
      const result: any = await xbInviteStats()
      setRows(result?.data || [])
      setMeta(result?.meta)
    } catch (error: any) {
      message.error(error?.message || '邀请统计加载失败')
    } finally {
      setLoading(false)
    }
  }

  const filtered = rows.filter((row) =>
    !keyword || String(row.inviter_id).includes(keyword) || String(row.inviter_email).toLowerCase().includes(keyword.toLowerCase()))
  return <div className="p-0 p-lg-4">
    <Card title="邀请记录统计" extra={<Space><Input placeholder="搜索邀请人 ID / 邮箱" value={keyword} onChange={e => setKeyword(e.target.value)} allowClear /><Button icon={<ReloadOutlined />} onClick={refresh} loading={loading}>{meta ? '重新统计' : '开始统计'}</Button></Space>}>
      {!meta && <Alert style={{ marginBottom: 12 }} type="info" showIcon message="按需统计邀请数据" description="统计需要读取用户关系和被邀请用户的订单记录。数据量较大时可能需要一些时间；点击“开始统计”后才会发起请求。" />}
      {meta && <Alert style={{ marginBottom: 12 }} type={meta.complete ? 'success' : 'warning'} showIcon message={meta.complete ? `已统计全部 ${meta.total_users} 个用户` : `当前仅读取 ${meta.users_loaded} / ${meta.total_users} 个用户，数据可能不完整`} description="邀请人数按 XBoard 用户 invite_user_id 关系统计；付费人数按被邀请用户至少存在一笔非待支付、非已取消订单统计。" />}
      <Table rowKey="inviter_id" loading={loading} dataSource={filtered} pagination={{ pageSize: 20 }} scroll={{ x: true }} columns={[
        { title: '邀请人 ID', dataIndex: 'inviter_id' },
        { title: '邀请人邮箱', dataIndex: 'inviter_email' },
        { title: '邀请用户数', dataIndex: 'invite_count', sorter: (a: any, b: any) => a.invite_count - b.invite_count },
        { title: '付费用户数', dataIndex: 'paid_count', sorter: (a: any, b: any) => a.paid_count - b.paid_count },
        { title: '未付费用户数', dataIndex: 'unpaid_count' },
        { title: '付费转化率', dataIndex: 'paid_rate', render: (v: any) => `${v}%` },
      ]} />
    </Card>
  </div>
}
export default InvitePage
