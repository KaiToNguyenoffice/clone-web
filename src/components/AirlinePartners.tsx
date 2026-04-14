import ScrollReveal from "@/components/ScrollReveal";

const airlines = [
  { name: "VietJet Air.com.", style: "text-red-600 font-black text-xl italic tracking-tight" },
  { name: "Vietnam Airlines", style: "text-slate-600 font-semibold text-base tracking-wide" },
  { name: "Jetstar", style: "text-orange-500 font-black text-2xl italic" },
  { name: "BAMBOO", sub: "AIRWAYS", style: "text-green-800 font-bold text-lg tracking-[0.2em]" },
  { name: "UNITED", style: "text-blue-900 font-bold text-xl tracking-widest" },
  { name: "HONGKONG AIRLINES", sub: "香港航空", style: "text-slate-700 font-bold text-xs tracking-wider" },
  { name: "AIRFRANCE", style: "text-slate-800 font-black text-lg tracking-wider" },
  { name: "AIR CANADA", style: "text-slate-800 font-bold text-base tracking-wider" },
  { name: "American Airlines", style: "text-slate-700 font-semibold text-sm" },
  { name: "CATHAY PACIFIC", style: "text-slate-600 font-semibold text-sm tracking-wider" },
  { name: "CHINA AIRLINES", sub: "中華航空", style: "text-slate-800 font-bold text-xs tracking-wider" },
  { name: "EVA AIR", style: "text-green-700 font-black text-xl tracking-wider" },
  { name: "KOREAN AIR", style: "text-blue-800 font-black text-lg tracking-wider" },
  { name: "Malaysia", sub: "airlines", style: "text-slate-700 font-semibold text-base italic" },
  { name: "Philippine Airlines", style: "text-blue-800 font-semibold text-sm" },
];

export default function AirlinePartners() {
  return (
    <section className="bg-slate-50 py-16 relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <svg width="100%" height="100%">
          <pattern id="wave" x="0" y="0" width="200" height="200" patternUnits="userSpaceOnUse">
            <path d="M0,100 Q50,80 100,100 Q150,120 200,100" fill="none" stroke="#0d9488" strokeWidth="1" />
            <path d="M0,130 Q50,110 100,130 Q150,150 200,130" fill="none" stroke="#0d9488" strokeWidth="1" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#wave)" />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-start justify-between mb-10 gap-4">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-foreground italic">
                Đối tác Cùng các
                <br />
                Hãng máy bay lớn
              </h2>
              <div className="w-24 h-1 mt-3 bg-teal-400 rounded" />
            </div>
            <p className="text-sm text-muted-foreground max-w-md">
              Đối tác hàng đầu với các hãng máy bay lớn: Ưu đãi độc
              quyền dành riêng cho bạn
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal stagger className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-x-8 gap-y-10 items-center">
          {airlines.map((airline) => (
            <div
              key={airline.name}
              className="flex flex-col items-center justify-center h-16 text-center card-hover rounded-lg p-2"
            >
              <span className={airline.style}>{airline.name}</span>
              {airline.sub && (
                <span className="text-xs text-slate-500 tracking-wide">{airline.sub}</span>
              )}
            </div>
          ))}
        </ScrollReveal>
      </div>
    </section>
  );
}
