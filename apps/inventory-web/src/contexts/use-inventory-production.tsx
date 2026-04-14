"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";

// --- CONTEXTS & FEATURES ---
import { type InventoryContextType } from "@inventory/contexts/inventory";
import { surfaceHandler } from "@inventory/contexts/features/surface";
import { searchGeneric } from "@inventory/contexts/features/search-param";
import { selectGeneric } from "@inventory/contexts/features/select-param";
import { selectRowsTable } from "@inventory/contexts/features/select-rows-table";

// --- FORMS ---
import {
  type CreateProductValues,
  type UpdateProductValues,
} from "@inventory/forms/product";

// --- PRODUCT ENTITY ---
import {
  useGetProducts,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
  useGetProductLazy,
  useApplyProductsGoogleSheet,
  type Product,
  type ProductsConnectionVariables,
  type DeleteProductVariables,
  type GetProductVariables,
} from "@inventory/hooks/product";

// --- PRODUCT OPERATION ENTITY ---
import {
  useGetGoogleSheetsProductOperations,
  useImportProductOperations,
  PreviewProductOperation,
} from "@inventory/hooks/product_operation";

// --- PRODUCT PROPERTY ENTITY ---
import {
  useCreateProductProperty,
  useGetProductPropertiesLazy,
  useUpdateProductProperty,
  useDeleteProductProperty,
  type UpdateProductPropertyVariables,
  type DeleteProductPropertyVariables,
  CreateProductPropertyVariables,
  useGetProductProperties,
  GetProductPropertiesVariables,
} from "@inventory/hooks/product_property/client";
import {
  useGetPropertiesLazy,
  useCreateProperty,
  useGetProperties,
} from "@inventory/hooks/property/client";

// --- CATEGORY ENTITY ---
import { useGetCategories } from "@inventory/hooks/category/client/use-get-categories";

// --- SUPPLIER ENTITY ---
import { useGetSuppliersLazy } from "@inventory/hooks/supplier/client";
import { useGetCategoriesLazy } from "@inventory/hooks/category/client/use-get-categories-lazy";

export interface InventoryFeatureReturn extends InventoryContextType {}

