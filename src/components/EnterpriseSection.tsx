import Image from "next/image";
import { ArrowRight } from "lucide-react";
import ScrollReveal from "@/components/ScrollReveal";

const features = [
  {
    title: "Lịch trình phù hợp với yêu cầu của doanh nghiệp",
    description:
      "Du thuyền sẽ xây dựng lịch trình phù hợp với từng sự kiện của doanh nghiệp: du lịch cùng công ty, tri ân nhân viên, hội thảo hay làm việc với đối tác.",
    image: "/images/halong.webp",
  },
  {
    title: "Đa dạng trong sự lựa chọn các du thuyền",
    description:
      "Tuỳ vào nhu cầu của doanh nghiệp, chúng tôi sẽ tư vấn cung cấp du thuyền phù hợp về: số lượng phòng nghỉ, boong tàu rộng rãi hay chi phí hợp lý.",
    image: "/images/lanha.webp",
  },
  {
    title: "Thời gian linh hoạt",
    description:
      "Chúng tôi sẽ tư vấn thời gian linh hoạt nhất phù hợp với tính chất của sự kiện và lịch làm việc trước và sau chuyến đi của quý doanh nghiệp.",
    image: "/images/catba.webp",
  },
];

export default function EnterpriseSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 py-16">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Left: Text */}
        <ScrollReveal direction="left">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 leading-snug mb-6">
            Mixivivu - Tour Du thuyền Hạ Long: Kết nối doanh nghiệp, khám phá vẻ đẹp tự nhiên
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed mb-6">
            Với sự trải nghiệm thực tế, Công ty TNHH Du lịch và Dịch vụ MixiVivu mong muốn đưa du thuyền Hạ Long trở thành một lựa chọn đầu tiên cho doanh nghiệp. Nhiều chương trình du lịch hấp dẫn, đa dạng kết hợp sẽ đem đến cho quý doanh nghiệp sự hài lòng và thuận tiện. Du thuyền Hạ Long cũng sẽ là một món quà tri ân vô cùng ý nghĩa dành cho nhân viên của quý doanh nghiệp. Bên cạnh đó, du thuyền Hạ Long còn rất phù hợp cho những cuộc hội thảo, hợp tác đầu tư hay giao lưu của quý doanh nghiệp.
          </p>
          <button className="inline-flex items-center gap-2 text-sm font-medium text-teal-600 border border-teal-600 rounded-full px-6 py-2.5 hover:bg-teal-50 transition-colors btn-ripple">
            Liên hệ với Mixivivu
            <ArrowRight size={15} />
          </button>
        </ScrollReveal>

        {/* Right: Feature cards */}
        <ScrollReveal direction="right" className="space-y-5">
          {features.map((feature, i) => (
            <div
              key={feature.title}
              className="flex gap-4 items-start card-hover rounded-xl p-2 -m-2"
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              <div className="w-28 h-20 rounded-xl overflow-hidden shrink-0 relative">
                <Image
                  src={feature.image}
                  alt={feature.title}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-sm text-gray-900 mb-1.5 leading-snug">
                  {feature.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </ScrollReveal>
      </div>
    </section>
  );
}
