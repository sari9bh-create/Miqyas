import React from 'react';
import { ArrowLeft, ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { PreviewStoreProvider } from './preview/PreviewStoreProvider';
import { ThemeLayout } from '../app/components/layout/ThemeLayout';
import { HomePageContent } from '../app/components/home/HomePageContent';
import { CategoriesDirectoryPage } from '../app/components/categories/CategoriesDirectoryPage';
import { CategoryDetailPage } from '../app/components/categories/CategoryDetailPage';
import { VideoFeedPlayer } from '../app/components/video/VideoFeedPlayer';
import { useSumuStore } from '../app/services/sallaBridge';

const FullCartPreviewView: React.FC = () => {
  const { cart, formatMoney, settings, ui } = useSumuStore();
  const vatIncluded = cart.total - cart.total / 1.15;

  return (
    <div className="max-w-5xl mx-auto px-3.5 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-black t-sec-title">سلة المشتريات الكاملة</h1>
          <p className="t-sec-sub" style={{ color: 'var(--text-muted)' }}>
            مراجعة المنتجات والكميات قبل إتمام الطلب ({cart.count} منتجات)
          </p>
        </div>

        <button
          type="button"
          onClick={() => ui.navigate('/')}
          className="min-h-[40px] px-4 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-85"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-strong)',
          }}
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للمتجر</span>
        </button>
      </div>

      {cart.items.length === 0 ? (
        <div className="sumu-card p-12 text-center space-y-4">
          <div
            className="w-16 h-16 rounded-3xl mx-auto flex items-center justify-center"
            style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-muted)' }}
          >
            <ShoppingBag className="w-7 h-7" />
          </div>
          <p className="font-display font-bold text-base">سلة مشترياتك فارغة حالياً</p>
          <button
            type="button"
            onClick={() => ui.navigate('/')}
            className="min-h-[44px] px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white cursor-pointer"
            style={{ backgroundColor: settings.sumu_button_color || 'var(--brand-500)' }}
          >
            تصفح المنتجات
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-3">
            {cart.items.map((item) => (
              <div
                key={item.itemId}
                className="sumu-card p-3.5 sm:p-4 flex items-center gap-3.5 sm:gap-4"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-2xl object-cover shrink-0 border"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />

                <div className="flex-1 min-w-0">
                  <h2 className="font-bold t-card-title truncate">{item.name}</h2>
                  {item.variantSummary && (
                    <p className="t-micro mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {item.variantSummary}
                    </p>
                  )}
                  <div
                    className="font-display font-black t-price-lg mt-1.5"
                    style={{ color: 'var(--brand-500)' }}
                  >
                    {formatMoney(item.unitPrice * item.quantity)}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => void cart.removeItem(item.itemId)}
                    aria-label="حذف المنتج"
                    className="text-rose-500 hover:opacity-75 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div
                    className="flex items-center gap-2 rounded-xl px-2 py-1 border"
                    style={{
                      backgroundColor: 'var(--bg-muted)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => void cart.updateQuantity(item.itemId, item.quantity + 1)}
                      className="w-6 h-6 font-bold cursor-pointer"
                    >
                      +
                    </button>
                    <span className="text-xs font-bold tabular-nums min-w-[18px] text-center">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => void cart.updateQuantity(item.itemId, item.quantity - 1)}
                      className="w-6 h-6 font-bold cursor-pointer"
                    >
                      -
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 sumu-card p-5 space-y-4">
            <h3 className="font-display font-extrabold t-card-title">ملخص الطلب</h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between" style={{ color: 'var(--text-secondary)' }}>
                <span>المجموع الفرعي</span>
                <span className="font-bold tabular-nums">{formatMoney(cart.subtotal)}</span>
              </div>
              {cart.discount > 0 && (
                <div className="flex justify-between text-emerald-500 font-bold">
                  <span>الخصم</span>
                  <span className="tabular-nums">-{formatMoney(cart.discount)}</span>
                </div>
              )}
              <div className="flex justify-between" style={{ color: 'var(--text-muted)' }}>
                <span>ضريبة القيمة المضافة (15% مشمولة)</span>
                <span className="tabular-nums">{formatMoney(vatIncluded)}</span>
              </div>
              <div
                className="flex justify-between font-display font-black t-price-lg pt-3 border-t"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span>الإجمالي</span>
                <span style={{ color: 'var(--brand-500)' }}>{formatMoney(cart.total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={cart.proceedToCheckout}
              className="w-full min-h-[46px] py-3 rounded-2xl font-bold text-sm text-white shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              style={{ backgroundColor: settings.sumu_button_color || 'var(--brand-500)' }}
            >
              <span>متابعة الشراء</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const PreviewRouteSwitch: React.FC = () => {
  const { ui } = useSumuStore();

  if (ui.currentPath === '/videos') {
    const query =
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    return <VideoFeedPlayer initialVideoId={query?.get('v')} />;
  }

  if (ui.currentPath === '/categories') {
    return <CategoriesDirectoryPage />;
  }

  if (ui.currentPath.startsWith('/category/')) {
    const catSlug = ui.currentPath.replace('/category/', '').split('/')[0] || 'all';
    return <CategoryDetailPage categoryId={catSlug} />;
  }

  if (ui.currentPath === '/cart') {
    return <FullCartPreviewView />;
  }

  return <HomePageContent />;
};

export default function App() {
  return (
    <PreviewStoreProvider>
      <ThemeLayout>
        <PreviewRouteSwitch />
      </ThemeLayout>
    </PreviewStoreProvider>
  );
}
