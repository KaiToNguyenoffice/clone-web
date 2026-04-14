export interface ChatMessage {
  id: string;
  role: "user" | "bot";
  content: string;
  timestamp: number;
  suggestions?: string[];
}

interface FaqEntry {
  keywords: string[];
  response: string;
  suggestions?: string[];
}

const FAQ_DATA: FaqEntry[] = [
  // Greeting
  {
    keywords: ["xin chào", "chào", "hello", "hi", "hey", "alo"],
    response:
      "Xin chào! Tôi là trợ lý ảo của Mixivivu 🚢\n\nTôi có thể giúp bạn tìm hiểu về du thuyền Hạ Long, khách sạn, và hỗ trợ đặt phòng. Bạn cần hỗ trợ gì?",
    suggestions: ["Du thuyền Hạ Long", "Đặt phòng khách sạn", "Bảng giá", "Liên hệ tư vấn"],
  },

  // Cruise general
  {
    keywords: ["du thuyền", "du thuyen", "cruise", "tàu", "thuyền"],
    response:
      "Mixivivu cung cấp hơn 100 tour du thuyền Hạ Long sang trọng với giá tốt nhất! 🚢\n\nCác du thuyền nổi bật:\n• Indochine Cruise - 5 sao, từ 3.500.000đ\n• Le Theatre Cruises - 5 sao, sang trọng\n• Orchid Trendy Cruise - 4 sao, giá tốt\n\nBạn có thể xem chi tiết tại trang Du thuyền của chúng tôi.",
    suggestions: ["Xem du thuyền", "Giá du thuyền", "Du thuyền 5 sao", "Đặt du thuyền"],
  },

  // Hotel general
  {
    keywords: ["khách sạn", "khach san", "hotel", "resort", "phòng"],
    response:
      "Chúng tôi hợp tác với nhiều khách sạn & resort hàng đầu Việt Nam! 🏨\n\n• Marriott Nha Trang - 5 sao\n• Crowne Plaza Hạ Long - 5 sao\n• Angsana Quy Nhơn - 5 sao\n• Grand Tourane Đà Nẵng - 5 sao\n\nBạn muốn tìm khách sạn ở khu vực nào?",
    suggestions: ["Khách sạn Hạ Long", "Khách sạn Nha Trang", "Khách sạn Đà Nẵng", "Xem tất cả"],
  },

  // Pricing
  {
    keywords: ["giá", "gia", "bao nhiêu", "chi phí", "phí", "bảng giá", "price"],
    response:
      "Giá dịch vụ tại Mixivivu rất cạnh tranh! 💰\n\n🚢 Du thuyền Hạ Long: từ 1.500.000đ - 8.000.000đ/người\n🏨 Khách sạn: từ 800.000đ - 5.000.000đ/đêm\n\nGiá có thể thay đổi theo mùa và ngày lễ. Để có giá chính xác nhất, vui lòng chọn dịch vụ cụ thể hoặc liên hệ hotline.",
    suggestions: ["Du thuyền giá rẻ", "Khách sạn giá rẻ", "Hotline tư vấn", "Xem du thuyền"],
  },

  // Booking
  {
    keywords: ["đặt phòng", "đặt", "booking", "book", "đặt chỗ", "dat phong"],
    response:
      "Để đặt phòng, bạn có thể:\n\n1️⃣ Chọn du thuyền hoặc khách sạn trên website\n2️⃣ Chọn phòng phù hợp và nhấn \"Đặt phòng\"\n3️⃣ Điền thông tin và xác nhận\n\nNhân viên sẽ liên hệ xác nhận trong vòng 24h.\n\nHoặc gọi ngay Hotline: 0922 222 016 để được hỗ trợ trực tiếp!",
    suggestions: ["Xem du thuyền", "Xem khách sạn", "Gọi hotline", "Hỗ trợ đặt phòng"],
  },

  // Ha Long
  {
    keywords: ["hạ long", "ha long", "halong", "quảng ninh"],
    response:
      "Vịnh Hạ Long - Di sản Thiên nhiên Thế giới! 🌊\n\nĐây là điểm đến số 1 của Mixivivu với hơn 50 du thuyền hoạt động. Trải nghiệm:\n• Ngắm cảnh vịnh trên du thuyền sang trọng\n• Chèo kayak khám phá hang động\n• Tắm biển tại các bãi tắm riêng\n• Thưởng thức hải sản tươi sống",
    suggestions: ["Du thuyền Hạ Long", "Khách sạn Hạ Long", "Bảng giá", "Lịch trình tour"],
  },

  // Nha Trang
  {
    keywords: ["nha trang", "khánh hòa"],
    response:
      "Nha Trang - Thành phố biển tuyệt đẹp! 🏖️\n\nChúng tôi có nhiều khách sạn & resort cao cấp tại Nha Trang:\n• Marriott Resort & Spa\n• Các resort 5 sao view biển\n\nNha Trang nổi tiếng với bãi biển đẹp, hải sản tươi ngon và nhiều hoạt động vui chơi giải trí.",
    suggestions: ["Khách sạn Nha Trang", "Xem giá phòng", "Liên hệ tư vấn"],
  },

  // Da Nang
  {
    keywords: ["đà nẵng", "da nang", "danang"],
    response:
      "Đà Nẵng - Thành phố đáng sống nhất Việt Nam! 🌅\n\nChúng tôi có các khách sạn cao cấp tại Đà Nẵng:\n• Grand Tourane Hotel - view biển tuyệt đẹp\n• Các resort 5 sao ven biển Mỹ Khê\n\nĐà Nẵng còn gần Hội An và Huế - lý tưởng cho chuyến du lịch miền Trung!",
    suggestions: ["Khách sạn Đà Nẵng", "Xem giá phòng", "Liên hệ tư vấn"],
  },

  // Payment
  {
    keywords: ["thanh toán", "trả tiền", "chuyển khoản", "payment", "tiền"],
    response:
      "Mixivivu hỗ trợ nhiều hình thức thanh toán:\n\n💳 Chuyển khoản ngân hàng\n💵 Thanh toán tiền mặt tại văn phòng\n🏦 Thanh toán qua ví điện tử\n\nSau khi đặt phòng, nhân viên sẽ hướng dẫn bạn chi tiết về thanh toán.",
    suggestions: ["Đặt phòng", "Liên hệ tư vấn", "Địa chỉ văn phòng"],
  },

  // Cancel / Refund
  {
    keywords: ["hủy", "hoàn tiền", "cancel", "refund", "đổi lịch", "thay đổi"],
    response:
      "Về chính sách hủy/đổi:\n\n• Hủy trước 7 ngày: Hoàn 100%\n• Hủy trước 3-7 ngày: Hoàn 50%\n• Hủy dưới 3 ngày: Không hoàn tiền\n\n⚠️ Chính sách có thể khác nhau tùy dịch vụ. Vui lòng liên hệ hotline 0922 222 016 để được hỗ trợ cụ thể.",
    suggestions: ["Gọi hotline", "Liên hệ tư vấn", "Điều khoản sử dụng"],
  },

  // Contact
  {
    keywords: ["liên hệ", "hotline", "điện thoại", "gọi", "nhân viên", "tư vấn"],
    response:
      "Bạn có thể liên hệ Mixivivu qua:\n\n📞 Hotline: 0922 222 016 (8:00 - 22:00)\n📧 Email: info@mixivivu.com\n🏢 VP: Tầng 7, số 25, ngõ 38 Yên Lãng, Đống Đa, Hà Nội\n\nHoặc gửi yêu cầu qua trang Liên hệ, chúng tôi sẽ phản hồi trong 24h!",
    suggestions: ["Trang liên hệ", "Gọi hotline", "Gửi email"],
  },

  // 5 star
  {
    keywords: ["5 sao", "cao cấp", "sang trọng", "luxury", "vip"],
    response:
      "Dịch vụ 5 sao tại Mixivivu:\n\n🚢 Du thuyền 5 sao:\n• Indochine Cruise\n• Le Theatre Cruises\n\n🏨 Khách sạn 5 sao:\n• Marriott Nha Trang\n• Crowne Plaza Hạ Long\n• Angsana Quy Nhơn\n\nTất cả đều được chọn lọc kỹ để đảm bảo trải nghiệm tốt nhất!",
    suggestions: ["Du thuyền 5 sao", "Khách sạn 5 sao", "Xem giá", "Đặt ngay"],
  },

  // Thanks
  {
    keywords: ["cảm ơn", "cam on", "thanks", "thank you", "ok", "được rồi"],
    response:
      "Cảm ơn bạn! 😊 Nếu cần thêm hỗ trợ, đừng ngần ngại hỏi tôi nhé.\n\nChúc bạn có chuyến du lịch tuyệt vời cùng Mixivivu! 🎉",
    suggestions: ["Xem du thuyền", "Xem khách sạn", "Trang chủ"],
  },
];

