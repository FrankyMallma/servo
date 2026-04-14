"use server";
import axios from "axios";

export interface AuthResponseToken {
  access_token: string;
  expires_in: number;
  refresh_expires_in: number;
  refresh_token: string;
  token_type: string;
  id_token: string;
  session_state: string;
  scope: string;
}

export interface AuthUserInfo {
  sub: string;
  name: string;
  product_operations_google_sheets_id: string
  email: string;
  resource_access?: any;
  realm_access: {
    roles: string[];
  };
}

const KEYCLOAK_REALM_URL = `${process.env.KC_SERVER_URL}/realms/${process.env.KC_REALM}`;
const KEYCLOAK_CLIENT_ID = process.env.KC_CLIENT_ID || "";
const KEYCLOAK_CLIENT_SECRET = process.env.KC_CLIENT_SECRET || "";

export const signInWithEmailPassword = async (
  email: string,
  password: string
): Promise<AuthResponseToken | undefined> => {
  try {
    const headers = {
      "content-type": "application/x-www-form-urlencoded",
    };

    const URL = `${KEYCLOAK_REALM_URL}/protocol/openid-connect/token`;

    const response = await axios(URL, {
      method: "POST",
      headers,
      data: {
        client_id: KEYCLOAK_CLIENT_ID,
        grant_type: "password",
        client_secret: KEYCLOAK_CLIENT_SECRET,
        scope: "openid profile",
        username: email,
        password,
      },
    });

    if (response.status === 200) {
      const data: AuthResponseToken = response.data;
      return data;
    } else {
      throw new Error("cdcs");
    }
  } catch (error) {
    console.log("Error signInWithEmailPassword");
    return undefined;
  }
};

export const refreshToken = async (
  refresh_token?: string
): Promise<AuthResponseToken | undefined> => {
  if (!refresh_token) {
    return;
  }
  try {
    const headers = {
      "content-type": "application/x-www-form-urlencoded",
    };

    const URL = `${KEYCLOAK_REALM_URL}/protocol/openid-connect/token`;

    const response = await axios(URL, {
      method: "POST",
      headers,
      data: {
        client_id: KEYCLOAK_CLIENT_ID,
        grant_type: "refresh_token",
        client_secret: KEYCLOAK_CLIENT_SECRET,
        refresh_token: refresh_token,
      },
    });

    if (response.status === 200) {
      const data: AuthResponseToken = response.data;
      return data;
    } else {
      throw new Error("Token not active");
    }
  } catch (error) {
    console.log("Error refreshToken");
    return undefined;
  }
};

export const getUserInfo = async (
  access_token: string
): Promise<AuthUserInfo | null> => {
  try {
    const headers = {
      "content-type": "application/x-www-form-urlencoded",
      Authorization: `Bearer ${access_token}`,
    };

    const URL = `${KEYCLOAK_REALM_URL}/protocol/openid-connect/userinfo`;

    const response = await axios(URL, {
      method: "POST",
      headers,
      data: {
        client_id: KEYCLOAK_CLIENT_ID,
        client_secret: KEYCLOAK_CLIENT_SECRET,
      },
    });

    if (response.status === 200) {
      const data: AuthUserInfo = {
        email: response.data.email,
        name: response.data.name,
        product_operations_google_sheets_id: response.data.product_operations_google_sheets_id,
        resource_access: response.data.resource_access,
        sub: response.data.sub,
        realm_access: response.data.realm_access,
      };
      return data;
    }
    return null;
  } catch {
    return null;
  }
};

export const validate = async (refresh_token?: string): Promise<boolean> => {
  try {
    if (refresh_token) {
      const headers = {
        "content-type": "application/x-www-form-urlencoded",
      };

      const URL = `${KEYCLOAK_REALM_URL}/protocol/openid-connect/token/introspect`;
      const { data } = await axios(URL, {
        method: "POST",
        headers,
        data: {
          client_id: KEYCLOAK_CLIENT_ID,
          client_secret: KEYCLOAK_CLIENT_SECRET,
          token: refresh_token,
        },
      });

      return data.active;
    }
    return false;
  } catch (error) {
    return false;
  }
};

export const signOutProvider = async (
  refresh_token?: string
): Promise<void> => {
  try {
    if (refresh_token) {
      const headers = {
        "Content-Type": "application/x-www-form-urlencoded",
      };

      const URL = `${KEYCLOAK_REALM_URL}/protocol/openid-connect/logout`;
      await axios(URL, {
        method: "POST",
        headers,
        data: {
          client_id: KEYCLOAK_CLIENT_ID,
          client_secret: KEYCLOAK_CLIENT_SECRET,
          refresh_token,
        },
      });
    }
  } catch (error) {
    console.log("Error al cerrar sesión en el servidor");
  }
};
