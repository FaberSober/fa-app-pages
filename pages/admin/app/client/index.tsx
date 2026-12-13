import { DownloadOutlined, SearchOutlined } from '@ant-design/icons';
import { AuthDelBtn, BaseBizTable, BaseDrawer, BaseTableUtils, clearForm, CompactSystemList, type FaberTable, TableActionButton, useDelete, useExport, useTableQueryParams } from '@fa/ui';
import { SearchGrid } from '@features/fa-admin-pages/components';
import { Button, Form, Input, Space, Tag } from 'antd';
import { clientAppApi as api } from '@/services';
import type { App } from '@/types';
import ClientReleaseList from './cube/ClientReleaseList';
import ClientAppModal from './modal/ClientAppModal';

const serviceName = 'Desktop客户端版本维护';
const biz = 'app_client';
const timeColumns = new Set(['crtTime', 'updTime']);
const monospaceColumns = new Set([...timeColumns, 'id', 'clientCode', 'identifier']);

export default function ClientAppList() {
  const [form] = Form.useForm();
  const { queryParams, setFormValues, handleTableChange, setSceneId, setConditionList, fetchPageList, loading, list, paginationProps } =
    useTableQueryParams<App.ClientApp>(api.page, {}, serviceName);
  const [handleDelete] = useDelete<string>(api.remove, fetchPageList, serviceName);
  const [exporting, fetchExportExcel] = useExport(api.exportExcel, queryParams);

  function genColumns() {
    const { sorter } = queryParams;
    const columns = [
      BaseTableUtils.genIdColumn('ID', 'id', 70, sorter),
      BaseTableUtils.genEllipsisSorterColumn('客户端标识', 'clientCode', 180, sorter),
      BaseTableUtils.genEllipsisSorterColumn('名称', 'name', 180, sorter),
      BaseTableUtils.genEllipsisSorterColumn('应用标识', 'identifier', 220, sorter),
      {
        ...BaseTableUtils.genBoolSorterColumn('是否启用', 'enabled', 100, sorter),
        render: (value: boolean) => <Tag color={value ? 'success' : 'default'}>{value ? '启用' : '停用'}</Tag>,
      },
      BaseTableUtils.genEllipsisSorterColumn('备注', 'remark', undefined, sorter),
      ...BaseTableUtils.genCtrColumns(sorter),
      ...BaseTableUtils.genUpdateColumns(sorter),
      {
        title: '操作',
        dataIndex: 'menu',
        render: (_: unknown, record: App.ClientApp) => (
          <Space size={2}>
            <BaseDrawer title="Desktop版本" triggerDom={<TableActionButton>版本</TableActionButton>} size={1400}>
              <ClientReleaseList clientId={record.id} />
            </BaseDrawer>
            <ClientAppModal editBtn title={`编辑${serviceName}`} record={record} fetchFinish={fetchPageList} />
            <AuthDelBtn showIcon={false} handleDelete={() => handleDelete(record.id)} />
          </Space>
        ),
        width: 128,
        minWidth: 128,
        fixed: 'right',
        tcRequired: true,
        tcType: 'menu',
      },
    ] as FaberTable.ColumnsProp<App.ClientApp>[];
    return columns.map((column) => {
      const key = column.dataIndex;
      if (typeof key !== 'string' || !monospaceColumns.has(key)) return column;
      return {
        ...column,
        className: 'fa-system-list-number',
        width: timeColumns.has(key) ? 184 : column.width,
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
          <Form.Item name="clientCode" label="客户端标识">
            <Input placeholder="请输入客户端标识" allowClear />
          </Form.Item>
          <Form.Item name="name" label="名称">
            <Input placeholder="请输入客户端名称" allowClear />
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
            <ClientAppModal addBtn title="新增客户端" fetchFinish={fetchPageList} />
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
        onSceneChange={(value) => setSceneId(value)}
        onConditionChange={(values) => setConditionList(values)}
      />
    </CompactSystemList>
  );
}
