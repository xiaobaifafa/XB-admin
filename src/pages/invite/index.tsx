import React, { useState } from 'react'
import { Alert, Button, Card, Input, Table, Space, message } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import { xbInviteStats } from '@/services/xboard'

const InvitePage: React.FC = () => {
  const [rows, setRows] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [keyword, setKeyword] = useState('')
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(1)
  const refresh = async (page = 1) => {
    setLoading(true)
    try {
      const result: any = await xbInviteStats({ page, page_size: 20, keyword })
      setRows(result?.data || [])
      setTotal(Number(result?.total || 0))
      setCurrent(page)
    } catch (error: any) {
      message.error(error?.message || '邀请统计加载失败')
    } finally {
      setLoading(false)
    }
  }

  const filtered = rows.filter((row) =>
    !keyword || String(row.user_id).includes(keyword) || String(row.email).toLowerCase().includes(keyword.toLowerCase()))
  return <div className="p-0 p-lg-4">
    <Card title="邀请记录统计" extra={<Space><Input placeholder="搜索邀请人 ID / 邮箱" value={keyword} onChange={e => setKeyword(e.target.value)} allowClear /><Button icon={<ReloadOutlined />} onClick={() => refresh(1)} loading={loading}>统计 / 查询</Button></Space>}>
      <Alert style={{ marginBottom: 12 }} type="info" showIcon message="邀请码生成与邀请转化统计" description="生成邀请码数量来自 XBoard 邀请码记录；邀请人数按 invite_user_id 关系统计；付费人数按被邀请用户至少存在一笔非未支付、非已取消订单统计。" />
      <Table rowKey="user_id" loading={loading} dataSource={filtered} pagination={{ current, pageSize: 20, total, onChange: refresh }} scroll={{ x: true }} columns={[
        { title: '邀请人 ID', dataIndex: 'inviter_id' },
        { title: '邀请人邮箱', dataIndex: 'email' },
        { title: '生成邀请码数', dataIndex: 'invite_codes_count', sorter: (a: any, b: any) => a.invite_codes_count - b.invite_codes_count },
        { title: '已使用邀请码数', dataIndex: 'used_codes_count' },
        { title: '邀请用户数', dataIndex: 'invite_count', sorter: (a: any, b: any) => a.invite_count - b.invite_count },
        { title: '付费用户数', dataIndex: 'paid_count', sorter: (a: any, b: any) => a.paid_count - b.paid_count },
        { title: '未付费用户数', dataIndex: 'unpaid_count' },
        { title: '付费转化率', dataIndex: 'paid_rate', render: (v: any) => `${v}%` },
      ]} />
    </Card>
  </div>
}
export default InvitePage
