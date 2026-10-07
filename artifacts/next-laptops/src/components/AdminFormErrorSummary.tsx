type ErrorItem = { path: string; message: string };

type AdminFormErrorSummaryProps = {
  errors: unknown;
  labels: Record<string, string>;
};

function collectErrors(value: unknown, path = '', result: ErrorItem[] = []): ErrorItem[] {
  if (Array.isArray(value)) {
    value.forEach((item, index) => collectErrors(item, path ? `${path}.${index}` : String(index), result));
    return result;
  }
  if (!value || typeof value !== 'object') return result;

  const record = value as Record<string, unknown>;
  if (typeof record.message === 'string' && record.message.trim()) {
    result.push({ path, message: record.message.trim() });
    return result;
  }

  for (const [key, nested] of Object.entries(record)) {
    if (key === 'ref' || key === 'type' || key === 'types') continue;
    collectErrors(nested, path ? `${path}.${key}` : key, result);
  }
  return result;
}

function getFieldLabel(path: string, labels: Record<string, string>): string {
  if (labels[path]) return labels[path];
  if (path === 'images' || path.startsWith('images.')) return labels.images ?? 'صور المنتج';

  const variantStock = path.match(/^variants\.(\d+)\.stock$/);
  if (variantStock) return `مخزون التكوين رقم ${Number(variantStock[1]) + 1}`;

  const optionField = path.match(/^(ram|storage)Options\.(\d+)\.(label|priceDelta)$/);
  if (optionField) {
    const optionGroup = optionField[1] === 'ram' ? 'خيار RAM' : 'خيار التخزين';
    const optionNumber = Number(optionField[2]) + 1;
    return optionField[3] === 'priceDelta'
      ? `السعر الإضافي لـ ${optionGroup} رقم ${optionNumber}`
      : `${optionGroup} رقم ${optionNumber}`;
  }

  if (path === 'ramOptions') return 'خيارات RAM';
  if (path === 'storageOptions') return 'خيارات التخزين';

  if (path.startsWith('root.')) return '';
  return 'حقل في النموذج';
}

export function AdminFormErrorSummary({ errors, labels }: AdminFormErrorSummaryProps) {
  const items = collectErrors(errors);
  if (items.length === 0) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="mb-6 rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm"
    >
      <p className="font-bold text-destructive">يرجى تصحيح الأخطاء التالية:</p>
      <ul className="mt-2 list-disc space-y-1 pr-5">
        {items.map(({ path, message }, index) => {
          const label = getFieldLabel(path, labels);
          const alreadyNamesField = label && message.includes(label);
          return (
            <li key={`${path}-${index}`} className="break-words leading-relaxed">
              {label && !alreadyNamesField && <strong>{label}: </strong>}
              {message}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
