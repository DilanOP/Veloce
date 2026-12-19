import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Landing point of the e-mail confirmation link. Always redirects to a fixed internal path. */
export async function GET(request: NextRequest) {
  const { origin, searchParams } = request.nextUrl;
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}/panel`);
  }

  // Link opened on another device or already used: the account may still be confirmed.
  return NextResponse.redirect(`${origin}/ingresar?confirmacion=pendiente`);
}
