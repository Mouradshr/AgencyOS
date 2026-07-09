import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const isAuthPage = pathname.startsWith("/login");
  const isDashboardPage = pathname.startsWith("/dashboard");
  const isHomePage = pathname === "/";

  if (isHomePage) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (!user && isDashboardPage) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (user && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (user && isDashboardPage) {
    const { data: profile } = await supabase
      .from("users")
      .select("role")
      .eq("id", user.id)
      .single();

    const role = (profile?.role || "cold_caller") as string;

    if (pathname.startsWith("/dashboard/ceo") && role !== "ceo") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    if (pathname.startsWith("/dashboard/cold-caller") && role !== "cold_caller") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    if (pathname.startsWith("/dashboard/developer") && role !== "developer") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    if (pathname === "/dashboard") {
      const urls: Record<string, string> = {
        ceo: "/dashboard/ceo",
        cold_caller: "/dashboard/cold-caller",
        developer: "/dashboard/developer",
      };
      return NextResponse.redirect(new URL(urls[role], request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login/:path*", "/dashboard/:path*"],
};
