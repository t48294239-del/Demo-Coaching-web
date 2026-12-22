import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Link2,
  Lock,
  QrCode,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { GATEWAY_ACCOUNTS } from '../data/coachingData';
import {
  Course,
  GatewaySettings,
  PaymentInvoice,
  PaymentMethod,
  PaymentReceipt,
} from '../types';
import {
  buildShareablePaymentLink,
  createOrSyncInvoice,
  fetchInvoiceStatus,
  formatBdt,
  generateInvoiceId,
  generateReceiptId,
  PAYMENT_CHANNEL_NAME,
  saveReceipt,
} from '../utils/paymentHelpers';
import { Tilt3D } from './Tilt3D';

interface CheckoutPageProps {
  course: Course;
  gatewaySettings: GatewaySettings;
  onBackToShop: () => void;
  onOpenQrGateway: (invoice: PaymentInvoice, generatedLink: string) => void;
  onPaymentCompleted: (receipt: PaymentReceipt) => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  course,
  gatewaySettings,
  onBackToShop,
  onOpenQrGateway,
  onPaymentCompleted,
}) => {
  const [studentName, setStudentName] = useState('তানভীর হাসান');
  const [studentPhone, setStudentPhone] = useState('01712-345678');
  const [studentEmail, setStudentEmail] = useState('student@example.com');
  const [method, setMethod] = useState<PaymentMethod>('bkash');
  const [paymentMode, setPaymentMode] = useState<'auto' | 'manual'>('auto');

  const [activeInvoice, setActiveInvoice] = useState<PaymentInvoice | null>(null);
  const [paymentLink, setPaymentLink] = useState<string>('');
  const [linkCopied, setLinkCopied] = useState(false);
  const [creatingLink, setCreatingLink] = useState(false);

  const [manualTrxId, setManualTrxId] = useState('');
  const [manualSender, setManualSender] = useState('01712-345678');
  const [numberCopied, setNumberCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const getReceiverNumber = (m: PaymentMethod) =>
    m === 'bkash' ? gatewaySettings.bkashNumber : gatewaySettings.nagadNumber;

  // Listen for live payment approval from Admin or another Chrome tab
  useEffect(() => {
    if (!activeInvoice) return;

    const handleCompleted = (receipt: PaymentReceipt) => {
      if (receipt.invoiceId === activeInvoice.invoiceId) {
        onPaymentCompleted(receipt);
      }
    };

    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel(PAYMENT_CHANNEL_NAME);
      channel.onmessage = (event) => {
        if (event.data?.type === 'PAYMENT_PAID' && event.data?.receipt) {
          handleCompleted(event.data.receipt as PaymentReceipt);
        }
      };
    } catch {
      // Ignore if BroadcastChannel unavailable
    }

    const pollTimer = setInterval(async () => {
      const latest = await fetchInvoiceStatus(activeInvoice.invoiceId);
      if (latest?.status === 'paid' && latest.receipt) {
        handleCompleted(latest.receipt);
      }
    }, 2500);

    return () => {
      if (channel) channel.close();
      clearInterval(pollTimer);
    };
  }, [activeInvoice, onPaymentCompleted]);

  const validateStudent = () => {
    if (!studentName.trim()) {
      setErrorMsg('অনুগ্রহ করে শিক্ষার্থীর নাম লিখুন।');
      return false;
    }
    if (!studentPhone.trim() || studentPhone.replace(/\D/g, '').length < 11) {
      setErrorMsg('অনুগ্রহ করে যে নাম্বার থেকে টাকা পাঠাবেন সেই ১১ ডিজিটের নাম্বারটি লিখুন।');
      return false;
    }
    setErrorMsg('');
    return true;
  };

  const handleGenerateAutoLink = async () => {
    if (!validateStudent()) return;
    setCreatingLink(true);

    const receiverNumber = getReceiverNumber(method);
    const invoice: PaymentInvoice = {
      invoiceId: generateInvoiceId(),
      courseId: course.id,
      courseTitle: course.title,
      amount: course.price,
      method,
      studentName: studentName.trim(),
      studentPhone: studentPhone.trim(),
      studentEmail: studentEmail.trim(),
      senderNumber: studentPhone.trim(),
      receiverNumber,
      createdAt: new Date().toISOString(),
      status: 'pending',
    };

    const synced = await createOrSyncInvoice(invoice);
    const link = buildShareablePaymentLink(synced);
    setActiveInvoice(synced);
    setPaymentLink(link);
    setLinkCopied(false);
    setCreatingLink(false);
  };

  const handleCopyLink = async () => {
    if (!paymentLink) return;
    try {
      await navigator.clipboard.writeText(paymentLink);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2500);
    } catch {
      setLinkCopied(false);
    }
  };

  const handleCopyGatewayNumber = async () => {
    try {
      await navigator.clipboard.writeText(getReceiverNumber(method));
      setNumberCopied(true);
      setTimeout(() => setNumberCopied(false), 2200);
    } catch {
      setNumberCopied(false);
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStudent()) return;
    if (!manualSender.trim() || manualSender.replace(/\D/g, '').length < 11) {
      setErrorMsg('যে নাম্বার থেকে টাকা পাঠিয়েছেন সেই ১১ ডিজিটের নাম্বারটি দিন।');
      return;
    }
    if (!manualTrxId.trim() || manualTrxId.trim().length < 5) {
      setErrorMsg('সঠিক ট্রানজেকশন আইডি (TrxID) লিখুন।');
      return;
    }
    setErrorMsg('');

    const invoiceId = generateInvoiceId();
    const receiverNumber = getReceiverNumber(method);
    const receipt: PaymentReceipt = {
      receiptId: generateReceiptId(),
      invoiceId,
      transactionId: manualTrxId.trim().toUpperCase(),
      courseId: course.id,
      courseTitle: course.title,
      amount: course.price,
      method,
      senderNumber: manualSender.trim(),
      receiverNumber,
      studentName: studentName.trim(),
      studentEmail: studentEmail.trim(),
      paidAt: new Date().toISOString(),
      paymentMode: 'manual-trx',
    };

    const invoice: PaymentInvoice = {
      invoiceId,
      courseId: course.id,
      courseTitle: course.title,
      amount: course.price,
      method,
      studentName: studentName.trim(),
      studentPhone: manualSender.trim(),
      studentEmail: studentEmail.trim(),
      senderNumber: manualSender.trim(),
      receiverNumber,
      createdAt: new Date().toISOString(),
      status: 'paid',
      receipt,
    };

    await createOrSyncInvoice(invoice);
    saveReceipt(receipt);
    onPaymentCompleted(receipt);
  };

  const gateway = GATEWAY_ACCOUNTS[method];
  const receiverNumber = getReceiverNumber(method);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 pb-24 sm:px-6 md:py-10 md:pb-14 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <Tilt3D
          asButton
          idleAnimation="none"
          maxTilt={10}
          onClick={onBackToShop}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>কোর্স শপে ফিরে যান</span>
        </Tilt3D>

        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <Lock className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
          <span>স্বয়ংক্রিয় এনরোলমেন্ট চেকআউট</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left Column: Selected Course & Pre-Locked Exact Amount */}
        <div className="lg:col-span-5">
          <Tilt3D
            idleAnimation="breath"
            maxTilt={7}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
          >
            {course.imageUrl && (
              <div className="aspect-4/3 w-full overflow-hidden bg-slate-100">
                <img
                  src={course.imageUrl}
                  alt={course.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="p-5 sm:p-6">
              <p className="text-xs font-semibold text-emerald-700">{course.categoryLabel}</p>
              <h1 className="mt-1.5 font-display text-lg font-bold text-slate-900 sm:text-xl">
                {course.title}
              </h1>
              <p className="mt-1.5 text-xs text-slate-500">
                মেন্টর: {course.instructor} · {course.duration} · {course.liveClasses}টি লাইভ ক্লাস
              </p>

              <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-emerald-900">
                    নির্ধারিত কোর্স ফি
                  </span>
                  <span className="font-mono-num text-xl font-bold text-emerald-800 sm:text-2xl">
                    {formatBdt(course.price)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-emerald-700">
                  শপ থেকে নির্বাচিত কোর্স অনুযায়ী ঠিক এই পরিমাণ টাকাই সিলেক্ট হয়েছে।
                </p>
              </div>

              <ul className="mt-5 hidden space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600 sm:block">
                {course.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Tilt3D>
        </div>

        {/* Right Column: Payment Flow & Auto-Payment Link Generator */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8">
            <h2 className="font-display text-lg font-bold text-slate-900 sm:text-xl">
              ভর্তি তথ্য ও পেমেন্ট সম্পন্ন করুন
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              বিকাশ অথবা নগদ সিলেক্ট করে যে নাম্বার থেকে টাকা পাঠাবেন সেটি দিন।
            </p>

            {/* Student Details Form */}
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  শিক্ষার্থীর পূর্ণ নাম
                </label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => {
                    setStudentName(e.target.value);
                    setActiveInvoice(null);
                  }}
                  placeholder="আপনার নাম লিখুন"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  যে নাম্বার থেকে টাকা পাঠাবেন (বিকাশ/নগদ)
                </label>
                <input
                  type="tel"
                  value={studentPhone}
                  onChange={(e) => {
                    setStudentPhone(e.target.value);
                    setManualSender(e.target.value);
                    setActiveInvoice(null);
                  }}
                  placeholder="01XXXXXXXXX"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 font-mono-num text-sm text-slate-900 outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                />
              </div>
            </div>

            {/* Payment Gateway Selection: ONLY bKash & Nagad */}
            <div className="mt-6">
              <label className="block text-xs font-semibold text-slate-700">
                পেমেন্ট মাধ্যম নির্বাচন করুন (শুধুমাত্র বিকাশ এবং নগদ)
              </label>

              <div className="mt-2.5 grid grid-cols-2 gap-3 sm:gap-4">
                {(['bkash', 'nagad'] as PaymentMethod[]).map((m, idx) => {
                  const cfg = GATEWAY_ACCOUNTS[m];
                  const selected = method === m;
                  return (
                    <Tilt3D
                      key={m}
                      asButton
                      idleAnimation="breath"
                      idleDelayMs={idx * 400}
                      maxTilt={11}
                      onClick={() => {
                        setMethod(m);
                        setActiveInvoice(null);
                        setPaymentLink('');
                      }}
                      className={`flex min-h-[58px] items-center justify-between rounded-xl border-2 p-3 sm:p-4 text-left transition-all cursor-pointer ${
                        selected
                          ? `${cfg.borderClass} ${cfg.softBgClass} shadow-sm`
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 sm:gap-3">
                        <div
                          className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg font-display text-xs sm:text-sm font-extrabold text-white"
                          style={{ backgroundColor: cfg.accentHex }}
                        >
                          {m === 'bkash' ? 'bK' : 'Ng'}
                        </div>
                        <div>
                          <p className="font-display text-xs sm:text-sm font-bold text-slate-900">
                            {cfg.nameBn} ({cfg.nameEn})
                          </p>
                          <p className="hidden text-[11px] text-slate-500 sm:block">
                            {cfg.accountType}
                          </p>
                        </div>
                      </div>
                      <div
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          selected
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {selected && <Check className="h-3 w-3" aria-hidden="true" />}
                      </div>
                    </Tilt3D>
                  );
                })}
              </div>
            </div>

            {/* Payment Option Mode Switch */}
            <div className="mt-6">
              <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100/80 p-1">
                <button
                  type="button"
                  onClick={() => setPaymentMode('auto')}
                  className={`flex-1 min-h-[40px] rounded-lg px-2.5 py-2 text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    paymentMode === 'auto'
                      ? 'bg-white text-emerald-800 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  অটোমেটিক পেমেন্ট (লিংক ও QR)
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMode('manual')}
                  className={`flex-1 min-h-[40px] rounded-lg px-2.5 py-2 text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    paymentMode === 'manual'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  সরাসরি TrxID দিয়ে পাঠান
                </button>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
              >
                {errorMsg}
              </div>
            )}

            {/* Mode A: Automatic Payment Link + QR Gateway Flow */}
            {paymentMode === 'auto' ? (
              <div className="mt-6 space-y-5">
                {!activeInvoice ? (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
                    <div className="flex items-start gap-3">
                      <QrCode className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {gateway.nameBn} অটোমেটিক পেমেন্ট লিংক তৈরি করুন
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          ‘টাকা পাঠান’ বাটনে ক্লিক করলে {formatBdt(course.price)} টাকার জন্য একটি ইউনিক লিংক তৈরি হবে। এরপর QR কোড পেজে গিয়ে টাকা পাঠালে অ্যাডমিন যাচাই করে দিলেই পেমেন্ট কমপ্লিট হবে।
                        </p>
                      </div>
                    </div>

                    <Tilt3D
                      asButton
                      idleAnimation="breath"
                      maxTilt={10}
                      disabled={creatingLink}
                      onClick={handleGenerateAutoLink}
                      className={`mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold shadow-sm transition-colors cursor-pointer ${gateway.buttonClass}`}
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {creatingLink
                          ? 'লিংক তৈরি হচ্ছে...'
                          : `টাকা পাঠান (${formatBdt(course.price)} · ${gateway.nameBn})`}
                      </span>
                    </Tilt3D>
                  </div>
                ) : (
                  <Tilt3D
                    idleAnimation="breath"
                    maxTilt={5}
                    className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 sm:p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Link2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                        <span className="text-sm font-bold text-slate-900">
                          আপনার পেমেন্ট লিংক তৈরি হয়েছে!
                        </span>
                      </div>
                      <span className="font-mono-num text-xs font-semibold text-emerald-800">
                        {activeInvoice.invoiceId} · {formatBdt(activeInvoice.amount)}
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-slate-600">
                      লিংকটি কপি করে ক্রোমে ওপেন করুন অথবা নিচের বাটনে ক্লিক করে সরাসরি QR কোড পেজে গিয়ে পেমেন্ট করুন।
                    </p>

                    <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
                      <input
                        type="text"
                        readOnly
                        value={paymentLink}
                        onClick={(e) => e.currentTarget.select()}
                        aria-label="জেনারেট হওয়া পেমেন্ট লিংক"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono-num text-xs text-slate-700 outline-none"
                      />
                      <Tilt3D
                        asButton
                        idleAnimation="none"
                        maxTilt={12}
                        onClick={handleCopyLink}
                        className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {linkCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                            <span>কপি হয়েছে!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>লিংক কপি করুন</span>
                          </>
                        )}
                      </Tilt3D>
                    </div>

                    <div className="mt-4">
                      <Tilt3D
                        asButton
                        idleAnimation="none"
                        maxTilt={10}
                        onClick={() => onOpenQrGateway(activeInvoice, paymentLink)}
                        className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-bold shadow-xs cursor-pointer whitespace-nowrap ${gateway.buttonClass}`}
                      >
                        <QrCode className="h-4 w-4" aria-hidden="true" />
                        <span>QR কোড পেজে গিয়ে পেমেন্ট করুন</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </Tilt3D>
                    </div>
                  </Tilt3D>
                )}
              </div>
            ) : (
              /* Mode B: Direct Manual TrxID Send Form */
              <form onSubmit={handleManualSubmit} className="mt-6 space-y-4">
                <div className={`rounded-xl border p-4 ${gateway.borderClass} ${gateway.softBgClass}`}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-600">
                        নিচের {gateway.nameBn} নাম্বারে ঠিক {formatBdt(course.price)} সেন্ড মানি করুন
                      </p>
                      <p className="mt-1 font-mono-num text-lg font-bold text-slate-900">
                        {receiverNumber}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyGatewayNumber}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 border border-slate-200 hover:bg-slate-50 cursor-pointer"
                    >
                      {numberCopied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{numberCopied ? 'কপি হয়েছে' : 'নাম্বার কপি'}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      যে নাম্বার থেকে টাকা পাঠিয়েছেন
                    </label>
                    <input
                      type="tel"
                      value={manualSender}
                      onChange={(e) => setManualSender(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 font-mono-num text-sm text-slate-900 outline-none focus:border-emerald-600 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      ট্রানজেকশন আইডি (TrxID)
                    </label>
                    <input
                      type="text"
                      value={manualTrxId}
                      onChange={(e) => setManualTrxId(e.target.value)}
                      placeholder="যেমন: 9K4M2P7X"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 font-mono-num text-sm uppercase text-slate-900 outline-none focus:border-emerald-600 focus:bg-white"
                    />
                  </div>
                </div>

                <Tilt3D
                  asButton
                  type="submit"
                  idleAnimation="none"
                  maxTilt={10}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>সেন্ড করুন ও রশিদ গ্রহণ করুন</span>
                </Tilt3D>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};
