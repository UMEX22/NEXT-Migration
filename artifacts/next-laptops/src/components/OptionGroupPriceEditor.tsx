import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import type { ProductOptionDraft } from '@/lib/product-options';

type OptionFieldError = { message?: string };
type OptionRowErrors = {
  label?: OptionFieldError;
  priceDelta?: OptionFieldError;
};

type OptionGroupPriceEditorProps = {
  title: string;
  groupLabel: string;
  options: ProductOptionDraft[];
  errors?: unknown;
  groupError?: string;
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  onLabelChange: (index: number, value: string) => void;
  onLabelBlur: (index: number) => void;
  onPriceChange: (index: number, value: string) => void;
  onChoiceEnabledChange: (index: number, enabled: boolean) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
  onMove: (index: number, direction: -1 | 1) => void;
};

export function OptionGroupPriceEditor({
  title,
  groupLabel,
  options,
  errors = [],
  groupError,
  enabled,
  onEnabledChange,
  onLabelChange,
  onLabelBlur,
  onPriceChange,
  onChoiceEnabledChange,
  onAdd,
  onRemove,
  onMove,
}: OptionGroupPriceEditorProps) {
  const rowErrors = Array.isArray(errors) ? errors as OptionRowErrors[] : [];

  return (
    <section className="space-y-4 rounded-xl border bg-background/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold">{title}</h3>
          <p className="text-xs text-muted-foreground">الخيار | السعر الإضافي</p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <span>تفعيل المجموعة</span>
          <Switch checked={enabled} onCheckedChange={onEnabledChange} aria-label={`تفعيل ${title}`} />
        </label>
      </div>

      {groupError && <p role="alert" className="text-sm text-destructive">{groupError}</p>}

      <div className="space-y-3">
        {options.map((option, index) => {
          const labelError = rowErrors[index]?.label?.message;
          const priceError = rowErrors[index]?.priceDelta?.message;
          const rowLabel = `${groupLabel} رقم ${index + 1}`;

          return (
            <div key={`${groupLabel}-${index}`} className="rounded-lg border bg-card p-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_9rem]">
                <div className="space-y-1.5">
                  <label htmlFor={`${groupLabel}-${index}-label`} className="text-xs font-medium">
                    الخيار
                  </label>
                  <Input
                    id={`${groupLabel}-${index}-label`}
                    value={option.label}
                    onChange={(event) => onLabelChange(index, event.target.value)}
                    onBlur={() => onLabelBlur(index)}
                    placeholder={groupLabel === 'RAM' ? 'مثال: 16GB' : 'مثال: 512GB SSD'}
                    dir="auto"
                    aria-invalid={Boolean(labelError)}
                  />
                  {labelError && <p role="alert" className="text-xs text-destructive">{labelError}</p>}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor={`${groupLabel}-${index}-price`} className="text-xs font-medium">
                    الزيادة (ج.م)
                  </label>
                  <Input
                    id={`${groupLabel}-${index}-price`}
                    type="number"
                    min="0"
                    step="1"
                    value={option.priceDelta}
                    onChange={(event) => onPriceChange(index, event.target.value)}
                    aria-invalid={Boolean(priceError)}
                    dir="ltr"
                    className="font-mono"
                  />
                  {priceError && <p role="alert" className="text-xs text-destructive">{priceError}</p>}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Switch
                    checked={option.enabled}
                    onCheckedChange={(checked) => onChoiceEnabledChange(index, checked)}
                    aria-label={`تفعيل ${rowLabel}`}
                  />
                  مفعل
                </label>

                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`تحريك ${rowLabel} لأعلى`}
                    disabled={index === 0}
                    onClick={() => onMove(index, -1)}
                  >
                    <ArrowUp aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`تحريك ${rowLabel} لأسفل`}
                    disabled={index === options.length - 1}
                    onClick={() => onMove(index, 1)}
                  >
                    <ArrowDown aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:bg-destructive/10"
                    aria-label={`حذف ${rowLabel}`}
                    onClick={() => onRemove(index)}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>
          );
        })}

        {options.length === 0 && (
          <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
            لا توجد خيارات بعد.
          </p>
        )}
      </div>

      <Button type="button" variant="outline" size="sm" onClick={onAdd}>
        <Plus aria-hidden="true" className="ml-1" />
        إضافة خيار
      </Button>
    </section>
  );
}
