import { auth, BASE_PATH } from "@inventory/utils/auth";
import { NextResponse } from "next/server";
import { getResourceByPath } from "./utils/permission";
import { NextAuthRequest } from "next-auth";

const proxy: any = auth(async (req: NextAuthRequest) => {
  const reqUrl = new URL(req.url);
  const pathname = reqUrl.pathname;
  const session = req?.auth?.user;

  if (!session) {
    return NextResponse.redirect(
      new URL(
        `${BASE_PATH}/signin?callbackUrl=${encodeURIComponent(
          reqUrl?.pathname,
        )}`,
        req.url,
      ),
    );
  }

  if (pathname === "/no-authorized") {
    const resource = await getResourceByPath("/");
    const allowedPage = session.roles.some(
      (userRole) =>
        resource?.roles.map(String).includes(String(userRole)) || false,
    );
    if (allowedPage) {
      return NextResponse.redirect(new URL("/", req.url));
    }
    return NextResponse.next();
  }

  if (!session.roles || session.roles.length === 0) {
    if (pathname !== "/no-authorized") {
      return NextResponse.redirect(new URL("/no-authorized", req.url));
    }
    return NextResponse.next();
  }

  if (pathname === "/no-authorized") {
    return NextResponse.redirect(new URL("/", req.url));
  }
  const resource = await getResourceByPath(pathname);

  const allowedPage = session.roles.some(
    (userRole) =>
      resource?.roles.map(String).includes(String(userRole)) || false,
  );

  if (!allowedPage) {
    return NextResponse.redirect(new URL("/no-authorized", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/",
    "/suppliers",
    "/inventory",
    "/inventory/:path*",
    "/no-authorized",
  ],
};

export { proxy as proxy };
