import { DownloadOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Form, Input, Popover, QRCode, Space } from 'antd';
import { AuthDelBtn, BaseBizTable, BaseDrawer, BaseTableUtils, clearForm, CompactSystemList, type FaberTable, FaUtils, TableActionButton, useDelete, useExport, useTableQueryParams } from '@fa/ui';
import { SearchGrid } from '@features/fa-admin-pages/components';
import { apkApi as api, fileSaveApi } from '@/services';
import type { App } from '@/types';
import ApkModal from './modal/ApkModal';
import ApkUploadModal from './modal/ApkUploadModal';
import ApkVersionList from "@features/fa-app-pages/pages/admin/app/app/apk/cube/ApkVersionList";
import AppReleaseList from './cube/AppReleaseList';


const serviceName = 'APP版本管理';
const biz = 'app_apk';
const numericColumns = new Set<string>(['id', 'publishedVersionCode', 'publishedSize', 'downloadNum']);
const timeColumns = new Set(['crtTime', 'updTime']);
const monospaceColumns = new Set([...numericColumns, ...timeColumns, ...['applicationId', 'publishedVersionName']]);

/**
 * APP-APK表表格查询
 */
export default function ApkList() {
  const [form] = Form.useForm();

  const { queryParams, setFormValues, handleTableChange, setSceneId, setConditionList, fetchPageList, loading, list, paginationProps } =
    useTableQueryParams<App.Apk>(api.minePage, {}, serviceName);

  const [handleDelete] = useDelete<number>(api.remove, fetchPageList, serviceName)
  const [exporting, fetchExportExcel] = useExport(api.exportExcel, queryParams)

  /** 生成表格字段List */
  function genColumns() {
    const { sorter } = queryParams;
    const columns = [
      BaseTableUtils.genIdColumn('ID', 'id', 70, sorter),
      {
        ...BaseTableUtils.genSimpleSorterColumn('图标', 'iconId', 64, sorter),
        sorter: false,
        render: (_, r) => <img alt="" style={{ width: 24, height: 24, objectFit: 'contain' }} src={fileSaveApi.genLocalGetFile(r.iconId)} />
      },
      {
        ...BaseTableUtils.genSimpleSorterColumn('应用名称', 'name', 150, sorter),
        render: (_, r) => (
          <Popover
            title="下载"
            trigger="click"
            content={(
              <div className="fa-flex-column-center">
                <QRCode
                  errorLevel="H"
                  value={`${window.location.origin}/h5/app/${r.shortCode}`}
                  icon={fileSaveApi.genLocalGetFile(r.iconId)}
                />
                <a href={`${window.location.origin}/h5/app/${r.shortCode}`} target="_blank" rel="noreferrer">打开下载页面</a>
                {r.publishedFileId ? (
                  <a href={fileSaveApi.genLocalGetFile(r.publishedFileId)} target="_blank" rel="noreferrer">下载正式 APK</a>
                ) : (
                  <span>暂无正式 APK</span>
                )}
              </div>
            )}
          >
            <TableActionButton style={{ display: 'inline-block', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {r.name}
            </TableActionButton>
          </Popover>
        )
      },
      BaseTableUtils.genEllipsisSorterColumn('应用包名', 'applicationId', 220, sorter),
      {
        ...BaseTableUtils.genSimpleSorterColumn('正式版本号', 'publishedVersionCode', 120, sorter),
        sorter: false,
        render: (value) => value ?? '暂无正式版本',
      },
      {
        ...BaseTableUtils.genSimpleSorterColumn('正式版本名称', 'publishedVersionName', 120, sorter),
        sorter: false,
        render: (value) => value ?? '-',
      },
      {
        ...BaseTableUtils.genSimpleSorterColumn('正式包大小', 'publishedSize', 120, sorter),
        sorter: false,
        render: (value) => value == null ? '-' : FaUtils.sizeToHuman(value),
      },
      BaseTableUtils.genSimpleSorterColumn('下载次数', 'downloadNum', 100, sorter),
      {
        ...BaseTableUtils.genEllipsisSorterColumn('版本信息', 'publishedRemark', undefined, sorter),
        sorter: false,
      },
      ...BaseTableUtils.genCtrColumns(sorter),
      ...BaseTableUtils.genUpdateColumns(sorter),
      {
        title: '操作',
        dataIndex: 'menu',
        render: (_, r) => (
          <Space size={2}>
            <BaseDrawer title="Android APK 安装包历史" triggerDom={<TableActionButton>APK 安装包</TableActionButton>} size={1300}>
              <ApkVersionList appId={r.id} />
            </BaseDrawer>
            <BaseDrawer title={`${r.name} WGT包`} triggerDom={<TableActionButton>WGT包</TableActionButton>} size={1400}>
              <AppReleaseList app={r} />
            </BaseDrawer>
            <ApkModal editBtn title={`编辑${serviceName}信息`} record={r} fetchFinish={fetchPageList} />
            <AuthDelBtn showIcon={false} handleDelete={() => handleDelete(r.id)} />
          </Space>
        ),
        width: 216,
        minWidth: 216,
        fixed: 'right',
        tcRequired: true,
        tcType: 'menu',
      },
    ] as FaberTable.ColumnsProp<App.Apk>[];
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
          <Form.Item name="name" label="应用名称">
            <Input placeholder="请输入应用名称" allowClear />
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
          <>
            <ApkUploadModal addBtn title="上传APK" fetchFinish={fetchPageList} />
            <Button loading={exporting} icon={<DownloadOutlined />} onClick={fetchExportExcel}>导出</Button>
          </>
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
