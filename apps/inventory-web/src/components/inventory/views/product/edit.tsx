"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useInventoryScope } from "@inventory/contexts/inventory";
import { EditProduct as Form } from "@inventory/forms/product/edit";
import { UpdateProductValues } from "@inventory/forms/product";
import { AsyncEventHandler } from "@inventory/types/handlers";

export const EditProduct = () => {
  const searchParams = useSearchParams();
  const productID = searchParams.get("product_id");
  const [initialData, setInitialData] = useState<UpdateProductValues | null>(
    null,
  );
  const {
    events: {
      product: { edit, get },
      category: { gets: getCategories },
      supplier: { gets: getSuppliers },
    },
  } = useInventoryScope();

  const mappedGetCategories: AsyncEventHandler<
    string,
    { value: string; label: string }[]
  > = {
    event: async (input) => {
      const categories = await getCategories.event(input);
      return categories.map((cat) => ({
        value: String(cat.id),
        label: cat.name,
      }));
    },
    loading: getCategories.loading,
  };

  const mappedGetSuppliers: AsyncEventHandler<
    string,
    { value: string; label: string }[]
  > = {
    event: async (input) => {
      const suppliers = await getSuppliers.event(input);
      return suppliers.map((sup) => ({
        value: String(sup.id),
        label: sup.company_name,
      }));
    },
    loading: getSuppliers.loading,
  };

  const handleEdit = async (values: UpdateProductValues) => {
    if (productID === null) return;
    await edit.event({ productID: parseInt(productID), values });
  };

  useEffect(() => {
    if (productID === null) return;
    (async () => {
      const data = await get.event({ id: productID });
      setInitialData({
        sku: data.sku,
        name: data.name,
        description: data.description,
        category_id: String(data.category.id),
        supplier_id: String(data.supplier.id),
      });
    })();
  }, [productID]);

  return (
    <div className="flex flex-col w-full h-full bg-background p-1">
      {/* Header del Modal */}
      <div className="flex justify-between items-start mb-8 shrink-0">
        <div className="flex flex-col gap-1">
          <h2 className="t-title-large text-on-surface">Editar Producto</h2>
          <p className="t-body-medium text-outline">
            Modifica los datos del producto
          </p>
        </div>
      </div>

      {/* Contenido (Loading o Formulario) */}
      <div className="flex flex-col flex-1 overflow-y-auto pr-2">
        {!initialData ? (
          <div className="flex flex-col items-center justify-center h-full w-full text-outline/80 gap-4 min-h-[300px]">
            <div className="w-10 h-10 animate-spin rounded-full border-4 border-outline/30 border-t-primary-container" />
            <p className="t-label-small text-outline">
              Cargando información...
            </p>
          </div>
        ) : (
          <Form
            key={initialData.sku}
            initialData={initialData}
            onSubmit={{ event: handleEdit, loading: edit.loading }}
            getCategories={mappedGetCategories}
            getSuppliers={mappedGetSuppliers}
          />
        )}
      </div>
    </div>
  );
};
