import { describe, expect, it } from "vitest";
import { sanitizeRichHtml } from "@/lib/security/sanitize";

describe("sanitizeRichHtml", () => {
  it("removes script tags, event handlers, and javascript URIs", () => {
    const dirty =
      '<p onclick="alert(1)">Hello</p><script>steal()</script><a href="javascript:alert(2)">Click</a><img src="x" onerror="xss()" />';
    const clean = sanitizeRichHtml(dirty);

    expect(clean).not.toContain("<script");
    expect(clean).not.toContain("onclick");
    expect(clean).not.toContain("onerror");
    expect(clean).not.toContain("javascript:");
    expect(clean).toContain("<p>Hello</p>");
  });
});
