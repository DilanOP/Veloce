import { afterEach, describe, expect, it, vi } from "vitest";
import { BRAND } from "@/lib/brand";
import { getSupabaseEnv } from "@/lib/supabase/env";

describe("brand", () => {
  it("uses the Veloce palette", () => {
    expect(BRAND.colors.background).toBe("#111111");
    expect(BRAND.colors.accent).toBe("#00D2FF");
  });
});

describe("getSupabaseEnv", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("throws a clear error when variables are missing", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    expect(() => getSupabaseEnv()).toThrow(/NEXT_PUBLIC_SUPABASE_URL/);
  });

  it("returns the values when set", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
    expect(getSupabaseEnv()).toEqual({ url: "https://example.supabase.co", anonKey: "anon" });
  });
});
