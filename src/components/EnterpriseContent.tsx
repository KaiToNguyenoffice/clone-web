"use client";

import Image from "next/image";
import {
  ArrowRight,
  Ship,
  CalendarCheck,
  Users,
  Clock,
  Shield,
  Headphones,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
} from "lucide-react";
import ScrollReveal from "@/components/ScrollReveal";
import AnimatedCounter from "@/components/AnimatedCounter";

const benefits = [
  {
    icon: CalendarCheck,
    title: "Lịch trình phù hợp với yêu cầu của doanh nghiệp",
    description:
      "Du thuyền sẽ xây dựng lịch trình phù hợp với từng sự kiện của doanh nghiệp: du lịch cùng công ty, tri ân nhân viên, hội thảo hay làm việc với đối tác.",
  },
  {
    icon: Ship,
    title: "Đa dạng trong sự lựa chọn các du thuyền",
    description:
      "Tuỳ vào nhu cầu của doanh nghiệp, chúng tôi sẽ tư vấn cung cấp du thuyền phù hợp về: số lượng phòng nghỉ, boong tàu rộng rãi hay chi phí hợp lý.",
  },
  {
    icon: Clock,
    title: "Thời gian linh hoạt",
    description:
      "Chúng tôi sẽ tư vấn thời gian linh hoạt nhất phù hợp với tính chất của sự kiện và lịch làm việc trước và sau chuyến đi của quý doanh nghiệp.",
  },
  {
    icon: Shield,
    title: "Cam kết chất lượng dịch vụ",
    description:
      "Mixivivu cam kết cung cấp dịch vụ du thuyền chất lượng cao với tiêu chuẩn 5 sao, đảm bảo sự hài lòng tuyệt đối của quý doanh nghiệp.",
  },
  {
    icon: Users,
    title: "Đội ngũ tư vấn chuyên nghiệp",
    description:
      "Đội ngũ nhân viên giàu kinh nghiệm, nhiệt tình sẽ hỗ trợ quý doanh nghiệp trong suốt quá trình từ tư vấn đến khi hoàn thành chuyến đi.",
  },
  {
    icon: Headphones,
    title: "Hỗ trợ 24/7",
    description:
      "Đường dây nóng hoạt động 24/7, sẵn sàng hỗ trợ quý doanh nghiệp mọi lúc mọi nơi, đảm bảo chuyến đi suôn sẻ và thuận tiện.",
  },
];

const services = [
  {
    title: "Team Building",
    description:
      "Tổ chức hoạt động team building trên du thuyền Hạ Long với các trò chơi đội nhóm, gala dinner và các hoạt động ngoài trời hấp dẫn.",
    image: "/images/halong.webp",
  },
  {
    title: "Hội thảo & Sự kiện",
    description:
      "Không gian hội thảo trên du thuyền với đầy đủ trang thiết bị hiện đại, phù hợp cho các buổi seminar, workshop hay ra mắt sản phẩm.",
    image: "/images/lanha.webp",
  },
  {
    title: "Tri ân khách hàng & Đối tác",
    description:
      "Chương trình du lịch tri ân dành riêng cho khách hàng VIP, đối tác quan trọng với dịch vụ đẳng cấp 5 sao trên vịnh Hạ Long.",
    image: "/images/catba.webp",
  },
];

const steps = [
  {
    step: "01",
    title: "Liên hệ tư vấn",
    description:
      "Quý doanh nghiệp liên hệ với Mixivivu qua hotline hoặc email để được tư vấn chi tiết.",
  },
  {
    step: "02",
    title: "Lên kế hoạch",
    description:
      "Mixivivu xây dựng lịch trình và chương trình phù hợp với yêu cầu của doanh nghiệp.",
  },
  {
    step: "03",
    title: "Xác nhận & Thanh toán",
    description:
      "Doanh nghiệp xác nhận chương trình, ký hợp đồng và thanh toán theo chính sách linh hoạt.",
  },
  {
    step: "04",
    title: "Khởi hành",
    description:
      "Đội ngũ Mixivivu đồng hành cùng quý doanh nghiệp trong suốt chuyến đi, đảm bảo trải nghiệm hoàn hảo.",
  },
];

