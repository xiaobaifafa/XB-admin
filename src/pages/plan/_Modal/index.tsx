import type { FC, ChangeEvent } from 'react'
import { useIntl, Link, useModel } from 'umi'
import { Modal, Input, message, Divider, Space, Tooltip, Row, Col, Select, Checkbox } from 'antd'
import { planSave } from '@/services'
import { useRef, useState, useEffect } from 'react'
import { QuestionCircleOutlined } from '@ant-design/icons'
import ModalGroup from '@/components/Modal/group'

const { TextArea } = Input
const { Option } = Select

export interface modalPlanProps {
  visible: boolean
  onCancel: () => void
  onSubmitSuccess: () => void
  defaultPlan?: API.Admin.PlanItem
}

const ModalPlan: FC<modalPlanProps> = (props) => {
  const { visible, onCancel, onSubmitSuccess, defaultPlan } = props
  const { groupsState, refresh } = useModel('useGroupModel')
  const [modalGroupVisible, setModalGroupVisible] = useState(false)
  const [destroy, setDestroy] = useState(false)
  const [content, setContent] = useState('')
  const [groupID, setGroupID] = useState<number | undefined>(undefined)
  const [forceUpdate, setForceUpdate] = useState(false)
  const [tagsText, setTagsText] = useState((defaultPlan as any)?.tags?.join(', ') || '')
  const [resetTrafficMethod, setResetTrafficMethod] = useState<string>((defaultPlan as any)?.reset_traffic_method == null ? 'system' : String((defaultPlan as any).reset_traffic_method))
  const speedLimitRef = useRef<Input>(null)
  const deviceLimitRef = useRef<Input>(null)
  const capacityLimitRef = useRef<Input>(null)

  useEffect(() => {
    if (!visible) return
    setForceUpdate(false)
    setTagsText((defaultPlan as any)?.tags?.join(', ') || '')
    if (speedLimitRef.current?.input) speedLimitRef.current.input.value = String((defaultPlan as any)?.speed_limit ?? '')
    if (deviceLimitRef.current?.input) deviceLimitRef.current.input.value = String((defaultPlan as any)?.device_limit ?? '')
    if (capacityLimitRef.current?.input) capacityLimitRef.current.input.value = String((defaultPlan as any)?.capacity_limit ?? '')
    setResetTrafficMethod((defaultPlan as any)?.reset_traffic_method == null ? 'system' : String((defaultPlan as any).reset_traffic_method))
  }, [visible, defaultPlan?.id])
  const nameRef = useRef<Input>(null)
  const monthPriceRef = useRef<Input>(null)
  const quarterPriceRef = useRef<Input>(null)
  const halfYearPriceRef = useRef<Input>(null)
  const yearPriceRef = useRef<Input>(null)
  const twoYearPriceRef = useRef<Input>(null)
  const threeYearPriceRef = useRef<Input>(null)
  const onetimePriceRef = useRef<Input>(null)
  const resetPriceRef = useRef<Input>(null)
  const transferEnableRef = useRef<Input>(null)
  const intl = useIntl()

  useEffect(() => {
    if (defaultPlan?.group_id !== undefined) {
      setGroupID(defaultPlan.group_id)
    }

    if (defaultPlan?.content !== undefined) {
      setContent(defaultPlan.content)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const saveHandler = async () => {
    const saveParams = {
      id: defaultPlan?.id,
      content,
      transfer_enable: transferEnableRef.current?.input.value,
      name: nameRef.current?.input.value,
      group_id: groupID,
      speed_limit: speedLimitRef.current?.input.value === '' ? null : Number(speedLimitRef.current?.input.value),
      device_limit: deviceLimitRef.current?.input.value === '' ? null : Number(deviceLimitRef.current?.input.value),
      capacity_limit: capacityLimitRef.current?.input.value === '' ? null : Number(capacityLimitRef.current?.input.value),
      reset_traffic_method: resetTrafficMethod === 'system' ? null : Number(resetTrafficMethod),
      tags: tagsText.split(',').map((tag) => tag.trim()).filter(Boolean),
      force_update: forceUpdate,
      month_price: monthPriceRef.current?.input.value,
      quarter_price: quarterPriceRef.current?.input.value,
      half_year_price: halfYearPriceRef.current?.input.value,
      year_price: yearPriceRef.current?.input.value,
      two_year_price: twoYearPriceRef.current?.input.value,
      three_year_price: threeYearPriceRef.current?.input.value,
      onetime_price: onetimePriceRef.current?.input.value,
      reset_price: resetPriceRef.current?.input.value,
    }

    const planSaveResult = await planSave(saveParams)
    if (planSaveResult === undefined) {
      return
    }
    const successMsgID = defaultPlan
      ? 'module.plan.modal.message.edit_success'
      : 'module.plan.modal.message.create_success'
    message.success(intl.formatMessage({ id: successMsgID }))
    setDestroy(true)
    onSubmitSuccess()
  }
  return (
    <>
      <Modal
        title={
          defaultPlan
            ? intl.formatMessage({ id: 'module.plan.modal.edit_title' })
            : intl.formatMessage({ id: 'module.plan.modal.create_title' })
        }
        visible={visible}
        onOk={saveHandler}
        onCancel={onCancel}
        destroyOnClose={destroy}
      >
        <div className="form-group">
          <label>{intl.formatMessage({ id: 'module.plan.modal.name' })}</label>
          <Input
            placeholder={intl.formatMessage({
              id: 'module.plan.modal.name.placeholder',
            })}
            ref={nameRef}
            defaultValue={defaultPlan?.name}
          />
        </div>
        <div className="form-group">
          <label>{intl.formatMessage({ id: 'module.plan.modal.content' })}</label>
          <TextArea
            rows={4}
            placeholder={intl.formatMessage({ id: 'module.plan.modal.content.placeholder' })}
            defaultValue={defaultPlan?.content}
            onChange={(e: ChangeEvent<HTMLTextAreaElement>) => {
              setContent(e.target.value)
            }}
          />
        </div>
        <Divider style={{ backgroundColor: 'unset' }}>
          <Space>
            {intl.formatMessage({ id: 'module.plan.modal.setting_price' })}
            <Tooltip
              title={intl.formatMessage({ id: 'module.plan.modal.setting_price.placeholder' })}
            >
              <QuestionCircleOutlined style={{ verticalAlign: '0.1rem' }} />
            </Tooltip>
          </Space>
        </Divider>
        <Row>
          <Col span={4} className="pl-1 pr-1">
            <div className="form-group">
              <label>{intl.formatMessage({ id: 'module.plan.modal.month_price' })}</label>
              <Input ref={monthPriceRef} defaultValue={defaultPlan?.month_price as number} />
            </div>
          </Col>
          <Col span={4} className="pl-1 pr-1">
            <div className="form-group">
              <label>{intl.formatMessage({ id: 'module.plan.modal.quarter_price' })}</label>
              <Input ref={quarterPriceRef} defaultValue={defaultPlan?.quarter_price as number} />
            </div>
          </Col>
          <Col span={4} className="pl-1 pr-1">
            <div className="form-group">
              <label>{intl.formatMessage({ id: 'module.plan.modal.half_year_price' })}</label>
              <Input ref={halfYearPriceRef} defaultValue={defaultPlan?.half_year_price as number} />
            </div>
          </Col>
          <Col span={4} className="pl-1 pr-1">
            <div className="form-group">
              <label>{intl.formatMessage({ id: 'module.plan.modal.year_price' })}</label>
              <Input ref={yearPriceRef} defaultValue={defaultPlan?.year_price as number} />
            </div>
          </Col>
          <Col span={4} className="pl-1 pr-1">
            <div className="form-group">
              <label>{intl.formatMessage({ id: 'module.plan.modal.two_year_price' })}</label>
              <Input ref={twoYearPriceRef} defaultValue={defaultPlan?.two_year_price as number} />
            </div>
          </Col>
          <Col span={4} className="pl-1 pr-1">
            <div className="form-group">
              <label>{intl.formatMessage({ id: 'module.plan.modal.three_year_price' })}</label>
              <Input
                ref={threeYearPriceRef}
                defaultValue={defaultPlan?.three_year_price as number}
              />
            </div>
          </Col>
        </Row>
        <Row>
          <Col span={12} className="pl-1 pr-1">
            <div className="form-group">
              <label>{intl.formatMessage({ id: 'module.plan.modal.onetime_price' })}</label>
              <Input ref={onetimePriceRef} defaultValue={defaultPlan?.onetime_price as number} />
            </div>
          </Col>
          <Col span={12} className="pl-1 pr-1">
            <div className="form-group">
              <label>{intl.formatMessage({ id: 'module.plan.modal.reset_price' })}</label>
              <Input ref={resetPriceRef} defaultValue={defaultPlan?.reset_price as number} />
            </div>
          </Col>
        </Row>
        <Divider style={{ backgroundColor: 'unset' }} />
        <div className="form-group">
          <label>{intl.formatMessage({ id: 'module.plan.modal.transfer_enable' })}</label>
          <Input
            addonAfter={<>GB</>}
            defaultValue={defaultPlan?.transfer_enable}
            placeholder={intl.formatMessage({
              id: 'module.plan.modal.transfer_enable.placeholder',
            })}
            ref={transferEnableRef}
          />
        </div>
        <Divider style={{ backgroundColor: 'unset' }}>XBoard 高级套餐设置</Divider>
        <Row gutter={12}>
          <Col span={12}>
            <div className="form-group">
              <label>速度限制（Mbps，留空表示不限）</label>
              <Input type="number" min={0} ref={speedLimitRef} defaultValue={(defaultPlan as any)?.speed_limit ?? ''} />
            </div>
          </Col>
          <Col span={12}>
            <div className="form-group">
              <label>设备数量限制（留空表示不限）</label>
              <Input type="number" min={0} ref={deviceLimitRef} defaultValue={(defaultPlan as any)?.device_limit ?? ''} />
            </div>
          </Col>
          <Col span={12}>
            <div className="form-group">
              <label>最大订阅人数限制（留空表示不限）</label>
              <Input type="number" min={0} ref={capacityLimitRef} defaultValue={(defaultPlan as any)?.capacity_limit ?? ''} />
            </div>
          </Col>
          <Col span={12}>
            <div className="form-group">
              <label>流量重置方式</label>
              <Select
                value={resetTrafficMethod}
                onChange={setResetTrafficMethod}
                options={[
                  { value: 'system', label: '跟随系统设置' },
                  { value: '0', label: '每月 1 日' },
                  { value: '1', label: '按月重置' },
                  { value: '2', label: '不重置' },
                  { value: '3', label: '每年 1 月 1 日' },
                  { value: '4', label: '按年重置' },
                ]}
              />
            </div>
          </Col>
        </Row>
        <div className="form-group">
          <label>套餐标签（逗号分隔）</label>
          <Input value={tagsText} onChange={(event) => setTagsText(event.target.value)} placeholder="热门, 推荐" />
        </div>
        {defaultPlan && (
          <div className="form-group">
            <Checkbox checked={forceUpdate} onChange={(event) => setForceUpdate(event.target.checked)}>
              保存时同步更新当前使用该套餐的用户的权限组、流量、速度和设备限制
            </Checkbox>
          </div>
        )}
        <div className="form-group">
          <label>
            <Space>
              {intl.formatMessage({ id: 'module.plan.modal.group_id' })}
              <Link
                to=""
                onClick={(e: React.MouseEvent) => {
                  e.preventDefault()
                  setModalGroupVisible(true)
                }}
              >
                {intl.formatMessage({ id: 'module.plan.modal.group_id.btn' })}
              </Link>
            </Space>
          </label>
          <Select
            className="w-100"
            placeholder={intl.formatMessage({
              id: 'module.plan.modal.group_id.placeholder',
            })}
            onChange={(value: number) => {
              setGroupID(value)
            }}
            defaultValue={defaultPlan?.group_id}
          >
            {groupsState &&
              groupsState.map((groupItem) => {
                return (
                  <Option key={groupItem.id} value={groupItem.id}>
                    {groupItem.name}
                  </Option>
                )
              })}
          </Select>
        </div>
        <ModalGroup
          visible={modalGroupVisible}
          onCancel={() => {
            setModalGroupVisible(false)
          }}
          onSubmitSuccess={() => {
            refresh()
            setModalGroupVisible(false)
          }}
        />
      </Modal>
    </>
  )
}

export default ModalPlan
