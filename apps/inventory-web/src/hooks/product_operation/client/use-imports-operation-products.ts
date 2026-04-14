"use client";

import { useState } from "react";
import axios from "axios";
import { getSession } from "next-auth/react";
import { z } from "zod";
import { AsyncEventHandler } from "@inventory/types/handlers";
import { getErrorMessage } from "react-helpers";

const GATEWAY_API_URL = process.env.NEXT_PUBLIC_GATEWAY_API_URL;

const ProductOperationSchema = z.object({
  date: z
    .string()
    .regex(/^\d{2}\/\d{2}\/\d{4}$/, "Date must be in DD/MM/YYYY format"),
  sku: z.string().min(1, "SKU is required"),
  quantity: z.number().int().positive("Quantity must be a positive integer"),
  unit_price: z.number().nonnegative("Unit price cannot be negative"),
  from: z.string().min(1, "Origin 'from' is required"),
  to: z.string().min(1, "Destination 'to' is required"),
  observations: z.string().optional(),
});

const ImportsProductOperationsSchema = z.object({
  products_operation: z
    .array(ProductOperationSchema)
    .min(1, "At least one product operation is required"),
});

export type ImportsProductOperationsVariables = z.infer<
  typeof ImportsProductOperationsSchema
>;

// Define the type for the returned data
export interface ImportedOperationRow {
  id: number;
  sku: string;
}

// Change the return type from `void` to `ImportedOperationRow[]`
export const useImportProductOperations = (): AsyncEventHandler<
  ImportsProductOperationsVariables,
  ImportedOperationRow[]
> => {
  const [loading, setLoading] = useState<boolean>(false);

  const event = async (
    input: ImportsProductOperationsVariables,
  ): Promise<ImportedOperationRow[]> => {
    setLoading(true);
    try {
      const payload = ImportsProductOperationsSchema.parse(input);
      const session = await getSession();

      if (!session?.accessToken) {
        throw new Error("Authentication error: No access token found.");
      }

      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.accessToken}`,
      };

      const URL = `${GATEWAY_API_URL}/api/inventory/imports/product-operations`;

      const response = await axios({
        url: URL,
        method: "POST",
        headers,
        data: payload,
      });

      // Extract and return strictly the rows array: [{ id: 3, sku: "PROD-001" }, ...]
      return response.data.data.rows;
    } catch (error) {
      const errorMessage = getErrorMessage(error);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return { event, loading };
};

export { ImportsProductOperationsSchema };
