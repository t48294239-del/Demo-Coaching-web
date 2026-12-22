import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { GATEWAY_ACCOUNTS } from '../data/coachingData';
import {
  GatewaySettings,
  PaymentInvoice,
  PaymentMethod,
  PaymentReceipt,
} from '../types';
import {
  fetchInvoiceStatus,
  formatBdt,
  PAYMENT_CHANNEL_NAME,
  submitPaymentForAdminVerification,
} from '../utils/paymentHelpers';
import { Tilt3D } from './Tilt3D';

interface AutoPayQrPageProps {
  invoice: PaymentInvoice;
  gatewaySettings: GatewaySettings;
  onBackToShop: () => void;
  onPaymentSuccess: (receipt: PaymentReceipt) => void;
  onOpenAdminApp: () => void;
}

export const AutoPayQrPage: React.FC<AutoPayQrPageProps> = ({
  invoice,
  gatewaySettings,
  onBackToShop,
  onPaymentSuccess,
  onOpenAdminApp,
}) => {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>(invoice.method);
  const [senderNumber, setSenderNumber] = useState(
    invoice.senderNumber || invoice.studentPhone || '01712-345678'
  );
  const [copiedNum, setCopiedNum] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [liveStatus, setLiveStatus] = useState<PaymentInvoice['status']>(invoice.status);
  const [rejectionReason, setRejectionReason] = useState<string>(
    invoice.rejectionReason || ''
  );
  const [errorMsg, setErrorMsg] = useState('');

  const gateway = GATEWAY_ACCOUNTS[selectedMethod];
  const receiverNumber =
    selectedMethod === 'bkash'
      ? gatewaySettings.bkashNumber
      : gatewaySettings.nagadNumber;

  // Real scannable QR code payload using Admin's configured bKash/Nagad number
  const qrPayload = `${selectedMethod}://sendmoney?receiver=${receiverNumber.replace(
    /-/g,
    ''
  )}&amount=${invoice.amount}&ref=${invoice.invoiceId}&course=${encodeURIComponent(
    invoice.courseTitle
  )}`;

  // Real-time check & polling while waiting for Admin bKash/Nagad confirmation
  useEffect(() => {
    if (liveStatus === 'paid') return;

    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel(PAYMENT_CHANNEL_NAME);
      channel.onmessage = (event) => {
        if (
          event.data?.type === 'PAYMENT_PAID' &&
          event.data?.receipt?.invoiceId === invoice.invoiceId
        ) {
          setLiveStatus('paid');
          setTimeout(() => onPaymentSuccess(event.data.receipt as PaymentReceipt), 700);
        } else if (
          event.data?.type === 'INVOICE_UPDATED' &&
          event.data?.invoice?.invoiceId === invoice.invoiceId
        ) {
          const updated = event.data.invoice as PaymentInvoice;
          setLiveStatus(updated.status);
          if (updated.rejectionReason) {
            setRejectionReason(updated.rejectionReason);
          }
        }
      };
    } catch {
      // Ignore if BroadcastChannel unavailable
    }

    const checkNow = async () => {
      const latest = await fetchInvoiceStatus(invoice.invoiceId);
      if (!latest) return;
      setLiveStatus(latest.status);
      if (latest.rejectionReason) {
        setRejectionReason(latest.rejectionReason);
      }
      if (latest.status === 'paid' && latest.receipt) {
        setTimeout(() => onPaymentSuccess(latest.receipt!), 700);
      }
    };

    const timer = setInterval(checkNow, 2000);
    return () => {
      if (channel) channel.close();
      clearInterval(timer);
    };
  }, [invoice.invoiceId, liveStatus, onPaymentSuccess]);

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText(receiverNumber);
      setCopiedNum(true);
      setTimeout(() => setCopiedNum(false), 2000);
    } catch {
      setCopiedNum(false);
    }
  };

  const handleSubmitForVerification = async () => {
    if (!senderNumber.trim() || senderNumber.replace(/\D/g, '').length < 11) {
      setErrorMsg('যে বিকাশ বা নগদ নাম্বার থেকে টাকা পাঠিয়েছেন সেই ১১ ডিজিটের নাম্বারটি লিখুন।');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);
    setRejectionReason('');

    const updated = await submitPaymentForAdminVerification(
      invoice,
      senderNumber,
      selectedMethod,
      receiverNumber
    );
    setLiveStatus(updated.status);
    setSubmitting(false);

    if (updated.status === 'paid' && updated.receipt) {
      onPaymentSuccess(updated.receipt);
    }
  };

  const handleManualStatusRefresh = async () => {
    const latest = await fetchInvoiceStatus(invoice.invoiceId);
    if (!latest) return;
    setLiveStatus(latest.status);
    if (latest.rejectionReason) setRejectionReason(latest.rejectionReason);
    if (latest.status === 'paid' && latest.receipt) {
      onPaymentSuccess(latest.receipt);
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 pb-24 sm:px-6 md:py-10 md:pb-14 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <Tilt3D
          asButton
          idleAnimation="none"
          maxTilt={10}
          onClick={onBackToShop}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>শপে ফিরে যান</span>
        </Tilt3D>

        <span className="font-mono-num text-xs font-semibold text-slate-500">
          ইনভয়েস: {invoice.invoiceId}
        </span>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        {/* Gateway Header Banner */}
        <div
          className="px-5 py-5 text-white sm:px-8 sm:py-6"
          style={{ backgroundColor: gateway.accentHex }}
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-medium text-white/85">
                উৎকর্ষ একাডেমি · অটোমেটিক QR পেমেন্ট পোর্টাল
              </p>
              <h1 className="mt-1 font-display text-lg font-bold sm:text-2xl">
                {invoice.courseTitle}
              </h1>
              <p className="mt-1 text-xs text-white/85">
                শিক্ষার্থী: {invoice.studentName}
              </p>
            </div>
            <div className="rounded-2xl bg-black/20 px-4 py-2.5 sm:px-5 sm:py-3 text-left sm:text-right">
              <p className="text-[11px] text-white/85">পরিশোধযোগ্য টাকা</p>
              <p className="font-mono-num text-2xl font-bold text-white sm:text-3xl">
                {formatBdt(invoice.amount)}
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-8">
          {/* Strict bKash / Nagad Only Selector */}
          <div>
            <p className="text-xs font-semibold text-slate-600">
              টাকা পাঠানোর মাধ্যম (শুধুমাত্র বিকাশ অথবা নগদ)
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-3">
              {(['bkash', 'nagad'] as PaymentMethod[]).map((m, idx) => {
                const cfg = GATEWAY_ACCOUNTS[m];
                const isSelected = selectedMethod === m;
                return (
                  <Tilt3D
                    key={m}
                    asButton
                    idleAnimation="breath"
                    idleDelayMs={idx * 350}
                    maxTilt={10}
                    disabled={liveStatus === 'verifying' || liveStatus === 'paid'}
                    onClick={() => setSelectedMethod(m)}
                    className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl border-2 px-3 py-3 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      isSelected
                        ? `${cfg.borderClass} ${cfg.softBgClass} ${cfg.textClass}`
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <span
                      className="flex h-6 w-6 items-center justify-center rounded-md text-[11px] font-extrabold text-white"
                      style={{ backgroundColor: cfg.accentHex }}
                    >
                      {m === 'bkash' ? 'bK' : 'Ng'}
                    </span>
                    <span>{cfg.nameBn} ({cfg.nameEn})</span>
                  </Tilt3D>
                );
              })}
            </div>
          </div>

          {/* Main 2-Column QR + Verification Layout */}
          <div className="mt-7 grid grid-cols-1 items-center gap-7 md:grid-cols-12 md:gap-8">
            {/* QR Code Display */}
            <div className="md:col-span-6">
              <Tilt3D
                idleAnimation="sway"
                maxTilt={8}
                className={`relative mx-auto flex max-w-[290px] flex-col items-center rounded-2xl border-2 p-5 sm:p-6 text-center ${gateway.borderClass} ${gateway.softBgClass}`}
              >
                <div className="mb-3 flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <QrCode className="h-4 w-4" style={{ color: gateway.accentHex }} aria-hidden="true" />
                  <span>{gateway.nameBn} অ্যাপ দিয়ে QR স্ক্যান করুন</span>
                </div>

                <div className="relative overflow-hidden rounded-xl bg-white p-3.5 shadow-xs border border-slate-200/80">
                  <QRCodeSVG
                    value={qrPayload}
                    size={184}
                    level="M"
                    fgColor="#0F172A"
                    bgColor="#FFFFFF"
                  />
                  {liveStatus !== 'paid' && (
                    <div
                      aria-hidden="true"
                      className="animate-qr-beam pointer-events-none absolute inset-x-3 top-3 h-0.5 rounded-full"
                      style={{
                        backgroundColor: gateway.accentHex,
                        boxShadow: `0 0 10px ${gateway.accentHex}`,
                      }}
                    />
                  )}
                </div>

                <div className="mt-4 w-full rounded-xl bg-white px-3.5 py-2.5 border border-slate-200">
                  <p className="text-[11px] text-slate-500">
                    অ্যাডমিন {gateway.nameBn} নাম্বার ({gateway.accountType})
                  </p>
                  <div className="mt-0.5 flex items-center justify-center gap-2">
                    <span className="font-mono-num text-base font-bold text-slate-900">
                      {receiverNumber}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyNumber}
                      aria-label="নাম্বার কপি করুন"
                      className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                    >
                      {copiedNum ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </Tilt3D>
            </div>

            {/* Right Status / Verification Controls */}
            <div className="md:col-span-6">
              {liveStatus === 'paid' ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" aria-hidden="true" />
                  <h2 className="mt-3 font-display text-lg font-bold text-emerald-950">
                    কমপ্লিট হয়েছে! টাকাটা পাঠানো হয়েছে!
                  </h2>
                  <p className="mt-1 text-xs text-emerald-800">
                    অ্যাডমিন পেমেন্ট নিশ্চিত করেছেন। আপনার রশিদ তৈরি হচ্ছে...
                  </p>
                </div>
              ) : liveStatus === 'verifying' ? (
                <Tilt3D
                  idleAnimation="breath"
                  maxTilt={5}
                  className="rounded-2xl border border-amber-300 bg-amber-50/70 p-5 sm:p-6"
                >
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-6 w-6 shrink-0 text-amber-600" aria-hidden="true" />
                    <div>
                      <h2 className="font-display text-base font-bold text-amber-950">
                        টাকা এসেছে কিনা যাচাই করা হচ্ছে...
                      </h2>
                      <p className="mt-1.5 text-xs leading-relaxed text-amber-900">
                        আপনার নাম্বার (<strong className="font-mono-num">{senderNumber}</strong>) থেকে আমাদের {gateway.nameBn} নাম্বার (<strong className="font-mono-num">{receiverNumber}</strong>)-এ <strong className="font-mono-num">{formatBdt(invoice.amount)}</strong> এসেছে কিনা তা অ্যাডমিন অ্যাপে চেক করা হচ্ছে।
                      </p>
                      <p className="mt-2 text-[11px] text-amber-800">
                        টাকা আসলেই স্বয়ংক্রিয়ভাবে এখানে ‘কমপ্লিট হয়েছে’ দেখাবে; টাকা না এলে কমপ্লিট হবে না।
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                    <button
                      type="button"
                      onClick={handleManualStatusRefresh}
                      className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-amber-700 cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>স্ট্যাটাস চেক করুন</span>
                    </button>

                    <a
                      href="?admin=1"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
                    >
                      <span>অ্যাডমিন অ্যাপ (নতুন ট্যাব)</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={onOpenAdminApp}
                    className="mt-3 w-full text-center text-[11px] font-semibold text-slate-600 underline hover:text-slate-900 cursor-pointer"
                  >
                    অথবা এই পেজ থেকেই অ্যাডমিন প্যানেলে যান
                  </button>
                </Tilt3D>
              ) : (
                <div className="space-y-4">
                  {liveStatus === 'rejected' && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-800"
                    >
                      <div className="flex items-start gap-2.5">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                        <div>
                          <p className="font-bold">পেমেন্ট কমপ্লিট হয়নি — টাকা পাওয়া যায়নি!</p>
                          <p className="mt-1 leading-relaxed">
                            {rejectionReason ||
                              'আমাদের বিকাশ/নগদ নাম্বারে এই নাম্বার থেকে এখনো টাকা আসেনি। দয়া করে সঠিক টাকা পাঠিয়ে পুনরায় যাচাই করুন।'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600 space-y-1.5">
                    <p className="font-bold text-slate-900">টাকা পাঠানোর নিয়ম:</p>
                    <p>
                      ১. আপনার {gateway.nameBn} অ্যাপ দিয়ে পাশের QR স্ক্যান করে অথবা{' '}
                      <strong className="font-mono-num text-slate-900">{receiverNumber}</strong>{' '}
                      নাম্বারে ঠিক <strong className="font-mono-num text-slate-900">{formatBdt(invoice.amount)}</strong> পাঠান।
                    </p>
                    <p>২. নিচে যে নাম্বার থেকে টাকা পাঠিয়েছেন সেটি লিখে বাটনে ক্লিক করুন।</p>
                    <p>৩. অ্যাডমিন {gateway.nameBn} চেক করে টাকা পেলে সাথে সাথেই পেমেন্ট কমপ্লিট হবে।</p>
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                      <Smartphone className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                      <span>আপনার {gateway.nameBn} নাম্বার (যে নাম্বার থেকে টাকা পাঠাবেন)</span>
                    </label>
                    <input
                      type="tel"
                      value={senderNumber}
                      disabled={submitting}
                      onChange={(e) => setSenderNumber(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-mono-num text-sm font-semibold text-slate-900 outline-none focus:border-emerald-600"
                    />
                  </div>

                  {errorMsg && (
                    <p role="alert" className="text-xs font-medium text-red-600">
                      {errorMsg}
                    </p>
                  )}

                  <Tilt3D
                    asButton
                    idleAnimation="breath"
                    maxTilt={11}
                    disabled={submitting}
                    onClick={handleSubmitForVerification}
                    className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer disabled:opacity-75 ${gateway.buttonClass}`}
                  >
                    <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {submitting
                        ? 'পাঠানো হচ্ছে...'
                        : 'QR কোডে টাকা পাঠিয়েছি — ভেরিফাই করুন'}
                    </span>
                  </Tilt3D>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
