import { cn } from "helpers";
import { EllipsisVerticalIcon } from "lucide-react";
import { FC } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuGroup,
  DropdownMenuLabel,
} from "react-ui";

export interface MenuOption {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

interface SelectOptionsProps {
  options: MenuOption[];
  loadingOptions?: boolean;
}

export const SelectOptions: FC<SelectOptionsProps> = ({
  options,
  loadingOptions = false,
}) => {
  return ( 
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={loadingOptions}
        asChild
        className={cn( 
          "cursor-pointer",
          "flex items-center justify-center p-1",
          "size-3 min-w-2 rounded-md border border-outline/32",
        )}
      >
        <EllipsisVerticalIcon className="size-6 text-primary" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-40" align="end">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Opciones</DropdownMenuLabel>
          {options.map((option, index) => (
            <DropdownMenuItem
              key={index}
              disabled={option.disabled}
              onClick={option.onClick}
              className="cursor-pointer t-label-small"
            >
              {option.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default SelectOptions;
