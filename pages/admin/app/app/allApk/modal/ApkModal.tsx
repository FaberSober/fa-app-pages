import { apkApi as api } from '@/services';
import type { App } from '@/types';
import { PlusOutlined } from '@ant-design/icons';
import { type CommonModalProps, DragModal, FaUtils, TableActionButton, UploadFileLocal, UploadImgLocal, useApiLoading } from '@fa/ui';
import { Button, Form, Input } from 'antd';
import { get } from 'lodash';
import { cloneElement, isValidElement, type MouseEventHandler, useState } from 'react';


/**
 * APP-APK表实体新增、编辑弹框
 */
export default function ApkModal({ children, title, record, fetchFinish, addBtn, editBtn, ...props }: CommonModalProps<App.Apk>) {
  const [form] = Form.useForm();

  const [open, setOpen] = useState(false);

  /** 新增Item */
  function invokeInsertTask(params: any) {
    api.save(params).then((res) => {
      FaUtils.showResponse(res, '新增APK');
      setOpen(false);
      if (fetchFinish) fetchFinish();
    })
  }

  /** 更新Item */
  function invokeUpdateTask(params: any) {
    api.update(params.id, params).then((res) => {
      FaUtils.showResponse(res, '更新APK');
      setOpen(false);
      if (fetchFinish) fetchFinish();
    })
  }

  /** 提交表单 */
  function onFinish(fieldsValue: any) {
    const values = {
      ...fieldsValue,
      // birthday: getDateStr000(fieldsValue.birthday),
    };
    if (record) {
      invokeUpdateTask({ ...record, ...values });
    } else {
      invokeInsertTask({ ...values });
    }
  }

  function getInitialValues() {
    return {
      fileId: get(record, 'fileId'),
      name: get(record, 'name'),
      shortCode: get(record, 'shortCode'),
      applicationId: get(record, 'applicationId'),
      dcloudAppId: get(record, 'dcloudAppId'),
      versionCode: get(record, 'versionCode'),
      versionName: get(record, 'versionName'),
      iconId: get(record, 'iconId'),
      remark: get(record, 'remark'),
    }
  }

  function showModal() {
    setOpen(true)
    form.setFieldsValue(getInitialValues())
  }

  const loading = useApiLoading([ api.getUrl('save'), api.getUrl('update')]);
  return (
    <span>
      {isValidElement<{ onClick?: MouseEventHandler }>(children)
        ? cloneElement(children, {
            onClick: (event) => {
              children.props.onClick?.(event);
              if (!event.defaultPrevented) showModal();
            },
          })
        : children && <Button onClick={showModal}>{children}</Button>}
      {addBtn && <Button icon={<PlusOutlined />} type="primary" onClick={showModal}>新增</Button>}
      {editBtn && <TableActionButton onClick={showModal}>编辑</TableActionButton>}
      <DragModal
        title={title}
        open={open}
        onOk={() => form.submit()}
        confirmLoading={loading}
        onCancel={() => setOpen(false)}
        width={700}
        {...props}
      >
        <Form form={form} onFinish={onFinish}>
          <Form.Item name="fileId" label="选择APK" rules={[{ required: true }]} {...FaUtils.formItemFullLayout}>
            <UploadFileLocal accept=".apk" disabled />
          </Form.Item>
          <Form.Item name="name" label="应用名称" rules={[{ required: true }]} {...FaUtils.formItemFullLayout}>
            <Input disabled />
          </Form.Item>
          <Form.Item name="shortCode" label="短链地址" rules={[{ required: true, len: 4 }, { pattern: FaUtils.REGEX_CHAR_NUM, message: '只可输入数字或字母' }]} {...FaUtils.formItemFullLayout}>
            <Input />
          </Form.Item>
          <Form.Item name="applicationId" label="应用包名" rules={[{ required: true }]} {...FaUtils.formItemFullLayout}>
            <Input disabled />
          </Form.Item>
          <Form.Item name="dcloudAppId" label="DCloud AppID" {...FaUtils.formItemFullLayout}>
            <Input allowClear maxLength={128} placeholder="可选，uni-app 应用标识" />
          </Form.Item>
          <Form.Item name="versionCode" label="当前版本号" rules={[{ required: true }]} {...FaUtils.formItemFullLayout}>
            <Input disabled />
          </Form.Item>
          <Form.Item name="versionName" label="当前版本名称" rules={[{ required: true }]} {...FaUtils.formItemFullLayout}>
            <Input disabled />
          </Form.Item>
          <Form.Item name="iconId" label="图标文件" rules={[{ required: true }]} {...FaUtils.formItemFullLayout}>
            <UploadImgLocal disabled />
          </Form.Item>
          <Form.Item name="remark" label="版本信息" rules={[{ required: true }]} {...FaUtils.formItemFullLayout}>
            <Input.TextArea autoSize />
          </Form.Item>
        </Form>
      </DragModal>
    </span>
  )
}
