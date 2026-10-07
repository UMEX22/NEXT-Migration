import { useState } from 'react';
import { useLocation } from 'wouter';

export default function NotFound() {
  const [location] = useLocation();
  const isAdmin = location.startsWith('/admin');

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="text-center space-y-6 max-w-md">
        <h1 className="text-7xl font-black text-primary/20">404</h1>
        <h2 className="text-2xl font-bold">الصفحة غير موجودة</h2>
        <p className="text-muted-foreground leading-relaxed">
          عذراً، الصفحة التي تبحث عنها غير موجودة أو تم نقلها.
        </p>
        <div className="pt-4">
          <a href={isAdmin ? "/admin" : "/"} data-next-glow="true" className="next-button-hover inline-flex items-center justify-center rounded-xl bg-primary text-primary-foreground h-12 px-8 font-medium transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
            {isAdmin ? "العودة للوحة التحكم" : "العودة للرئيسية"}
          </a>
        </div>
      </div>
    </div>
  );
}