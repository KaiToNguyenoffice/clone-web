import Link from "next/link";
import { readBlogs, readHotels, readCruises, readBookings, readContacts } from "@/lib/data";
import {
  FileText,
  Ship,
  Hotel,
  MessageSquare,
  CalendarCheck,
  DollarSign,
  TrendingUp,
  Clock,
} from "lucide-react";
import dynamic from "next/dynamic";

const DashboardCharts = dynamic(
  () => import("@/components/admin/DashboardCharts"),
  { loading: () => <div className="h-80 animate-pulse rounded-xl bg-gray-100" /> }
);

export default async function AdminDashboard() {
  const blogs = await readBlogs();
  const cruises = await readCruises();
  const hotels = await readHotels();
  const bookings = await readBookings();
  const contacts = await readContacts();

  const pendingBookings = bookings.filter((b) => b.status === "pending").length;
  const confirmedBookings = bookings.filter((b) => b.status === "confirmed" || b.status === "completed").length;
  const newContacts = contacts.filter((c) => c.status === "new").length;
  const totalRevenue = bookings
    .filter((b) => b.status === "confirmed" || b.status === "completed")
    .reduce((sum, b) => sum + (b.totalPrice || 0), 0);

  const stats = [
    {
      label: "Tong dat phong",
      count: bookings.length,
      icon: CalendarCheck,
      bgColor: "bg-rose-100",
      textColor: "text-rose-600",
      extra: pendingBookings > 0 ? `${pendingBookings} cho xac nhan` : undefined,
    },
    {
      label: "Doanh thu",
      count: null,
      display: new Intl.NumberFormat("vi-VN").format(totalRevenue) + "d",
      icon: DollarSign,
      bgColor: "bg-emerald-100",
      textColor: "text-emerald-600",
      extra: `${confirmedBookings} don thanh cong`,
    },
    {
      label: "Du thuyen",
      count: cruises.length,
      icon: Ship,
      bgColor: "bg-blue-100",
      textColor: "text-blue-600",
    },
    {
      label: "Khach san",
      count: hotels.length,
      icon: Hotel,
      bgColor: "bg-purple-100",
      textColor: "text-purple-600",
    },
    {
      label: "Blog",
      count: blogs.length,
      icon: FileText,
      bgColor: "bg-teal-100",
      textColor: "text-teal-600",
    },
    {
      label: "Lien he",
      count: contacts.length,
      icon: MessageSquare,
      bgColor: "bg-orange-100",
      textColor: "text-orange-600",
      extra: newContacts > 0 ? `${newContacts} moi` : undefined,
    },
  ];

  const recentBookings = bookings.sort((a, b) => b.id - a.id).slice(0, 5);
  const recentBlogs = blogs.slice(0, 5);

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">Tong quan he thong Mixivivu</p>
      </div>

      {/* Stats grid */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${stat.bgColor}`}
                >
                  <Icon className={`h-5 w-5 ${stat.textColor}`} />
                </div>
                <div className="min-w-0">
                  <p className="text-lg font-bold text-gray-900 truncate">
                    {stat.display ?? stat.count}
                  </p>
                  <p className="text-xs text-gray-500">{stat.label}</p>
                  {stat.extra && (
                    <p className="mt-0.5 text-xs font-medium text-rose-600">
                      {stat.extra}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="mb-8">
        <DashboardCharts />
      </div>

      {/* Tables row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent bookings */}
        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Don dat phong gan day
            </h2>
            <Link
              href="/admin/bookings"
              className="text-sm text-teal-600 hover:underline"
            >
              Xem tat ca
            </Link>
          </div>

          {recentBookings.length === 0 ? (
            <p className="py-4 text-sm text-gray-500">Chua co don dat phong nao.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-gray-500">
                    <th className="pb-3 pr-4 font-medium">Ma</th>
                    <th className="pb-3 pr-4 font-medium">Khach hang</th>
                    <th className="pb-3 pr-4 font-medium">Dich vu</th>
                    <th className="pb-3 font-medium">Trang thai</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBookings.map((b) => (
                    <tr key={b.id} className="border-b last:border-0">
                      <td className="py-3 pr-4 font-medium text-gray-900">
                        #{b.id}
                      </td>
                      <td className="py-3 pr-4 text-gray-700">
                        {b.customerName}
                      </td>
                      <td className="py-3 pr-4 max-w-[120px] truncate text-gray-500">
                        {b.serviceName}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                            b.status === "pending"
                              ? "bg-yellow-100 text-yellow-700"
                              : b.status === "confirmed"
                                ? "bg-teal-100 text-teal-700"
                                : b.status === "completed"
                                  ? "bg-blue-100 text-blue-700"
                                  : "bg-red-100 text-red-700"
                          }`}
                        >
                          {b.status === "pending"
                            ? "Cho xac nhan"
                            : b.status === "confirmed"
                              ? "Da xac nhan"
                              : b.status === "completed"
                                ? "Hoan thanh"
                                : "Da huy"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent blogs */}
        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Bai viet gan day
            </h2>
            <Link
              href="/admin/blog"
              className="text-sm text-teal-600 hover:underline"
            >
              Xem tat ca
            </Link>
          </div>

          {recentBlogs.length === 0 ? (
            <p className="py-4 text-sm text-gray-500">Chua co bai viet nao.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-gray-500">
                    <th className="pb-3 pr-4 font-medium">Tieu de</th>
                    <th className="pb-3 pr-4 font-medium">Danh muc</th>
                    <th className="pb-3 font-medium">Ngay</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBlogs.map((blog) => (
                    <tr key={blog.id} className="border-b last:border-0">
                      <td className="py-3 pr-4">
                        <Link
                          href="/admin/blog"
                          className="font-medium text-gray-900 hover:text-teal-600"
                        >
                          {blog.title}
                        </Link>
                      </td>
                      <td className="py-3 pr-4 text-gray-500">
                        {blog.category}
                      </td>
                      <td className="py-3 text-gray-500">{blog.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
