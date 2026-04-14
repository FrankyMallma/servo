"use client";

import { useState } from "react";
import axios from "axios";
import { getSession } from "next-auth/react";
import { z } from "zod";
import { AsyncEventHandler } from "@inventory/types/handlers";

const GATEWAY_API_URL = process.env.NEXT_PUBLIC_GATEWAY_API_URL;

// 1. Define the schema for an individual product operation
const ProductOperationSchema = z.object({
  date: z.string(),
  code: z.string(),
  description: z.string(),
  category: z.string(),
});

// 2. Update the main schema to require the array and the Google Sheets ID
const ApplyProductsGoogleSheetSchema = z.object({
  product_operations: z.array(ProductOperationSchema),
  google_sheets_id: z.string(),
});

export type ApplyProductsGoogleSheetVariables = z.infer<
  typeof ApplyProductsGoogleSheetSchema
>;

export const useApplyProductsGoogleSheet = (): AsyncEventHandler<
  ApplyProductsGoogleSheetVariables,
  void
> => {
  const [loading, setLoading] = useState<boolean>(false);

  const event = async (
    input: ApplyProductsGoogleSheetVariables,
  ): Promise<void> => {
    setLoading(true);
    try {
      const session = await getSession();
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session?.accessToken}`,
      };

      const URL = `${GATEWAY_API_URL}/api/inventory/storage/save-product-operations-google-sheets`;

      // Validates the input matches the new schema structure before sending
      const payload = ApplyProductsGoogleSheetSchema.parse(input);

      await axios({
        url: URL,
        method: "POST",
        headers,
        data: payload,
      });
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return { event, loading };
};

export { ApplyProductsGoogleSheetSchema };
