import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Teach tailwind-merge our font sizes and shadows, otherwise `text-wait-lg` is taken for a
// colour and silently dropped when a colour class follows it.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: ['xs', 'sm', 'base', 'md', 'lg', 'xl', 'wait', 'wait-lg'] }],
      shadow: [{ shadow: ['elev-1', 'elev-2'] }],
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
