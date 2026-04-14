"use client";

import { useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useInventoryScope } from "@inventory/contexts/inventory";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Button,
} from "react-ui";
import { Loader2, Plus, ArrowRight, Divide } from "lucide-react"; 

export const AddProductProperty = () => {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const productID = searchParams.get("product_id");
  const [searchValue, setSearchValue] = useState("");

  // Controla si mostramos "Crear nuevo" o los botones desglosados
  const [showCreateType, setShowCreateType] = useState(false);

  const {
    datas: { properties, product_properties },
    events: {
      property: { create: createProperty },
      product_property: { create: createProductProperty },
    },
  } = useInventoryScope();
  
  const allowedRoles = ["Production"];
  const hasPermission = allowedRoles.some((role) =>
    session?.user.roles?.includes(role),
  );

  if (!hasPermission) return null;

  // 1. Filter logic: Filter properties based on input
  const filteredProperties = useMemo(() => {
    if (!searchValue.trim()) return [];
    return properties.filter((p) =>
      p.name.toLowerCase().includes(searchValue.toLowerCase()),
    );
  }, [properties, searchValue]);

  const isPropertyAttached = (propertyId: number) => {
    return product_properties.some((pp: any) => pp.property_id === propertyId);
  };

  const handleSelectExisting = async (propertyId: number) => {
    if (!productID) return;
    await createProductProperty.event({
      input: {
        product_id: productID,
        property_id: String(propertyId),
        value: "",
      },
    });
    setSearchValue("");
    setShowCreateType(false);
  };

  const handleCreateNew = async (type: "text" | "number") => {
    if (!searchValue || !productID) return;

    try {
      const newProperty = await createProperty.event({
        name: searchValue,
        type: type,
      });

      if (newProperty?.id) {
        await createProductProperty.event({
          input: {
            product_id: productID,
            property_id: newProperty.id,
            value: "",
          },
        });
      }
      setSearchValue("");
      setShowCreateType(false);
    } catch (error) {
      console.error("Error creating property:", error);
    }
  };

  const isLoading = createProductProperty.loading || createProperty.loading;

  return (
    <div className="w-full">
      <Command
        className="rounded-xl border border-outline/20  overflow-hidden bg-surface/80"
        shouldFilter={false}
      >
        <CommandInput
          placeholder="Buscar o añadir nueva propiedad..."
          value={searchValue}
          onValueChange={(val) => {
            setSearchValue(val);
            if (!val.trim()) {
              setShowCreateType(false);
            }
          }}
          disabled={isLoading}
          className="t-body-medium placeholder:text-outline/60 h-12 "
        />

{searchValue.trim().length > 0 && (
          <CommandList className="p-2 border-t border-outline/10">
            {/* ZONA DE CREACIÓN CON ANIMACIONES */}
            <div className="mb-2 pb-2 border-b border-outline/10">
              {!showCreateType ? (
                <Button
                  variant="ghost"
                  className="w-full flex justify-between items-center h-10 px-3 text-on-surface hover:border-outline hover:bg-outline/10 hover:text-primary transition-all group"
                  onClick={() => setShowCreateType(true)}
                  disabled={isLoading}
                >
                  <span className="t-body-medium flex items-center gap-2 truncate">
                    <Plus className="size-4 text-outline group-hover:text-primary transition-colors" />
                    Crear <span className="font-semibold text-primary/90">"{searchValue}"</span>
                  </span>

                </Button>
              ) : (
                <div className="grid grid-cols-2 gap-2 animate-in fade-in zoom-in-95 duration-200">
                  <Button
                    variant="outline"
                    className="flex justify-between items-center h-10 px-3 border-outline/32 hover:border-primary/50  transition-all"
                    onClick={() => handleCreateNew("text")}
                    disabled={isLoading}
                  >
                    <span className="t-body-medium">Como texto</span>
                    <span className="flex items-center justify-center w-7 h-7 rounded bg-surface-variant text-on-surface t-body-small font-bold border border-outline/10 tracking-tighter">
                      AA
                    </span>
                  </Button>

                  <Button
                    variant="outline"
                    className="flex justify-between items-center h-10 px-3 border-outline/32 hover:border-primary/50 transition-all"
                    onClick={() => handleCreateNew("number")}
                    disabled={isLoading}
                  >
                    <span className="t-body-medium">Como número</span>
                    <span className="flex items-center justify-center w-7 h-7 rounded bg-surface-variant text-on-surface t-body-small font-bold border border-outline/10 tracking-tighter">
                      123
                    </span>
                  </Button>
                </div>
              )}
            </div>

            {isLoading && (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="size-5 animate-spin text-primary/60" />
              </div>
            )}

            {!isLoading && filteredProperties.length === 0 && (
              <CommandEmpty className="py-6 text-center t-body-medium text-outline">
                No hay resultados para "{searchValue}".
              </CommandEmpty>
            )}

            <CommandGroup>
              {filteredProperties.map((prop) => {
                const alreadyHasIt = isPropertyAttached(prop.id);
                return (
                  <CommandItem
                    key={prop.id}
                    value={prop.name}
                    onSelect={() =>
                      !alreadyHasIt && handleSelectExisting(prop.id)
                    }
                    disabled={alreadyHasIt || isLoading}
                    className={`flex justify-between items-center cursor-pointer h-10 px-3 mt-1 rounded-md t-body-medium transition-colors group ${
                      alreadyHasIt
                        ? "opacity-50 cursor-not-allowed bg-surface-variant/50"
                        : "hover:bg-surface-variant"
                    }`}
                  >
                    <span className="truncate">{prop.name}</span>
                    
                    {alreadyHasIt ? (
                      <span className="t-label-small bg-outline/20 text-on-surface px-2 py-1 rounded-md">
                        Agregado
                      </span>
                    ) : (
                      <span className="t-label-small text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                        Añadir
                      </span>
                    )}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        )}
      </Command>
    </div>
  );
};