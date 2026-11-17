import CrudModule from '@/modules/CrudModule/CrudModule';
import EmailForm from '../UpdateEmailModule/componenets/EmailForm';
import EmailPreview from '@/components/administration/EmailPreview';

export default function EmailDataTableModule({ config }) {
  return <CrudModule config={{ ...config, create: false, delete: false, renderRead: (record) => <EmailPreview record={record} /> }} updateForm={<EmailForm />} />;
}
