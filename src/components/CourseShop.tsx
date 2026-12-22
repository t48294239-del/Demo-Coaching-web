import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CreditCard,
  FileDown,
  GraduationCap,
  QrCode,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { COURSES, HERO_IMAGE, MENTORS, TESTIMONIALS } from '../data/coachingData';
import { Course, CourseCategory } from '../types';
import { formatBdt } from '../utils/paymentHelpers';
import { Tilt3D } from './Tilt3D';

interface CourseShopProps {
  onSelectCourse: (course: Course) => void;
}

const CATEGORIES: Array<{ id: CourseCategory; label: string }> = [
  { id: 'all', label: 'সকল কোর্স' },
  { id: 'hsc-admission', label: 'এইচএসসি ও ভর্তি' },
  { id: 'bcs-job', label: 'বিসিএস ও জব' },
  { id: 'tech-skill', label: 'প্রোগ্রামিং ও স্কিল' },
];

export const CourseShop: React.FC<CourseShopProps> = ({ onSelectCourse }) => {
  const [selectedCategory, setSelectedCategory] = useState<CourseCategory>('all');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredCourses =
    selectedCategory === 'all'
      ? COURSES
      : COURSES.filter((course) => course.category === selectedCategory);

  const handleImageError = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <main className="overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative border-b border-slate-200/80 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Content Column */}
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-xs font-semibold tracking-wide text-emerald-700">
                আধুনিক একাডেমিক কোচিং · অটোমেটিক ভর্তি ও পেমেন্ট
              </p>
              <h1
                className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.85rem] lg:leading-[1.18]"
                style={{ textWrap: 'balance' }}
              >
                স্বপ্নের বিশ্ববিদ্যালয় ও ক্যারিয়ার গড়ার সম্পূর্ণ প্রস্তুতি এক প্ল্যাটফর্মে
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                দেশের সেরা মেন্টরদের লাইভ ক্লাস, লেকচার শিট ও নিয়মিত মডেল টেস্টের মাধ্যমে নিজেকে প্রস্তুত করুন। যেকোনো কোর্স পছন্দ করে বিকাশ বা নগদ QR কোডে মুহূর্তেই ভর্তি সম্পন্ন করুন এবং সাথে সাথেই রশিদ ডাউনলোড করুন।
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Tilt3D
                  asButton
                  idleAnimation="breath"
                  maxTilt={11}
                  onClick={() => {
                    document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2.5 rounded-xl bg-emerald-700 px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 cursor-pointer whitespace-nowrap"
                >
                  <span>কোর্সগুলো দেখুন</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Tilt3D>

                <Tilt3D
                  asButton
                  idleAnimation="breath"
                  idleDelayMs={600}
                  maxTilt={10}
                  onClick={() => {
                    document.getElementById('workflow')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-3.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
                >
                  <QrCode className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  <span>অটো পেমেন্ট পদ্ধতি</span>
                </Tilt3D>
              </div>
            </div>

            {/* Right Image Frame Column (3D Interactive) */}
            <div className="lg:col-span-6">
              <Tilt3D
                idleAnimation="sway"
                maxTilt={7}
                className="h-full min-h-[280px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm lg:min-h-[380px]"
              >
                {!failedImages['hero'] ? (
                  <img
                    src={HERO_IMAGE}
                    alt="উৎকর্ষ একাডেমির আধুনিক অধ্যয়ন পরিবেশ ও শিক্ষার্থীরা"
                    referrerPolicy="no-referrer"
                    onError={() => handleImageError('hero')}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-emerald-900 to-slate-900 p-8 text-center text-white">
                    <GraduationCap className="h-12 w-12 text-emerald-300" aria-hidden="true" />
                    <p className="mt-3 font-display text-lg font-semibold">উৎকর্ষ একাডেমি ক্যাম্পাস</p>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent p-6">
                  <p className="text-xs font-medium text-emerald-300">লাইভ ও রেকর্ডেড ব্যাচ ২০২৬</p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    ভর্তি ফি পরিশোধের সাথে সাথেই অটোমেটিক ডিজিটাল রশিদ ও ক্লাস অ্যাক্সেস
                  </p>
                </div>
              </Tilt3D>
            </div>
          </div>

          {/* Full-width 4-Column KPI Strip below Hero */}
          <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {[
              { label: 'সক্রিয় শিক্ষার্থী', value: '১৮,৪০০+', sub: 'সারা দেশব্যাপী' },
              { label: 'ভর্তি ও জব সাফল্য', value: '৯৪.৬%', sub: 'বিগত ৩ শিক্ষাবর্ষে' },
              { label: 'অভিজ্ঞ মেন্টর প্যানেল', value: '৪৫+ জন', sub: 'বুয়েট, ঢাবি ও ক্যাডার' },
              { label: 'অটো পেমেন্ট মাধ্যম', value: 'বিকাশ / নগদ', sub: 'তাৎক্ষণিক QR ও রশিদ' },
            ].map((stat, idx) => (
              <Tilt3D
                key={stat.label}
                idleAnimation="breath"
                idleDelayMs={idx * 450}
                maxTilt={11}
                className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-5 shadow-xs"
              >
                <p className="text-xs font-medium text-slate-500">{stat.label}</p>
                <p className="mt-1.5 font-mono-num text-xl font-bold text-slate-900 sm:text-2xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-slate-600">{stat.sub}</p>
              </Tilt3D>
            ))}
          </div>
        </div>
      </section>

      {/* Course Shop Grid */}
      <section id="courses" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold text-emerald-700">০১. কোর্স শপ ও ভর্তি</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              আপনার পছন্দের কোর্সটি নির্বাচন করুন
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
              যেকোনো কোর্সের কার্ডের নিচে থাকা ‘পারচেজ করুন’ বাটনে ক্লিক করলেই সেই কোর্সের নির্ধারিত ফি স্বয়ংক্রিয়ভাবে সিলেক্ট হয়ে পেমেন্ট পেজে চলে যাবে।
            </p>
          </div>

          {/* Interactive Filter Tabs */}
          <div
            role="tablist"
            aria-label="কোর্স ক্যাটাগরি ফিল্টার"
            className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5"
          >
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2-Column on Mobile, 3-Column on Desktop Course Grid */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-6 lg:grid-cols-3 lg:gap-7">
          {filteredCourses.map((course, index) => {
            const discountPercent = Math.round(
              ((course.originalPrice - course.price) / course.originalPrice) * 100
            );

            return (
              <Tilt3D
                key={course.id}
                idleAnimation="sway"
                idleDelayMs={index * 550}
                maxTilt={9}
                className="flex flex-col overflow-hidden rounded-xl sm:rounded-2xl border border-slate-200 bg-white shadow-xs hover:border-emerald-300 hover:shadow-md"
              >
                {/* 4:3 Course Visual */}
                <div className="relative aspect-4/3 w-full overflow-hidden bg-slate-100">
                  {course.imageUrl && !failedImages[course.id] ? (
                    <img
                      src={course.imageUrl}
                      alt={course.title}
                      referrerPolicy="no-referrer"
                      onError={() => handleImageError(course.id)}
                      className="h-full w-full object-cover"
                    />
                  ) : course.customIllustration === 'engineering-blueprint' ? (
                    <div className="relative flex h-full w-full items-center justify-center bg-slate-900 p-3 sm:p-6">
                      <svg
                        viewBox="0 0 360 270"
                        className="h-full w-full"
                        aria-hidden="true"
                      >
                        <defs>
                          <pattern
                            id="grid-blueprint"
                            width="24"
                            height="24"
                            patternUnits="userSpaceOnUse"
                          >
                            <path
                              d="M 24 0 L 0 0 0 24"
                              fill="none"
                              stroke="rgba(16,185,129,0.16)"
                              strokeWidth="1"
                            />
                          </pattern>
                        </defs>
                        <rect width="360" height="270" fill="url(#grid-blueprint)" />
                        <circle
                          cx="180"
                          cy="135"
                          r="78"
                          fill="none"
                          stroke="#10B981"
                          strokeWidth="1.5"
                          strokeDasharray="6 4"
                        />
                        <polygon
                          points="180,55 262,195 98,195"
                          fill="rgba(16,185,129,0.08)"
                          stroke="#34D399"
                          strokeWidth="2"
                        />
                        <path
                          d="M 65 205 Q 180 45 295 205"
                          fill="none"
                          stroke="#F8FAFC"
                          strokeWidth="1.8"
                          strokeOpacity="0.85"
                        />
                        <line
                          x1="180"
                          y1="32"
                          x2="180"
                          y2="238"
                          stroke="#94A3B8"
                          strokeWidth="1"
                          strokeDasharray="4 4"
                        />
                        <circle cx="180" cy="135" r="5" fill="#10B981" />
                        <text
                          x="20"
                          y="32"
                          fill="#A7F3D0"
                          fontSize="11"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          ∫ f(x)dx · ΔF = m·a
                        </text>
                      </svg>
                    </div>
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-slate-800 text-white">
                      <BookOpen className="h-8 w-8 sm:h-10 sm:w-10 text-emerald-400" aria-hidden="true" />
                    </div>
                  )}
                </div>

                {/* Card Content */}
                <div className="flex flex-1 flex-col p-3 sm:p-6">
                  {/* Unboxed Metadata Line (Zero-Pill Discipline) */}
                  <div className="flex flex-wrap items-center gap-1 sm:gap-2 text-[10px] sm:text-xs font-medium text-slate-500">
                    <span className="text-emerald-700 font-semibold truncate max-w-[90px] sm:max-w-none">
                      {course.categoryLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{course.duration}</span>
                    <span className="hidden sm:inline" aria-hidden="true">·</span>
                    <span className="hidden sm:inline">{course.liveClasses}টি লাইভ ক্লাস</span>
                  </div>

                  <h3 className="mt-1.5 sm:mt-2.5 font-display text-xs sm:text-lg font-bold leading-snug text-slate-900 line-clamp-2">
                    {course.title}
                  </h3>
                  <p className="mt-1.5 hidden text-sm leading-relaxed text-slate-600 sm:line-clamp-2">
                    {course.subtitle}
                  </p>

                  {/* Highlights (visible on tablet/desktop for crisp 2-col mobile balance) */}
                  <ul className="mt-4 hidden space-y-1.5 border-t border-slate-100 pt-4 text-xs text-slate-600 sm:block">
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

                  {/* Instructor & Enrolled */}
                  <div className="mt-2 sm:mt-4 flex items-center justify-between text-[10px] sm:text-xs text-slate-500">
                    <span className="truncate">{course.instructor}</span>
                    <span className="hidden font-mono-num sm:inline">
                      {course.studentsCount.toLocaleString('en-US')}+ শিক্ষার্থী
                    </span>
                  </div>

                  {/* Price & Purchase Action */}
                  <div className="mt-auto flex flex-col gap-2.5 border-t border-slate-100 pt-3 sm:mt-5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:pt-5">
                    <div>
                      <div className="flex items-baseline gap-1.5 sm:gap-2">
                        <span className="font-mono-num text-sm sm:text-xl font-bold text-slate-900">
                          {formatBdt(course.price)}
                        </span>
                        <span className="font-mono-num text-[10px] sm:text-xs text-slate-400 line-through">
                          {formatBdt(course.originalPrice)}
                        </span>
                      </div>
                      <p className="text-[10px] sm:text-[11px] font-medium text-emerald-700">
                        {discountPercent}% ছাড়ে ভর্তি
                      </p>
                    </div>

                    <Tilt3D
                      asButton
                      idleAnimation="none"
                      maxTilt={12}
                      onClick={() => onSelectCourse(course)}
                      className="inline-flex w-full sm:w-auto min-h-[40px] items-center justify-center gap-1.5 rounded-lg sm:rounded-xl bg-slate-900 px-3 py-2 sm:px-4 sm:py-2.5 text-[11px] sm:text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>পারচেজ করুন</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Tilt3D>
                  </div>
                </div>
              </Tilt3D>
            );
          })}
        </div>
      </section>

      {/* Auto Payment Workflow Section */}
      <section id="workflow" className="border-y border-slate-200/80 bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-emerald-700">০২. সহজ অটোমেটিক পেমেন্ট সিস্টেম</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              বিকাশ বা নগদ দিয়ে ৩ ধাপে তাৎক্ষণিক ভর্তি ও রশিদ
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              কোনো জটিলতা ছাড়াই স্বয়ংক্রিয়ভাবে নির্দিষ্ট ফি সিলেক্ট হয়ে পেমেন্ট লিংক ও স্ক্যানযোগ্য QR কোড তৈরি হয়।
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                step: 'ধাপ ০১',
                title: 'কোর্স সিলেক্ট ও পেমেন্ট লিংক',
                desc: 'শপ থেকে পছন্দের কোর্সের ‘পারচেজ করুন’ বাটনে ক্লিক করলে ওই কোর্সের ঠিক তত টাকাই চেকআউটে সিলেক্ট হয়ে যায়। এরপর বিকাশ বা নগদ বেছে নিয়ে পেমেন্ট লিংক তৈরি করুন।',
                icon: CreditCard,
              },
              {
                step: 'ধাপ ০২',
                title: 'লিংক ওপেন ও QR কোড স্ক্যান',
                desc: 'তৈরি হওয়া অটো-পেমেন্ট লিংকটি কপি করে ক্রোমে ওপেন করলেই আপনার সামনে নির্দিষ্ট টাকার বিকাশ বা নগদ QR কোড চলে আসবে।',
                icon: QrCode,
              },
              {
                step: 'ধাপ ০৩',
                title: 'অটো ভেরিফিকেশন ও রশিদ ডাউনলোড',
                desc: 'টাকা পাঠানোর সাথে সাথেই সিস্টেম অটোমেটিক ভেরিফাই করে জানিয়ে দেবে টাকা পাঠানো হয়েছে এবং আপনার নাম, নাম্বার ও টাকার রশিদ তৈরি হবে যা সাথে সাথেই ডাউনলোড করা যাবে।',
                icon: FileDown,
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <Tilt3D
                  key={item.step}
                  idleAnimation="sway"
                  idleDelayMs={idx * 500}
                  maxTilt={10}
                  className="rounded-2xl border border-slate-200 bg-slate-50/60 p-7"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-700">{item.step}</span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-800">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </Tilt3D>
              );
            })}
          </div>
        </div>
      </section>

      {/* Mentors Section */}
      <section id="mentors" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold text-emerald-700">০৩. আমাদের শিক্ষকমণ্ডলী</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              অভিজ্ঞ মেন্টরদের সরাসরি তত্ত্বাবধানে শিক্ষা
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Users className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            <span>নিয়মিত ১-অন-১ গাইডলাইন সেশন</span>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {MENTORS.map((mentor, idx) => (
            <Tilt3D
              key={mentor.id}
              idleAnimation="breath"
              idleDelayMs={idx * 450}
              maxTilt={9}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl font-display text-base font-bold ${mentor.accentBg}`}
                >
                  {mentor.initials}
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">{mentor.name}</h3>
                  <p className="text-xs font-medium text-emerald-700">{mentor.role}</p>
                </div>
              </div>
              <p className="mt-4 text-xs text-slate-500">{mentor.institution}</p>
              <div className="mt-4 border-t border-slate-100 pt-4 text-sm text-slate-700">
                <p className="font-medium">{mentor.specialty}</p>
                <p className="mt-1 text-xs text-slate-500">{mentor.experience}</p>
              </div>
            </Tilt3D>
          ))}
        </div>
      </section>

      {/* Student Success Testimonials */}
      <section id="success" className="border-t border-slate-200/80 bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-emerald-700">০৪. শিক্ষার্থীদের সাফল্য</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              আমাদের প্রাক্তন ও বর্তমান শিক্ষার্থীদের অভিজ্ঞতা
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((item, idx) => (
              <Tilt3D
                key={item.id}
                idleAnimation="sway"
                idleDelayMs={idx * 600}
                maxTilt={9}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-6"
              >
                <div>
                  <p className="text-xs font-semibold text-emerald-700">{item.outcome}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">“{item.quote}”</p>
                </div>
                <div className="mt-6 border-t border-slate-200/80 pt-4">
                  <p className="font-display text-sm font-bold text-slate-900">{item.studentName}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{item.batch}</p>
                </div>
              </Tilt3D>
            ))}
          </div>
        </div>
      </section>

      {/* Clean Footer */}
      <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 pb-24 sm:flex-row sm:items-center sm:px-6 md:pb-10 lg:px-8">
          <div>
            <p className="font-display text-lg font-bold text-white">উৎকর্ষ একাডেমি</p>
            <p className="mt-1 text-xs text-slate-400">
              ঢাকা, বাংলাদেশ · সহজ ও নিরাপদ বিকাশ এবং নগদ অটো পেমেন্ট এনরোলমেন্ট সিস্টেম
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <span>© {new Date().getFullYear()} উৎকর্ষ একাডেমি। সর্বস্বত্ব সংরক্ষিত।</span>
          </div>
        </div>
      </footer>
    </main>
  );
};
