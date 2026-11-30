import type { FC } from 'react'
import { useState, useEffect, useRef } from 'react'
import { Switch } from 'antd'
import { useDebounceFn } from 'ahooks'

export interface formServerProps {
  serverToken: string
  serverPullInterval: number
  serverPushInterval: number
  deviceLimitMode: number
  serverWsEnable: boolean
  serverWsUrl: string
  onChange: (data: Record<string, any>) => void
}

const FormServer: FC<Partial<formServerProps>> = (props) => {
  const {
    serverToken = '',
    serverPullInterval = 60,
    serverPushInterval = 60,
    deviceLimitMode = 0,
    serverWsEnable = true,
    serverWsUrl = '',
    onChange,
  } = props
  const [wsEnabled, setWsEnabled] = useState(Boolean(serverWsEnable))
  const tokenRef = useRef<HTMLInputElement>(null)
  const pullRef = useRef<HTMLInputElement>(null)
  const pushRef = useRef<HTMLInputElement>(null)
  const deviceModeRef = useRef<HTMLInputElement>(null)
  const wsUrlRef = useRef<HTMLInputElement>(null)

  useEffect(() => setWsEnabled(Boolean(serverWsEnable)), [serverWsEnable])

  const { run } = useDebounceFn((nextWsEnabled?: boolean) => {
    onChange?.({
      server_token: tokenRef.current?.value ?? serverToken,
      server_pull_interval: Number(pullRef.current?.value ?? serverPullInterval),
      server_push_interval: Number(pushRef.current?.value ?? serverPushInterval),
      device_limit_mode: Number(deviceModeRef.current?.value ?? deviceLimitMode),
      server_ws_enable: nextWsEnabled ?? wsEnabled,
      server_ws_url: wsUrlRef.current?.value ?? serverWsUrl,
    })
  }, { wait: 800 })

  return (
    <div>
      <div className="row p-4 border-bottom">
        <div className="col-lg-6">
          <div className="font-weight-bold my-1">节点通信密钥</div>
          <div className="font-size-sm my-1">与 XB 节点端配置保持一致，不要泄露给用户</div>
        </div>
        <div className="col-lg-6">
          <input ref={tokenRef} type="text" className="form-control" defaultValue={serverToken} onChange={() => run()} />
        </div>
      </div>
      <div className="row p-4 border-bottom">
        <div className="col-lg-6">
          <div className="font-weight-bold my-1">节点拉取间隔（秒）</div>
          <div className="font-size-sm my-1">节点端从面板拉取配置的间隔</div>
        </div>
        <div className="col-lg-6">
          <input ref={pullRef} type="number" min="1" className="form-control" defaultValue={serverPullInterval} onChange={() => run()} />
        </div>
      </div>
      <div className="row p-4 border-bottom">
        <div className="col-lg-6">
          <div className="font-weight-bold my-1">节点上报间隔（秒）</div>
          <div className="font-size-sm my-1">节点端向面板上报状态和流量的间隔</div>
        </div>
        <div className="col-lg-6">
          <input ref={pushRef} type="number" min="1" className="form-control" defaultValue={serverPushInterval} onChange={() => run()} />
        </div>
      </div>
      <div className="row p-4 border-bottom">
        <div className="col-lg-6">
          <div className="font-weight-bold my-1">设备数限制模式</div>
          <div className="font-size-sm my-1">按当前 XB 版本支持的模式值填写</div>
        </div>
        <div className="col-lg-6">
          <input ref={deviceModeRef} type="number" min="0" className="form-control" defaultValue={deviceLimitMode} onChange={() => run()} />
        </div>
      </div>
      <div className="row p-4 border-bottom">
        <div className="col-lg-6">
          <div className="font-weight-bold my-1">节点 WebSocket 通信</div>
          <div className="font-size-sm my-1">启用后使用配置的 WebSocket 地址进行节点通信</div>
        </div>
        <div className="col-lg-6">
          <Switch checked={wsEnabled} onChange={(checked) => { setWsEnabled(checked); run(checked) }} />
        </div>
      </div>
      <div className="row p-4 border-bottom">
        <div className="col-lg-6">
          <div className="font-weight-bold my-1">节点 WebSocket 地址</div>
          <div className="font-size-sm my-1">填写 XB 节点通信使用的完整地址</div>
        </div>
        <div className="col-lg-6">
          <input ref={wsUrlRef} type="url" className="form-control" defaultValue={serverWsUrl} onChange={() => run()} />
        </div>
      </div>
    </div>
  )
}

export default FormServer
