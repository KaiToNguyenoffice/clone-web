import { Quote } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import ScrollReveal from "@/components/ScrollReveal";

const testimonial = {
  content:
    "Lần đầu chị đặt vé bay đi nước ngoài bên em và cảm thấy vô cùng hài lòng! Chị rất cảm ơn bên em tư vấn cho chị chuyến bay, giờ bay đẹp, thời gian nối chuyến hợp lý, không bị mệt. Chắc chắn chị sẽ đặt vé bên em nhiều nhiều...",
  author: "CHỊ GIANG",
  guests: [
    "Chị Lê Thủy",
    "Cô Minh Hòa",
    "Anh Quang Anh",
    "Chị Giang",
    "Bạn Chu Huyền",
    "Cô Giang",
  ],
};

export default function FlightTestimonials() {
  return (
    <section className="max-w-7xl mx-auto px-4 py-16">
      <div className="flex flex-col md:flex-row gap-8 md:gap-16">
        <ScrollReveal direction="left" className="md:w-1/2">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            Đánh giá từ những
            <br />
            người đã trải nghiệm
          </h2>
          <div className="w-24 h-1 bg-teal-400 rounded mb-8" />
        </ScrollReveal>
        <ScrollReveal direction="right" className="md:w-1/2 flex items-start">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Khách hàng chia sẻ về những kỷ niệm tuyệt vời trên chuyến
            du lịch với chúng tôi.
          </p>
        </ScrollReveal>
      </div>

      <ScrollReveal className="mt-8 max-w-3xl">
        <Quote size={28} className="text-teal-600 mb-4" />
        <p className="text-sm text-muted-foreground leading-relaxed mb-4">
          {testimonial.content}
        </p>
        <p className="font-bold text-sm text-foreground mb-6">
          {testimonial.author} -
        </p>
        <div className="flex flex-wrap gap-2">
          {testimonial.guests.map((name) => (
            <Badge
              key={name}
              variant="outline"
              className="text-xs font-normal rounded-full px-4 py-1.5"
            >
              {name}
            </Badge>
          ))}
        </div>
      </ScrollReveal>
    </section>
  );
}
