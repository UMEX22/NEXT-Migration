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
  const specs = [product.cpu, product.ram, product.storage].filter(Boolean);

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-card-border bg-card transition-shadow hover:shadow-lg focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
    >
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-background-secondary p-5">
        {product.images?.[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
            لا توجد صورة
          </div>
        )}
        {product.category && (
          <Badge className="absolute right-4 top-4 border border-border/70 bg-background/90 text-foreground shadow-sm backdrop-blur-sm">
            {product.category}
          </Badge>
        )}
        {isOutOfStock && (
          <Badge data-testid={`badge-product-stock-${product.id}`} variant="destructive" className="absolute left-4 top-4">
            نفذت الكمية
          </Badge>
        )}
        {!isOutOfStock && (
          <Badge data-testid={`badge-product-stock-${product.id}`} className="absolute left-4 top-4 border border-success/15 bg-success-tint text-success">
            متاح
          </Badge>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="line-clamp-1 text-lg font-bold transition-colors group-hover:text-primary">
          {product.name}
        </h3>
        {product.description && (
          <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-6 text-muted-foreground">
            {product.description}
          </p>
        )}

        {specs.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="أبرز المواصفات">
            {specs.map((spec, index) => (
              <li
                key={`${index}-${spec}`}
                className="max-w-full truncate rounded-md bg-muted px-2.5 py-1 text-xs text-muted-foreground"
                dir="auto"
              >
                {index === 0 && <Cpu aria-hidden="true" className="ml-1 inline h-3.5 w-3.5 align-[-2px]" />}
                {spec}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border-light pt-5">
          <span className="font-mono text-xl font-black" dir="ltr">
            {formatPrice(product.price)}
          </span>
          <span
            className="inline-flex shrink-0 items-center gap-2 font-semibold text-primary"
          >
            تفاصيل الجهاز
            <ArrowLeft aria-hidden="true" className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
          </span>
        </div>
      </div>
    </Link>
  );
}