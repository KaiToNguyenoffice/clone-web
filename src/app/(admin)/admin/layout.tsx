import AdminSidebar from "@/components/admin/AdminSidebar";
import { Toaster } from "@/components/ui/sonner";

export const metadata = {
  title: "Admin - Mixivivu",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto bg-gray-50 p-4 pt-16 lg:ml-64 lg:p-8">
        {children}
      </main>
      <Toaster />
    </div>
  );
}
