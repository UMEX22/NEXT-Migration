import { useState } from 'react';
import { Link } from 'wouter';
import { Search, Filter, Cpu, ArrowLeft } from 'lucide-react';
import { useListNextProducts } from '@/hooks/use-api';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from '@/components/ui/badge';

export default function Products() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('all');
  
  const { data: products, isLoading } = useListNextProducts({
    q: search || undefined,
    category: category !== 'all' ? category : undefined,
  });

  const categories = ['all', ...Array.from(new Set(products?.map(p => p.category) || []))].filter(Boolean);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
        <div>
          <h1 className="text-4xl font-black mb-4">الأجهزة</h1>
          <p className="text-muted-foreground text-lg max-w-xl">
            تصفح مجموعتنا المختارة من أقوى أجهزة اللابتوب الاحترافية.
          </p>
        </div>

        <div className="w-full md:w-auto flex flex-col sm:flex-row gap-4">
          <div className="relative w-full sm:w-64">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="ابحث عن جهاز..." 
              className="pl-4 pr-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-full sm:w-48">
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

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {isLoading ? (
          Array(6).fill(0).map((_, i) => (
            <div key={i} className="flex flex-col bg-card rounded-2xl overflow-hidden border">
              <Skeleton className="w-full aspect-video rounded-none" />
              <div className="p-6 space-y-4">
                <Skeleton className="h-6 w-2/3" />
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="h-6 w-16" />
                </div>
                <div className="pt-4 flex justify-between">
                  <Skeleton className="h-8 w-24" />
                  <Skeleton className="h-10 w-10 rounded-full" />
                </div>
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
            <Link key={product.id} href={`/product/${product.slug}`}>
              <div className="group flex flex-col bg-card rounded-2xl overflow-hidden border transition-all hover:shadow-xl hover:border-primary/20 cursor-pointer h-full">
                <div className="aspect-video bg-muted relative overflow-hidden">
                  {product.images?.[0] ? (
                    <img 
                      src={product.images[0]} 
                      alt={product.name} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      لا توجد صورة
                    </div>
                  )}
                  {!product.available || (product.stock === 0 && (!product.variants?.length || product.variants.every(v => v.stock === 0 || !v.enabled))) ? (
                    <div className="absolute top-4 left-4">
                      <Badge variant="destructive">نفذت الكمية</Badge>
                    </div>
                  ) : null}
                  {product.category && (
                    <div className="absolute top-4 right-4">
                      <Badge variant="secondary" className="backdrop-blur-md bg-background/80">{product.category}</Badge>
                    </div>
                  )}
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors line-clamp-1">{product.name}</h3>
                  
                  <div className="flex flex-wrap gap-2 mt-3 mb-6">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-md">
                      <Cpu className="w-3.5 h-3.5" /> {product.cpu.split(' ')[0] || 'CPU'}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-md">
                      {product.ram}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-md">
                      {product.storage}
                    </div>
                  </div>
                  
                  <div className="mt-auto pt-6 flex items-center justify-between border-t border-border">
                    <span className="text-2xl font-black font-mono">{product.price.toLocaleString()} <span className="text-sm font-sans font-normal text-muted-foreground">ر.س</span></span>
                    <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                      <ArrowLeft className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
