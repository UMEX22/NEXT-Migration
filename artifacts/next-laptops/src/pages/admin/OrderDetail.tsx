import { useState } from 'react';
import { useParams, useLocation } from 'wouter';
import { format } from 'date-fns';
import { arSA } from 'date-fns/locale';
import { 
  useGetNextAdminOrder, 
  useUpdateOrderStatus 
} from '@/hooks/use-api';
import { 
  ArrowRight, 
  MapPin, 
  User, 
  Phone, 
  Package, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Truck,
  CreditCard
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

export default function AdminOrderDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { data: order, isLoading } = useGetNextAdminOrder(Number(id));
  const updateStatus = useUpdateOrderStatus();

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

  type OrderStatus = 'new' | 'confirmed' | 'preparing' | 'shipped' | 'completed' | 'cancelled';

  const handleStatusChange = (newStatus: OrderStatus) => {
    updateStatus.mutate({ id: Number(id), data: { status: newStatus } });
  };

  if (isLoading) {
    return (
      <div className="p-6 md:p-10 space-y-6">
        <Skeleton className="h-10 w-32 mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="lg:col-span-2 h-[500px] rounded-2xl" />
          <Skeleton className="lg:col-span-1 h-[500px] rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="p-10 text-center">
        <h2 className="text-2xl font-bold mb-4">الطلب غير موجود</h2>
        <Button onClick={() => setLocation('/admin/orders')}>العودة للطلبات</Button>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 space-y-6 overflow-y-auto">
      <div className="flex items-center gap-4 mb-4">
        <Button variant="ghost" size="icon" onClick={() => setLocation('/admin/orders')} className="rounded-full">
          <ArrowRight className="w-5 h-5" />
        </Button>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-black font-mono">#{order.id}</h1>
            <Badge variant={getStatusVariant(order.status) as any} className="gap-1.5 font-normal text-sm px-3 py-1">
              {getStatusIcon(order.status, order.fulfillmentMethod)} {getStatusLabel(order.status, order.fulfillmentMethod)}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            {format(new Date(order.createdAt), "dd MMMM yyyy 'الساعة' hh:mm a", { locale: arSA })}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Items */}
          <div className="bg-card border rounded-2xl shadow-sm overflow-hidden">
            <div className="p-4 border-b bg-muted/20 font-bold flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" /> المنتجات المطلوبة
            </div>
            <div className="p-4">
              <div className="space-y-4">
                {order.items.map((item, i) => (
                  <div key={i} className="flex gap-4 items-start pb-4 border-b last:border-0 last:pb-0">
                    <div className="w-16 h-16 bg-muted border rounded-lg p-1 shrink-0 flex items-center justify-center">
                      <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                    </div>
                    <div className="flex-1">
                      <div className="font-bold mb-1 line-clamp-1">{item.name}</div>
                      <div className="text-sm text-muted-foreground mb-2">
                        {item.ram && <span className="font-mono">{item.ram}</span>}
                        {item.ram && item.storage && <span> | </span>}
                        {item.storage && <span className="font-mono">{item.storage}</span>}
                        {(item.ramType || item.storageType) && <span className="block mt-1">
                          {item.ramType && <span>RAM: {item.ramType === 'Other' ? item.ramTypeOther || 'Other' : item.ramType}</span>}
                          {item.ramType && item.storageType && <span> | </span>}
                          {item.storageType && <span>{item.storageType === 'Other' ? item.storageTypeOther || 'Other' : item.storageType}</span>}
                        </span>}
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <div>
                          <span className="text-muted-foreground">الكمية: </span>
                          <span className="font-bold">{item.quantity}</span>
                        </div>
                        <div className="font-mono font-bold" dir="ltr">{item.total.toLocaleString('en-EG')} ج.م</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-muted/30 p-4 border-t space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>المجموع الفرعي</span>
                <span className="font-mono" dir="ltr">{order.subtotal.toLocaleString('en-EG')} ج.م</span>
              </div>
              {order.fulfillmentMethod !== 'branch_pickup' && (
                <div className="flex justify-between text-muted-foreground">
                  <span>رسوم التوصيل</span>
                  <span className="font-mono" dir="ltr">{order.deliveryFee === 0 ? 'مجاناً' : `${order.deliveryFee.toLocaleString('en-EG')} ج.م`}</span>
                </div>
              )}
              <Separator className="my-2" />
              <div className="flex justify-between font-bold text-lg">
                <span>الإجمالي</span>
                <span className="font-mono text-primary" dir="ltr">{order.total.toLocaleString('en-EG')} ج.م</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Actions */}
          <div className="bg-card border rounded-2xl shadow-sm p-5">
            <h3 className="font-bold mb-4">تحديث حالة الطلب</h3>
            <div className="grid grid-cols-2 gap-2">
              <Button 
                variant={order.status === 'confirmed' ? 'default' : 'outline'} 
                className="w-full justify-start text-sm h-10"
                onClick={() => handleStatusChange('confirmed')}
              >
                تأكيد
              </Button>
              <Button 
                variant={order.status === 'preparing' ? 'default' : 'outline'} 
                className="w-full justify-start text-sm h-10"
                onClick={() => handleStatusChange('preparing')}
              >
                تجهيز
              </Button>
              <Button 
                variant={order.status === 'shipped' ? 'default' : 'outline'} 
                className="w-full justify-start text-sm h-10"
                onClick={() => handleStatusChange('shipped')}
              >
                {order.fulfillmentMethod === 'branch_pickup' ? 'جاهز للاستلام' : 'تم الشحن'}
              </Button>
              <Button 
                variant={order.status === 'completed' ? 'default' : 'outline'} 
                className="w-full justify-start text-sm h-10 text-green-600 hover:text-green-700 hover:bg-green-50"
                onClick={() => handleStatusChange('completed')}
              >
                مكتمل
              </Button>
            </div>
            <Separator className="my-4" />
            <Button 
              variant="outline" 
              className="w-full justify-start text-sm text-destructive hover:bg-destructive/10"
              onClick={() => handleStatusChange('cancelled')}
              disabled={order.status === 'cancelled'}
            >
              <XCircle className="w-4 h-4 ml-2" /> إلغاء الطلب
            </Button>
          </div>

          {/* Customer Info */}
          <div className="bg-card border rounded-2xl shadow-sm overflow-hidden">
            <div className="p-4 border-b bg-muted/20 font-bold flex items-center gap-2">
              <User className="w-5 h-5 text-primary" /> بيانات العميل
            </div>
            <div className="p-5 space-y-4 text-sm">
              <div>
                <div className="text-muted-foreground mb-1">الاسم</div>
                <div className="font-medium">{order.name}</div>
              </div>
              <div>
                <div className="text-muted-foreground mb-1">رقم الجوال</div>
                <div className="font-medium font-mono" dir="ltr">{order.phone}</div>
                <a href={`https://wa.me/${order.phone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="text-green-600 text-xs hover:underline mt-1 inline-block">
                  مراسلة عبر واتساب
                </a>
              </div>
            </div>
          </div>

          {order.fulfillmentMethod === 'branch_pickup' ? (
            <div className="bg-card border rounded-2xl shadow-sm overflow-hidden">
              <div className="p-4 border-b bg-muted/20 font-bold flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" /> تفاصيل الاستلام
              </div>
              <div className="p-5 space-y-4 text-sm">
                <div>
                  <div className="text-muted-foreground mb-1">طريقة الاستلام</div>
                  <div className="font-bold leading-relaxed">حجز واستلام من الفرع</div>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  سيتم التواصل مع العميل لتأكيد جاهزية الطلب للاستلام من فرع NEXT.
                </p>
                {order.note && (
                  <div>
                    <div className="text-muted-foreground mb-1">ملاحظات الطلب</div>
                    <div className="bg-orange-500/10 text-orange-700 p-3 rounded-lg leading-relaxed">{order.note}</div>
                  </div>
                )}
                <Separator />
                <div className="flex items-center gap-2 text-muted-foreground">
                  <CreditCard className="w-4 h-4" /> الدفع عند الاستلام من الفرع
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-card border rounded-2xl shadow-sm overflow-hidden">
              <div className="p-4 border-b bg-muted/20 font-bold flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" /> تفاصيل التوصيل
              </div>
              <div className="p-5 space-y-4 text-sm">
                <div>
                  <div className="text-muted-foreground mb-1">العنوان</div>
                  <div className="font-medium leading-relaxed">{order.address}</div>
                </div>
                {order.note && (
                  <div>
                    <div className="text-muted-foreground mb-1">ملاحظات</div>
                    <div className="bg-orange-500/10 text-orange-700 p-3 rounded-lg leading-relaxed">{order.note}</div>
                  </div>
                )}
                <Separator />
                <div className="flex items-center gap-2 text-muted-foreground">
                  <CreditCard className="w-4 h-4" /> الدفع عند الاستلام
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
