import { DateRange } from 'react-day-picker';

export type ViewMode = 's' | 'c'; // s = sheet, c = center/dialog

export interface OpenOptions {
  mode?: ViewMode;
  params?: Record<string, string>;
}

export interface SurfaceHandler {
  activeId: string | null;
  activeMode: ViewMode;
  open: (id: string, options?: OpenOptions) => void;
  close: (keysToRemove?: string[]) => void;
  isOpen: (id: string) => boolean;
}

export interface WithOptionsSearchHandler {
  value: string;
  update: (v: string) => void;
  options: string[];
}

export interface SearchHandler {
  value: string;
  update: (v: string) => void;
}

export type SelectHandler = SearchHandler;

export type SelectHandlerWithOptions = WithOptionsSearchHandler;

export interface AsyncEventHandler<I = void, O = void> {
  event: I extends void | undefined
    ? () => Promise<O>
    : (params: I) => Promise<O>;
  loading: boolean;
}

export interface SingleEventHandler<I = void, O = void> {
  event: I extends void | undefined ? () => O : (params: I) => O;
}

export type SingleGraphQuery<I = any, O> = (variables: I) => {
  data: O;
  loading: boolean;
  error?: Error;
  refetch?: (variables?: I) => Promise<any>;
};

export type SingleGraphMutation<I = void, O = void> = () => {
  event: I extends void | undefined
    ? () => Promise<O>
    : (params: I) => Promise<O>;
  loading: boolean;
  error?: Error;
};

export interface SelectRowsTableHandler {
  selected: string[];
  addManySelected: (a: string[]) => void;
  removeManySelected: (a: string[]) => void;
  addSelected: (a: string) => void;
  removeSelected: (a: string) => void;
}

export interface SelectDateRangeHandler {
  value: DateRange | undefined;
  update: (date: DateRange | undefined) => void;
}

export interface SelectPaginationDateHandler {
  date: Date;
  goToNextMonth: () => void;
  goToPreviousMonth: () => void;
  update: (date: Date | undefined) => void;
}
