import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'wouter';
import { Minus, Plus, Trash2, ArrowLeft, ShoppingBag, AlertCircle, RefreshCw } from 'lucide-react';
import { useCart } from '@/store/cartStore';
import { useCartQuote } from '@/hooks/use-api';
import type { CartQuote } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

export default function Cart() {
  const { items, updateQuantity, removeItem, totalItems } = useCart();
  const { mutate: requestQuote, isPending: isQuoting } = useCartQuote();
  const [quote, setQuote] = useState<CartQuote | null>(null);
  const [quoteError, setQuoteError] = useState(false);
  const requestSequence = useRef(0);

  const refreshQuote = useCallback(() => {
    if (items.length === 0) {
      setQuote(null);
      setQuoteError(false);
      return;
    }

    const sequence = ++requestSequence.current;
    setQuote(null);
    setQuoteError(false);
    requestQuote({
      data: {
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          ram: item.ram,
          storage: item.storage,
        })),
      },
    }, {
      onSuccess: (data) => {
        if (sequence === requestSequence.current) setQuote(data);
      },
      onError: () => {
        if (sequence === requestSequence.current) setQuoteError(true);
      },
    });
  }, [items, requestQuote]);

  useEffect(() => {
    refreshQuote();
    return () => {
      requestSequence.current += 1;
    };
  }, [refreshQuote]);

  const quoteIsCurrent = quote?.items.length === items.length;
  const subtotal = quoteIsCurrent ? quote.subtotal : null;

  const quotedLine = (item: (typeof items)[number]) => quote?.items.find((line) =>
    line.productId === item.productId && line.ram === item.ram && line.storage === item.storage
  );

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 text-center max-w-lg flex flex-col items-center">
        <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-8">
          <ShoppingBag className="w-12 h-12 text-muted-foreground" />
        </div>
        <h1 className="text-3xl font-black mb-4">عربة التسوق فارغة</h1>
        <p className="text-muted-foreground text-lg mb-10">
          لم تقم بإضافة أي أجهزة إلى عربة التسوق الخاصة بك بعد.
        </p>
        <Link href="/products">
          <Button size="lg" className="h-14 px-10 text-lg rounded-xl">
            تصفح الأجهزة
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-black mb-10">عربة التسوق ({totalItems})</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-6">
          {items.map((item, index) => (
            <div key={`${item.productId}-${item.ram}-${item.storage}-${index}`} className="flex flex-col sm:flex-row bg-card border rounded-2xl p-4 gap-6">
              <div className="w-full sm:w-32 aspect-video sm:aspect-square bg-muted rounded-xl border flex items-center justify-center p-2 shrink-0">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                ) : (
                  <div className="w-full h-full bg-muted flex items-center justify-center text-xs text-muted-foreground">صورة</div>
                )}
              </div>
              
              <div className="flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2 gap-4">
                  <Link href={`/product/${item.slug}`} className="hover:text-primary transition-colors">
                    <h3 className="font-bold text-lg line-clamp-2">{item.name}</h3>
                  </Link>
                  <span className="font-black font-mono whitespace-nowrap text-lg">
                    {isQuoting
                      ? '...'
                      : quotedLine(item)
                        ? `${quotedLine(item)!.unitPrice.toLocaleString('en-EG')} ج.م`
                        : '—'}
                  </span>
                </div>
                
                <div className="flex flex-wrap gap-2 mb-6">
                  {item.ram && (
                    <Badge variant="secondary" className="font-mono text-xs">{item.ram}</Badge>
                  )}
                  {(item.ramType || quotedLine(item)?.ramType) && (
                    <Badge variant="secondary" className="font-mono text-xs">
                      RAM: {(quotedLine(item)?.ramType === 'Other' ? quotedLine(item)?.ramTypeOther : quotedLine(item)?.ramType) || (item.ramType === 'Other' ? item.ramTypeOther : item.ramType)}
                    </Badge>
                  )}
                  {item.storage && (
                    <Badge variant="secondary" className="font-mono text-xs">{item.storage}</Badge>
                  )}
                  {(item.storageType || quotedLine(item)?.storageType) && (
                    <Badge variant="secondary" className="font-mono text-xs">
                      {(quotedLine(item)?.storageType === 'Other' ? quotedLine(item)?.storageTypeOther : quotedLine(item)?.storageType) || (item.storageType === 'Other' ? item.storageTypeOther : item.storageType)}
                    </Badge>
                  )}
                </div>
                
                <div className="mt-auto flex justify-between items-center">
                  <div className="flex items-center gap-1 bg-muted rounded-lg p-1 border">
                    <button 
                      className="next-icon-control w-8 h-8 flex items-center justify-center rounded-md hover:bg-background transition-colors disabled:opacity-50"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1, item.ram, item.storage)}
                      disabled={item.quantity <= 1}
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-10 text-center font-bold font-mono">{item.quantity}</span>
                    <button 
                      className="next-icon-control w-8 h-8 flex items-center justify-center rounded-md hover:bg-background transition-colors"
                      onClick={() => updateQuantity(item.productId, item.quantity + 1, item.ram, item.storage)}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    onClick={() => removeItem(item.productId, item.ram, item.storage)}
                  >
                    <Trash2 className="w-4 h-4 ml-2" /> إزالة
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="lg:col-span-4">
          <div className="bg-card border rounded-2xl p-6 md:p-8 sticky top-24">
            <h2 className="text-xl font-bold mb-6">ملخص الطلب</h2>
            
            <div className="space-y-4 mb-6 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">إجمالي المنتجات</span>
                <span className="font-mono font-medium" dir="ltr">
                  {subtotal === null ? (isQuoting ? '...' : '—') : `${subtotal.toLocaleString('en-EG')} ج.م`}
                </span>
              </div>
            </div>
            
            <Separator className="my-6" />
            
            <div className="flex justify-between items-end mb-8">
              <span className="font-bold text-lg">الإجمالي</span>
              <div className="text-left">
                <div className="text-2xl font-black font-mono text-primary" dir="ltr">
                  {subtotal === null ? (isQuoting ? '...' : '—') : `${subtotal.toLocaleString('en-EG')} ج.م`}
                </div>
              </div>
            </div>

            {quoteError && (
              <div role="alert" className="mb-5 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                <div className="flex items-start gap-2">
                  <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>تعذر التحقق من الأسعار أو المخزون. أعد المحاولة قبل إتمام الطلب.</span>
                </div>
                <Button type="button" variant="outline" size="sm" className="mt-3" onClick={refreshQuote} disabled={isQuoting}>
                  <RefreshCw aria-hidden="true" className="ml-2 h-4 w-4" />
                  إعادة التحقق
                </Button>
              </div>
            )}
            
            <Link href="/checkout">
              <Button size="lg" className="w-full h-14 text-lg rounded-xl flex justify-between px-6" disabled={!quoteIsCurrent || isQuoting}>
                <span>إتمام الطلب</span>
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Badge({ children, className, variant = "default" }: any) {
  return (
    <div className={`px-2.5 py-0.5 rounded-md text-xs font-semibold ${
      variant === 'default' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
    } ${className}`}>
      {children}
    </div>
  )
}
