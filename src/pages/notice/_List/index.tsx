import type { FC } from 'react'
import { Table, Divider, message, Switch } from 'antd'
import { useIntl, Link } from 'umi'
import React, { useState } from 'react'
import moment from 'moment'
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons'
import { noticeDrop } from '@/services'
import { xbNoticeShow, xbNoticeSort } from '@/services/xboard'
import ModalNotice from '../_Modal'

const { Column } = Table

export interface listProps {
  dataSource: API.Admin.NoticeItem[]
  onDropSuccess: () => void
  onEditSuccess: () => void
}

const List: FC<listProps> = (props) => {
  const { dataSource, onDropSuccess, onEditSuccess } = props
  const [modalNoticeVisible, setModalNoticeVisible] = useState(false)
  const [editNotice, setEditNotice] = useState<API.Admin.NoticeItem>()
  const intl = useIntl()

  const moveNotice = async (id: number, direction: -1 | 1) => {
    const current = dataSource.findIndex((item) => item.id === id)
    const next = current + direction
    if (current < 0 || next < 0 || next >= dataSource.length) return
    const ordered = [...dataSource]
    const [item] = ordered.splice(current, 1)
    ordered.splice(next, 0, item)
    try {
      await xbNoticeSort(ordered.map((notice) => notice.id))
      message.success('公告顺序已保存')
      onEditSuccess()
    } catch (error: any) {
      message.error(error?.message || '排序保存失败')
    }
  }

  const dropHandler = async (id: number) => {
    const noticeDropResult = await noticeDrop({ id })
    if (noticeDropResult === undefined) {
      return
    }
    message.success(
      intl.formatMessage({ id: 'module.notice.list.column.action.drop.message.success' }),
    )
    onDropSuccess()
  }

  return (
    <>
      <Table
        dataSource={dataSource}
        pagination={false}
        rowKey="id"
        scroll={{ x: true }}
        loading={dataSource === undefined}
      >
        <Column
          title={intl.formatMessage({ id: 'module.notice.list.column.id' })}
          dataIndex="id"
          key="id"
        />
        <Column
          title={intl.formatMessage({ id: 'module.notice.list.column.title' })}
          dataIndex="title"
          key="title"
        />
        <Column
          title="显示"
          dataIndex="show"
          key="show"
          render={(show: number, record: API.Admin.NoticeItem) => (
            <Switch checked={Boolean(show)} size="small" onChange={async () => {
              try { await xbNoticeShow(record.id); message.success('公告显示状态已更新'); onEditSuccess() }
              catch (error: any) { message.error(error?.message || '更新失败') }
            }} />
          )}
        />
        <Column
          title={intl.formatMessage({ id: 'module.notice.list.column.created_at' })}
          dataIndex="created_at"
          key="created_at"
          align="center"
          render={(created_at: number) => {
            return moment.unix(created_at).format('YYYY/MM/DD HH:MM')
          }}
        />
        <Column
          title={intl.formatMessage({ id: 'module.notice.list.column.action' })}
          key="action"
          render={(text, record: API.Admin.NoticeItem) => (
            <>
              <Link
                to=""
                onClick={(e: React.MouseEvent) => {
                  e.preventDefault()
                  setEditNotice(record)
                  setModalNoticeVisible(true)
                }}
              >
                {intl.formatMessage({ id: 'module.notice.list.column.action.edit' })}
              </Link>
              <Divider type="vertical" />
              <Link
                to=""
                onClick={(e: React.MouseEvent) => {
                  e.preventDefault()
                  dropHandler(record.id)
                }}
              >
                {intl.formatMessage({ id: 'module.notice.list.column.action.drop' })}
              </Link>
              <Divider type="vertical" />
              <Link to="" onClick={(e: React.MouseEvent) => { e.preventDefault(); moveNotice(record.id, -1) }}>
                <ArrowUpOutlined />
              </Link>
              <Divider type="vertical" />
              <Link to="" onClick={(e: React.MouseEvent) => { e.preventDefault(); moveNotice(record.id, 1) }}>
                <ArrowDownOutlined />
              </Link>
            </>
          )}
          align="right"
        />
      </Table>
      {editNotice !== undefined && (
        <ModalNotice
          onCancel={() => {
            setModalNoticeVisible(false)
          }}
          onSubmitSuccess={() => {
            setModalNoticeVisible(false)
            onEditSuccess()
          }}
          visible={modalNoticeVisible}
          defaultNotice={editNotice}
          key={editNotice.id}
        />
      )}
    </>
  )
}

export default List
