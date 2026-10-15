import { ArrowLeft, Cpu } from 'lucide-react';
import { Link } from 'wouter';
import type { Product } from '@workspace/api-client-react';
import { Badge } from '@/components/ui/badge';
import { formatPrice } from '@/lib/currency';

export function LaptopCard({ product }: { product: Product }) {
  const isOutOfStock =
    !product.available ||
    (product.stock === 0 &&
      (!product.variants?.length ||
        product.variants.every((variant) => variant.stock === 0 || !variant.enabled)));
  const specs = [
    product.cpu,
    product.ramType === 'Other' ? product.ramTypeOther || 'Other' : product.ramType,
    product.ram,
    product.storageType === 'Other' ? product.storageTypeOther || 'Other' : product.storageType,
    product.storage,
  ].filter(Boolean);

  return (
    <Link
      href={`/product/${product.slug}`}
      className="next-product-card group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-card-border bg-card focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
    >
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-background-secondary p-2.5 sm:p-5">
        {product.images?.[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="next-product-card__image h-full w-full object-contain"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
            لا توجد صورة
          </div>
        )}
        {product.category && (
          <Badge className="absolute right-2 top-2 max-w-[calc(50%-0.75rem)] truncate border border-border/70 bg-background/90 px-1.5 text-[10px] text-foreground shadow-sm backdrop-blur-sm sm:right-4 sm:top-4 sm:max-w-none sm:px-2.5 sm:text-sm">
            {product.category}
          </Badge>
        )}
        {isOutOfStock && (
          <Badge data-testid={`badge-product-stock-${product.id}`} variant="destructive" className="absolute left-2 top-2 max-w-[calc(50%-0.75rem)] truncate px-1.5 text-[10px] sm:left-4 sm:top-4 sm:max-w-none sm:px-2.5 sm:text-sm">
            نفذت الكمية
          </Badge>
        )}
        {!isOutOfStock && (
          <Badge data-testid={`badge-product-stock-${product.id}`} className="absolute left-2 top-2 max-w-[calc(50%-0.75rem)] truncate border border-success/15 bg-success-tint px-1.5 text-[10px] text-success sm:left-4 sm:top-4 sm:max-w-none sm:px-2.5 sm:text-sm">
            متاح
          </Badge>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-3 sm:p-6">
        <h3 className="break-words text-sm font-bold leading-5 transition-colors group-hover:text-primary sm:line-clamp-1 sm:text-lg sm:leading-normal">
          {product.name}
        </h3>
        {product.description && (
          <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-muted-foreground sm:text-sm sm:leading-6">
            {product.description}
          </p>
        )}

        {specs.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2" aria-label="أبرز المواصفات">
            {specs.map((spec, index) => (
              <li
                key={`${index}-${spec}`}
                className="max-w-full truncate rounded-md bg-muted px-2 py-1 text-[10px] text-muted-foreground sm:px-2.5 sm:text-xs"
                dir="auto"
              >
                {index === 0 && <Cpu aria-hidden="true" className="ml-1 inline h-3.5 w-3.5 align-[-2px]" />}
                {spec}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex min-w-0 flex-col items-start gap-2 border-t border-border-light pt-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:pt-5">
          <span className="max-w-full break-words font-mono text-base font-black sm:text-xl" dir="ltr">
            {formatPrice(product.price)}
          </span>
          <span
            className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-sm text-primary sm:shrink-0 sm:gap-2 sm:text-base"
          >
            <span className="min-w-0">تفاصيل الجهاز</span>
            <ArrowLeft aria-hidden="true" className="next-product-card__arrow h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
          </span>
        </div>
      </div>
    </Link>
  );
}