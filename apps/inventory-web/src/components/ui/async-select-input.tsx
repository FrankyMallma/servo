"use client";

import { useEffect, useState, useRef, FC } from "react";
import { ChevronDown } from "lucide-react";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "react-ui";
import { cn } from "react-helpers";
import { AsyncEventHandler } from "@inventory/types/handlers";

export interface AsyncSelectInputProps {
  value: string;
  onChange: (value: string) => void;
  getOptions: AsyncEventHandler<string, { value: string; label: string }[]>;
  placeholder?: string;
  loading?: boolean;
}

export const AsyncSelectInput: FC<AsyncSelectInputProps> = ({
  value,
  onChange,
  getOptions,
  placeholder,
  loading = false,
}) => {
  const [options, setOptions] = useState<{ value: string; label: string }[]>(
    [],
  );
  const [inputValue, setInputValue] = useState("");
  const [selected, setSelected] = useState<{
    value: string;
    label: string;
  } | null>(null);
  const isSelectingRef = useRef(false);

  // Fetch initial options when component mounts (optional)
  useEffect(() => {
    const fetchInitial = async () => {
      try {
        const items = await getOptions.event("");
        setOptions(Array.isArray(items) ? items : [items]);
      } catch (error) {
        console.error("Failed to fetch initial options", error);
      }
    };
    fetchInitial();
  }, []);

  // 👇 ACTUALIZADO: Manejo más robusto del valor inicial
  useEffect(() => {
    if (!value) {
      setSelected(null);
      setInputValue("");
      return;
    }

    if (options.length > 0 && selected?.value !== value) {
      const matchedOption = options.find((opt) => opt.value === value);

      if (matchedOption) {
        setSelected(matchedOption);
        setInputValue(matchedOption.label);
      } else {
        // SOLUCIÓN AL PUNTO 3: Si el ID existe pero el backend no lo devolvió en la lista inicial
        // Mostramos un texto temporal para que sepas que el dato SÍ está en el componente.
        if (inputValue === "") {
          console.warn(
            `El ID ${value} no se encontró en la lista inicial de opciones.`,
          );
          // setInputValue(`Cargando proveedor...`); // Descomenta esto si quieres ver el texto de debug
        }
      }
    }
  }, [value, options]);

  useEffect(() => {
    // Evitamos hacer fetch si el input cambió porque el usuario seleccionó una opción válida
    // o si el texto es muy corto
    if (selected || inputValue.length < 2) {
      // Solo limpiamos opciones si no estamos en una selección inicial pre-cargada
      if (!selected && inputValue.length < 2) {
        setOptions([]);
      }
      return;
    }

    const timeout = setTimeout(async () => {
      try {
        const items = await getOptions.event(inputValue);
        setOptions(Array.isArray(items) ? items : [items]);
      } catch (error) {
        console.error("Failed to fetch options", error);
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
            "border-outline/30 rounded-[8px] t-body-medium placeholder:text-outline/60 h-10",
            "!ring-0 !!ring-0 outline-none transition-all duration-200 focus:border-outline/80",
          )}
        />
        <ComboboxContent className="w-full mt-0.5 rounded-md border border-outline/30 bg-background z-10">
          <ComboboxEmpty>No se encontraron resultados.</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem
                key={item.value}
                value={item}
                className="cursor-pointer p-2 hover:bg-slate-100"
              >
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>

      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-outline/60 ">
        <ChevronDown size={20} />
      </div>
    </div>
  );
};
