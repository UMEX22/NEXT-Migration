import { useState, useEffect } from 'react';
import { useParams, Link } from 'wouter';
import { ShoppingCart, Check, AlertCircle, Image as ImageIcon, CheckCircle2 } from 'lucide-react';
import { useGetNextProduct, useGetNextSettings } from '@/hooks/use-api';
import { useCart } from '@/store/cartStore';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { formatPrice } from '@/lib/currency';
import NotFound from './not-found';

export default function ProductDetail() {
  const { slug } = useParams();
  const { data: product, isLoading, isError } = useGetNextProduct(slug!);
  const { data: settings } = useGetNextSettings();
  const { addItem } = useCart();
  
  const [activeImage, setActiveImage] = useState(0);
  const [selectedRam, setSelectedRam] = useState<string | null>(null);
  const [selectedStorage, setSelectedStorage] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  // Set initial selections when product loads
  useEffect(() => {
    if (product && !selectedRam && !selectedStorage) {
      if (product.variants?.length > 0) {
        // Find first enabled variant
        const firstAvailable = product.variants.find(v => v.enabled && v.stock > 0);
        if (firstAvailable) {
          setSelectedRam(firstAvailable.ram);
          setSelectedStorage(firstAvailable.storage);
        } else {
          setSelectedRam(product.variants[0].ram);
          setSelectedStorage(product.variants[0].storage);
        }
      }
    }
  }, [product]);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-4">
            <Skeleton className="w-full aspect-square rounded-2xl" />
            <div className="flex gap-4">
              <Skeleton className="w-24 aspect-video rounded-lg" />
              <Skeleton className="w-24 aspect-video rounded-lg" />
            </div>
          </div>
          <div className="space-y-6">
            <Skeleton className="w-24 h-8" />
            <Skeleton className="w-3/4 h-12" />
            <Skeleton className="w-full h-24" />
            <Skeleton className="w-48 h-10" />
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return <NotFound />;
  }

  const variants = product.variants ?? [];
  const ramGroup = product.optionGroups?.find((group) => group.id === 'ram');
  const storageGroup = product.optionGroups?.find((group) => group.id === 'storage');
  const ramVariantIds = new Set(variants.map((variant) => variant.ram));
  const ramOptionChoices = ramGroup?.choices?.length
    ? [...ramGroup.choices]
        .sort((first, second) => first.sortOrder - second.sortOrder)
        .filter((choice) => ramVariantIds.has(choice.id))
    : [...ramVariantIds].map((id, sortOrder) => ({
        id,
        label: id,
        priceDelta: 0,
        stock: product.stock,
        enabled: true,
        sortOrder,
      }));
  const storageVariantIds = new Set(
    variants
      .filter((variant) => !selectedRam || variant.ram === selectedRam)
      .map((variant) => variant.storage),
  );
  const storageOptionChoices = storageGroup?.choices?.length
    ? [...storageGroup.choices]
        .sort((first, second) => first.sortOrder - second.sortOrder)
        .filter((choice) => storageVariantIds.has(choice.id))
    : [...storageVariantIds].map((id, sortOrder) => ({
        id,
        label: id,
        priceDelta: 0,
        stock: product.stock,
        enabled: true,
        sortOrder,
      }));

  // Find exact selected variant to check stock and price
  const activeVariant = variants.find(
    v => v.ram === selectedRam && v.storage === selectedStorage
  );
  const selectedRamChoice = ramOptionChoices.find((choice) => choice.id === selectedRam);
  const selectedStorageChoice = storageOptionChoices.find((choice) => choice.id === selectedStorage);
  const ramChoiceUnavailable = Boolean(
    ramGroup?.enabled && (!selectedRamChoice?.enabled || !selectedRamChoice.stock),
  );
  const storageChoiceUnavailable = Boolean(
    storageGroup?.enabled && (!selectedStorageChoice?.enabled || !selectedStorageChoice.stock),
  );

  const isAvailable = product.available && product.stock > 0 && (
    variants.length
      ? Boolean(activeVariant?.enabled && activeVariant.stock > 0)
      : product.stock > 0
  ) && !ramChoiceUnavailable && !storageChoiceUnavailable;
  
  const finalPrice = product.price
    + (ramGroup?.enabled ? selectedRamChoice?.priceDelta ?? 0 : 0)
    + (storageGroup?.enabled ? selectedStorageChoice?.priceDelta ?? 0 : 0);

  const specsList = [
    { label: 'المعالج', value: product.cpu },
    { label: 'كرت الشاشة', value: product.gpu },
    { label: 'الشاشة', value: product.display },
    { label: 'الذاكرة العشوائية', value: product.ram },
    { label: 'سعة التخزين', value: product.storage },
  ];

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      quantity: 1,
      ram: selectedRam || undefined,
      storage: selectedStorage || undefined,
    }, {
      name: product.name,
      slug: product.slug,
      price: finalPrice,
      image: product.images?.[0] || '',
    });
    
    setAdded(true);
    setTimeout(() => setAdded(false), 3000);
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Images */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border bg-surface p-5 sm:p-8">
            {product.images?.[activeImage] ? (
              <img 
                src={product.images[activeImage]} 
                alt={product.name} 
                className="w-full h-full object-contain"
              />
            ) : (
              <ImageIcon className="w-24 h-24 text-muted-foreground/30" />
            )}
            
            {!isAvailable && (
              <div className="absolute top-6 left-6">
                <Badge variant="destructive" className="px-4 py-1.5 text-sm">نفذت الكمية</Badge>
              </div>
            )}
          </div>
          
          {product.images && product.images.length > 1 && (
            <div className="flex gap-4 overflow-x-auto pb-2">
              {product.images.map((img, idx) => (
                <button 
                  key={idx}
                  type="button"
                  aria-label={`عرض الصورة ${idx + 1} من ${product.images.length}`}
                  aria-pressed={activeImage === idx}
                  onClick={() => setActiveImage(idx)}
                  className={cn(
                    "flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 bg-surface p-2",
                    activeImage === idx ? "border-primary" : "border-transparent hover:border-border"
                  )}
                >
                  <img src={img} alt="" className="w-full h-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <Badge variant="secondary" className="text-xs">{product.category}</Badge>
              <span className="text-sm font-mono text-muted-foreground">{product.sku}</span>
            </div>
            <h1 className="text-4xl font-black mb-4 leading-tight">{product.name}</h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              {product.description}
            </p>
          </div>

          <div className="mb-8 text-3xl font-black font-mono sm:text-4xl" dir="ltr">
            {formatPrice(finalPrice)}
          </div>

          {/* Configuration Options */}
          {ramOptionChoices.length > 0 && (
            <div className="space-y-8 mb-10">
              {/* RAM */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-lg">الذاكرة العشوائية (RAM)</h3>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {ramOptionChoices.map((choice) => {
                    const ram = choice.id;
                    const isSelected = selectedRam === ram;
                    const variantsForRam = variants.filter((variant) => variant.ram === ram);
                    const ramUnavailable = !variantsForRam.some((variant) => variant.enabled && variant.stock > 0)
                      || Boolean(ramGroup?.enabled && (!choice.enabled || choice.stock <= 0));
                    return (
                      <button
                        key={ram}
                        type="button"
                        aria-pressed={isSelected}
                        disabled={ramUnavailable}
                        onClick={() => {
                          if (ramUnavailable) return;
                          setSelectedRam(ram);
                          const availableVariant = variantsForRam.find((variant) => variant.enabled && variant.stock > 0);
                          setSelectedStorage(availableVariant?.storage ?? variantsForRam[0]?.storage ?? null);
                        }}
                        className={cn(
                          "relative p-4 rounded-xl border text-right transition-all text-sm sm:text-base",
                          isSelected 
                            ? "border-primary bg-primary text-primary-foreground ring-1 ring-primary" 
                            : ramUnavailable
                              ? "cursor-not-allowed bg-muted text-muted-foreground opacity-60"
                              : "bg-card hover:border-primary/50 hover:bg-muted/50"
                        )}
                      >
                         <div className="flex items-center justify-between gap-2">
                           <span className="font-medium font-mono">{choice.label || ram}</span>
                           <span className={cn('text-xs font-normal', isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground')}>
                             + {formatPrice(ramGroup?.enabled ? choice.priceDelta : 0)}
                           </span>
                         </div>
                        {isSelected && <CheckCircle2 aria-hidden="true" className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary-foreground" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Storage */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-lg">سعة التخزين</h3>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {storageOptionChoices.map((choice) => {
                    const storage = choice.id;
                    const isSelected = selectedStorage === storage;
                    const variant = variants.find(v => v.ram === selectedRam && v.storage === storage);
                    const disabled = !variant || !variant.enabled || variant.stock === 0
                      || Boolean(storageGroup?.enabled && (!choice.enabled || choice.stock <= 0));
                    
                    return (
                      <button
                        key={storage}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => !disabled && setSelectedStorage(storage)}
                        disabled={disabled}
                        className={cn(
                          "relative p-4 rounded-xl border text-right transition-all text-sm sm:text-base",
                            isSelected 
                              ? "border-primary bg-primary text-primary-foreground ring-1 ring-primary" 
                            : disabled
                              ? "opacity-50 bg-muted cursor-not-allowed"
                              : "bg-card hover:border-primary/50 hover:bg-muted/50"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium font-mono">{choice.label || storage}</span>
                          <span className={cn('text-xs font-normal', isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground')}>
                            + {formatPrice(storageGroup?.enabled ? choice.priceDelta : 0)}
                          </span>
                        </div>
                        {isSelected && <CheckCircle2 aria-hidden="true" className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary-foreground" />}
                        {disabled && <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs text-destructive font-medium">نفذ</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          <div className="mt-auto space-y-4">
            {!isAvailable ? (
              <div className="bg-destructive/10 text-destructive p-4 rounded-xl flex items-center gap-3">
                <AlertCircle className="w-5 h-5" />
                <span className="font-medium">عذراً، هذا التكوين غير متوفر حالياً.</span>
              </div>
            ) : (
              <Button 
                size="lg" 
                className="w-full h-14 text-lg rounded-xl shadow-lg relative overflow-hidden transition-all"
                onClick={handleAddToCart}
                disabled={added}
              >
                {added ? (
                  <div className="flex items-center gap-2">
                    <Check className="w-5 h-5" /> تم الإضافة للعربة
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <ShoppingCart className="w-5 h-5" /> أضف إلى العربة
                  </div>
                )}
              </Button>
            )}
            
            {settings?.deliveryNote && (
              <p className="rounded-xl border border-info/20 bg-info-tint px-4 py-3 text-sm leading-6 text-text-secondary">
                {settings.deliveryNote}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Full Specs */}
      <div className="mt-24 max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold mb-8 text-center border-b pb-4">المواصفات التقنية</h2>
        <div className="bg-card rounded-2xl border p-6 md:p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
            {specsList.map((spec, i) => (
              <div key={i} className="flex justify-between items-start py-3 border-b border-border/50 last:border-0 md:last:border-b-0">
                <span className="text-muted-foreground font-medium">{spec.label}</span>
                <span className="font-bold text-left font-mono">{spec.value}</span>
              </div>
            ))}
            
            {/* Custom specs from JSON */}
            {product.specs && Object.entries(product.specs).map(([key, value]) => (
              <div key={key} className="flex justify-between items-start py-3 border-b border-border/50">
                <span className="text-muted-foreground font-medium">{key}</span>
                <span className="font-bold text-left font-mono">{value as string}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
