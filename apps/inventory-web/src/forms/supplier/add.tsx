"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AsyncEventHandler } from "@inventory/types/handlers";
// Ya no necesitamos importar 'X' de lucide-react porque el modal padre ya lo trae

import {
  Button,
  Input,
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "react-ui";

export const CreateSupplierSchema = z.object({
  company_name: z.string().min(1, "Company name is required"),
  contact: z.string().min(1, "Contact is required"),
});

export type CreateSupplierValues = z.infer<typeof CreateSupplierSchema>;

interface AddSupplierProps {
  onSubmit: AsyncEventHandler<CreateSupplierValues>;
}

export const AddSupplier = ({ onSubmit }: AddSupplierProps) => {
  const form = useForm<CreateSupplierValues>({
    resolver: zodResolver(CreateSupplierSchema),
    defaultValues: {
      company_name: "",
      contact: "",
    },
  });

  const handleFormSubmit = async (values: CreateSupplierValues) => {
    try {
      await onSubmit.event(values);
      form.reset();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    // 1. Eliminamos el w-[500px], bg-background y p-6. Ahora es solo un contenedor transparente w-full.
    <div className="flex flex-col w-full gap-5 mt-2">
      
      {/* 2. Cabecera alineada. Añadimos pr-8 para asegurarnos de que el texto no choque con la "X" nativa del modal */}
      <div className="flex flex-col gap-1 pr-8">
        <h2 className="t-title-large text-on-surface leading-none">Nuevo Proveedor</h2>
        <p className="t-label-small text-outline">
          Ingresa los datos del nuevo proveedor
        </p>
      </div>

      <form onSubmit={form.handleSubmit(handleFormSubmit)} className="w-full">
        <FieldGroup>
          <div className="flex flex-col gap-3!">
            
            <Controller
              name="company_name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="company_name" className="sr-only">
                    Nombre del proveedor
                  </FieldLabel>
                  <Input
                    {...field}
                    id="company_name"
                    aria-invalid={fieldState.invalid}
                    placeholder="Nombre del proveedor"
                    autoComplete="off"
                    // Focus: Borde de color primary (negro) sin anillos extra
                    className="w-full h-10 px-2 py-2 border border-outline/32 rounded-[8px] placeholder:text-outline/60 focus:outline-none focus-visible:ring-0 focus:border-primary transition-colors t-body-medium"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="contact"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="contact" className="sr-only">
                    Teléfono
                  </FieldLabel>
                  <Input
                    {...field}
                    id="contact"
                    aria-invalid={fieldState.invalid}
                    placeholder="Teléfono"
                    autoComplete="off"
                    className="w-full h-10 px-2 py-2 border border-outline/32 rounded-[8px] placeholder:text-outline/60 focus:outline-none focus-visible:ring-0 focus:border-outline/80 transition-colors t-body-medium"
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
              className="w-full h-10 bg-primary-container text-on-primary rounded-[8px] hover:bg-primary-container/80 transition-colors t-button"
            >
              {onSubmit.loading ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        </FieldGroup>
      </form>
    </div>
  );
};