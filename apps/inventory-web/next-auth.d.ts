import { JWT } from 'next-auth/jwt';
import NextAuth, { DefaultSession } from 'next-auth';

declare module 'next-auth/jwt' {
  interface JWT {
    accessToken?: string;
    refreshToken?: string;
    accessTokenExpires: number;
    roles: UserRole[];
    user_id: string;
    user_name: string;
    user_email: string;
    product_operations_google_sheets_id: string
  }
}

declare module 'next-auth' {
  interface Session {
    accessToken?: string;
    refreshToken?: string;
    accessTokenExpires?: number;
    product_operations_google_sheets_id: string
    user: {
      id: string;
      name: string;
      email: string;
      roles: UserRole[];
    } & DefaultSession['user'];
  }
}
