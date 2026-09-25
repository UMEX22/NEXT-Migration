import { useListNextCustomers } from '@/hooks/use-api';
import { Search, User, ShoppingBag } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useState } from 'react';

export default function AdminCustomers() {
  const [search, setSearch] = useState('');
  const { data: customers, isLoading } = useListNextCustomers();

  const filteredCustomers = customers?.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.phone.includes(search)
  );

  return (
    <div className="p-6 md:p-10 space-y-8 flex flex-col h-full overflow-hidden">
      <div className="shrink-0">
        <h1 className="text-3xl font-black mb-1">العملاء</h1>
        <p className="text-muted-foreground">قائمة بجميع العملاء الذين قاموا بالطلب من المتجر.</p>
      </div>

      <div className="bg-card border rounded-2xl shadow-sm flex flex-col flex-1 overflow-hidden min-h-0">
        <div className="p-4 border-b shrink-0 flex items-center justify-between">
          <div className="relative w-full max-w-sm">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="ابحث بالاسم أو الجوال..." 
              className="pl-4 pr-9 bg-muted/50"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="text-sm text-muted-foreground">
            {filteredCustomers?.length || 0} عميل
          </div>
        </div>

        <div className="overflow-auto flex-1">
          <table className="w-full text-sm text-right">
            <thead className="text-muted-foreground bg-muted/50 sticky top-0 z-10">
              <tr>
                <th className="px-6 py-4 font-medium">العميل</th>
                <th className="px-6 py-4 font-medium">رقم الجوال</th>
                <th className="px-6 py-4 font-medium">عدد الطلبات</th>
                <th className="px-6 py-4 font-medium">إجمالي المشتريات</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {isLoading ? (
                Array(10).fill(0).map((_, i) => (
                  <tr key={i}>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Skeleton className="w-10 h-10 rounded-full" />
                        <Skeleton className="h-5 w-32" />
                      </div>
                    </td>
                    <td className="px-6 py-4"><Skeleton className="h-5 w-32" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-5 w-12" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-5 w-24" /></td>
                  </tr>
                ))
              ) : filteredCustomers?.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                    لا يوجد عملاء.
                  </td>
                </tr>
              ) : (
                filteredCustomers?.map(customer => (
                  <tr key={customer.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                          <User className="w-5 h-5" />
                        </div>
                        <span className="font-medium text-base">{customer.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-muted-foreground" dir="ltr">{customer.phone}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <ShoppingBag className="w-4 h-4 text-muted-foreground" />
                        <span className="font-bold">{customer.orderCount}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono font-medium text-primary">
                      {customer.totalSpent.toLocaleString('en-EG')} ج.م
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
