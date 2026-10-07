import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatPrice } from '@/lib/currency';

type ProductOptionTileProps = {
  groupId: 'ram' | 'storage';
  optionId: string;
  label: string;
  priceDelta: number;
  isSelected: boolean;
  disabled: boolean;
  unavailableLabel?: string;
  onSelect: () => void;
};

export function ProductOptionTile({
  groupId,
  optionId,
  label,
  priceDelta,
  isSelected,
  disabled,
  unavailableLabel,
  onSelect,
}: ProductOptionTileProps) {
  const hasStatus = isSelected || Boolean(unavailableLabel);

  return (
    <button
      type="button"
      data-testid={`option-${groupId}-${optionId}`}
      aria-pressed={isSelected}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        'next-option-tile w-full min-w-0 rounded-xl border p-4 text-right text-sm sm:text-base',
        isSelected
          ? 'border-primary bg-primary text-primary-foreground ring-1 ring-primary'
          : disabled
            ? 'cursor-not-allowed bg-muted text-muted-foreground opacity-60'
            : 'bg-card hover:border-primary/50 hover:bg-muted/50',
      )}
    >
      <div
        className={cn(
          'grid min-w-0 items-center gap-x-2 gap-y-1',
          hasStatus ? 'grid-cols-[minmax(0,1fr)_2rem]' : 'grid-cols-1',
        )}
      >
        <span
          dir="auto"
          data-testid={`text-option-value-${groupId}-${optionId}`}
          className="col-start-1 row-start-1 min-w-0 break-words font-medium font-mono"
        >
          {label}
        </span>
        <bdi
          dir="ltr"
          data-testid={`text-option-price-${groupId}-${optionId}`}
          className={cn(
            'col-start-1 row-start-2 justify-self-start whitespace-nowrap text-xs font-normal',
            isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground',
          )}
        >
          +{formatPrice(priceDelta)}
        </bdi>
        {hasStatus && (
          <span className="col-start-2 row-span-2 row-start-1 flex w-8 shrink-0 flex-col items-center justify-center gap-0.5">
            {isSelected && (
              <CheckCircle2
                aria-hidden="true"
                className="h-5 w-5 shrink-0 text-primary-foreground"
              />
            )}
            {unavailableLabel && (
              <span className="text-xs font-medium text-destructive">
                {unavailableLabel}
              </span>
            )}
          </span>
        )}
      </div>
    </button>
  );
}
