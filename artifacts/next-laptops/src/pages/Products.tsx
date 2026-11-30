import { useState } from 'react';
import { Search } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { getNextPublicProducts } from '@/lib/supabase';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { LaptopCard } from '@/components/LaptopCard';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Products() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>(
    () => new URLSearchParams(window.location.search).get('category') || 'all',
  );
  
  const { data: allProducts, isLoading, isError } = useQuery({
    queryKey: ['next-public-products'],
    queryFn: () => getNextPublicProducts(),
  });
  const products = (allProducts ?? []).filter((product) =>
    (!search || [product.name, product.sku].some((value) => value.toLowerCase().includes(search.toLowerCase()))) &&
    (category === 'all' || product.category === category)
  );
  const categories = ['all', ...Array.from(new Set((allProducts ?? []).map(p => p.category) || []))].filter(Boolean);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8 flex flex-col items-start justify-between gap-6 border-b border-border-light pb-8 md:flex-row md:items-end">
        <div>
          <p className="mb-2 text-sm font-bold text-primary">كتالوج NEXT</p>
          <h1 className="mb-3 text-4xl font-black">الأجهزة</h1>
          <p className="max-w-xl text-muted-foreground">
            استعرض الأجهزة ومواصفاتها، واستخدم البحث والتصنيف لتضييق النتائج.
          </p>
        </div>

        <div className="flex w-full flex-col gap-3 sm:flex-row md:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              aria-label="ابحث في الأجهزة"
              placeholder="ابحث عن جهاز..." 
              className="h-11 pl-4 pr-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger aria-label="تصفية حسب التصنيف" className="h-11 w-full sm:w-48">
              <SelectValue placeholder="التصنيف" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل التصنيفات</SelectItem>
              {categories.filter(c => c !== 'all').map(c => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {isError ? <p className="mb-5 text-center text-destructive">تعذر تحميل المنتجات حالياً. حاول تحديث الصفحة.</p> : null}
      {!isLoading && (
        <p className="mb-5 text-sm text-muted-foreground" aria-live="polite">
          {products?.length ?? 0} {products?.length === 1 ? 'جهاز' : 'أجهزة'}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {isLoading ? (
          Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="overflow-hidden rounded-2xl border bg-card">
              <Skeleton className="aspect-[4/3] w-full rounded-none" />
              <div className="space-y-4 p-5">
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-10 w-full" />
                </div>
            </div>
          ))
        ) : products?.length === 0 ? (
          <div className="col-span-full py-24 text-center">
            <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="text-2xl font-bold mb-2">لم نجد نتائج مطابقة</h3>
            <p className="text-muted-foreground">جرب كلمات بحث مختلفة أو قم بإزالة التصفية.</p>
            <Button variant="outline" className="mt-6" onClick={() => { setSearch(''); setCategory('all'); }}>
              إزالة التصفية
            </Button>
          </div>
        ) : (
          products?.map(product => (
            <LaptopCard key={product.id} product={product} />
          ))
        )}
      </div>
    </div>
  );
}
