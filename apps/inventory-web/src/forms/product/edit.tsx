"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AsyncEventHandler } from "@inventory/types/handlers";
import {
  Button,
  Input,
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "react-ui";
import { AsyncSelectInput } from "@inventory/components/ui";

export const UpdateProductSchema = z.object({
  sku: z.string().min(1, "SKU is required"),
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  category_id: z.string().min(1, "Category is required"),
  supplier_id: z.string().min(1, "Supplier is required"),
});

export type UpdateProductValues = z.infer<typeof UpdateProductSchema>;

interface EditProductProps {
  initialData: UpdateProductValues | null;
  onSubmit: AsyncEventHandler<UpdateProductValues>;
  getCategories: AsyncEventHandler<string, { value: string; label: string }[]>;
  getSuppliers: AsyncEventHandler<string, { value: string; label: string }[]>;
}

export const EditProduct = ({
  initialData,
  onSubmit,
  getCategories,
  getSuppliers,
}: EditProductProps) => {
  const form = useForm<UpdateProductValues>({
    resolver: zodResolver(UpdateProductSchema),
    // Esto permite que el form se recargue si 'initialData' llega tarde (asíncrono)
    values: {
      sku: initialData?.sku || "",
      name: initialData?.name || "",
      description: initialData?.description || "",
      category_id: initialData?.category_id || "",
      supplier_id: initialData?.supplier_id || "",
    },
  });

  const handleFormSubmit = async (values: UpdateProductValues) => {
    try {
      await onSubmit.event(values);
      form.reset(values);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(handleFormSubmit)} className="w-full">
      <FieldGroup>
        <div className="flex flex-col gap-3">
          <Controller
            name="sku"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="sku" className="sr-only">
                  SKU
                </FieldLabel>
                <Input
                  {...field}
                  id="sku"
                  aria-invalid={fieldState.invalid}
                  placeholder="Codigo" // Actualizado según imagen
                  autoComplete="off"
                  // Estilo aplicado aquí
                  className="w-full px-2 py-2 border border-outline/32 rounded-[8px] placeholder:text-outline/60 focus:outline-none focus-visible:ring-0 focus:border-outline/80 transition-colors t-body-medium h-10"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="name"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="name" className="sr-only">
                  Nombre del producto
                </FieldLabel>
                <Input
                  {...field}
                  id="name"
                  aria-invalid={fieldState.invalid}
                  placeholder="Enter product name"
                  autoComplete="off"
                  className="w-full px-2 py-2 border border-outline/32 rounded-[8px] placeholder:text-outline/60 focus:outline-none focus-visible:ring-0 focus:border-outline/80 transition-colors t-body-medium h-10"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="description"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="description" className="sr-only">
                  Description
                </FieldLabel>
                <Input
                  {...field}
                  id="description"
                  aria-invalid={fieldState.invalid}
                  placeholder="Enter description"
                  autoComplete="off"
                  className="w-full px-2 py-2 border border-outline/32 rounded-[8px] placeholder:text-outline/60 focus:outline-none focus-visible:ring-0 focus:border-outline/80 transition-colors t-body-medium h-10"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="category_id"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="category_id" className="sr-only">
                  Category
                </FieldLabel>
                <AsyncSelectInput
                  value={field.value}
                  onChange={field.onChange}
                  getOptions={getCategories}
                  placeholder="Select category"
                  loading={fieldState.invalid}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="supplier_id"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="supplier_id" className="sr-only">
                  Proveedor
                </FieldLabel>
                <AsyncSelectInput
                  value={field.value}
                  onChange={field.onChange}
                  getOptions={getSuppliers}
                  placeholder="Selecciona un proveedor"
                  loading={fieldState.invalid}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Button
            type="submit"
            disabled={onSubmit.loading}
            className="w-full bg-primary-container text-on-primary rounded-[8px] hover:bg-primary-container/80 transition-colors t-button h-10"
          >
            {onSubmit.loading ? "Actualizando..." : "Actualizar"}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
};
