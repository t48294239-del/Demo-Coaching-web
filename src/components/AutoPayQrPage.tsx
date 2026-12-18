import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  QrCode,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { GATEWAY_ACCOUNTS } from '../data/coachingData';
import { PaymentInvoice, PaymentMethod, PaymentReceipt } from '../types';
import {
  broadcastPaymentCompleted,
  formatBdt,
  generateReceiptId,
  generateTransactionId,
  saveInvoice,
  saveReceipt,
} from '../utils/paymentHelpers';
import { Tilt3D } from './Tilt3D';

interface AutoPayQrPageProps {
  invoice: PaymentInvoice;
  onBackToShop: () => void;
  onPaymentSuccess: (receipt: PaymentReceipt) => void;
}

export const AutoPayQrPage: React.FC<AutoPayQrPageProps> = ({
  invoice,
  onBackToShop,
  onPaymentSuccess,
}) => {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>(invoice.method);
  const [senderNumber, setSenderNumber] = useState(invoice.studentPhone || '01712-345678');
  const [copiedNum, setCopiedNum] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verifiedStage, setVerifiedStage] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const gateway = GATEWAY_ACCOUNTS[selectedMethod];

  // Real scannable QR code payload containing payment details
  const qrPayload = `${selectedMethod}://sendmoney?receiver=${gateway.number.replace(
    /-/g,
    ''
  )}&amount=${invoice.amount}&ref=${invoice.invoiceId}&course=${encodeURIComponent(
    invoice.courseTitle
  )}`;

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText(gateway.number);
      setCopiedNum(true);
      setTimeout(() => setCopiedNum(false), 2000);
    } catch {
      setCopiedNum(false);
    }
  };

  const handleCompleteAutoPayment = () => {
    if (!senderNumber.trim() || senderNumber.replace(/\D/g, '').length < 11) {
      setErrorMsg('যে বিকাশ বা নগদ নাম্বার থেকে টাকা পাঠাচ্ছেন সেই ১১ ডিজিটের নাম্বারটি লিখুন।');
      return;
    }
    setErrorMsg('');
    setVerifying(true);

    // Realistic automatic verification sequence (1.6s, zero external API)
    setTimeout(() => {
      const updatedInvoice: PaymentInvoice = {
        ...invoice,
        method: selectedMethod,
        receiverNumber: gateway.number,
        studentPhone: senderNumber.trim(),
        status: 'paid',
      };
      saveInvoice(updatedInvoice);

      const receipt: PaymentReceipt = {
        receiptId: generateReceiptId(),
        invoiceId: invoice.invoiceId,
        transactionId: generateTransactionId(selectedMethod),
        courseId: invoice.courseId,
        courseTitle: invoice.courseTitle,
        amount: invoice.amount,
        method: selectedMethod,
        senderNumber: senderNumber.trim(),
        receiverNumber: gateway.number,
        studentName: invoice.studentName,
        studentEmail: invoice.studentEmail,
        paidAt: new Date().toISOString(),
        paymentMode: 'auto-qr',
      };

      saveReceipt(receipt);
      broadcastPaymentCompleted(receipt);
      setVerifying(false);
      setVerifiedStage(true);

      setTimeout(() => {
        onPaymentSuccess(receipt);
      }, 950);
    }, 1500);
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <Tilt3D
          asButton
          idleAnimation="none"
          maxTilt={10}
          onClick={onBackToShop}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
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
          className="px-6 py-6 text-white sm:px-8"
          style={{ backgroundColor: gateway.accentHex }}
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-medium text-white/85">
                উৎকর্ষ একাডেমি · অটোমেটিক QR পেমেন্ট পোর্টাল
              </p>
              <h1 className="mt-1 font-display text-xl font-bold sm:text-2xl">
                {invoice.courseTitle}
              </h1>
              <p className="mt-1 text-xs text-white/85">
                শিক্ষার্থী: {invoice.studentName}
              </p>
            </div>
            <div className="rounded-2xl bg-black/20 px-5 py-3 text-left sm:text-right">
              <p className="text-[11px] text-white/85">পরিশোধযোগ্য টাকা</p>
              <p className="font-mono-num text-2xl font-bold text-white sm:text-3xl">
                {formatBdt(invoice.amount)}
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">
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
                    disabled={verifying || verifiedStage}
                    onClick={() => setSelectedMethod(m)}
                    className={`flex items-center justify-center gap-2.5 rounded-xl border-2 px-4 py-3 text-sm font-bold transition-all cursor-pointer ${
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

          {/* Main 2-Column QR + Action Layout */}
          <div className="mt-8 grid grid-cols-1 items-center gap-8 md:grid-cols-12">
            {/* QR Code Display */}
            <div className="md:col-span-6">
              <Tilt3D
                idleAnimation="sway"
                maxTilt={8}
                className={`relative mx-auto flex max-w-[290px] flex-col items-center rounded-2xl border-2 p-6 text-center ${gateway.borderClass} ${gateway.softBgClass}`}
              >
                <div className="mb-3 flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <QrCode className="h-4 w-4" style={{ color: gateway.accentHex }} aria-hidden="true" />
                  <span>{gateway.nameBn} অ্যাপ দিয়ে QR স্ক্যান করুন</span>
                </div>

                {/* Scannable QR Container with subtle scanner beam */}
                <div className="relative overflow-hidden rounded-xl bg-white p-4 shadow-xs border border-slate-200/80">
                  <QRCodeSVG
                    value={qrPayload}
                    size={190}
                    level="M"
                    fgColor="#0F172A"
                    bgColor="#FFFFFF"
                  />
                  {!verifiedStage && (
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
                    {gateway.nameBn} নাম্বার ({gateway.accountType})
                  </p>
                  <div className="mt-0.5 flex items-center justify-center gap-2">
                    <span className="font-mono-num text-base font-bold text-slate-900">
                      {gateway.number}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyNumber}
                      aria-label="নাম্বার কপি করুন"
                      className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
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

            {/* Instructions & Instant Verification Trigger */}
            <div className="md:col-span-6">
              {verifiedStage ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" aria-hidden="true" />
                  <h2 className="mt-3 font-display text-lg font-bold text-emerald-950">
                    টাকাটা পাঠানো হয়েছে!
                  </h2>
                  <p className="mt-1 text-xs text-emerald-800">
                    স্বয়ংক্রিয়ভাবে আপনার ডিজিটাল রশিদ তৈরি করা হচ্ছে...
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600 space-y-1.5">
                    <p className="font-bold text-slate-900">টাকা পাঠানোর নিয়ম:</p>
                    <p>১. আপনার {gateway.nameBn} অ্যাপ ওপেন করে পাশের QR কোডটি স্ক্যান করুন অথবা প্রদর্শিত নাম্বারে সেন্ড মানি করুন।</p>
                    <p>
                      ২. ঠিক <strong className="font-mono-num text-slate-900">{formatBdt(invoice.amount)}</strong> পাঠান।
                    </p>
                    <p>৩. নিচে আপনার {gateway.nameBn} নাম্বারটি লিখে ভেরিফাই বাটনে ক্লিক করলেই সাথে সাথে রশিদ চলে আসবে।</p>
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                      <Smartphone className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                      <span>আপনার {gateway.nameBn} নাম্বার (যে নাম্বার থেকে টাকা পাঠাবেন)</span>
                    </label>
                    <input
                      type="tel"
                      value={senderNumber}
                      disabled={verifying}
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
                    disabled={verifying}
                    onClick={handleCompleteAutoPayment}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl px-6 py-4 text-sm font-bold shadow-sm transition-all cursor-pointer disabled:opacity-75 ${gateway.buttonClass}`}
                  >
                    {verifying ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>{gateway.nameBn} পেমেন্ট অটো ভেরিফাই হচ্ছে...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                        <span>QR কোডে টাকা পাঠিয়েছি — পেমেন্ট সম্পন্ন করুন</span>
                      </>
                    )}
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
