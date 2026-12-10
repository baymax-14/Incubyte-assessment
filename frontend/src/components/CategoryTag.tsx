import type { Category } from '../lib/types';

const STYLES: Record<Category, string> = {
  concert: 'bg-[#f9dcd2] text-[#8e2b16]',
  conference: 'bg-[#d9e6f2] text-[#1f4a6e]',
  sports: 'bg-[#dcebd6] text-[#2d5a22]',
  theatre: 'bg-[#eadcf0] text-[#5b2a6e]',
};

export function CategoryTag({ category }: { category: Category }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wider uppercase ${STYLES[category]}`}>
      {category}
    </span>
  );
}
