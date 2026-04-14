"use client";

import { signOut } from "@inventory/utils/helpers";
import { Button } from "react-ui";

export default function NoAuthorizedPage() {
  return (
    <div className="w-screen h-screen flex flex-col items-center justify-center">
      No autorized
      <Button
        className="bg-error text-on-error"
        onClick={async () => {
          await signOut();
        }}
      >
        Cerrar Sesión
      </Button>
    </div>
  );
}
