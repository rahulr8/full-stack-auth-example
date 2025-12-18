import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => {
  return twMerge(clsx(inputs));
};

export const addQueryParams = (
  url: string,
  params: { [key: string]: string },
): string => {
  return `${url}?${new URLSearchParams(params).toString()}`;
};
