/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AutoPayQrPage } from './components/AutoPayQrPage';
import { CheckoutPage } from './components/CheckoutPage';
import { CourseShop } from './components/CourseShop';
import { Navbar } from './components/Navbar';
import { ReceiptsModal } from './components/ReceiptsModal';
import { ReceiptView } from './components/ReceiptView';
import { COURSES } from './data/coachingData';
import { AppView, Course, PaymentInvoice, PaymentReceipt } from './types';
import {
  getAllReceipts,
  getReceiptByInvoiceId,
  parseInvoiceFromUrl,
} from './utils/paymentHelpers';

export default function App() {
  const [view, setView] = useState<AppView>('shop');
  const [selectedCourse, setSelectedCourse] = useState<Course>(COURSES[0]);
  const [activeInvoice, setActiveInvoice] = useState<PaymentInvoice | null>(null);
  const [activeReceipt, setActiveReceipt] = useState<PaymentReceipt | null>(null);
  const [receipts, setReceipts] = useState<PaymentReceipt[]>(() => getAllReceipts());
  const [isReceiptsOpen, setIsReceiptsOpen] = useState(false);

  const refreshReceipts = useCallback(() => {
    setReceipts(getAllReceipts());
  }, []);

  // Detect copied payment link (?pay=...) when opened in Chrome
  useEffect(() => {
    const syncFromUrl = () => {
      const urlInvoice = parseInvoiceFromUrl();
      if (urlInvoice) {
        const existingReceipt = getReceiptByInvoiceId(urlInvoice.invoiceId);
        if (existingReceipt) {
          setActiveReceipt(existingReceipt);
          setView('receipt');
        } else {
          setActiveInvoice(urlInvoice);
          setView('pay-qr');
        }
      } else {
        setView('shop');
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectCourse = useCallback((course: Course) => {
    setSelectedCourse(course);
    setView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenQrGateway = useCallback((invoice: PaymentInvoice, generatedLink: string) => {
    setActiveInvoice(invoice);
    try {
      const url = new URL(generatedLink);
      window.history.pushState({}, '', `${url.pathname}${url.search}`);
    } catch {
      // Ignore invalid URL push
    }
    setView('pay-qr');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handlePaymentCompleted = useCallback(
    (receipt: PaymentReceipt) => {
      refreshReceipts();
      setActiveReceipt(receipt);
      setView('receipt');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [refreshReceipts]
  );

  const handleScrollToSection = useCallback((sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Navbar
        currentView={view}
        receiptCount={receipts.length}
        onNavigateHome={handleReturnToShop}
        onScrollToSection={handleScrollToSection}
        onOpenReceipts={() => {
          refreshReceipts();
          setIsReceiptsOpen(true);
        }}
      />

      <div className="flex-1">
        {view === 'shop' && <CourseShop onSelectCourse={handleSelectCourse} />}

        {view === 'checkout' && (
          <CheckoutPage
            course={selectedCourse}
            onBackToShop={handleReturnToShop}
            onOpenQrGateway={handleOpenQrGateway}
            onPaymentCompleted={handlePaymentCompleted}
          />
        )}

        {view === 'pay-qr' && activeInvoice && (
          <AutoPayQrPage
            invoice={activeInvoice}
            onBackToShop={handleReturnToShop}
            onPaymentSuccess={handlePaymentCompleted}
          />
        )}

        {view === 'receipt' && activeReceipt && (
          <ReceiptView receipt={activeReceipt} onReturnToShop={handleReturnToShop} />
        )}
      </div>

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
