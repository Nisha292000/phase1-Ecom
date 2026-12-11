import AdminShell from '../../components/admin/AdminShell';

export const metadata = {
  title: 'Admin Control Panel | Store Management',
  description: 'Manage products, categories, special sections, and store settings.',
};

export default function AdminLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
