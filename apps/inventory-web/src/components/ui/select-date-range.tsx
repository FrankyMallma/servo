'use client';

import { FC } from 'react';
import { format, Locale } from 'date-fns';
import { DateRange } from 'react-day-picker';
import { Calendar, Popover, PopoverContent, PopoverTrigger } from 'react-ui';
import { CalendarIcon } from '@inventory/components/ui';
import { cn } from 'react-helpers';

interface SelectDateRangeProps {
  date: DateRange | undefined;
  setDate: (date: DateRange | undefined) => void;
  loading?: boolean;
  locale: Locale;
  placeholder?: string;
}

export const SelectDateRange: FC<SelectDateRangeProps> = ({
  date,
  setDate,
  loading = false,
  locale,
  placeholder = 'Seleccione un rango',
}) => {
  return (
    <div className="grid gap-2">
      <Popover>
        <PopoverTrigger
          disabled={loading}
          className={cn(
            'w-65 h-8 rounded-[8px] px-2',
            'flex items-center gap-2',
            'border border-outline/32 bg-on-primary',
            'disabled:opacity-50 disabled:cursor-not-allowed text-on-surface'
          )}
        >
          {date?.from ? (
            date.to ? (
              <p className="t-body-medium text-primary-container text-start flex-1">
                {format(date.from, 'LLL dd, y', { locale })} -{' '}
                {format(date.to, 'LLL dd, y', { locale })}
              </p>
            ) : (
              <p className="t-body-medium text-primary-container text-start flex-1">
                {format(date.from, 'LLL dd, y', { locale })}
              </p>
            )
          ) : (
            <span className="t-body-medium text-outline/60 text-start flex-1">
              {placeholder}
            </span>
          )}
          <CalendarIcon className="text-outline/60 size-5" />
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="range"
            defaultMonth={date?.from}
            selected={date}
            locale={locale}
            onSelect={setDate}
            numberOfMonths={2}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
};
