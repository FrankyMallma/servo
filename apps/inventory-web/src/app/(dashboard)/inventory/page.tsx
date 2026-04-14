"use client";

import {
  OpenOptions,
  SearchDescriptionOrCode,
  TabSelectCategory,
  BtnApplyProductsToGoogleSheets,
} from "@inventory/components/inventory/controls/product";
import {
  BtnLoadFromGoogleSheets,
  BtnRedirectToGoogleSheets,
  BtnReloadGoogleSheetsData,
  BtnImportProductOperations,
  BtnCancelGoogleSheetsData,
} from "@inventory/components/inventory/controls/product_operation";
import {
  ProductsTable,
  AddProduct,
  EditProduct,
} from "@inventory/components/inventory/views/product";
import {
  PreviewProductOperationsTable,
  Summary,
} from "@inventory/components/inventory/views/product_operation";
import {
  ProductProperties,
  AddProductProperty,
} from "@inventory/components/inventory/views/product_property";
import { Surface } from "@inventory/utils/components/surface";
import { useInventoryScope } from "@inventory/contexts/inventory";

export default function InventoryPage() {
  const {
    handlers: {
      product: { selection },
    },
  } = useInventoryScope();

  return (
    <main className="flex flex-col w-full h-full bg-background overflow-hidden">
      {/* Surface for create product dialog */}
      <Surface id="create-product" size="lg">
        <div className="w-full h-full overflow-hidden">
          <AddProduct />
        </div>
      </Surface>

      {/* Surface for edit product dialog */}
      <Surface id="edit-product" size="lg">
        <div className="w-full h-full overflow-hidden">
          <EditProduct />
        </div>
      </Surface>

      {/* Surface for product properties drawer */}
      <Surface id="product-properties" size="lg" direction="right">
        <div className="w-full h-full overflow-hidden flex flex-col gap-4 p-5">
          <AddProductProperty />
          <ProductProperties />
        </div>
      </Surface>

      {/* Surface for import product operations drawer */}
      <Surface id="import-product-operations" size="lg" direction="right">
        <div className="w-full h-full flex flex-col bg-background overflow-hidden">
          {/* Header / Cabecera */}
          <div className="flex flex-row items-center justify-between gap-4 border-b border-outline/32 px-3 py- h-15 shrink-0">
            <div className="flex flex-col gap-1">
              <h2 className="t-title-medium text-on-surface">
                Sincronizacion con Google Sheet
              </h2>
              <p className="t-body-small text-on-outline">
                Sincronizar tu inventario con tu hoja de Google conectada
              </p>
            </div>

            {/* Botones de acción superior derecha (Se oculta si no hay datos) */}
            <div className="empty:hidden flex items-center gap-3">
              <BtnReloadGoogleSheetsData />
              <BtnImportProductOperations />
              <BtnCancelGoogleSheetsData />
            </div>
          </div>

          {/* Contenido Principal */}
          <div className="flex-1 relative flex flex-col overflow-hidden">
            {/* ESTADO: Sin Datos (Se oculta si los botones devuelven null) */}
            {/* position absolute e inset-0 permiten que ocupe todo el espacio por encima de la tabla vacía */}
            <div className="empty:hidden absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-background p-6">
              <BtnLoadFromGoogleSheets />
              <BtnRedirectToGoogleSheets />
            </div>

            {/* ESTADO: Con Datos (Tabla principal) */}
            <div className="flex-1 overflow-auto bg-background">
              <PreviewProductOperationsTable />
            </div>

            {/* Footer / Resumen inferior (Se oculta si no hay datos) */}
            <div className="empty:hidden shrink-0 border-t border-outline-variant/50 bg-background px-6 py-4">
              <Summary />
            </div>
          </div>
        </div>
      </Surface>

      {/* Header with title and action controls */}
      <header className="flex items-center justify-between px-8 h-15! shrink-0 bg-background">
        <h1 className="t-title-medium text-on-surface">
          Gestion de Productos e Inventario
        </h1>
        <div className="flex items-center ">
          <OpenOptions />
        </div>
      </header>

      {/* Line Divide */}
      <div className="w-full border-b border-outline/20 shrink-0"></div>

      {/* Content Area */}
      <div className="px-5 py-4 flex flex-col flex-1 gap-6  overflow-hidden bg-background ">
        {/* Filter/search bar container */}
        <div className="flex flex-col w-full gap-4 shrink-0">
          <TabSelectCategory />
          <SearchDescriptionOrCode />
        </div>

        {/* Main content view (Table) */}
        <div className="flex-1 overflow-auto ">
          <ProductsTable />
        </div>

        {/* Bottom Bar / Footer Actions */}
        {selection.selected.length > 0 && (
          <div className="border-t border-outline/50 px-4 py-3 shrink-0 flex items-center justify-between bg-background">
            <div className="flex flex-col">
              <span className="t-title-medium text-on-surface">
                {`(${selection.selected.length}) Selecionados`}
              </span>
              <span className="t-body-small text-on-surface-variant ">
                Copiar producto y enviar al google sheet
              </span>
            </div>
            <BtnApplyProductsToGoogleSheets />
          </div>
        )}
      </div>
    </main>
  );
}
