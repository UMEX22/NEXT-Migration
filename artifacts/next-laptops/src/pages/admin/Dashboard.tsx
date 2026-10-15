import { Link } from 'wouter';
import { useGetNextAdminMe, useGetNextAdminSummary } from '@workspace/api-client-react';
import { 
  Package, 
  ShoppingBag, 
  TrendingUp, 
  AlertTriangle,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  XCircle,
  Truck
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { arSA } from 'date-fns/locale';

export default function AdminDashboard() {
  const { data: summary, isLoading } = useGetNextAdminSummary();
  const { data: admin } = useGetNextAdminMe({ request: { credentials: 'same-origin' } });

  const getStatusIcon = (status: string, fulfillmentMethod?: string | null) => {
    switch(status) {
      case 'new': return <Clock className="w-4 h-4 text-muted-foreground" />;
      case 'confirmed': return <CheckCircle2 className="w-4 h-4 text-primary" />;
      case 'preparing': return <Package className="w-4 h-4 text-orange-500" />;
      case 'shipped': return fulfillmentMethod === 'branch_pickup'
        ? <Package className="w-4 h-4 text-muted-foreground" />
        : <Truck className="w-4 h-4 text-muted-foreground" />;
      case 'completed': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'cancelled': return <XCircle className="w-4 h-4 text-destructive" />;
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

  if (isLoading) {
    return (
      <div className="p-6 md:p-10 space-y-8">
        <Skeleton className="h-10 w-48 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array(4).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Skeleton className="lg:col-span-2 h-96 rounded-2xl" />
          <Skeleton className="lg:col-span-1 h-96 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 space-y-8 overflow-y-auto">
      <div>
        <h1 className="text-3xl font-black mb-2">نظرة عامة</h1>
        <p className="text-muted-foreground">مرحباً، {admin?.displayName ?? 'طارق جلال'} — لوحة تحكم متجر NEXT</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-card border rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-muted-foreground text-sm font-medium mb-1">إجمالي الإيرادات</p>
              <h3 className="text-2xl font-black font-mono" dir="ltr">{summary?.revenue.toLocaleString('en-EG')} ج.م</h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="bg-card border rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-muted-foreground text-sm font-medium mb-1">الطلبات الجديدة</p>
              <h3 className="text-2xl font-black font-mono">{summary?.newOrders}</h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-muted text-muted-foreground flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">من إجمالي {summary?.orders} طلب</p>
        </div>

        <div className="bg-card border rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-muted-foreground text-sm font-medium mb-1">المنتجات النشطة</p>
              <h3 className="text-2xl font-black font-mono">{summary?.activeProducts}</h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-green-500/10 text-green-500 flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">من إجمالي {summary?.products} منتج</p>
        </div>

        <div className="bg-card border rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-muted-foreground text-sm font-medium mb-1">تنبيهات المخزون</p>
              <h3 className="text-2xl font-black font-mono text-orange-500">{summary?.lowStock}</h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-orange-500/10 text-orange-500 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">منتجات أوشكت على النفاذ</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Orders */}
        <div className="lg:col-span-2 bg-card border rounded-2xl overflow-hidden shadow-sm flex flex-col">
          <div className="p-6 border-b flex justify-between items-center bg-muted/20">
            <h2 className="font-bold text-lg">أحدث الطلبات</h2>
            <Link href="/admin/orders" className="next-nav-link text-sm text-primary hover:underline flex items-center">
              عرض الكل <ArrowUpRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead className="text-muted-foreground bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-4 font-medium">رقم الطلب</th>
                  <th className="px-6 py-4 font-medium">العميل</th>
                  <th className="px-6 py-4 font-medium">التاريخ</th>
                  <th className="px-6 py-4 font-medium">القيمة</th>
                  <th className="px-6 py-4 font-medium">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {summary?.recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">لا توجد طلبات حديثة</td>
                  </tr>
                ) : (
                  summary?.recentOrders.map(order => (
                    <tr key={order.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4 font-mono font-medium">
                        <Link href={`/admin/orders/${order.id}`} className="next-nav-link text-primary hover:underline">
                          #{order.id}
                        </Link>
                      </td>
                      <td className="px-6 py-4">{order.name}</td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {format(new Date(order.createdAt), 'dd MMMM yyyy', { locale: arSA })}
                      </td>
                      <td className="px-6 py-4 font-mono font-medium" dir="ltr">{order.total.toLocaleString('en-EG')} ج.م</td>
                      <td className="px-6 py-4">
                        <Badge variant={getStatusVariant(order.status) as any} className="gap-1.5 font-normal">
                          {getStatusIcon(order.status, order.fulfillmentMethod)} {getStatusLabel(order.status, order.fulfillmentMethod)}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions & Info */}
        <div className="space-y-6">
          <div className="bg-card border rounded-2xl p-6 shadow-sm">
            <h2 className="font-bold text-lg mb-4">إجراءات سريعة</h2>
            <div className="space-y-3">
              <Link href="/admin/products/new">
                <button className="next-card-action w-full text-right p-4 rounded-xl border hover:border-primary hover:bg-primary/5 transition-colors flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                      <Package className="w-4 h-4" />
                    </div>
                    <span className="font-medium">إضافة منتج جديد</span>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </button>
              </Link>
              <Link href="/admin/settings">
                <button className="next-card-action w-full text-right p-4 rounded-xl border hover:border-primary hover:bg-primary/5 transition-colors flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-muted text-muted-foreground flex items-center justify-center">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <span className="font-medium">تحديث إعدادات المتجر</span>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
