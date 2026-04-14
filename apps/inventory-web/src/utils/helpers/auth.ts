'use server';

import { signIn as naSignIn, signOut as naSignOut, auth } from '../auth';
import { signOutProvider } from './keycloak';

export async function signIn(provider: string) {
  await naSignIn(provider);
}

export async function signOut() {
  const session = await auth();
  await signOutProvider(session?.refreshToken);
  await naSignOut();
}