export function useInventoryProduction(): InventoryFeatureReturn {
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  // URL‑based state handlers
  const surface = surfaceHandler();
  const searchHandler = searchGeneric("search_code");
  const selectHandler = selectGeneric("category");
  const productID = searchParams.get("product_id");
  const selectionHandler = selectRowsTable();
  const router = useRouter();

  // Local state for Google Sheets loaded data
  const [prevProductOperations, setPrevProductOperations] = useState<
    PreviewProductOperation[]
  >([]);

  // Query variables composition
  const variables: ProductsConnectionVariables = {
    filters: {
      search: searchHandler.value || undefined,
      category: selectHandler.value
        ? { id: Number(selectHandler.value) }
        : undefined,
    },
    first: 45,
  };

  const variablesProductProperties: GetProductPropertiesVariables = {
    product_id: productID || "",
  };

  // GraphQL queries
  const {
    data: productsData,
    loading: productsLoading,
    error: productsError,
    refetch: refetchProducts,
  } = useGetProducts(variables);

  const {
    data: propertiesData,
    loading: propertiesLoading,
    error: propertiesError,
    refetch: refetchProperties,
  } = useGetProperties({});

  const {
    data: productPropertiesData,
    loading: productPropertiesLoading,
    error: productPropertiesError,
    refetch: refetchProductProperties,
  } = useGetProductProperties(variablesProductProperties);

  const { event: getPropertiesEvent, loading: getPropertiesLoading } =
    useGetPropertiesLazy();

  const {
    data: categoriesData,
    loading: categoriesLoading,
    error: categoriesError,
    refetch: refetchCategories,
  } = useGetCategories();

  // GraphQL mutations
  const { event: createProductEvent, loading: createLoading } =
    useCreateProduct();
  const { event: updateProductEvent, loading: updateLoading } =
    useUpdateProduct();
  const { event: deleteProductEvent, loading: deleteLoading } =
    useDeleteProduct();
  const { event: getProductEvent, loading: getLoading } = useGetProductLazy();
  const { event: getSuppliersEvent, loading: getSuppliersLoading } =
    useGetSuppliersLazy();
  const { event: getCategoriesEvent, loading: categoriesLazyLoading } =
    useGetCategoriesLazy();
  const { event: getProductPropertyEvent, loading: getProductPropertyLoading } =
    useGetProductPropertiesLazy();
  const {
    event: createProductPropertyEvent,
    loading: createProductPropertyLoading,
  } = useCreateProductProperty();
  const { event: createPropertyEvent, loading: createPropertyLoading } =
    useCreateProperty();
  const {
    event: updateProductPropertyEvent,
    loading: updateProductPropertyLoading,
  } = useUpdateProductProperty();
  const {
    event: deleteProductPropertyEvent,
    loading: deleteProductPropertyLoading,
  } = useDeleteProductProperty();

  // REST hooks (non‑GraphQL endpoints)
  const {
    event: getGoogleSheetsProductOperationsEvent,
    loading: loadingGetGoogleSheets,
  } = useGetGoogleSheetsProductOperations();
  const { event: importsProductOperationsEvent, loading: loadingImports } =
    useImportProductOperations();
  const { event: applyProductsGoogleSheetEvent, loading: loadingApply } =
    useApplyProductsGoogleSheet();

  // Event wrappers with error handling & toast notifications
  const handleCreate = async (values: CreateProductValues) => {
    try {
      await createProductEvent({
        sku: values.sku,
        name: values.name,
        description: values.description,
        category_id: values.category_id,
        supplier_id: values.supplier_id,
      });
      toast.success("Producto creado con éxito");
      surface.close();
      await refetchProducts?.(variables);
    } catch (error) {
      if (error instanceof Error) {
        toast.error(`Error al crear el producto: ${error.message}`);
        console.error(error.message);
      }
    }
  };

  const handleEdit = async ({
    productID,
    values,
  }: {
    productID: number;
    values: UpdateProductValues;
  }) => {
    try {
      await updateProductEvent({
        id: String(productID),
        input: {
          sku: values.sku,
          name: values.name,
          description: values.description,
          category_id: values.category_id,
          supplier_id: values.supplier_id,
        },
      });
      toast.success("Producto actualizado con éxito");
      surface.close();
      await refetchProducts?.(variables);
    } catch (error) {
      if (error instanceof Error) {
        toast.error(`Error al actualizar el producto: ${error.message}`);
        console.error(error.message);
      }
    }
  };

  const handleDelete = async (deleteVars: DeleteProductVariables) => {
    try {
      await deleteProductEvent(deleteVars);
      toast.success("Producto eliminado con éxito");
      await refetchProducts?.(variables);
    } catch (error) {
      if (error instanceof Error) {
        toast.error(`Error al eliminar el producto: ${error.message}`);
        console.error(error.message);
      }
    }
  };

  const handleGet = async (
    variables: GetProductVariables,
  ): Promise<Product> => {
    try {
      const product = await getProductEvent(variables);
      if (!product) throw new Error("Producto no encontrado");
      return product;
    } catch (error) {
      if (error instanceof Error) {
        toast.error(`Error al obtener el producto: ${error.message}`);
        console.error(error.message);
      }
      throw error;
    }
  };

  const handleOpenCreate = () => {
    surface.open("create-product", { mode: "c" });
  };

  const handleOpenEdit = (id: number) => {
    surface.open("edit-product", {
      mode: "c",
      params: { product_id: String(id) },
    });
  };

  const handleGoToOperations = (productID: number) => {
    router.push(`/inventory/${productID}/operations`);
  };

  // Import events
  const handleGetGoogleSheetsProductOperations = async (): Promise<void> => {
    try {
      if (!session) return;
      const prev = await getGoogleSheetsProductOperationsEvent({
        google_sheets_id: session?.product_operations_google_sheets_id,
      });
      setPrevProductOperations(prev);
      toast.success(
        `Se cargaron ${prev.length} operaciones desde Google Sheets`,
      );
    } catch (error) {
      if (error instanceof Error) {
        toast.error(`Error al cargar datos de Google Sheets: ${error.message}`);
        console.error(error.message);
      }
      throw error;
    }
  };

  const handleImportsProductOperations = async (): Promise<void> => {
    if (!prevProductOperations || prevProductOperations.length === 0) {
      toast.warning("No hay operaciones para importar");
      return;
    }
    try {
      const formattedOperations = prevProductOperations.map((op) => {
        const dateObj = new Date(op.operation_date);

        // Format to DD/MM/YYYY
        const day = String(dateObj.getDate()).padStart(2, "0");
        const month = String(dateObj.getMonth() + 1).padStart(2, "0");
        const year = dateObj.getFullYear();
        const formattedDate = `${day}/${month}/${year}`;

        return {
          date: formattedDate,
          sku: op.product_sku,
          quantity: op.quantity,
          unit_price: op.unit_price,
          from: op.from,
          to: op.to,
          observations: op.observations,
        };
      });

      const rows = await importsProductOperationsEvent({
        products_operation: formattedOperations,
      });
      toast.success(`${rows.length} operaciones importadas correctamente`);
      setPrevProductOperations([]);
    } catch (error) {
      if (error instanceof Error) {
        toast.error(`Error al importar operaciones: ${error.message}`);
      }
    }
  };

  const handleApplyProductsGoogleSheet = async (): Promise<void> => {
    try {
      if (!session) return;

      // 1. Get the selected products
      const temp = productsData.data.filter((i) =>
        selectionHandler.selected.includes(String(i.id)),
      );

      if (temp.length === 0) {
        toast.warning("No hay productos seleccionados");
        return;
      }

      const product_operations = temp.map((product) => {
        const today = new Date();
        const formattedDate = `${String(today.getDate()).padStart(2, "0")}/${String(today.getMonth() + 1).padStart(2, "0")}/${today.getFullYear()}`;

        return {
          date: formattedDate,
          code: product.sku,
          description: product.description,
          category: product.category.name,
        };
      });

      await applyProductsGoogleSheetEvent({
        google_sheets_id: session.product_operations_google_sheets_id,
        product_operations: product_operations,
      });
      toast.success("Productos aplicados a Google Sheets con éxito");
    } catch (error) {
      if (error instanceof Error) {
        toast.error(
          `Error al aplicar productos a Google Sheets: ${error.message}`,
        );
        console.error(error.message);
      }
    }
  };

  const handleOpenProperties = (productID: number) => {
    surface.open("product-properties", {
      mode: "s",
      params: { product_id: String(productID) },
    });
  };

  const handleOpenImport = () => {
    surface.open("import-product-operations", { mode: "s" });
  };

  const handleRedirectToGoogleSheets = () => {
    if (!session?.product_operations_google_sheets_id) return;
    window.open(
      `https://docs.google.com/spreadsheets/d/${session?.product_operations_google_sheets_id}`,
      "_blank",
    );
    toast.info("Abriendo Google Sheets");
  };

  const handleCancelGoogleSheets = () => {
    setPrevProductOperations([]);
    toast.info("Datos de Google Sheets cancelados");
  };

  const handleGetCategories = async (search?: string) => {
    try {
      const categories = await getCategoriesEvent();
      return categories;
    } catch (error) {
      console.error(error);
      return [];
    }
  };
  const handleGetProductProperties = async (productID: string) => {
    try {
      const product_properties = await getProductPropertyEvent({
        product_id: productID,
      });
      return product_properties;
    } catch (error) {
      console.error(error);
      return [];
    }
  };

  const handleGetSuppliers = async (search?: string) => {
    try {
      const suppliers = await getSuppliersEvent({
        filters: { search_name_or_ruc: search },
        first: 10,
      });
      return suppliers;
    } catch (error) {
      console.error(error);
      return [];
    }
  };

  const handleCreateProperty = async ({
    name,
    type,
  }: {
    name: string;
    type: string;
  }): Promise<{ id: string }> => {
    try {
      const result = await createPropertyEvent({ name, type });
      toast.success("Propiedad creada con éxito");
      await refetchProducts?.(variables);
      await refetchProperties?.({});
      return result;
    } catch (error) {
      if (error instanceof Error) {
        toast.error(`Error al crear la propiedad: ${error.message}`);
        throw new Error(error.message);
      }
      throw new Error("Desconocido");
    }
  };

  const handleProductPropertyCreate = async (
    values: CreateProductPropertyVariables,
  ) => {
    try {
      await createProductPropertyEvent(values);
      toast.success("Propiedad del producto creada con éxito");
      await refetchProperties?.({});
      await refetchProductProperties?.(variablesProductProperties);
    } catch (error) {
      if (error instanceof Error) {
        toast.error(`Error al crear la propiedad: ${error.message}`);
        console.error(error.message);
      }
    }
  };

  const handleProductPropertyUpdate = async (
    values: UpdateProductPropertyVariables,
  ) => {
    try {
      await updateProductPropertyEvent(values);
      toast.success("Propiedad del producto actualizada con éxito");
      await refetchProducts?.(variables);
      await refetchProductProperties?.(variablesProductProperties);
    } catch (error) {
      if (error instanceof Error) {
        toast.error(`Error al actualizar la propiedad: ${error.message}`);
        console.error(error.message);
      }
    }
  };

  const handleProductPropertyDelete = async (
    values: DeleteProductPropertyVariables,
  ) => {
    try {
      await deleteProductPropertyEvent(values);
      toast.success("Propiedad del producto eliminada con éxito");
      await refetchProducts?.(variables);
      await refetchProductProperties?.(variablesProductProperties);
    } catch (error) {
      if (error instanceof Error) {
        toast.error(`Error al eliminar la propiedad: ${error.message}`);
        console.error(error.message);
      }
    }
  };

  // Return context object matching interface
  return {
    datas: {
      products: productsData,
      prev_product_operations: prevProductOperations,
      categories: categoriesData || [],
      properties: propertiesData || [],
      product_properties: productPropertiesData,
    },
    loading: {
      products: productsLoading,
      categories: categoriesLoading,
      properties: propertiesLoading,
      product_properties: productPropertiesLoading,
    },
    error: {
      products: productsError,
      categories: categoriesError,
      properties: propertiesError,
      product_properties: productPropertiesError,
    },
    handlers: {
      product: {
        search: searchHandler,
        selection: selectionHandler,
      },
      category: {
        select: selectHandler,
      },
    },
    events: {
      surface,
      property: {
        gets: {
          event: (a: string) =>
            getPropertiesEvent({
              filters: {
                search_name: a,
              },
            }),
          loading: getPropertiesLoading,
        },
        create: {
          event: handleCreateProperty,
          loading: createPropertyLoading,
        },
      },
      supplier: {
        gets: { event: handleGetSuppliers, loading: getSuppliersLoading },
      },
      category: {
        gets: { event: handleGetCategories, loading: categoriesLazyLoading },
      },
      product_property: {
        gets: {
          event: handleGetProductProperties,
          loading: deleteProductPropertyLoading,
        },
        create: {
          event: handleProductPropertyCreate,
          loading: createProductPropertyLoading,
        },
        list: {
          itemActions: {
            edit: {
              event: handleProductPropertyUpdate,
              loading: updateProductPropertyLoading,
            },
            delete: {
              event: handleProductPropertyDelete,
              loading: deleteProductPropertyLoading,
            },
          },
        },
      },
      product: {
        apply_on_google_sheets: {
          event: handleApplyProductsGoogleSheet,
          loading: loadingApply,
        },
        open_create: { event: handleOpenCreate },
        create: { event: handleCreate, loading: createLoading },
        edit: { event: handleEdit, loading: updateLoading },
        get: { event: handleGet, loading: getLoading },
        table: {
          rowActions: {
            open_properties: { event: handleOpenProperties },
            delete: { event: handleDelete, loading: deleteLoading },
            open_edit: { event: handleOpenEdit },
            go_to_operations: { event: handleGoToOperations },
          },
        },
      },
      product_operation: {
        open_import: { event: handleOpenImport },
        get_from_google_sheets: {
          event: handleGetGoogleSheetsProductOperations,
          loading: loadingGetGoogleSheets,
        },
        cancel_google_sheets: { event: handleCancelGoogleSheets },
        redirect_to_google_sheets: { event: handleRedirectToGoogleSheets },
        import: {
          event: handleImportsProductOperations,
          loading: loadingImports,
        },
      },
    },
  };
}
