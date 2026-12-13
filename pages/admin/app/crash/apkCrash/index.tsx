import { DownloadOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Form, Input, Space } from 'antd';
import { AuthDelBtn, BaseBizTable, BaseDrawer, BaseTableUtils, clearForm, CompactSystemList, type FaberTable, TableActionButton, useDelete, useExport, useTableQueryParams } from '@fa/ui';
import { SearchGrid } from '@features/fa-admin-pages/components';
import { apkCrashApi as api } from '@/services';
import type { App } from '@/types';
import ApkCrashView from "@features/fa-app-pages/pages/admin/app/crash/apkCrash/cube/ApkCrashView";

const serviceName = 'APK崩溃日志表';
const biz = 'app_apk_crash';
const numericColumns = new Set<string>(['id', 'appId', 'versionCode', 'androidSdk']);
const timeColumns = new Set(['crtTime', 'updTime', 'crashTime']);
const monospaceColumns = new Set([...numericColumns, ...timeColumns, ...['applicationId', 'versionName', 'androidVersion']]);

/**
 * APP-APK崩溃日志表表格查询
 */
export default function ApkCrashList() {
  const [form] = Form.useForm();

  const { queryParams, setFormValues, handleTableChange, setSceneId, setConditionList, fetchPageList, loading, list, paginationProps } =
    useTableQueryParams<App.ApkCrash>(api.page, {}, serviceName);

  const [handleDelete] = useDelete<number>(api.remove, fetchPageList, serviceName)
  const [exporting, fetchExportExcel] = useExport(api.exportExcel, queryParams)

  /** 生成表格字段List */
  function genColumns() {
    const { sorter } = queryParams;
    const columns = [
      BaseTableUtils.genIdColumn('ID', 'id', 70, sorter),
      BaseTableUtils.genSimpleSorterColumn('应用ID', 'appId', 100, sorter, false),
      BaseTableUtils.genEllipsisSorterColumn('应用名称', 'name', 130, sorter),
      BaseTableUtils.genEllipsisSorterColumn('应用包名', 'applicationId', 200, sorter),
      BaseTableUtils.genSimpleSorterColumn('版本号', 'versionCode', 80, sorter),
      BaseTableUtils.genSimpleSorterColumn('版本名', 'versionName', 80, sorter),
      BaseTableUtils.genEllipsisSorterColumn('错误日志', 'message', 200, sorter),
      // BaseTableUtils.genSimpleSorterColumn('崩溃日志详情', 'detail', 100, sorter),
      BaseTableUtils.genTimeSorterColumn('崩溃时间', 'crashTime', 170, sorter),
      BaseTableUtils.genEllipsisSorterColumn('rom信息', 'romInfo', 200, sorter, false),
      BaseTableUtils.genSimpleSorterColumn('设备厂商', 'deviceManufacturer', 100, sorter),
      BaseTableUtils.genSimpleSorterColumn('设备型号', 'deviceModel', 100, sorter),
      BaseTableUtils.genSimpleSorterColumn('系统版本', 'androidVersion', 100, sorter),
      BaseTableUtils.genSimpleSorterColumn('sdk版本', 'androidSdk', 85, sorter),
      ...BaseTableUtils.genCtrColumns(sorter),
      ...BaseTableUtils.genUpdateColumns(sorter),
      {
        title: '操作',
        dataIndex: 'menu',
        render: (_, r) => (
          <Space size={2}>
            <BaseDrawer title="查看崩溃日志详情" triggerDom={<TableActionButton>详情</TableActionButton>} size={1000}>
              <ApkCrashView apkCrash={r} />
            </BaseDrawer>
            <AuthDelBtn showIcon={false} handleDelete={() => handleDelete(r.id)} />
          </Space>
        ),
        width: 88,
        minWidth: 88,
        fixed: 'right',
        tcRequired: true,
        tcType: 'menu',
      },
    ] as FaberTable.ColumnsProp<App.ApkCrash>[];
    return columns.map((column) => {
      const key = column.dataIndex;
      if (typeof key !== 'string' || !monospaceColumns.has(key)) return column;
      return {
        ...column,
        className: 'fa-system-list-number',
        width: timeColumns.has(key) ? 184 : column.width,
        align: numericColumns.has(key) ? 'right' : column.align,
      };
    });
  }

  return (
    <CompactSystemList
      title={serviceName}
      query={
        <SearchGrid
          form={form}
          layout="inline"
          labelCol={{}}
          colon={false}
          className="fa-system-list-query"
          onFinish={setFormValues}
          btns={
            <>
              <Button type="primary" htmlType="submit" loading={loading} icon={<SearchOutlined />}>查询</Button>
              <Button onClick={() => clearForm(form)}>重置</Button>
            </>
          }
        >
          <Form.Item name="message" label="错误日志">
            <Input placeholder="请输入错误日志" allowClear />
          </Form.Item>
        </SearchGrid>
      }
    >
      <BaseBizTable
        rowKey="id"
        biz={biz}
        className="fa-system-list-table"
        scrollbarPosition="bottom"
        columnConfigInToolbar
        topBtns={
          <Button loading={exporting} icon={<DownloadOutlined />} onClick={fetchExportExcel}>导出</Button>
        }
        columns={genColumns()}
        pagination={paginationProps}
        loading={loading}
        dataSource={list}
        onChange={handleTableChange}
        refreshList={() => fetchPageList()}
        batchDelete={(ids) => api.removeBatchByIds(ids)}
        onSceneChange={(v) => setSceneId(v)}
        onConditionChange={(cL) => setConditionList(cL)}
      />
    </CompactSystemList>
  );
}
