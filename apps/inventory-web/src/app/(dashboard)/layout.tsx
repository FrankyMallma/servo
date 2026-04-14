import { SessionProvider } from "next-auth/react";
import { BASE_PATH } from "@inventory/utils/auth";
import { ApolloWrapper } from "@inventory/utils/apollo/client";
import { MenuRoles } from "@inventory/components/layout";
import { Toaster } from "react-ui";
import { Suspense } from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>
        <SessionProvider basePath={BASE_PATH}>
          <ApolloWrapper>
            <div className="h-dvh grid grid-cols-[auto_1fr] overflow-hidden">
              <MenuRoles />
              <div className="overflow-auto grid">
                <Suspense>{children}</Suspense>
              </div>
            </div>
          </ApolloWrapper>
        </SessionProvider>
        <Toaster richColors />
      </body>
    </html>
  );
}
