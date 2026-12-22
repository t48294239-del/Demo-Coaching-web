/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AdminAppView } from './components/AdminAppView';
import { AutoPayQrPage } from './components/AutoPayQrPage';
import { BottomNav } from './components/BottomNav';
import { CheckoutPage } from './components/CheckoutPage';
import { CourseShop } from './components/CourseShop';
import { LiveDemoView } from './components/LiveDemoView';
import { Navbar } from './components/Navbar';
import { ProfileView } from './components/ProfileView';
import { ReceiptsModal } from './components/ReceiptsModal';
import { ReceiptView } from './components/ReceiptView';
import { COURSES } from './data/coachingData';
import {
  AppView,
  Course,
  GatewaySettings,
  PaymentInvoice,
  PaymentReceipt,
} from './types';
import {
  fetchGatewaySettings,
  fetchInvoiceStatus,
  getAllReceipts,
  getLocalSettings,
  getReceiptByInvoiceId,
  parseInvoiceFromUrl,
} from './utils/paymentHelpers';

export default function App() {
  const [view, setView] = useState<AppView>('shop');
  const [activeBottomTab, setActiveBottomTab] = useState<
    'home' | 'courses' | 'live-demo' | 'profile'
  >('home');
  const [selectedCourse, setSelectedCourse] = useState<Course>(COURSES[0]);
  const [activeInvoice, setActiveInvoice] = useState<PaymentInvoice | null>(null);
  const [activeReceipt, setActiveReceipt] = useState<PaymentReceipt | null>(null);
  const [receipts, setReceipts] = useState<PaymentReceipt[]>(() => getAllReceipts());
  const [gatewaySettings, setGatewaySettings] = useState<GatewaySettings>(() =>
    getLocalSettings()
  );
  const [isReceiptsOpen, setIsReceiptsOpen] = useState(false);

  const refreshReceipts = useCallback(() => {
    setReceipts(getAllReceipts());
  }, []);

  const refreshSettings = useCallback(async () => {
    const latest = await fetchGatewaySettings();
    setGatewaySettings(latest);
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  // Detect ?admin=1 or ?pay=... from URL
  useEffect(() => {
    const syncFromUrl = async () => {
      const params = new URLSearchParams(window.location.search);
      if (params.get('admin') === '1') {
        setView('admin');
        setActiveBottomTab('profile');
        return;
      }

      const urlInvoice = parseInvoiceFromUrl();
      if (urlInvoice) {
        const serverLatest = await fetchInvoiceStatus(urlInvoice.invoiceId);
        const resolved = serverLatest || urlInvoice;

        if (resolved.status === 'paid' && resolved.receipt) {
          setActiveReceipt(resolved.receipt);
          setView('receipt');
          return;
        }

        const existingReceipt = getReceiptByInvoiceId(resolved.invoiceId);
        if (existingReceipt) {
          setActiveReceipt(existingReceipt);
          setView('receipt');
        } else {
          setActiveInvoice(resolved);
          setView('pay-qr');
        }
      } else {
        setView('shop');
        setActiveBottomTab('home');
      }
    };

    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);

  const handleReturnToShop = useCallback(() => {
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
    setActiveInvoice(null);
    setView('shop');
    setActiveBottomTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleGoToCourses = useCallback(() => {
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
    setView('shop');
    setActiveBottomTab('courses');
    setTimeout(() => {
      document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth' });
    }, 90);
  }, []);

  const handleGoToLiveDemo = useCallback(() => {
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
    setView('live-demo');
    setActiveBottomTab('live-demo');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleGoToProfile = useCallback(() => {
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
    refreshReceipts();
    setView('profile');
    setActiveBottomTab('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [refreshReceipts]);

  const handleOpenAdminApp = useCallback(() => {
    setView('admin');
    setActiveBottomTab('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectCourse = useCallback(
    (course: Course) => {
      refreshSettings();
      setSelectedCourse(course);
      setView('checkout');
      setActiveBottomTab('courses');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [refreshSettings]
  );

  const handleOpenQrGateway = useCallback(
    (invoice: PaymentInvoice, generatedLink: string) => {
      refreshSettings();
      setActiveInvoice(invoice);
      try {
        const url = new URL(generatedLink);
        window.history.pushState({}, '', `${url.pathname}${url.search}`);
      } catch {
        // Ignore invalid URL push
      }
      setView('pay-qr');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [refreshSettings]
  );

  const handlePaymentCompleted = useCallback(
    (receipt: PaymentReceipt) => {
      refreshReceipts();
      setActiveReceipt(receipt);
      setView('receipt');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [refreshReceipts]
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Navbar
        currentView={view}
        receiptCount={receipts.length}
        onNavigateHome={handleReturnToShop}
        onNavigateCourses={handleGoToCourses}
        onNavigateLiveDemo={handleGoToLiveDemo}
        onNavigateProfile={handleGoToProfile}
        onOpenReceipts={() => {
          refreshReceipts();
          setIsReceiptsOpen(true);
        }}
      />

      <div className="flex-1">
        {view === 'shop' && <CourseShop onSelectCourse={handleSelectCourse} />}

        {view === 'live-demo' && (
          <LiveDemoView onSelectCourseToBuy={handleSelectCourse} />
        )}

        {view === 'profile' && (
          <ProfileView
            receipts={receipts}
            onViewReceipt={(receipt) => {
              setActiveReceipt(receipt);
              setView('receipt');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenAdminApp={handleOpenAdminApp}
            onGoToCourses={handleGoToCourses}
          />
        )}

        {view === 'admin' && (
          <AdminAppView
            onBackToShop={handleReturnToShop}
            onSettingsUpdated={(updated) => setGatewaySettings(updated)}
            onInvoicesChanged={refreshReceipts}
          />
        )}

        {view === 'checkout' && (
          <CheckoutPage
            course={selectedCourse}
            gatewaySettings={gatewaySettings}
            onBackToShop={handleReturnToShop}
            onOpenQrGateway={handleOpenQrGateway}
            onPaymentCompleted={handlePaymentCompleted}
          />
        )}

        {view === 'pay-qr' && activeInvoice && (
          <AutoPayQrPage
            invoice={activeInvoice}
            gatewaySettings={gatewaySettings}
            onBackToShop={handleReturnToShop}
            onPaymentSuccess={handlePaymentCompleted}
            onOpenAdminApp={handleOpenAdminApp}
          />
        )}

        {view === 'receipt' && activeReceipt && (
          <ReceiptView receipt={activeReceipt} onReturnToShop={handleReturnToShop} />
        )}
      </div>

      <BottomNav
        currentView={view}
        activeTab={activeBottomTab}
        onSelectHome={handleReturnToShop}
        onSelectCourses={handleGoToCourses}
        onSelectLiveDemo={handleGoToLiveDemo}
        onSelectProfile={handleGoToProfile}
      />

      <ReceiptsModal
        isOpen={isReceiptsOpen}
        receipts={receipts}
        onClose={() => setIsReceiptsOpen(false)}
        onViewReceipt={(receipt) => {
          setActiveReceipt(receipt);
          setView('receipt');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
