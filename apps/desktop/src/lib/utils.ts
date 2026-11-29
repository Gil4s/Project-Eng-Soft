import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Junta classes do Tailwind sem conflito. É o mesmo `cn` que o shadcn/ui espera.
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
