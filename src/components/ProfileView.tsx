import React from 'react';
import {
  Download,
  Eye,
  GraduationCap,
  ReceiptText,
  Settings,
  ShieldCheck,
  User,
} from 'lucide-react';
import { GATEWAY_ACCOUNTS } from '../data/coachingData';
import { PaymentReceipt } from '../types';
import { downloadReceiptAsPng, formatBdt } from '../utils/paymentHelpers';
import { Tilt3D } from './Tilt3D';

interface ProfileViewProps {
  receipts: PaymentReceipt[];
  onViewReceipt: (receipt: PaymentReceipt) => void;
  onOpenAdminApp: () => void;
  onGoToCourses: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  receipts,
  onViewReceipt,
  onOpenAdminApp,
  onGoToCourses,
}) => {
  const latestStudentName = receipts[0]?.studentName || 'শিক্ষার্থী প্রোফাইল';
  const totalSpent = receipts.reduce((sum, item) => sum + item.amount, 0);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 pb-24 sm:px-6 md:py-12 md:pb-14 lg:px-8">
      {/* Top Profile Card */}
      <Tilt3D
        idleAnimation="breath"
        maxTilt={6}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-700 text-white">
              <User className="h-8 w-8" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-emerald-700">শিক্ষার্থী ও অ্যাকাউন্ট</p>
              <h1 className="mt-0.5 font-display text-xl font-bold text-slate-900 sm:text-2xl">
                {latestStudentName}
              </h1>
              <p className="mt-0.5 text-xs text-slate-500">
                ভর্তি হওয়া কোর্স: {receipts.length}টি · মোট পরিশোধিত: {formatBdt(totalSpent)}
              </p>
            </div>
          </div>

          <Tilt3D
            asButton
            idleAnimation="breath"
            maxTilt={11}
            onClick={onOpenAdminApp}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer whitespace-nowrap"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
            <span>অ্যাডমিন অ্যাপ খুলুন</span>
          </Tilt3D>
        </div>
      </Tilt3D>

      {/* Admin App Access Explanation Card */}
      <Tilt3D
        idleAnimation="sway"
        idleDelayMs={350}
        maxTilt={7}
        className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 sm:p-6"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
            <div>
              <h2 className="font-display text-sm font-bold text-emerald-950 sm:text-base">
                অ্যাডমিন বিকাশ / নগদ নাম্বার ও পেমেন্ট ভেরিফিকেশন অ্যাপ
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-emerald-800">
                অ্যাডমিন অ্যাপ থেকে আপনি আপনার নিজস্ব বিকাশ ও নগদ নাম্বার সেট করতে পারবেন এবং শিক্ষার্থীরা QR কোডে টাকা পাঠানোর পর আসলেই টাকা এসেছে কিনা তা দেখে কমপ্লিট বা বাতিল করতে পারবেন।
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenAdminApp}
            className="min-h-[42px] shrink-0 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer whitespace-nowrap"
          >
            ভেরিফিকেশন প্যানেলে যান
          </button>
        </div>
      </Tilt3D>

      {/* Enrolled Courses & Saved Receipts */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-slate-900">
            আমার ভর্তিকৃত কোর্স ও ডিজিটাল রশিদ
          </h2>
          <button
            type="button"
            onClick={onGoToCourses}
            className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
          >
            নতুন কোর্স দেখুন
          </button>
        </div>

        {receipts.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <GraduationCap className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-slate-800">
              আপনি এখনো কোনো কোর্সে ভর্তি হননি
            </p>
            <p className="mt-1 text-xs text-slate-500">
              কোর্স শপ থেকে পছন্দের কোর্স পারচেজ করলেই এখানে আপনার রশিদ ও কোর্স তালিকা দেখাবে।
            </p>
            <button
              type="button"
              onClick={onGoToCourses}
              className="mt-5 inline-flex min-h-[42px] items-center rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
            >
              কোর্সসমূহ দেখুন
            </button>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {receipts.map((r, idx) => {
              const gateway = GATEWAY_ACCOUNTS[r.method];
              return (
                <Tilt3D
                  key={r.receiptId}
                  idleAnimation="sway"
                  idleDelayMs={idx * 350}
                  maxTilt={8}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold" style={{ color: gateway.accentHex }}>
                        {gateway.nameBn} · {r.transactionId}
                      </span>
                      <span className="font-mono-num text-slate-500">{r.receiptId}</span>
                    </div>
                    <h3 className="mt-2 font-display text-sm font-bold text-slate-900">
                      {r.courseTitle}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      প্রেরক: <span className="font-mono-num">{r.senderNumber}</span>
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="font-mono-num text-base font-bold text-slate-900">
                      {formatBdt(r.amount)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onViewReceipt(r)}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>রশিদ</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadReceiptAsPng(r)}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>ডাউনলোড</span>
                      </button>
                    </div>
                  </div>
                </Tilt3D>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
};
