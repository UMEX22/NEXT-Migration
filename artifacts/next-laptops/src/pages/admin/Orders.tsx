import { useState } from 'react';
import { Link } from 'wouter';
import { format } from 'date-fns';
import { arSA } from 'date-fns/locale';
import { useListNextAdminOrders } from '@/hooks/use-api';
import { Search, Eye, Filter, Clock, CheckCircle2, Package, Truck, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function AdminOrders() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  const { data: orders, isLoading } = useListNextAdminOrders();

  const getStatusIcon = (status: string, fulfillmentMethod?: string | null) => {
    switch(status) {
      case 'new': return <Clock className="w-3.5 h-3.5 text-muted-foreground" />;
      case 'confirmed': return <CheckCircle2 className="w-3.5 h-3.5 text-primary" />;
      case 'preparing': return <Package className="w-3.5 h-3.5 text-orange-500" />;
      case 'shipped': return fulfillmentMethod === 'branch_pickup'
        ? <Package className="w-3.5 h-3.5 text-muted-foreground" />
        : <Truck className="w-3.5 h-3.5 text-muted-foreground" />;
      case 'completed': return <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />;
      case 'cancelled': return <XCircle className="w-3.5 h-3.5 text-destructive" />;
      default: return null;
    }
  };

  const getStatusLabel = (status: string, fulfillmentMethod?: string | null) => {
    switch(status) {
      case 'new': return 'جديد';
      case 'confirmed': return 'مؤكد';
      case 'preparing': return 'قيد التجهيز';
      case 'shipped': return fulfillmentMethod === 'branch_pickup' ? 'جاهز للاستلام' : 'تم الشحن';
      case 'completed': return 'مكتمل';
      case 'cancelled': return 'ملغي';
      default: return status;
    }
  };

  const getStatusVariant = (status: string) => {
    switch(status) {
      case 'new': return 'default';
      case 'completed': return 'outline';
      case 'cancelled': return 'destructive';
      default: return 'secondary';
    }
  };

  const filteredOrders = orders?.filter(order => {
    const matchesSearch = 
      order.id.toString().includes(search) || 
      order.name.toLowerCase().includes(search.toLowerCase()) ||
      order.phone.includes(search);
    
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-6 md:p-10 space-y-8 flex flex-col h-full overflow-hidden">
      <div className="shrink-0">
        <h1 className="text-3xl font-black mb-1">الطلبات</h1>
        <p className="text-muted-foreground">إدارة وتتبع طلبات العملاء.</p>
      </div>

      <div className="bg-card border rounded-2xl shadow-sm flex flex-col flex-1 overflow-hidden min-h-0">
        <div className="p-4 border-b shrink-0 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex w-full sm:w-auto gap-4">
            <div className="relative w-full sm:w-64">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="رقم الطلب، الاسم، الجوال..." 
                className="pl-4 pr-9 bg-muted/50"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px] bg-muted/50">
                <SelectValue placeholder="الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل الحالات</SelectItem>
                <SelectItem value="new">جديد</SelectItem>
                <SelectItem value="confirmed">مؤكد</SelectItem>
                <SelectItem value="preparing">قيد التجهيز</SelectItem>
                <SelectItem value="shipped">تم الشحن / جاهز للاستلام</SelectItem>
                <SelectItem value="completed">مكتمل</SelectItem>
                <SelectItem value="cancelled">ملغي</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="text-sm text-muted-foreground whitespace-nowrap">
            {filteredOrders?.length || 0} طلب
          </div>
        </div>

        <div className="overflow-auto flex-1">
          <table className="w-full text-sm text-right">
            <thead className="text-muted-foreground bg-muted/50 sticky top-0 z-10">
              <tr>
                <th className="px-6 py-4 font-medium">رقم الطلب</th>
                <th className="px-6 py-4 font-medium">العميل</th>
                <th className="px-6 py-4 font-medium">التاريخ</th>
                <th className="px-6 py-4 font-medium">الإجمالي</th>
                <th className="px-6 py-4 font-medium">الحالة</th>
                <th className="px-6 py-4 font-medium w-24">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {isLoading ? (
                Array(10).fill(0).map((_, i) => (
                  <tr key={i}>
                    <td className="px-6 py-4"><Skeleton className="h-5 w-16" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-5 w-32" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-5 w-24" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-5 w-24" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-6 w-24 rounded-full" /></td>
                    <td className="px-6 py-4"><Skeleton className="h-8 w-8 rounded-md" /></td>
                  </tr>
                ))
              ) : filteredOrders?.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                    لا توجد طلبات تطابق بحثك.
                  </td>
                </tr>
              ) : (
                filteredOrders?.map(order => (
                  <tr key={order.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-base">#{order.id}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium">{order.name}</div>
                      <div className="text-xs text-muted-foreground font-mono mt-1" dir="ltr">{order.phone}</div>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {format(new Date(order.createdAt), 'dd MMM yyyy', { locale: arSA })}
                    </td>
                    <td className="px-6 py-4 font-mono font-medium" dir="ltr">{order.total.toLocaleString('en-EG')} ج.م</td>
                    <td className="px-6 py-4">
                      <Badge variant={getStatusVariant(order.status) as any} className="gap-1.5 font-normal">
                        {getStatusIcon(order.status, order.fulfillmentMethod)} {getStatusLabel(order.status, order.fulfillmentMethod)}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <Link href={`/admin/orders/${order.id}`}>
                        <Button variant="ghost" size="sm" className="text-primary hover:bg-primary/10">
                          <Eye className="w-4 h-4 ml-2" /> التفاصيل
                        </Button>
                      </Link>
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