const DEFAULT_RESPONSE: ChatMessage = {
  id: "",
  role: "bot",
  content:
    "Xin lỗi, tôi chưa hiểu câu hỏi của bạn. 😅\n\nBạn có thể thử hỏi về:\n• Du thuyền Hạ Long\n• Khách sạn & resort\n• Giá dịch vụ\n• Cách đặt phòng\n\nHoặc liên hệ hotline 0922 222 016 để được tư vấn trực tiếp!",
  timestamp: 0,
  suggestions: ["Du thuyền", "Khách sạn", "Bảng giá", "Liên hệ tư vấn"],
};

export function generateBotResponse(userMessage: string): ChatMessage {
  const normalized = userMessage.toLowerCase().trim();

  // Find best matching FAQ
  let bestMatch: FaqEntry | null = null;
  let bestScore = 0;

  for (const faq of FAQ_DATA) {
    let score = 0;
    for (const keyword of faq.keywords) {
      if (normalized.includes(keyword)) {
        score += keyword.length; // longer keyword = more specific match
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = faq;
    }
  }

  if (bestMatch && bestScore > 0) {
    return {
      id: crypto.randomUUID(),
      role: "bot",
      content: bestMatch.response,
      timestamp: Date.now(),
      suggestions: bestMatch.suggestions,
    };
  }

  return {
    ...DEFAULT_RESPONSE,
    id: crypto.randomUUID(),
    timestamp: Date.now(),
  };
}

export function getWelcomeMessage(): ChatMessage {
  return {
    id: crypto.randomUUID(),
    role: "bot",
    content:
      "Xin chào! Tôi là trợ lý ảo của Mixivivu 🚢\n\nTôi có thể giúp bạn:\n• Tìm du thuyền Hạ Long phù hợp\n• Tìm khách sạn & resort\n• Thông tin giá và đặt phòng\n• Hỗ trợ các thắc mắc khác\n\nHãy hỏi tôi bất cứ điều gì!",
    timestamp: Date.now(),
    suggestions: ["Du thuyền Hạ Long", "Khách sạn", "Bảng giá", "Liên hệ"],
  };
}
