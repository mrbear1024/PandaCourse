import { cn } from "@/lib/utils";
import { formatCNY } from "@/lib/format";

interface PriceTagProps {
  priceInCents: number;
  isFree?: boolean;
  className?: string;
}

export function PriceTag({ priceInCents, isFree, className }: PriceTagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary",
        className,
      )}
    >
      {isFree || priceInCents === 0 ? "免费" : formatCNY(priceInCents)}
    </span>
  );
}
