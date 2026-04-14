"use client";

import { useState } from "react";
import axios from "axios";
import { getSession } from "next-auth/react";
import { z } from "zod";
import { AsyncEventHandler } from "@inventory/types/handlers";
import { parse } from "date-fns";

const GATEWAY_API_URL = process.env.NEXT_PUBLIC_GATEWAY_API_URL;

const GetGoogleSheetsProductOperationsSchema = z.object({
  google_sheets_id: z.string(),
});

export type GetGoogleSheetsProductOperationsVariables = z.infer<
  typeof GetGoogleSheetsProductOperationsSchema
>;

export interface PreviewProductOperation {
  operation_date: Date;
  product_sku: string;
  quantity: number;
  unit_price: number;
  description: string;
  category: string; // Added this since it comes from the sheet
  from: string;
  to: string;
  observations?: string;
}

export const useGetGoogleSheetsProductOperations = (): AsyncEventHandler<
  GetGoogleSheetsProductOperationsVariables,
  PreviewProductOperation[]
> => {
  const [loading, setLoading] = useState<boolean>(false);

  const event = async (
    input: GetGoogleSheetsProductOperationsVariables,
  ): Promise<PreviewProductOperation[]> => {
    setLoading(true);
    try {
      const session = await getSession();
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session?.accessToken}`,
      };

      const URL = `${GATEWAY_API_URL}/api/inventory/storage/load-product-operations-google-sheets`;

      const payload = GetGoogleSheetsProductOperationsSchema.parse(input);

      const { data: result } = await axios({
        url: URL,
        method: "GET",
        headers,
        params: payload,
      });
      const rawItems = Array.isArray(result.data) ? result.data : [];

      // 4. Map the Google Sheets data to PrevProductOperation
      const formattedData: PreviewProductOperation[] = rawItems.map(
        (item: any) => ({
          operation_date: parse(item.fecha, "dd/MM/yyyy", new Date()),
          product_sku: item.sku || "",
          quantity: parseFloat(item.cantidad) || 0,
          unit_price: parseFloat(item.precio_unitario), // Default to 0 since it's not in the sheet
          description: item.descripcion || "",
          category: item.categoria || "",
          supplier: item.proveedor || "",
          from: item.de || "",
          to: item.para || "",
          observations: item.observaciones || "",
        }),
      );

      return formattedData;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return { event, loading };
};

export { GetGoogleSheetsProductOperationsSchema };
