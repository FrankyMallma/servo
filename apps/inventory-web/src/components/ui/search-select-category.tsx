"use client";

import { FC, useEffect, useState } from "react";
import { cn } from "react-helpers";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "react-ui";
import { Category } from "@inventory/hooks/category/client";

interface SearchSelectCategoryProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  loading: boolean;
  value: string;
  update: (a: string) => void;
  getOptions: () => Promise<Category[]>;
  loadingOptions: boolean;
}

export const SearchSelectCategory: FC<SearchSelectCategoryProps> = ({
  className,
  update,
  value,
  getOptions,
  loadingOptions,
  placeholder,
  loading,
}) => {
  const [options, setOptions] = useState<Category[]>([]);
  const [inputValue, setInputValue] = useState(value);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null,
  );

  useEffect(() => {
    const fetchOptions = async () => {
      const categories = await getOptions();
      setOptions(categories);

      if (value) {
        const found = categories.find((c) => c.name === value);
        if (found) {
          setSelectedCategory(found);
          setInputValue(found.name);
        }
      }
    };

    fetchOptions();
  }, []);

  const handleValueChange = (category: Category | null) => {
    setSelectedCategory(category);
    setInputValue(category ? category.name : "");
    update(category ? category.name : "");
  };

  return (
    <Combobox
      inputValue={inputValue}
      onInputValueChange={setInputValue}
      items={options}
      value={selectedCategory}
      onValueChange={handleValueChange}
      itemToStringLabel={(item) => item.name}
    >
      <ComboboxInput
        className={cn(
          "border-outline/30 rounded-lg t-body-medium text-outline/60",
          className,
        )}
        placeholder={placeholder}
        disabled={loading || loadingOptions}
      />
      <ComboboxContent>
        <ComboboxEmpty>No se encontraron resultados.</ComboboxEmpty>
        <ComboboxList>
          {(item) => (
            <ComboboxItem
              key={item.id}
              value={item}
              className="t-label-medium cursor-pointer"
            >
              {item.name}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
};
