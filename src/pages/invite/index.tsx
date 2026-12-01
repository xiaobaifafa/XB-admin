import React, { useEffect, useState } from 'react'
import { Alert, Button, Card, Input, Table, Space, message } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import { xbInviteStats } from '@/services/xboard'

const InvitePage: React.FC = () => {
  const [rows, setRows] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [keyword, setKeyword] = useState('')
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(1)
  const [sortBy, setSortBy] = useState('invite_count')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const refresh = async (page = 1, nextSortBy = sortBy, nextSortOrder = sortOrder) => {
    setLoading(true)
    try {
      const result: any = await xbInviteStats({ page, page_size: 20, keyword, sort_by: nextSortBy, sort_order: nextSortOrder })
      setRows(result?.data || [])
      setTotal(Number(result?.total || 0))
      setCurrent(page)
    } catch (error: any) {
      message.error(error?.message || '邀请统计加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { refresh(1) }, [])
  return <div className="p-0 p-lg-4">
    <Card title="邀请记录统计" extra={<Space><Input placeholder="搜索邀请人 ID / 邮箱" value={keyword} onChange={e => setKeyword(e.target.value)} allowClear /><Button icon={<ReloadOutlined />} onClick={() => refresh(1)} loading={loading}>统计 / 查询</Button></Space>}>
      <Alert style={{ marginBottom: 12 }} type="info" showIcon message="邀请码生成与邀请转化统计" description="生成邀请码数量来自 XBoard 邀请码记录；邀请人数按 invite_user_id 关系统计；付费人数按被邀请用户至少存在一笔非未支付、非已取消订单统计。" />
      <Table rowKey="user_id" loading={loading} dataSource={rows} pagination={{ current, pageSize: 20, total }} onChange={(pagination, _filters, sorter: any) => {
        const activeSorter = Array.isArray(sorter) ? sorter[0] : sorter
        const field = activeSorter?.field
        const order = activeSorter?.order
        const sortableFields = ['invite_codes_count', 'invite_count', 'paid_count']
        const nextSortBy = field
          ? order && sortableFields.includes(field) ? field : 'invite_count'
          : sortBy
        const nextSortOrder = field ? (order === 'ascend' ? 'asc' : 'desc') : sortOrder
        setSortBy(nextSortBy)
        setSortOrder(nextSortOrder)
        refresh(pagination.current || 1, nextSortBy, nextSortOrder)
      }} scroll={{ x: true }} columns={[
        { title: '邀请人 ID', dataIndex: 'user_id' },
        { title: '邀请人邮箱', dataIndex: 'email' },
        { title: '生成邀请码数', dataIndex: 'invite_codes_count', sorter: true },
        { title: '已使用邀请码数', dataIndex: 'used_codes_count' },
        { title: '邀请用户数', dataIndex: 'invite_count', sorter: true, defaultSortOrder: 'descend' },
        { title: '付费用户数', dataIndex: 'paid_count', sorter: true },
        { title: '未付费用户数', dataIndex: 'unpaid_count' },
        { title: '付费转化率', dataIndex: 'paid_rate', render: (v: any) => `${v}%` },
      ]} />
    </Card>
  </div>
}
export default InvitePage
