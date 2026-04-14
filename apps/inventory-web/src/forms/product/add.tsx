'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AsyncEventHandler } from '@inventory/types/handlers';
import { useEffect, useState, useRef, FC } from 'react';
import { ChevronDown } from 'lucide-react'; 

import {
  Button,
  Input,
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from 'react-ui';
import { cn } from 'react-helpers';

export const CreateProductSchema = z.object({
  sku: z.string().min(1, 'SKU is required'),
  name: z.string().min(1, 'Name is required'),
  description: z.string().min(1, 'Description is required'),
  category_id: z.string().min(1, 'Category is required'),
  supplier_id: z.string().min(1, 'Supplier is required'),
});

export type CreateProductValues = z.infer<typeof CreateProductSchema>;

interface AddProductProps {
  onSubmit: AsyncEventHandler<CreateProductValues>;
  getCategories: AsyncEventHandler<string, { value: string; label: string }[]>;
  getSuppliers: AsyncEventHandler<string, { value: string; label: string }[]>;
}

interface AsyncSelectProps {
  value: string;
  onChange: (value: string) => void;
  getOptions: AsyncEventHandler<string, { value: string; label: string }[]>;
  placeholder?: string;
  loading?: boolean;
}

const AsyncSelect: FC<AsyncSelectProps> = ({
  value,
  onChange,
  getOptions,
  placeholder,
  loading = false,
}) => {
  const [options, setOptions] = useState<{ value: string; label: string }[]>(
    [],
  );
  const [inputValue, setInputValue] = useState('');
  const [selected, setSelected] = useState<{
    value: string;
    label: string;
  } | null>(null);
  const isSelectingRef = useRef(false);

  // Fetch initial options when component mounts (optional)
  useEffect(() => {
    const fetchInitial = async () => {
      try {
        const items = await getOptions.event('');
        setOptions(Array.isArray(items) ? items : [items]);
      } catch (error) {
        console.error('Failed to fetch initial options', error);
      }
    };
    fetchInitial();
  },[]);

  // Fetch options when input changes (debounced)
  useEffect(() => {
    if (selected || inputValue.length < 2) {
      setOptions([]);
      return;
    }
    const timeout = setTimeout(async () => {
      try {
        const items = await getOptions.event(inputValue);
        setOptions(Array.isArray(items) ? items : [items]);
      } catch (error) {
        console.error('Failed to fetch options', error);
      }
    }, 500);
    return () => clearTimeout(timeout);
  }, [inputValue]);

  const handleInputValueChange = (val: string) => {
    if (isSelectingRef.current) {
      isSelectingRef.current = false;
      return;
    }
    setInputValue(val);
    setSelected(null);
  };

  const handleValueChange = (item: { value: string; label: string } | null) => {
    if (!item) return;
    isSelectingRef.current = true;
    setSelected(item);
    setInputValue(item.label);
    onChange(item.value);
  };

  return (
    <div className="relative w-full h-10">
      <Combobox
        inputValue={inputValue}
        onInputValueChange={handleInputValueChange}
        items={options}
        value={selected}
        onValueChange={handleValueChange}
        itemToStringLabel={(item) => item.label}
      >
        <ComboboxInput
          disabled={loading || getOptions.loading}
          placeholder={placeholder}
          className={cn(
            'border-outline/30 rounded-[8px] t-body-medium placeholder:text-outline/60 h-10', '!ring-0 !!ring-0 outline-none transition-all duration-200 focus:border-outline/80'
          )}
        />
        <ComboboxContent>
          <ComboboxEmpty>No se encontraron resultados.</ComboboxEmpty>
                    
            <ComboboxList>
              {options.map((item) => (
                <ComboboxItem
                  key={item.value}
                  value={item}
                  className="cursor-pointer p-3 t-body-medium text-on-surface hover:bg-primary-container/10 transition-colors"
                >
                  {item.label}
                </ComboboxItem>
              ))}
            </ComboboxList>

        </ComboboxContent>
      </Combobox>

      {/* 4. Icono posicionado absolutamente a la derecha */}
      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-outline/60 ">
        <ChevronDown size={20} />
      </div>
    </div>

  );
};

export const AddProduct = ({
  onSubmit,
  getCategories,
  getSuppliers,
}: AddProductProps) => {
  const form = useForm<CreateProductValues>({
    resolver: zodResolver(CreateProductSchema),
    defaultValues: {
      sku: '',
      name: '',
      description: '',
      category_id: '',
      supplier_id: '',
    },
  });

  const handleFormSubmit = async (values: CreateProductValues) => {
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
          <h2 className="t-title-large text-on-surface leading-none">Nuevo Producto</h2>
          <p className="t-label-small text-outline">
            Ingresa los datos del nuevo produto
          </p>
        </div>

      <form onSubmit={form.handleSubmit(handleFormSubmit)} className="w-full">
        <FieldGroup>
          <div className="flex flex-col gap-3">
            <Controller
              name="sku"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="sku" className="sr-only">SKU</FieldLabel>
                  <Input
                    {...field}
                    id="sku"
                    aria-invalid={fieldState.invalid}
                    placeholder="SKU"
                    autoComplete="off"
                    className='w-full px-2 py-2 border border-outline/32 rounded-[8px] placeholder:text-outline/60 focus:outline-none focus-visible:ring-0 focus:border-outline/80 transition-colors t-body-medium h-10'
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="name" className="sr-only">Nombre o Descripción</FieldLabel>
                  <Input
                    {...field}
                    id="name"
                    aria-invalid={fieldState.invalid}
                    placeholder="Nombre del producto"
                    autoComplete="off"
                    className='w-full px-2 py-2 border border-outline/32 rounded-[8px] placeholder:text-outline/60 focus:outline-none focus-visible:ring-0 focus:border-outline/80 transition-colors t-body-medium h-10'
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="description"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="description" className="sr-only">Description</FieldLabel>
                  <Input
                    {...field}
                    id="description"
                    aria-invalid={fieldState.invalid}
                    placeholder="Descripción del producto"
                    autoComplete="off"
                    className='w-full px-2 py-2 border border-outline/32 rounded-[8px] placeholder:text-outline/60 focus:outline-none focus-visible:ring-0 focus:border-outline/80 transition-colors t-body-medium h-10'
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="category_id"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="category_id" className="sr-only">Category</FieldLabel>
                  <AsyncSelect
                    value={field.value}
                    onChange={field.onChange}
                    getOptions={getCategories}
                    placeholder="Selecionar categoria"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="supplier_id"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="supplier_id" className="sr-only">Selecionar proveedor</FieldLabel>
                  <AsyncSelect
                    value={field.value}
                    onChange={field.onChange}
                    getOptions={getSuppliers}
                    placeholder="Selecionar proveedor"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Button
              type="submit"
              disabled={onSubmit.loading}
              className="w-full bg-primary-container text-on-primary rounded-[8px] hover:bg-primary-container/80 transition-colors t-button h-10"
            >
              {onSubmit.loading ? 'Guardando...' : 'Guardar'}
            </Button>
          </div>
        </FieldGroup>
      </form>
    </div>
  );
};