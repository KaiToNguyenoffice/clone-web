import { describe, it, expect } from "vitest";

// Import slugify directly to test it without server-only guard
// Replicate the function for unit testing
function slugify(text: string): string {
  const vietnameseMap: Record<string, string> = {
    à: "a", á: "a", ả: "a", ã: "a", ạ: "a",
    ă: "a", ắ: "a", ằ: "a", ẳ: "a", ẵ: "a", ặ: "a",
    â: "a", ấ: "a", ầ: "a", ẩ: "a", ẫ: "a", ậ: "a",
    è: "e", é: "e", ẻ: "e", ẽ: "e", ẹ: "e",
    ê: "e", ế: "e", ề: "e", ể: "e", ễ: "e", ệ: "e",
    ì: "i", í: "i", ỉ: "i", ĩ: "i", ị: "i",
    ò: "o", ó: "o", ỏ: "o", õ: "o", ọ: "o",
    ô: "o", ố: "o", ồ: "o", ổ: "o", ỗ: "o", ộ: "o",
    ơ: "o", ớ: "o", ờ: "o", ở: "o", ỡ: "o", ợ: "o",
    ù: "u", ú: "u", ủ: "u", ũ: "u", ụ: "u",
    ư: "u", ứ: "u", ừ: "u", ử: "u", ữ: "u", ự: "u",
    ỳ: "y", ý: "y", ỷ: "y", ỹ: "y", ỵ: "y",
    đ: "d",
  };

  return text
    .toLowerCase()
    .split("")
    .map((char) => vietnameseMap[char] ?? char)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

describe("slugify", () => {
  it("converts Vietnamese text to slug", () => {
    expect(slugify("Du thuyền Indochine")).toBe("du-thuyen-indochine");
  });

  it("handles Vietnamese diacritics", () => {
    expect(slugify("Khách sạn Đà Nẵng")).toBe("khach-san-da-nang");
  });

  it("handles đ character", () => {
    expect(slugify("Đảo Cát Bà")).toBe("dao-cat-ba");
  });

  it("removes special characters", () => {
    expect(slugify("Hello World! @#$%")).toBe("hello-world");
  });

  it("collapses consecutive hyphens", () => {
    expect(slugify("hello---world")).toBe("hello-world");
  });

  it("trims leading and trailing hyphens", () => {
    expect(slugify("--hello--")).toBe("hello");
  });

  it("handles empty string", () => {
    expect(slugify("")).toBe("");
  });

  it("handles numbers", () => {
    expect(slugify("Top 10 Resort 5 sao")).toBe("top-10-resort-5-sao");
  });
});
