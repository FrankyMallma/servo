"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AsyncEventHandler } from "@inventory/types/handlers";

// Adjust these imports based on your actual file structure alias
import {
  Button,
  Input,
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "react-ui";

export const UpdateSupplierSchema = z.object({
  company_name: z.string().min(1, "Company name is required"),
  contact: z.string().min(1, "Contact is required"),
});

export type UpdateSupplierValues = z.infer<typeof UpdateSupplierSchema>;

interface EditSupplierProps {
  initialData: UpdateSupplierValues | null;
  onSubmit: AsyncEventHandler<UpdateSupplierValues>;
}

export const EditSupplier = ({ initialData, onSubmit }: EditSupplierProps) => {
  // 1. Initialize form with a resolver and empty defaults
  const form = useForm<UpdateSupplierValues>({
    resolver: zodResolver(UpdateSupplierSchema),
    defaultValues: {
      company_name: initialData?.company_name,
      contact: initialData?.contact,
    },
  });

  // 3. Handle submit
  const handleFormSubmit = async (values: UpdateSupplierValues) => {
    try {
      await onSubmit.event(values);
      // Note: You may or may not want to reset the form after a successful update.
      // I'm keeping it here because your original code had it.
      form.reset(values); // Reset to the newly submitted values
    } catch (error) {
      console.error(error);
    }
  };

  return (
    // Mismo contenedor transparente que en AddSupplier
    <div className="flex flex-col w-full gap-5 mt-2">
      
      {/* Cabecera actualizada para el contexto de edición */}
      <div className="flex flex-col gap-1 pr-8">
        <h2 className="t-title-large text-on-surface leading-none">Editar Proveedor</h2>
        <p className="t-label-small text-outline">
          Actualiza los datos del proveedor
        </p>
      </div>

      <form onSubmit={form.handleSubmit(handleFormSubmit)} className="w-full">
        <FieldGroup>
          <div className="flex flex-col gap-3">
            
            {/* Company Name Field */}
            <Controller
              name="company_name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  {/* Label oculto por accesibilidad */}
                  <FieldLabel htmlFor="company_name" className="sr-only">
                    Nombre del proveedor
                  </FieldLabel>
                  <Input
                    {...field}
                    id="company_name"
                    aria-invalid={fieldState.invalid}
                    placeholder="Nombre del proveedor"
                    autoComplete="off"
                    // Mismos estilos sin ring y con borde primary
                    className="w-full px-3 h-10 border border-outline/32 rounded-[8px] placeholder:text-outline/60 focus:outline-none focus-visible:ring-0  focus:border-outline/80 transition-colors t-body-medium"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            {/* Contact Field */}
            <Controller
              name="contact"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  {/* Label oculto por accesibilidad */}
                  <FieldLabel htmlFor="contact" className="sr-only">
                    Teléfono
                  </FieldLabel>
                  <Input
                    {...field}
                    id="contact"
                    aria-invalid={fieldState.invalid}
                    placeholder="Teléfono"
                    autoComplete="off"
                    // Mismos estilos sin ring y con borde primary
                    className="w-full px-3 h-10 border border-outline/32 rounded-[8px] placeholder:text-outline/60 focus:outline-none focus-visible:ring-0  focus:border-outline/80 transition-colors t-body-medium"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={onSubmit.loading}
              // Mismos estilos de botón ocupando todo el ancho
              className="w-full h-10 bg-primary-container text-on-primary rounded-[8px] hover:bg-primary-container/80 transition-colors t-body-medium"
            >
              {onSubmit.loading ? "Actualizando..." : "Actualizar"}
            </Button>
          </div>
        </FieldGroup>
      </form>
    </div>
  );
};