export default function EnterpriseContent() {
  return (
    <>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-teal-700 via-teal-600 to-teal-800 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <Image src="/images/halong.webp" alt="" fill className="object-cover" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 py-20 md:py-28">
          <div className="max-w-2xl">
            <span className="inline-block bg-white/15 backdrop-blur-sm text-white text-xs font-medium px-4 py-1.5 rounded-full mb-6 hero-reveal">
              Dành cho doanh nghiệp
            </span>
            <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-6 hero-reveal hero-reveal-delay-1">
              Mixivivu - Tour Du thuyền Hạ Long: Kết nối doanh nghiệp
            </h1>
            <p className="text-white/80 text-base md:text-lg leading-relaxed mb-8 max-w-xl hero-reveal hero-reveal-delay-2">
              Với sự trải nghiệm thực tế, Công ty TNHH Du lịch và Dịch vụ
              MixiVivu mong muốn đưa du thuyền Hạ Long trở thành lựa chọn đầu
              tiên cho doanh nghiệp.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 hero-reveal hero-reveal-delay-3">
              <a
                href="#lien-he"
                className="inline-flex items-center justify-center gap-2 bg-white text-teal-700 font-semibold rounded-full px-8 py-3 hover:bg-teal-50 transition-colors text-sm btn-ripple"
              >
                Liên hệ ngay <ArrowRight size={16} />
              </a>
              <a
                href="tel:0922222016"
                className="inline-flex items-center justify-center gap-2 border border-white/40 text-white rounded-full px-8 py-3 hover:bg-white/10 transition-colors text-sm"
              >
                <Phone size={16} /> 0922222016
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <ScrollReveal>
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
              Tại sao chọn Mixivivu cho doanh nghiệp?
            </h2>
            <p className="text-muted-foreground text-sm max-w-2xl mx-auto">
              Chúng tôi cung cấp dịch vụ du thuyền chuyên biệt dành cho doanh
              nghiệp với nhiều ưu điểm vượt trội
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal stagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {benefits.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.title}
                className="bg-white border border-gray-100 rounded-2xl p-6 card-hover group"
              >
                <div className="w-12 h-12 rounded-xl bg-teal-50 flex items-center justify-center mb-4 group-hover:bg-teal-100 transition-colors">
                  <Icon size={22} className="text-teal-600" />
                </div>
                <h3 className="font-bold text-gray-900 text-sm mb-2">{b.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{b.description}</p>
              </div>
            );
          })}
        </ScrollReveal>
      </section>

      {/* Services */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <ScrollReveal>
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
                Dịch vụ dành cho doanh nghiệp
              </h2>
              <p className="text-muted-foreground text-sm max-w-2xl mx-auto">
                Đa dạng chương trình du thuyền phù hợp với mọi nhu cầu của doanh nghiệp
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal stagger className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {services.map((s) => (
              <div
                key={s.title}
                className="bg-white rounded-2xl overflow-hidden shadow-sm card-hover group"
              >
                <div className="relative h-48 overflow-hidden">
                  <Image
                    src={s.image}
                    alt={s.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-gray-900 mb-2">{s.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{s.description}</p>
                </div>
              </div>
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* Process Steps */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <ScrollReveal>
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
              Quy trình hợp tác
            </h2>
            <p className="text-muted-foreground text-sm max-w-lg mx-auto">
              4 bước đơn giản để bắt đầu chuyến du thuyền doanh nghiệp
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal stagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((s, i) => (
            <div key={s.step} className="relative text-center">
              <div className="w-16 h-16 rounded-full bg-teal-600 text-white flex items-center justify-center mx-auto mb-4 text-xl font-bold animate-float" style={{ animationDelay: `${i * 0.5}s` }}>
                {s.step}
              </div>
              {i < steps.length - 1 && (
                <div className="hidden lg:block absolute top-8 left-[60%] w-[80%] border-t-2 border-dashed border-teal-200" />
              )}
              <h3 className="font-bold text-gray-900 text-sm mb-2">{s.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{s.description}</p>
            </div>
          ))}
        </ScrollReveal>
      </section>

      {/* Stats with animated counters */}
      <section className="bg-teal-600 text-white py-14">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-3xl md:text-4xl font-bold mb-1">
                <AnimatedCounter end={500} suffix="+" />
              </p>
              <p className="text-sm text-white/70">Doanh nghiệp đã phục vụ</p>
            </div>
            <div>
              <p className="text-3xl md:text-4xl font-bold mb-1">
                <AnimatedCounter end={100} suffix="+" />
              </p>
              <p className="text-sm text-white/70">Du thuyền đối tác</p>
            </div>
            <div>
              <p className="text-3xl md:text-4xl font-bold mb-1">
                <AnimatedCounter end={98} suffix="%" />
              </p>
              <p className="text-sm text-white/70">Khách hàng hài lòng</p>
            </div>
            <div>
              <p className="text-3xl md:text-4xl font-bold mb-1">
                <AnimatedCounter end={5} suffix=" năm" />
              </p>
              <p className="text-sm text-white/70">Kinh nghiệm</p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Form */}
      <section id="lien-he" className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <ScrollReveal direction="left">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
              Liên hệ với Mixivivu
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-8">
              Quý doanh nghiệp vui lòng để lại thông tin, chúng tôi sẽ liên hệ
              tư vấn trong thời gian sớm nhất.
            </p>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center shrink-0">
                  <Phone size={18} className="text-teal-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Hotline</p>
                  <a href="tel:0922222016" className="text-sm text-teal-600 hover:underline">
                    0922222016
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center shrink-0">
                  <Mail size={18} className="text-teal-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Email</p>
                  <a href="mailto:info@mixivivu.com" className="text-sm text-teal-600 hover:underline">
                    info@mixivivu.com
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center shrink-0">
                  <MapPin size={18} className="text-teal-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Văn phòng</p>
                  <p className="text-sm text-muted-foreground">
                    Tầng 7, số nhà 25, ngõ 38 phố Yên Lãng, phường Láng Hạ, quận Đống Đa, TP. Hà Nội
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              {["Tư vấn miễn phí", "Báo giá trong 24h", "Hỗ trợ 24/7"].map((label) => (
                <span key={label} className="inline-flex items-center gap-1.5 text-xs text-teal-700 bg-teal-50 rounded-full px-3 py-1.5">
                  <CheckCircle2 size={13} /> {label}
                </span>
              ))}
            </div>
          </ScrollReveal>

          <ScrollReveal direction="right">
            <div className="bg-white border border-gray-100 rounded-2xl p-6 md:p-8 shadow-sm">
              <h3 className="font-bold text-lg text-gray-900 mb-6">Gửi yêu cầu tư vấn</h3>
              <form className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-gray-700 mb-1.5 block">Họ và tên *</label>
                    <input type="text" placeholder="Nhập họ và tên" className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-teal-400 transition-colors placeholder:text-gray-400" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-700 mb-1.5 block">Số điện thoại *</label>
                    <input type="tel" placeholder="Nhập số điện thoại" className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-teal-400 transition-colors placeholder:text-gray-400" />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700 mb-1.5 block">Email *</label>
                  <input type="email" placeholder="Nhập email doanh nghiệp" className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-teal-400 transition-colors placeholder:text-gray-400" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700 mb-1.5 block">Tên doanh nghiệp</label>
                  <input type="text" placeholder="Nhập tên doanh nghiệp" className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-teal-400 transition-colors placeholder:text-gray-400" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-gray-700 mb-1.5 block">Số lượng người</label>
                    <input type="number" placeholder="VD: 50" min="1" className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-teal-400 transition-colors placeholder:text-gray-400" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-700 mb-1.5 block">Ngày dự kiến</label>
                    <input type="date" className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-teal-400 transition-colors text-gray-700" />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700 mb-1.5 block">Nội dung yêu cầu</label>
                  <textarea rows={4} placeholder="Mô tả yêu cầu của doanh nghiệp..." className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-teal-400 transition-colors resize-none placeholder:text-gray-400" />
                </div>
                <button type="submit" className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-xl py-3 text-sm transition-colors btn-ripple">
                  Gửi yêu cầu tư vấn
                </button>
              </form>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
