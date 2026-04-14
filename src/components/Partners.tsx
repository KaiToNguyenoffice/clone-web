import Image from "next/image";
import ScrollReveal from "@/components/ScrollReveal";

const partners = [
  { name: "Stellar of the Seas", logo: "/images/partners/partner16.png" },
  { name: "Genesis Regal", logo: "/images/partners/partner17.png" },
  { name: "Paradise Vietnam", logo: "/images/partners/partner18.png" },
  { name: "Capella Cruise", logo: "/images/partners/partner19.png" },
  { name: "Bhaya Cruise", logo: "/images/partners/partner20.png" },
  { name: "Rosy Cruise", logo: "/images/partners/partner21.png" },
];

export default function Partners() {
  // Double the list for seamless marquee loop
  const doubled = [...partners, ...partners];

  return (
    <section className="bg-muted/50 py-16 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-start justify-between mb-10 gap-4">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">
              Khách hàng của Mixivivu
            </h2>
            <p className="text-sm text-muted-foreground max-w-md">
              Mixivivu mang đến một trải nghiệm hoàn toàn mới, trải nghiệm đẳng cấp 5 sao cho khách hàng
            </p>
          </div>
        </ScrollReveal>

        {/* Marquee logos */}
        <div className="relative">
          <div className="flex animate-marquee w-max gap-12 items-center">
            {doubled.map((partner, i) => (
              <div
                key={`${partner.name}-${i}`}
                className="flex items-center justify-center shrink-0 opacity-60 hover:opacity-100 transition-opacity h-16 w-32"
              >
                <Image
                  src={partner.logo}
                  alt={partner.name}
                  width={120}
                  height={48}
                  className="object-contain h-10 w-auto grayscale hover:grayscale-0 transition-all duration-300"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
