import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  RefreshCw,
  Save,
  ShieldCheck,
  Smartphone,
  XCircle,
} from 'lucide-react';
import { GATEWAY_ACCOUNTS } from '../data/coachingData';
import { GatewaySettings, PaymentInvoice } from '../types';
import {
  fetchAdminInvoices,
  fetchGatewaySettings,
  formatBdt,
  submitAdminDecision,
  updateGatewaySettings,
} from '../utils/paymentHelpers';
import { Tilt3D } from './Tilt3D';

interface AdminAppViewProps {
  onBackToShop: () => void;
  onSettingsUpdated: (settings: GatewaySettings) => void;
  onInvoicesChanged: () => void;
}

export const AdminAppView: React.FC<AdminAppViewProps> = ({
  onBackToShop,
  onSettingsUpdated,
  onInvoicesChanged,
}) => {
  const [bkashNumber, setBkashNumber] = useState(GATEWAY_ACCOUNTS.bkash.number);
  const [nagadNumber, setNagadNumber] = useState(GATEWAY_ACCOUNTS.nagad.number);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');

  const [invoices, setInvoices] = useState<PaymentInvoice[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    const [settings, list] = await Promise.all([
      fetchGatewaySettings(),
      fetchAdminInvoices(),
    ]);
    setBkashNumber(settings.bkashNumber);
    setNagadNumber(settings.nagadNumber);
    setInvoices(list);
    setLoadingList(false);
  }, []);

  useEffect(() => {
    loadData();
    const timer = setInterval(async () => {
      const list = await fetchAdminInvoices();
      setInvoices(list);
    }, 2500);
    return () => clearInterval(timer);
  }, [loadData]);

  const handleSaveNumbers = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bkashNumber.replace(/\D/g, '').length < 11 || nagadNumber.replace(/\D/g, '').length < 11) {
      setSettingsSavedMsg('অনুগ্রহ করে সঠিক ১১ ডিজিটের বিকাশ ও নগদ নাম্বার লিখুন।');
      return;
    }
    setSavingSettings(true);
    const updated = await updateGatewaySettings(bkashNumber, nagadNumber);
    onSettingsUpdated(updated);
    setSavingSettings(false);
    setSettingsSavedMsg('অ্যাডমিন বিকাশ ও নগদ নাম্বার সফলভাবে আপডেট হয়েছে!');
    setTimeout(() => setSettingsSavedMsg(''), 3000);
  };

  const handleDecision = async (invoiceId: string, decision: 'approve' | 'reject') => {
    setBusyId(invoiceId);
    await submitAdminDecision(invoiceId, decision);
    const updatedList = await fetchAdminInvoices();
    setInvoices(updatedList);
    onInvoicesChanged();
    setBusyId(null);
  };

  const verifyingCount = invoices.filter((i) => i.status === 'verifying').length;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 pb-24 sm:px-6 md:py-10 md:pb-14 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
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

        <button
          type="button"
          onClick={loadData}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>রিফ্রেশ করুন</span>
        </button>
      </div>

      {/* Header */}
      <div className="rounded-2xl bg-slate-900 p-6 text-white sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold text-emerald-400">
              উৎকর্ষ একাডেমি · অ্যাডমিন পেমেন্ট কন্ট্রোল অ্যাপ
            </p>
            <h1 className="mt-1 font-display text-xl font-bold sm:text-2xl">
              বিকাশ ও নগদ নাম্বার সেটআপ এবং আসল পেমেন্ট যাচাইকরণ
            </h1>
            <p className="mt-1.5 text-xs text-slate-300">
              শিক্ষার্থী টাকা পাঠানোর পর আপনার বিকাশ/নগদ অ্যাকাউন্ট চেক করে এখান থেকে অনুমোদন দিলে তবেই শিক্ষার্থীর স্ক্রিনে ‘কমপ্লিট হয়েছে’ দেখাবে।
            </p>
          </div>
          <div className="rounded-xl bg-white/10 px-4 py-3 text-left sm:text-right shrink-0">
            <p className="text-[11px] text-slate-300">যাচাইয়ের অপেক্ষায়</p>
            <p className="font-mono-num text-2xl font-bold text-emerald-400">
              {verifyingCount}টি
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Admin bKash & Nagad Receiver Numbers Configuration */}
        <div className="lg:col-span-5">
          <Tilt3D
            idleAnimation="breath"
            maxTilt={6}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-emerald-700" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                আপনার রিসিভিং নাম্বার সেট করুন
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              এখানে দেওয়া বিকাশ ও নগদ নাম্বারটিই সব শিক্ষার্থীর চেকআউট ও QR কোড পেজে দেখাবে।
            </p>

            <form onSubmit={handleSaveNumbers} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#E2136E]">
                  অ্যাডমিন বিকাশ (bKash) নাম্বার
                </label>
                <input
                  type="tel"
                  value={bkashNumber}
                  onChange={(e) => setBkashNumber(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="mt-1.5 w-full rounded-xl border border-pink-200 bg-pink-50/40 px-4 py-3 font-mono-num text-sm font-bold text-slate-900 outline-none focus:border-[#E2136E] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F15A24]">
                  অ্যাডমিন নগদ (Nagad) নাম্বার
                </label>
                <input
                  type="tel"
                  value={nagadNumber}
                  onChange={(e) => setNagadNumber(e.target.value)}
                  placeholder="018XXXXXXXX"
                  className="mt-1.5 w-full rounded-xl border border-orange-200 bg-orange-50/40 px-4 py-3 font-mono-num text-sm font-bold text-slate-900 outline-none focus:border-[#F15A24] focus:bg-white"
                />
              </div>

              {settingsSavedMsg && (
                <p className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 border border-emerald-200">
                  {settingsSavedMsg}
                </p>
              )}

              <Tilt3D
                asButton
                type="submit"
                idleAnimation="none"
                maxTilt={10}
                disabled={savingSettings}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>{savingSettings ? 'সেভ হচ্ছে...' : 'নাম্বারগুলো সেভ করুন'}</span>
              </Tilt3D>
            </form>
          </Tilt3D>
        </div>

        {/* Right: Incoming Payment Requests Verification Queue */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-slate-900">
                  আগত পেমেন্ট ভেরিফিকেশন তালিকা
                </h2>
              </div>
              <span className="font-mono-num text-xs text-slate-500">
                মোট {invoices.length}টি রিকোয়েস্ট
              </span>
            </div>

            {loadingList ? (
              <p className="py-10 text-center text-xs text-slate-500">লোড হচ্ছে...</p>
            ) : invoices.length === 0 ? (
              <div className="py-12 text-center">
                <Clock className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold text-slate-700">
                  এখনো কোনো পেমেন্ট ভেরিফিকেশন রিকোয়েস্ট আসেনি
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  কোনো শিক্ষার্থী QR কোড পেজ থেকে ‘টাকা পাঠিয়েছি’ ক্লিক করলে সাথে সাথে এখানে দেখা যাবে।
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {invoices.map((inv, idx) => {
                  const gateway = GATEWAY_ACCOUNTS[inv.method];
                  const isBusy = busyId === inv.invoiceId;

                  return (
                    <Tilt3D
                      key={inv.invoiceId}
                      idleAnimation="sway"
                      idleDelayMs={idx * 200}
                      maxTilt={5}
                      className={`rounded-2xl border p-4 sm:p-5 ${
                        inv.status === 'verifying'
                          ? 'border-amber-300 bg-amber-50/50'
                          : inv.status === 'paid'
                            ? 'border-emerald-200 bg-emerald-50/40'
                            : inv.status === 'rejected'
                              ? 'border-red-200 bg-red-50/40'
                              : 'border-slate-200 bg-slate-50/50'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span
                              className="font-bold"
                              style={{ color: gateway.accentHex }}
                            >
                              {gateway.nameBn} ({gateway.nameEn})
                            </span>
                            <span aria-hidden="true" className="text-slate-400">·</span>
                            <span className="font-mono-num font-semibold text-slate-700">
                              {inv.invoiceId}
                            </span>
                            <span aria-hidden="true" className="text-slate-400">·</span>
                            <span
                              className={`font-semibold ${
                                inv.status === 'paid'
                                  ? 'text-emerald-700'
                                  : inv.status === 'verifying'
                                    ? 'text-amber-700'
                                    : inv.status === 'rejected'
                                      ? 'text-red-700'
                                      : 'text-slate-500'
                              }`}
                            >
                              {inv.status === 'verifying'
                                ? 'বিকাশ/নগদ চেক অপেক্ষমাণ'
                                : inv.status === 'paid'
                                  ? 'কমপ্লিট হয়েছে (Paid)'
                                  : inv.status === 'rejected'
                                    ? 'টাকা আসেনি (বাতিল)'
                                    : 'লিংক তৈরি হয়েছে'}
                            </span>
                          </div>
                          <h3 className="mt-1.5 font-display text-sm font-bold text-slate-900">
                            {inv.courseTitle}
                          </h3>
                          <p className="mt-1 text-xs text-slate-600">
                            শিক্ষার্থী: <strong>{inv.studentName}</strong>
                          </p>
                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-700">
                            <span>
                              প্রেরকের নাম্বার:{' '}
                              <strong className="font-mono-num text-slate-900">
                                {inv.senderNumber || inv.studentPhone}
                              </strong>
                            </span>
                            <span>
                              রিসিভিং নাম্বার:{' '}
                              <strong className="font-mono-num text-slate-900">
                                {inv.receiverNumber}
                              </strong>
                            </span>
                          </div>
                        </div>

                        <div className="text-left sm:text-right">
                          <p className="font-mono-num text-xl font-bold text-slate-900">
                            {formatBdt(inv.amount)}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {new Date(inv.submittedAt || inv.createdAt).toLocaleTimeString('bn-BD')}
                          </p>
                        </div>
                      </div>

                      {/* Approve / Reject Controls */}
                      {inv.status !== 'paid' && (
                        <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-slate-200/70 pt-3.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDecision(inv.invoiceId, 'approve')}
                            className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer disabled:opacity-60 whitespace-nowrap"
                          >
                            <Check className="h-4 w-4" aria-hidden="true" />
                            <span>টাকা এসেছে — কমপ্লিট করুন</span>
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDecision(inv.invoiceId, 'reject')}
                            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-50 cursor-pointer disabled:opacity-60 whitespace-nowrap"
                          >
                            <XCircle className="h-4 w-4" aria-hidden="true" />
                            <span>টাকা আসেনি</span>
                          </button>
                        </div>
                      )}

                      {inv.status === 'paid' && inv.receipt && (
                        <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>
                            অনুমোদিত · TrxID: <span className="font-mono-num">{inv.receipt.transactionId}</span>
                          </span>
                        </div>
                      )}
                    </Tilt3D>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};
