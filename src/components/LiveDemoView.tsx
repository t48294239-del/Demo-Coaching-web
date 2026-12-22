import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Video,
} from 'lucide-react';
import { COURSES, LIVE_DEMO_LESSONS } from '../data/coachingData';
import { Course } from '../types';
import { formatBdt } from '../utils/paymentHelpers';
import { Tilt3D } from './Tilt3D';

interface LiveDemoViewProps {
  onSelectCourseToBuy: (course: Course) => void;
}

export const LiveDemoView: React.FC<LiveDemoViewProps> = ({ onSelectCourseToBuy }) => {
  const [selectedLessonIdx, setSelectedLessonIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(24);

  const activeLesson = LIVE_DEMO_LESSONS[selectedLessonIdx];
  const linkedCourse =
    COURSES.find((c) => c.id === activeLesson.courseId) || COURSES[0];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 2));
    }, 350);
    return () => clearInterval(timer);
  }, [isPlaying]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 pb-24 sm:px-6 md:py-12 md:pb-14 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold text-emerald-700">ইন্টারেক্টিভ লাইভ ক্লাসের ডেমো</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          ভর্তির আগেই দেখে নিন আমাদের লাইভ ক্লাস পরিচালনার ধরন
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          নিচের যেকোনো ডেমো লেসন সিলেক্ট করে প্লে করুন। ভালো লাগলে সরাসরি ওই কোর্সে ভর্তি হতে পারবেন।
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Interactive Demo Classroom Stage */}
        <div className="lg:col-span-7">
          <Tilt3D
            idleAnimation="breath"
            maxTilt={6}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 text-white shadow-md"
          >
            {/* Simulated Classroom Canvas */}
            <div className="relative aspect-16/10 w-full bg-gradient-to-br from-slate-900 via-emerald-950/80 to-slate-950 p-6 sm:p-8 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs text-emerald-300">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Video className="h-4 w-4" aria-hidden="true" />
                  <span>{activeLesson.topic}</span>
                </span>
                <span className="font-mono-num text-slate-300">{activeLesson.duration}</span>
              </div>

              {/* Animated Visual Concept Diagram */}
              <div className="my-auto flex flex-col items-center text-center py-4">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  aria-label={isPlaying ? 'ডেমো পজ করুন' : 'ডেমো প্লে করুন'}
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg hover:bg-emerald-500 transition-transform active:scale-95 cursor-pointer"
                >
                  {isPlaying ? (
                    <Pause className="h-7 w-7" aria-hidden="true" />
                  ) : (
                    <Play className="h-7 w-7 translate-x-0.5" aria-hidden="true" />
                  )}
                </button>
                <h2 className="mt-4 max-w-lg font-display text-base font-bold text-white sm:text-xl">
                  {activeLesson.title}
                </h2>
                <p className="mt-1.5 text-xs text-slate-300">
                  মেন্টর: {activeLesson.instructor}
                </p>
              </div>

              {/* Interactive Playback Bar */}
              <div className="space-y-2">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono-num text-slate-400">
                  <span>{isPlaying ? 'ক্লাস চলছে...' : 'প্লে বাটনে ট্যাপ করুন'}</span>
                  <div className="flex items-center gap-3">
                    <span>{progress}% সম্পন্ন</span>
                    <button
                      type="button"
                      onClick={() => {
                        setProgress(0);
                        setIsPlaying(true);
                      }}
                      className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>আবার</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Lesson Summary & Direct Enroll Bar */}
            <div className="bg-white p-5 sm:p-6 text-slate-900">
              <p className="text-sm leading-relaxed text-slate-600">
                {activeLesson.chapterSummary}
              </p>

              <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-700">
                {activeLesson.keyPoints.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600"
                      aria-hidden="true"
                    />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
                <div>
                  <p className="text-[11px] text-slate-500">সংশ্লিষ্ট পূর্ণাঙ্গ কোর্স ফি</p>
                  <p className="font-mono-num text-lg font-bold text-slate-900">
                    {formatBdt(linkedCourse.price)}
                  </p>
                </div>
                <Tilt3D
                  asButton
                  idleAnimation="none"
                  maxTilt={11}
                  onClick={() => onSelectCourseToBuy(linkedCourse)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer whitespace-nowrap"
                >
                  <span>কোর্সটি পারচেজ করুন</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Tilt3D>
              </div>
            </div>
          </Tilt3D>
        </div>

        {/* Right Lesson Playlist */}
        <div className="lg:col-span-5 space-y-3.5">
          <p className="text-xs font-bold text-slate-700">ডেমো ক্লাসের তালিকা</p>
          {LIVE_DEMO_LESSONS.map((lesson, idx) => {
            const active = idx === selectedLessonIdx;
            return (
              <Tilt3D
                key={lesson.id}
                asButton
                idleAnimation="sway"
                idleDelayMs={idx * 400}
                maxTilt={10}
                onClick={() => {
                  setSelectedLessonIdx(idx);
                  setProgress(12);
                  setIsPlaying(true);
                }}
                className={`w-full rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-emerald-500 bg-emerald-50/70 shadow-xs'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-slate-500">
                  <span className="text-emerald-700 font-semibold">{lesson.topic}</span>
                  <span className="font-mono-num shrink-0">{lesson.duration}</span>
                </div>
                <h3 className="mt-1.5 font-display text-sm font-bold text-slate-900">
                  {lesson.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600">মেন্টর: {lesson.instructor}</p>
              </Tilt3D>
            );
          })}
        </div>
      </div>
    </main>
  );
};
