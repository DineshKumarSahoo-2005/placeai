import AppLayout from "../../components/layout/AppLayout";
import AdminDashboard from "../AdminDashboard";

export default function AdminDashboardPage() {
  return (
    <AppLayout activePage="Overview">
      <AdminDashboard />
    </AppLayout>
  );
}