export type ProductOptionDraft = {
  id: string;
  label: string;
  priceDelta: number | string;
  stock: number;
  enabled: boolean;
  preserveStock: boolean;
};

type ProductOptionValue = Omit<ProductOptionDraft, 'priceDelta' | 'stock'> & {
  priceDelta: number;
  stock: number;
};

export type ProductVariantDraft = {
  ram: string;
  storage: string;
  stock: number;
  enabled: boolean;
};

export type ProductOptionChoice = {
  id: string;
  label: string;
  priceDelta: number;
  stock: number;
  enabled: boolean;
  sortOrder: number;
};

export type ProductOptionGroup = {
  id: 'ram' | 'storage';
  label: string;
  enabled: boolean;
  sortOrder: number;
  choices: ProductOptionChoice[];
};

type BuildProductOptionGroupsInput = {
  ramOptions: ProductOptionValue[];
  storageOptions: ProductOptionValue[];
  variants: ProductVariantDraft[];
  ramGroupEnabled: boolean;
  storageGroupEnabled: boolean;
};

function buildGroup(
  id: 'ram' | 'storage',
  label: string,
  enabled: boolean,
  sortOrder: number,
  options: ProductOptionValue[],
  variants: ProductVariantDraft[],
): ProductOptionGroup | null {
  if (options.length === 0) return null;

  const choices = options.map((option, index) => {
    const optionValue = option.id;
    const derivedStock = variants.reduce((total, variant) => {
      const matches = id === 'ram' ? variant.ram === optionValue : variant.storage === optionValue;
      return matches && variant.enabled ? total + variant.stock : total;
    }, 0);

    return {
      id: option.id,
      label: option.label,
      priceDelta: option.priceDelta,
      stock: option.preserveStock ? option.stock : derivedStock,
      enabled: option.enabled,
      sortOrder: index,
    };
  });

  return { id, label, enabled, sortOrder, choices };
}

export function buildProductOptionGroups(input: BuildProductOptionGroupsInput): ProductOptionGroup[] {
  return [
    buildGroup('ram', 'الذاكرة RAM', input.ramGroupEnabled, 0, input.ramOptions, input.variants),
    buildGroup('storage', 'التخزين', input.storageGroupEnabled, 1, input.storageOptions, input.variants),
  ].filter((group): group is ProductOptionGroup => group !== null);
}

export function getEnabledVariantStock(variants: ProductVariantDraft[]) {
  return variants.reduce(
    (total, variant) => total + (variant.enabled ? variant.stock : 0),
    0,
  );
}
