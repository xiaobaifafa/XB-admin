import type { FC } from 'react'
import { useIntl } from 'umi'
import { Switch, Button, message } from 'antd'
import { xbConfigTestSendMail } from '@/services/xboard'
import { useRef, useState } from 'react'
import { useDebounceFn } from 'ahooks'

export interface formEmailProps {
  emailHost: string
  emailPort: string
  emailUsername: string
  emailPassword: string
  emailEncryption: string
  emailFromAddress: string
  remindMailEnable: boolean
  onChange: (data: Record<string, any>) => void
}

const FormEmail: FC<Partial<formEmailProps>> = (props) => {
  const {
    emailHost = '',
    emailPort = '',
    emailUsername = '',
    emailPassword = '',
    emailEncryption = '',
    emailFromAddress = '',
    remindMailEnable = false,
    onChange,
  } = props
  const [remindEnabled, setRemindEnabled] = useState(Boolean(remindMailEnable))
  const emailHostRef = useRef<HTMLInputElement>(null)
  const emailPortRef = useRef<HTMLInputElement>(null)
  const emailUsernameRef = useRef<HTMLInputElement>(null)
  const emailPasswordRef = useRef<HTMLInputElement>(null)
  const emailEncryptionRef = useRef<HTMLInputElement>(null)
  const emailFromAddressRef = useRef<HTMLInputElement>(null)

  const { run } = useDebounceFn((nextRemindEnabled?: boolean) => {
    onChange?.({
      email_host: emailHostRef.current?.value ?? emailHost,
      email_port: Number(emailPortRef.current?.value ?? emailPort),
      email_username: emailUsernameRef.current?.value ?? emailUsername,
      email_password: emailPasswordRef.current?.value ?? emailPassword,
      email_encryption: emailEncryptionRef.current?.value ?? emailEncryption,
      email_from_address: emailFromAddressRef.current?.value ?? emailFromAddress,
      remind_mail_enable: nextRemindEnabled ?? remindEnabled,
    })
  }, { wait: 800 })

  const intl = useIntl()
  return (
    <>
      <div className="block-content">
        <div className="row">
          <div className="col-lg-12">
            <div className="alert alert-warning" role="alert">
              <p className="mb-0">{intl.formatMessage({ id: 'module.config.system.email.warning' })}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="px-4 pb-3">
        <Button onClick={async () => {
          try {
            await xbConfigTestSendMail({})
            message.success('测试邮件已发送到当前管理员邮箱')
          } catch (error: any) {
            message.error(error?.message || '测试邮件发送失败')
          }
        }}>发送测试邮件到管理员邮箱</Button>
      </div>
      <div>
        <div className="row p-4 border-bottom">
          <div className="col-lg-6"><div className="font-weight-bold my-1">SMTP 主机</div></div>
          <div className="col-lg-6 text-right"><input type="text" className="form-control" defaultValue={emailHost} ref={emailHostRef} onChange={() => run()} /></div>
        </div>
        <div className="row p-4 border-bottom">
          <div className="col-lg-6"><div className="font-weight-bold my-1">SMTP 端口</div></div>
          <div className="col-lg-6 text-right"><input type="number" className="form-control" defaultValue={emailPort} ref={emailPortRef} onChange={() => run()} /></div>
        </div>
        <div className="row p-4 border-bottom">
          <div className="col-lg-6"><div className="font-weight-bold my-1">加密方式</div></div>
          <div className="col-lg-6 text-right"><input type="text" className="form-control" placeholder="ssl / tls / 空" defaultValue={emailEncryption} ref={emailEncryptionRef} onChange={() => run()} /></div>
        </div>
        <div className="row p-4 border-bottom">
          <div className="col-lg-6"><div className="font-weight-bold my-1">SMTP 用户名</div></div>
          <div className="col-lg-6 text-right"><input type="text" className="form-control" defaultValue={emailUsername} ref={emailUsernameRef} onChange={() => run()} /></div>
        </div>
        <div className="row p-4 border-bottom">
          <div className="col-lg-6"><div className="font-weight-bold my-1">SMTP 密码</div></div>
          <div className="col-lg-6 text-right"><input type="password" className="form-control" defaultValue={emailPassword} ref={emailPasswordRef} onChange={() => run()} /></div>
        </div>
        <div className="row p-4 border-bottom">
          <div className="col-lg-6"><div className="font-weight-bold my-1">发件人地址</div></div>
          <div className="col-lg-6 text-right"><input type="email" className="form-control" defaultValue={emailFromAddress} ref={emailFromAddressRef} onChange={() => run()} /></div>
        </div>
        <div className="row p-4 border-bottom">
          <div className="col-lg-6"><div className="font-weight-bold my-1">邮件提醒</div><div className="font-size-sm my-1">启用 XB 支持的邮件提醒配置</div></div>
          <div className="col-lg-6 text-right"><Switch checked={remindEnabled} onChange={(checked) => { setRemindEnabled(checked); run(checked) }} /></div>
        </div>
      </div>
    </>
  )
}

export default FormEmail
