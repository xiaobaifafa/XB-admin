import type { FC, ChangeEvent } from 'react'
import { useIntl } from 'umi'
import { Alert, Modal, Input, message, Select } from 'antd'
import { userSendMail } from '@/services'
import { useState, useEffect } from 'react'

const { Option } = Select
const { TextArea } = Input

export interface modalSendMailProps {
  visible: boolean
  onCancel: () => void
  onSubmitSuccess: () => void
  filter?: API.Admin.UserFilterItem[]
}

const ModalSendMail: FC<modalSendMailProps> = (props) => {
  const { visible, filter, onCancel, onSubmitSuccess } = props
  const [addressee, setAddressee] = useState(0)
  const [subject, setSubject] = useState('')
  const [content, setContent] = useState('')
  const [destroy, setDestroy] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const intl = useIntl()

  useEffect(() => {
    setAddressee(filter === undefined ? 0 : 1)
  }, [filter])

  const sendMail = async () => {
    if (submitting) return
    setSubmitting(true)
    try {
      const sendMailResult = await userSendMail({ filter, subject, content })
      if (sendMailResult === undefined) return
      message.success(intl.formatMessage({ id: 'module.user.action.send_email.message.success' }))
      setDestroy(true)
      onSubmitSuccess()
    } catch (error: any) {
      message.error(error?.message || '邮件发送失败')
      throw error
    } finally {
      setSubmitting(false)
    }
  }

  const submitHandler = () => {
    if (filter === undefined) {
      Modal.confirm({
        title: '再次确认：向全部用户发送邮件？',
        content: '此操作会向当前系统内全部用户发送邮件。请确认主题、正文和收件范围；邮件进入队列后无法批量撤回。',
        okText: '确认发送给全部用户',
        cancelText: '取消',
        onOk: sendMail,
      })
      return
    }
    void sendMail().catch(() => undefined)
  }
  return (
    <>
      <Modal
        title={intl.formatMessage({ id: 'module.user.action.send_email.modal.title' })}
        visible={visible}
        onOk={submitHandler}
        confirmLoading={submitting}
        onCancel={onCancel}
        destroyOnClose={destroy}
      >
        <Alert
          type={filter === undefined ? 'warning' : 'info'}
          showIcon
          message={filter === undefined ? '当前收件范围：全部用户' : '当前收件范围：符合筛选条件的用户'}
          description={filter === undefined ? '这将向所有用户发送邮件，请确认内容、收件范围和发送时间。' : '邮件只会发送给当前筛选结果，不会发送给其他用户。'}
          style={{ marginBottom: 16 }}
        />
        <div className="form-group">
          <label>{intl.formatMessage({ id: 'module.user.action.send_email.addressee' })}</label>
          <Select value={addressee} disabled={true} className="w-100">
            <Option value={0}>
              {intl.formatMessage({ id: 'module.user.action.send_email.addressee.option.all' })}
            </Option>
            <Option value={1}>
              {intl.formatMessage({ id: 'module.user.action.send_email.addressee.option.filter' })}
            </Option>
          </Select>
        </div>
        <div className="form-group">
          <label>{intl.formatMessage({ id: 'module.user.action.send_email.subject' })}</label>
          <Input
            placeholder={intl.formatMessage({
              id: 'module.user.action.send_email.subject.placeholder',
            })}
            onChange={(e: ChangeEvent<HTMLInputElement>) => {
              setSubject(e.target.value)
            }}
          />
        </div>
        <div className="form-group">
          <label>{intl.formatMessage({ id: 'module.user.action.send_email.content' })}</label>
          <TextArea
            rows={12}
            placeholder={intl.formatMessage({
              id: 'module.user.action.send_email.content.placeholder',
            })}
            onChange={(e: ChangeEvent<HTMLTextAreaElement>) => {
              setContent(e.target.value)
            }}
          />
        </div>
      </Modal>
    </>
  )
}

export default ModalSendMail
