import { describe, it, expect } from "vitest";

// Replicate sanitize function for testing
function sanitize(str: string): string {
  return str.replace(/<[^>]*>/g, "").trim();
}

function sanitizeObject<T extends Record<string, unknown>>(obj: T): T {
  const result = { ...obj };
  for (const key in result) {
    if (typeof result[key] === "string") {
      (result as Record<string, unknown>)[key] = sanitize(result[key] as string);
    }
  }
  return result;
}

describe("sanitize", () => {
  it("strips HTML tags", () => {
    expect(sanitize("<script>alert('xss')</script>Hello")).toBe("alert('xss')Hello");
  });

  it("strips nested tags", () => {
    expect(sanitize("<div><b>bold</b></div>")).toBe("bold");
  });

  it("preserves normal text", () => {
    expect(sanitize("Hello World")).toBe("Hello World");
  });

  it("trims whitespace", () => {
    expect(sanitize("  hello  ")).toBe("hello");
  });

  it("handles empty string", () => {
    expect(sanitize("")).toBe("");
  });
});

describe("sanitizeObject", () => {
  it("sanitizes all string values", () => {
    const input = { name: "<b>John</b>", age: 25, email: "<script>x</script>john@test.com" };
    const result = sanitizeObject(input);
    expect(result.name).toBe("John");
    expect(result.age).toBe(25);
    expect(result.email).toBe("xjohn@test.com");
  });

  it("preserves non-string values", () => {
    const input = { count: 42, active: true, tags: ["a", "b"] };
    const result = sanitizeObject(input);
    expect(result).toEqual(input);
  });
});
