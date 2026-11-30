import { useState, useRef, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { 
  useListNextProducts, 
  useQuoteNextCart, 
  usePlaceNextOrder, 
  useGetNextProduct,
  useGetNextSettings,
  useGetNextAdminSummary,
  useListNextAdminOrders,
  useGetNextAdminOrder,
  useListNextAdminProducts,
  useUpdateNextOrderStatus,
  useGetNextAdminMe,
  useListNextCustomers,
  useGetNextAdminSettings,
  useUpdateNextSettings,
  useSignNextImageUpload,
  getGetNextProductQueryKey,
  getListNextProductsQueryKey,
  getListNextAdminProductsQueryKey,
  getListNextAdminOrdersQueryKey,
  getGetNextAdminOrderQueryKey,
  getGetNextAdminSummaryQueryKey,
  getListNextCustomersQueryKey,
  getGetNextAdminSettingsQueryKey,
  getGetNextSettingsQueryKey
} from '@workspace/api-client-react';
import { useToast } from '@/hooks/use-toast';
import { queryClient } from '@/lib/queryClient';
import { getAdminMutationErrorMessage } from '@/lib/admin-form-validation';
import { createNextAdminProduct, updateNextAdminProduct } from '@/lib/supabase';

export {
  useListNextProducts,
  useGetNextProduct,
  useGetNextSettings,
  useGetNextAdminSummary,
  useListNextAdminOrders,
  useGetNextAdminOrder,
  useListNextAdminProducts,
  useGetNextAdminMe,
  useListNextCustomers,
  useGetNextAdminSettings,
  useSignNextImageUpload,
  getListNextAdminProductsQueryKey,
};

export function useCartQuote() {
  const mutation = useQuoteNextCart();
  return mutation;
}

export function usePlaceOrder() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  return usePlaceNextOrder({
    mutation: {
      onSuccess: (data) => {
        toast({
          title: "تم استلام الطلب",
          description: "تم تأكيد طلبك بنجاح.",
        });
        setLocation(`/order/${data.id}`);
      },
      onError: (error) => {
        toast({
          title: "خطأ في الطلب",
          description: error.message || "حدث خطأ غير متوقع",
          variant: "destructive"
        });
      }
    }
  });
}

export function useCreateProduct() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ data }: { data: Record<string, unknown> }) => createNextAdminProduct(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['next-admin-products-supabase'] });
      queryClient.invalidateQueries({ queryKey: getListNextAdminProductsQueryKey() });
      queryClient.invalidateQueries({ queryKey: getListNextProductsQueryKey() });
      toast({
        title: "تمت الإضافة",
        description: "تم إضافة المنتج بنجاح",
        className: "fixed left-4 right-auto top-4 w-[calc(100vw-2rem)] sm:bottom-auto sm:right-auto sm:top-4 sm:w-[400px]",
      });
      setLocation('/admin/products');
    },
    onError: (error) => {
      toast({
        title: "تعذر حفظ المنتج",
        description: getAdminMutationErrorMessage(
          error,
          "تعذر حفظ المنتج. تحقق من الحقول المطلوبة وحاول مرة أخرى.",
        ),
        variant: "destructive"
      });
    }
  });
}

export function useUpdateProduct() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Record<string, unknown> }) => updateNextAdminProduct(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['next-admin-products-supabase'] });
      queryClient.invalidateQueries({ queryKey: getListNextAdminProductsQueryKey() });
      queryClient.invalidateQueries({ queryKey: getListNextProductsQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetNextProductQueryKey(data.slug) });
      toast({
        title: "تم التحديث",
        description: "تم تحديث المنتج بنجاح",
      });
      setLocation('/admin/products');
    },
    onError: (error) => {
      toast({
        title: "تعذر حفظ المنتج",
        description: getAdminMutationErrorMessage(
          error,
          "تعذر حفظ المنتج. تحقق من الحقول المدخلة وحاول مرة أخرى.",
        ),
        variant: "destructive"
      });
    }
  });
}

export function useUpdateOrderStatus() {
  const { toast } = useToast();
  
  return useUpdateNextOrderStatus({
    mutation: {
      onSuccess: (data, variables) => {
        queryClient.invalidateQueries({ queryKey: getGetNextAdminOrderQueryKey(variables.id) });
        queryClient.invalidateQueries({ queryKey: getListNextAdminOrdersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetNextAdminSummaryQueryKey() });
        toast({
          title: "تم التحديث",
          description: "تم تحديث حالة الطلب بنجاح",
        });
      },
      onError: (error) => {
        toast({
          title: "تعذر تحديث حالة الطلب",
          description: getAdminMutationErrorMessage(
            error,
            "تعذر تحديث حالة الطلب. حدّث الصفحة ثم أعد المحاولة.",
          ),
          variant: "destructive"
        });
      }
    }
  });
}

export function useUpdateSettings() {
  const { toast } = useToast();
  
  return useUpdateNextSettings({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetNextAdminSettingsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetNextSettingsQueryKey() });
        toast({
          title: "تم الحفظ",
          description: "تم حفظ الإعدادات بنجاح",
        });
      },
      onError: (error) => {
        toast({
          title: "تعذر حفظ الإعدادات",
          description: getAdminMutationErrorMessage(
            error,
            "تعذر حفظ الإعدادات. تحقق من الحقول المدخلة وحاول مرة أخرى.",
          ),
          variant: "destructive"
        });
      }
    }
  });
}
