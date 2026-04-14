"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { DateRange } from "react-day-picker";
import { date_format_local, parse_from_local } from "react-helpers";
import { SelectDateRangeHandler } from "@inventory/types";

export function selectDateRangeGeneric(
  fromParam: string,
  toParam: string,
): SelectDateRangeHandler {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const getInitialDateRange = (): DateRange | undefined => {
    const from = parse_from_local(searchParams.get(fromParam) || "");
    const to = parse_from_local(searchParams.get(toParam) || "");
    if (from && to && !isNaN(from.getTime()) && !isNaN(to.getTime())) {
      return { from, to };
    }
    return undefined;
  };

  const [date, setDate] = useState<DateRange | undefined>(getInitialDateRange);

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());

    if (date?.from && date?.to) {
      params.set(fromParam, date_format_local(date.from));
      params.set(toParam, date_format_local(date.to));
    } else {
      params.delete(fromParam);
      params.delete(toParam);
    }

    router.push(`${pathname}?${params.toString()}`);
  }, [date]);

  // 5. Grouped Date Manager Object
  const handler: SelectDateRangeHandler = {
    value: date,
    update: (a: DateRange | undefined) => setDate(a),
  };

  return handler;
}
