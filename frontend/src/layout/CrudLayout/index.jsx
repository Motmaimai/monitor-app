import { Drawer, Space, Typography } from 'antd';
import DefaultLayout from '../DefaultLayout';
import { useCrudContext } from '@/context/crud';
import useLanguage from '@/locale/useLanguage';
import AdministrationFrame from '@/components/administration/AdministrationFrame';

function Workspace({ children, config, sidePanelTopContent, sidePanelBottomContent }) {
  const { state, crudContextAction } = useCrudContext();
  const t = useLanguage();
  const title = !state.isBoxCollapsed ? config.ADD_NEW_ENTITY : state.isAdvancedBoxOpen ? t('Update Password') : state.isEditBoxOpen ? t('edit') : t('show');
  return <AdministrationFrame>
    {children}
    <Drawer className="admin-drawer" width={720} destroyOnClose open={!state.isPanelClose} onClose={() => crudContextAction.panel.close()}
      title={<Space><Typography.Text strong>{title}</Typography.Text><Typography.Text type="secondary">· {config.PANEL_TITLE}</Typography.Text></Space>}>
      <AdministrationFrame>{state.isBoxCollapsed ? sidePanelTopContent : sidePanelBottomContent}</AdministrationFrame>
    </Drawer>
  </AdministrationFrame>;
}
export default function CrudLayout(props) {
  return <DefaultLayout><Workspace {...props} /></DefaultLayout>;
}
