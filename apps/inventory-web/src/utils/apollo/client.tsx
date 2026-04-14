"use client";

import {
  ApolloNextAppProvider,
  ApolloClient,
  InMemoryCache,
} from "@apollo/client-integration-nextjs";
import createUploadLink from "apollo-upload-client/createUploadLink.mjs";
import { setContext } from "@apollo/client/link/context";
import { ApolloLink } from "@apollo/client";
import { getSession } from "next-auth/react";

const CRUD_API_URL = process.env.NEXT_PUBLIC_CRUD_API_URL || "";

export function ApolloWrapper({ children }: React.PropsWithChildren) {
  const client = () => {
    const uploadLink = createUploadLink({
      uri: `${CRUD_API_URL}/query`,
    });

    const authLink = setContext(async (_, { headers }) => {
      const session = await getSession();
      const accessToken = session?.accessToken;

      return {
        headers: {
          ...headers,
          Authorization: accessToken ? `Bearer ${accessToken}` : "",
        },
      };
    });

    return new ApolloClient({
      cache: new InMemoryCache(),
      link: ApolloLink.from([authLink, uploadLink]),
    });
  };

  return (
    <ApolloNextAppProvider makeClient={client}>
      {children}
    </ApolloNextAppProvider>
  );
}
