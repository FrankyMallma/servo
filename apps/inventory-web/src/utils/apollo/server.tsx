import { HttpLink, ApolloLink } from '@apollo/client';
import {
  registerApolloClient,
  ApolloClient,
  InMemoryCache,
} from '@apollo/client-integration-nextjs';
import { setContext } from '@apollo/client/link/context';
import { auth } from '../auth';

const CRUD_API_URL = process.env.NEXT_PUBLIC_CRUD_API_URL || '';

const authLink = setContext(async (_, { headers }) => {
  const session = await auth();
  const accessToken = session?.accessToken;

  return {
    headers: {
      ...headers,
      Authorization: accessToken ? `Bearer ${accessToken}` : '',
    },
  };
});

const httpLink = new HttpLink({
  uri: `${CRUD_API_URL}/query`,
});

export const { getClient, query, PreloadQuery } = registerApolloClient(() => {
  return new ApolloClient({
    cache: new InMemoryCache(),
    link: ApolloLink.from([authLink, httpLink]),
  });
});
