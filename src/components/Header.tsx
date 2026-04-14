"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Menu, X, Phone, User, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";

const navLinks = [
  { label: "Tìm du thuyền", href: "/du-thuyen" },
  { label: "Tìm vé máy bay", href: "/ve-may-bay" },
  { label: "Tìm khách sạn", href: "/khach-san" },
  { label: "Doanh nghiệp", href: "/doanh-nghiep" },
  { label: "Blog", href: "/blog" },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { data: session, status } = useSession();

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
        <Link href="/" className="flex items-center">
          <Image
            src="/images/logo.webp"
            alt="Mixivivu"
            width={140}
            height={40}
            className="h-10 w-auto"
            priority
          />
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm transition-colors relative pb-5 ${
                  isActive
                    ? "text-teal-600 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-teal-600"
                    : "text-gray-700 hover:text-teal-600"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <a
            href="tel:0922222016"
            className="flex items-center gap-1.5 text-sm font-medium text-teal-700"
          >
            <Phone size={16} />
            Hotline: 0922222016
          </a>

          {status === "authenticated" && session ? (
            <Link href="/tai-khoan">
              <Button
                variant="outline"
                className="rounded-full px-4 gap-2 border-teal-200 text-teal-700 hover:bg-teal-50"
              >
                <User size={16} />
                {session.user?.name || "Tai khoan"}
              </Button>
            </Link>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/dang-nhap">
                <Button variant="outline" className="rounded-full px-4 gap-2 text-sm">
                  <LogIn size={16} />
                  Dang nhap
                </Button>
              </Link>
              <Link href="/lien-he">
                <Button className="bg-teal-600 hover:bg-teal-700 text-white rounded-full px-5">
                  Lien he Mixivivu
                </Button>
              </Link>
            </div>
          )}
        </div>

        <button
          className="md:hidden p-2"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t bg-white px-4 pb-4 menu-slide-enter">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block py-2 text-sm text-gray-700"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <a
            href="tel:0922222016"
            className="block py-2 text-sm font-medium text-teal-700"
          >
            Hotline: 0922222016
          </a>
          {status === "authenticated" ? (
            <Link
              href="/tai-khoan"
              className="block py-2 text-sm font-medium text-teal-600"
              onClick={() => setMobileOpen(false)}
            >
              Tài khoản của tôi
            </Link>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link
                href="/dang-nhap"
                className="text-sm font-medium text-teal-600"
                onClick={() => setMobileOpen(false)}
              >
                Đăng nhập
              </Link>
              <span className="text-gray-300">|</span>
              <Link
                href="/dang-ky"
                className="text-sm font-medium text-teal-600"
                onClick={() => setMobileOpen(false)}
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
