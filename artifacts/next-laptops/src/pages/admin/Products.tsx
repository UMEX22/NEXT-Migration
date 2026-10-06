import { useState } from 'react';
import { Link } from 'wouter';
import { useListNextAdminProducts } from '@/hooks/use-api';
import { Plus, Search, Edit, Eye, EyeOff, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';

export default function AdminProducts() {
  const [search, setSearch] = useState('');
  const { data: products, isLoading } = useListNextAdminProducts();

  const filteredProducts = products?.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 md:p-10 space-y-8 flex flex-col h-full overflow-hidden">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div>
          <h1 className="text-3xl font-black mb-1">إدارة المنتجات</h1>
          <p className="text-muted-foreground">أضف، عدل، وقم بإدارة مخزون اللابتوبات.</p>
        </div>
        <Link href="/admin/products/new">
          <Button className="gap-2">
            <Plus className="w-4 h-4" /> إضافة منتج
          </Button>
        </Link>
      </div>

      <div className="bg-card border rounded-2xl shadow-sm flex flex-col flex-1 overflow-hidden min-h-0">
        <div className="p-4 border-b shrink-0 flex items-center justify-between">
          <div className="relative w-full max-w-sm">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="ابحث بالاسم أو SKU..." 
              className="pl-4 pr-9 bg-muted/50"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="text-sm text-muted-foreground">
            {filteredProducts?.length || 0} منتج
          </div>
        </div>

        <div className="overflow-auto flex-1">
          <table className="w-full text-sm text-right">
            <thead className="text-muted-foreground bg-muted/50 sticky top-0 z-10">
              <tr>
                <th className="px-6 py-4 font-medium">المنتج</th>
                <th className="px-6 py-4 font-medium">SKU</th>
                <th className="px-6 py-4 font-medium">السعر الأساسي</th>
                <th className="px-6 py-4 font-medium">المخزون (الإجمالي)</th>
                <th className="px-6 py-4 font-medium">الحالة</th>
                <th className="px-6 py-4 font-medium w-24">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {isLoading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i}>
                    <td className="px-6 py-4"><Skeleton className="h-10 w-48" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-5 w-20" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-5 w-24" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-5 w-16" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-6 w-20 rounded-full" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-8 w-8 rounded-md" /></td>
                  </tr>
                ))
              ) : filteredProducts?.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                    لا توجد منتجات. ابدأ بإضافة أول لابتوب للمتجر.
                  </td>
                </tr>
              ) : (
                filteredProducts?.map(product => {
                  const hasVariants = product.variants && product.variants.length > 0;
                  const totalStock = hasVariants 
                    ? product.variants.reduce((sum, v) => sum + (v.enabled ? v.stock : 0), 0)
                    : product.stock;

                  return (
                    <tr key={product.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-md bg-muted border flex items-center justify-center overflow-hidden shrink-0">
                            {product.images?.[0] ? (
                              <img src={product.images[0]} alt="" className="w-full h-full object-contain" />
                            ) : (
                              <Package className="w-4 h-4 text-muted-foreground" />
                            )}
                          </div>
                          <div>
                            <div className="font-bold line-clamp-1">{product.name}</div>
                            <div className="text-xs text-muted-foreground">{product.category}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-mono text-muted-foreground">{product.sku}</td>
                      <td className="px-6 py-4 font-mono font-medium" dir="ltr">{product.price.toLocaleString('en-EG')} ج.م</td>
                      <td className="px-6 py-4">
                        <span className={totalStock === 0 ? "text-destructive font-bold" : totalStock < 5 ? "text-orange-500 font-bold" : ""}>
                          {totalStock}
                        </span>
                        {hasVariants && <span className="text-xs text-muted-foreground mr-1">(متعدد)</span>}
                      </td>
                      <td className="px-6 py-4">
                        {product.available ? (
                          <Badge variant="default" className="bg-green-500/10 text-green-600 hover:bg-green-500/20 border-green-500/20 gap-1.5 font-normal">
                            <Eye className="w-3.5 h-3.5" /> متاح
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="gap-1.5 font-normal">
                            <EyeOff className="w-3.5 h-3.5" /> مخفي
                          </Badge>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <Link href={`/admin/products/${product.id}/edit`}>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground hover:text-primary hover:bg-primary/10">
                            <Edit className="w-4 h-4" />
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
