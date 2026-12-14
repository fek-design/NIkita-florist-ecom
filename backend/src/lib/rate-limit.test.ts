import { describe, expect, it } from "vitest";
import { callerIp, isLoopback } from "./rate-limit.js";

describe("callerIp", () => {
  it("takes the first forwarded address", () => {
    expect(
      callerIp({ "x-forwarded-for": "1.2.3.4, 10.0.0.1" }, "9.9.9.9"),
    ).toBe("1.2.3.4");
  });
  it("falls back to x-real-ip, then the socket", () => {
    expect(callerIp({ "x-real-ip": "5.6.7.8" }, "9.9.9.9")).toBe("5.6.7.8");
    expect(callerIp({}, "9.9.9.9")).toBe("9.9.9.9");
  });
});

describe("isLoopback", () => {
  it("knows this machine from a real client", () => {
    expect(isLoopback("::1")).toBe(true);
    expect(isLoopback("127.0.0.1")).toBe(true);
    expect(isLoopback("203.0.113.5")).toBe(false);
  });
});
