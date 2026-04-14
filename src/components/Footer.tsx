import Link from "next/link";
import Image from "next/image";
import { Phone, Mail } from "lucide-react";

const footerSections = [
  {
    title: "Giới thiệu",
    links: [
      { label: "Về chúng tôi", href: "#" },
      { label: "Điều khoản và điều kiện", href: "#" },
      { label: "Chính sách riêng tư", href: "#" },
      { label: "Hướng dẫn sử dụng", href: "#" },
      { label: "Hình thức thanh toán", href: "#" },
    ],
  },
  {
    title: "Điểm đến",
    links: [
      { label: "Vịnh Hạ Long", href: "#" },
      { label: "Vịnh Lan Hạ", href: "#" },
      { label: "Đảo Cát Bà", href: "#" },
    ],
  },
  {
    title: "Du thuyền",
    links: [
      { label: "Blog", href: "#" },
      { label: "Quy định chung và lưu ý", href: "#" },
      { label: "Câu hỏi thường gặp", href: "#" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <Link href="/" className="inline-block mb-4">
              <Image
                src="/images/logo.webp"
                alt="Mixivivu"
                width={140}
                height={40}
                className="h-10 w-auto brightness-150"
              />
            </Link>
            <p className="text-sm text-gray-400 mb-3">
              Công ty TNHH Du Lịch và Dịch Vụ Mixivivu
            </p>
            <p className="text-sm text-gray-400 mb-3">
              Tầng 7, số nhà 25, ngõ 38 phố Yên Lãng, phường Láng Hạ, quận
              Đống Đa, TP. Hà Nội
            </p>
            <p className="text-sm text-gray-400 mb-3">
              Mã số doanh nghiệp: 0110376372 do Sở Kế hoạch và Đầu tư Thành
              phố Hà Nội cấp ngày 05/06/2023
            </p>
            <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
              <Phone size={14} />
              <span>Hotline: 0922222016</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Mail size={14} />
              <span>Email: info@mixivivu.com</span>
            </div>
          </div>

          {footerSections.map((section) => (
            <div key={section.title}>
              <h3 className="font-semibold text-gray-200 mb-4 uppercase text-sm tracking-wide">
                {section.title}
              </h3>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-gray-400 hover:text-teal-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-slate-700 py-4">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
          <p className="text-xs text-gray-500">
            Bản quyền &copy; 2024 Mixivivu.
          </p>
          <Image
            src="/images/bo-cong-thuong.webp"
            alt="Đã thông báo Bộ Công Thương"
            width={120}
            height={44}
            className="h-10 w-auto"
          />
        </div>
      </div>
    </footer>
  );
}
