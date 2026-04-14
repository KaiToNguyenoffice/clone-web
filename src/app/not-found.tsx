import Link from "next/link";
import { Ship, ArrowLeft, Home } from "lucide-react";

export default function NotFound() {
  return (
    <html lang="vi">
      <body className="min-h-screen flex flex-col">
        <div className="flex-1 flex items-center justify-center bg-gray-50 px-4">
          <div className="max-w-md w-full text-center">
            {/* Icon */}
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-teal-50 mb-6">
              <Ship size={48} className="text-teal-600" />
            </div>

            {/* Error code */}
            <h1 className="text-7xl font-bold text-teal-600 mb-2">404</h1>

            {/* Message */}
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              Trang không tồn tại
            </h2>
            <p className="text-gray-500 mb-8">
              Xin lỗi, trang bạn đang tìm kiếm không tồn tại hoặc đã được di
              chuyển.
            </p>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-700 transition-colors"
              >
                <Home size={16} />
                Về trang chủ
              </Link>
              <Link
                href="/du-thuyen"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <ArrowLeft size={16} />
                Xem du thuyền
              </Link>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
