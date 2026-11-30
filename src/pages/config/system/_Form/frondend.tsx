import './style.less'
import type { FC } from 'react'
import { useIntl } from 'umi'
import { Switch } from 'antd'
import { useRef } from 'react'
import { useDebounceFn } from 'ahooks'

export interface FormFrontendProps {
  themeTemplates: string[]
  frontendTheme: string
  frontendAdminPath: string
  frontendThemeSidebar: boolean
  frontendThemeHeader: boolean
  frontendThemeColor: string
  frontendBackgroundUrl: string
  onChange: (data: Record<string, any>) => void
}

const FormFrontend: FC<Partial<FormFrontendProps>> = (props) => {
  const {
    themeTemplates,
    frontendTheme,
    frontendAdminPath,
    frontendThemeSidebar,
    frontendThemeHeader,
    frontendThemeColor,
    frontendBackgroundUrl,
    onChange,
  } = props
  const themeRef = useRef<HTMLSelectElement>(null)
  const sidebarRef = useRef<HTMLButtonElement>(null)
  const headerRef = useRef<HTMLButtonElement>(null)
  const colorRef = useRef<HTMLSelectElement>(null)
  const backgroundRef = useRef<HTMLInputElement>(null)

  const { run } = useDebounceFn(() => {
    onChange?.({
      frontend_theme: themeRef.current?.value ?? frontendTheme,
      frontend_theme_sidebar: sidebarRef.current?.ariaChecked === 'true' ? 'light' : 'dark',
      frontend_theme_header: headerRef.current?.ariaChecked === 'true' ? 'light' : 'dark',
      frontend_theme_color: colorRef.current?.value ?? frontendThemeColor,
      frontend_background_url: backgroundRef.current?.value ?? frontendBackgroundUrl,
    })
  }, { wait: 800 })

  const intl = useIntl()
  return (
    <>
      <div className="block-content">
        <div className="row">
          <div className="col-lg-12">
            <div className="alert alert-warning" role="alert">
              <p className="mb-0">这里仅显示 XB 后端支持的主题设置；后台安全路径请在部署配置中管理。</p>
            </div>
          </div>
        </div>
      </div>
      <div>
        <div className="row p-4 border-bottom">
          <div className="col-lg-6">
            <div className="font-weight-bold my-1">当前后台安全路径</div>
            <div className="font-size-sm my-1">该值由 XB 的 secure_path 控制，此处只读，避免修改后当前页面失联</div>
          </div>
          <div className="col-lg-6 text-right">
            <input type="text" className="form-control" value={frontendAdminPath || ''} readOnly />
          </div>
        </div>
        <div className="row p-4 border-bottom">
          <div className="col-lg-6">
            <div className="font-weight-bold my-1">前台主题</div>
            <div className="font-size-sm my-1">选择 XB 当前安装的前台主题</div>
          </div>
          <div className="col-lg-6 text-right">
            <select className="form-control" defaultValue={frontendTheme} ref={themeRef} onChange={run}>
              {themeTemplates?.map((theme: string) => <option value={theme} key={theme}>{theme}</option>)}
            </select>
          </div>
        </div>
        <div className="row p-4 border-bottom">
          <div className="col-lg-6">
            <div className="font-weight-bold my-1">{intl.formatMessage({ id: 'module.config.system.frondend.frontend_theme_sidebar' })}</div>
          </div>
          <div className="col-lg-6 text-right">
            <Switch checkedChildren={intl.formatMessage({ id: 'module.config.system.frondend.light' })} unCheckedChildren={intl.formatMessage({ id: 'module.config.system.frondend.dark' })} defaultChecked={frontendThemeSidebar} onChange={run} ref={sidebarRef} />
          </div>
        </div>
        <div className="row p-4 border-bottom">
          <div className="col-lg-6">
            <div className="font-weight-bold my-1">{intl.formatMessage({ id: 'module.config.system.frondend.frontend_theme_header' })}</div>
          </div>
          <div className="col-lg-6 text-right">
            <Switch checkedChildren={intl.formatMessage({ id: 'module.config.system.frondend.light' })} unCheckedChildren={intl.formatMessage({ id: 'module.config.system.frondend.dark' })} defaultChecked={frontendThemeHeader} onChange={run} ref={headerRef} />
          </div>
        </div>
        <div className="row p-4 border-bottom">
          <div className="col-lg-6">
            <div className="font-weight-bold my-1">{intl.formatMessage({ id: 'module.config.system.frondend.frontend_theme_color' })}</div>
          </div>
          <div className="col-lg-6 text-right">
            <select className="form-control" defaultValue={frontendThemeColor} ref={colorRef} onChange={run}>
              <option value="default">Default</option>
              <option value="black">Black</option>
              <option value="darkblue">Dark blue</option>
              <option value="green">Green</option>
            </select>
          </div>
        </div>
        <div className="row p-4 border-bottom">
          <div className="col-lg-6">
            <div className="font-weight-bold my-1">{intl.formatMessage({ id: 'module.config.system.frondend.frontend_background_url' })}</div>
          </div>
          <div className="col-lg-6 text-right">
            <input type="url" className="form-control" placeholder="https://example.com/background.png" defaultValue={frontendBackgroundUrl} ref={backgroundRef} onChange={run} />
          </div>
        </div>
      </div>
    </>
  )
}

export default FormFrontend
