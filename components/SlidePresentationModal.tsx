'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { SlideDeck, SlideContent } from '@/lib/teachingSlidesData';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Lightbulb,
  HelpCircle,
  Eye,
  EyeOff,
  CheckCircle2,
  Award,
  Sparkles,
  BookOpen,
  Play,
  Pause,
  Type,
  Layers,
  Presentation,
  RotateCcw,
} from 'lucide-react';

interface SlidePresentationModalProps {
  deck: SlideDeck;
  initialSlideIndex: number;
  onClose: () => void;
  onSyncSlideIndex?: (index: number) => void;
}

const toThaiNum = (n: number) => n.toString().replace(/\d/g, (d) => '๐๑๒๓๔๕๖๗๘๙'[Number(d)]);

export const SlidePresentationModal: React.FC<SlidePresentationModalProps> = ({
  deck,
  initialSlideIndex,
  onClose,
  onSyncSlideIndex,
}) => {
  // Frames: 0 = Cover, 1..N = deck.slides[0..N-1], N+1 = Summary
  // Start directly on the current slide (initialSlideIndex + 1) so the teacher immediately presents the topic they are viewing!
  const totalFrames = deck.slides.length + 2;
  const [frameIndex, setFrameIndex] = useState<number>(initialSlideIndex + 1);
  const [revealMode, setRevealMode] = useState<boolean>(false);
  const [revealedCount, setRevealedCount] = useState<number>(1);
  const [showNotes, setShowNotes] = useState<boolean>(false);
  const [showQuizOverlay, setShowQuizOverlay] = useState<boolean>(false);
  const [selectedQuizOpt, setSelectedQuizOpt] = useState<number | null>(null);
  const [quizRevealed, setQuizRevealed] = useState<boolean>(false);
  const [largeFont, setLargeFont] = useState<boolean>(false);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState<boolean>(false);
  const [showSlideDrawer, setShowSlideDrawer] = useState<boolean>(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  const isCover = frameIndex === 0;
  const isSummary = frameIndex === totalFrames - 1;
  const currentSlide: SlideContent | null =
    !isCover && !isSummary ? deck.slides[frameIndex - 1] : null;

  // Reset per-slide states when switching frame
  useEffect(() => {
    setRevealedCount(1);
    setShowQuizOverlay(false);
    setSelectedQuizOpt(null);
    setQuizRevealed(false);
    if (onSyncSlideIndex && frameIndex >= 1 && frameIndex <= deck.slides.length) {
      onSyncSlideIndex(frameIndex - 1);
    }
  }, [frameIndex, deck.slides.length, onSyncSlideIndex]);

  // Lock body scroll while presenting
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Track browser native fullscreen changes
  useEffect(() => {
    const onFsChange = () => setIsNativeFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleNativeFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      stageRef.current?.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const goNext = useCallback(() => {
    if (showQuizOverlay) {
      setShowQuizOverlay(false);
      return;
    }
    if (currentSlide && revealMode && revealedCount < currentSlide.bulletPoints.length) {
      setRevealedCount((c) => c + 1);
      return;
    }
    setFrameIndex((prev) => (prev < totalFrames - 1 ? prev + 1 : prev));
  }, [showQuizOverlay, currentSlide, revealMode, revealedCount, totalFrames]);

  const goPrev = useCallback(() => {
    if (showQuizOverlay) {
      setShowQuizOverlay(false);
      return;
    }
    setFrameIndex((prev) => (prev > 0 ? prev - 1 : prev));
  }, [showQuizOverlay]);

  // Auto-play timer
  useEffect(() => {
    if (!autoPlay) return;
    const t = setInterval(() => {
      setFrameIndex((prev) => {
        if (prev >= totalFrames - 1) {
          setAutoPlay(false);
          return prev;
        }
        return prev + 1;
      });
    }, 8000);
    return () => clearInterval(t);
  }, [autoPlay, totalFrames]);

  // Keyboard shortcuts for classroom presenter
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'Escape') {
        if (showQuizOverlay) {
          setShowQuizOverlay(false);
        } else if (showSlideDrawer) {
          setShowSlideDrawer(false);
        } else {
          if (document.fullscreenElement) {
            document.exitFullscreen?.().catch(() => {});
          }
          onClose();
        }
      } else if (e.key.toLowerCase() === 'n') {
        setShowNotes((v) => !v);
      } else if (e.key.toLowerCase() === 'q' && currentSlide?.quiz) {
        setShowQuizOverlay((v) => !v);
      } else if (e.key.toLowerCase() === 'f') {
        toggleNativeFullscreen();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [goNext, goPrev, onClose, showQuizOverlay, showSlideDrawer, currentSlide, toggleNativeFullscreen]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 50) goNext();
    else if (diff < -50) goPrev();
    touchStartX.current = null;
  };

  const progressPct = ((frameIndex + 1) / totalFrames) * 100;

  return (
    <div
      ref={stageRef}
      className="fixed inset-0 z-[100] bg-slate-950 text-slate-900 flex flex-col select-none overflow-hidden"
    >
      {/* TOP PRESENTER BAR */}
      <div className="bg-slate-900/95 border-b border-slate-800 px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2 text-white shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shrink-0 shadow-sm">
            <Presentation className="w-4 h-4 text-slate-950" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 shrink-0">
                โหมดสื่อการสอน
              </span>
              <span className="text-xs sm:text-sm font-bold text-white truncate">
                {deck.title}
              </span>
            </div>
            <div className="text-[11px] text-slate-400 truncate hidden sm:block">
              {deck.subjectName} • {deck.grade} • แผ่นที่ {toThaiNum(frameIndex + 1)} จาก {toThaiNum(totalFrames)}
            </div>
          </div>
        </div>

        {/* Right Presenter Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Step-by-Step Reveal Toggle */}
          {currentSlide && (
            <button
              onClick={() => {
                setRevealMode((v) => !v);
                setRevealedCount(1);
              }}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                revealMode
                  ? 'bg-emerald-500 text-white border-emerald-400'
                  : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
              }`}
              title="โหมดเผยเนื้อหาทีละข้อ (กด Space หรือ ลูกศรขวา เพื่อเผยทีละประเด็น)"
            >
              {revealMode ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span className="hidden md:inline">{revealMode ? 'เผยทีละข้อ' : 'แสดงทุกข้อ'}</span>
            </button>
          )}

          {/* Font Size Toggle */}
          <button
            onClick={() => setLargeFont((v) => !v)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
              largeFont
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
            title="ขยายขนาดตัวอักษรสำหรับฉายโปรเจกเตอร์"
          >
            <Type className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">{largeFont ? 'ตัวใหญ่พิเศษ' : 'ขนาดปกติ'}</span>
          </button>

          {/* Quiz Overlay Button */}
          {currentSlide?.quiz && (
            <button
              onClick={() => setShowQuizOverlay((v) => !v)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                showQuizOverlay
                  ? 'bg-indigo-500 text-white border-indigo-400'
                  : 'bg-slate-800 text-indigo-300 border-slate-700 hover:bg-slate-700'
              }`}
              title="เปิดคำถามชวนคิดประจำหน้านี้ (ปุ่ม Q)"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span className="hidden md:inline">คำถามชวนคิด</span>
            </button>
          )}

          {/* Teacher Notes Drawer Toggle */}
          {currentSlide && (
            <button
              onClick={() => setShowNotes((v) => !v)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                showNotes
                  ? 'bg-violet-600 text-white border-violet-400'
                  : 'bg-slate-800 text-violet-300 border-slate-700 hover:bg-slate-700'
              }`}
              title="เปิด/ปิด โพยบันทึกช่วยสอนและเก็งข้อสอบ (ปุ่ม N)"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span className="hidden md:inline">โพยผู้สอน</span>
            </button>
          )}

          {/* Slide Map / Jump */}
          <button
            onClick={() => setShowSlideDrawer((v) => !v)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
              showSlideDrawer
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
            title="ดูสารบัญสไลด์ทั้งหมดในบทนี้"
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">สารบัญ</span>
          </button>

          {/* Auto-play */}
          <button
            onClick={() => setAutoPlay((v) => !v)}
            className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
              autoPlay
                ? 'bg-rose-600 text-white border-rose-500'
                : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
            title={autoPlay ? 'หยุดเล่นอัตโนมัติ' : 'เล่นสไลด์อัตโนมัติ (8 วินาที/หน้า)'}
          >
            {autoPlay ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>

          {/* Fullscreen */}
          <button
            onClick={toggleNativeFullscreen}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 transition-all cursor-pointer"
            title="เต็มหน้าจอ (ปุ่ม F)"
          >
            {isNativeFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Close */}
          <button
            onClick={() => {
              if (document.fullscreenElement) {
                document.exitFullscreen?.().catch(() => {});
              }
              onClose();
            }}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-600/90 hover:bg-rose-600 text-white text-xs font-bold transition-all cursor-pointer"
            title="ออกจากการนำเสนอ (ปุ่ม Esc)"
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">ออก</span>
          </button>
        </div>
      </div>

      {/* Progress Line */}
      <div className="w-full h-1 bg-slate-800 shrink-0">
        <div
          className="h-1 bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* MAIN WIDESCREEN SLIDE STAGE */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="flex-1 relative flex items-center justify-center p-2 sm:p-5 md:p-6 overflow-hidden"
      >
        {/* Left Navigation Arrow (Desktop) */}
        <button
          onClick={goPrev}
          disabled={frameIndex === 0}
          className="hidden md:flex absolute left-3 z-20 w-11 h-11 rounded-full bg-slate-900/80 hover:bg-amber-500 hover:text-slate-950 text-white border border-slate-700 items-center justify-center transition-all disabled:opacity-20 cursor-pointer"
          title="สไลด์ก่อนหน้า (ลูกศรซ้าย)"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        {/* Right Navigation Arrow (Desktop) */}
        <button
          onClick={goNext}
          disabled={frameIndex === totalFrames - 1 && (!revealMode || !currentSlide || revealedCount >= currentSlide.bulletPoints.length)}
          className="hidden md:flex absolute right-3 z-20 w-11 h-11 rounded-full bg-slate-900/80 hover:bg-amber-500 hover:text-slate-950 text-white border border-slate-700 items-center justify-center transition-all disabled:opacity-20 cursor-pointer"
          title="ถัดไป (ลูกศรขวา / Space)"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* 16:9 SLIDE CANVAS */}
        <div className="w-full max-w-6xl h-full max-h-[760px] bg-gradient-to-br from-[#FFFDF7] via-white to-amber-50/70 rounded-2xl sm:rounded-3xl shadow-2xl border-2 border-amber-300/60 overflow-hidden flex flex-col relative">
          {/* COVER SLIDE */}
          {isCover && (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 sm:p-12 space-y-6 bg-gradient-to-br from-amber-50 via-white to-orange-50/80 relative overflow-y-auto">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500 text-white text-xs sm:text-sm font-bold shadow-sm">
                <Sparkles className="w-4 h-4" />
                <span>{deck.grade} • {deck.subjectName}</span>
              </div>

              <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 leading-tight max-w-4xl">
                {deck.title}
              </h1>

              <p className="text-sm sm:text-lg text-amber-900/80 max-w-2xl font-medium leading-relaxed">
                {deck.description}
              </p>

              {/* Topic Outline Pills */}
              <div className="w-full max-w-3xl bg-white/90 border border-amber-200 rounded-2xl p-4 sm:p-5 text-left space-y-2.5 shadow-xs">
                <div className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-amber-600" />
                  <span>หัวข้อที่จะเรียนรู้ในบทนี้ ({toThaiNum(deck.slides.length)} หัวข้อ)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {deck.slides.map((s, idx) => (
                    <button
                      key={s.id}
                      onClick={() => setFrameIndex(idx + 1)}
                      className="flex items-center gap-2.5 p-2 rounded-xl bg-amber-50/60 hover:bg-amber-100 border border-amber-200/70 text-left transition-all cursor-pointer"
                    >
                      <span className="w-6 h-6 rounded-lg bg-amber-500 text-white text-xs font-bold flex items-center justify-center shrink-0">
                        {toThaiNum(idx + 1)}
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-slate-800 line-clamp-1">
                        {s.title}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={goNext}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-sm sm:text-base shadow-lg shadow-amber-500/25 transition-all active:scale-95 cursor-pointer"
              >
                <span>เริ่มนำเสนอสไลด์ที่ ๑</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* CONTENT SLIDE */}
          {currentSlide && (
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Slide Title Header */}
              <div className="px-5 sm:px-8 pt-4 sm:pt-6 pb-3 border-b border-amber-200/70 bg-gradient-to-r from-amber-50/90 via-white to-orange-50/50 shrink-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-white text-[11px] font-bold">
                      หัวข้อที่ {toThaiNum(frameIndex)}/{toThaiNum(deck.slides.length)}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200 text-[11px] font-bold">
                      {currentSlide.categoryTag}
                    </span>
                  </div>
                  {revealMode && (
                    <button
                      onClick={() => setRevealedCount(currentSlide.bulletPoints.length)}
                      className="text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-0.5 rounded-full cursor-pointer"
                    >
                      เผยแล้ว {toThaiNum(Math.min(revealedCount, currentSlide.bulletPoints.length))}/{toThaiNum(currentSlide.bulletPoints.length)} • แสดงทั้งหมด
                    </button>
                  )}
                </div>
                <h2 className={`${largeFont ? 'text-2xl sm:text-4xl' : 'text-xl sm:text-3xl'} font-extrabold text-slate-900 leading-snug`}>
                  {currentSlide.title}
                </h2>
                {currentSlide.subtitle && (
                  <p className={`${largeFont ? 'text-sm sm:text-lg' : 'text-xs sm:text-base'} text-amber-800/90 font-semibold mt-0.5`}>
                    {currentSlide.subtitle}
                  </p>
                )}
              </div>

              {/* 2-Column Widescreen Body */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
                {/* Left Column: Teaching Points + Pali Terms */}
                <div className={`${currentSlide.imageUrl ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-4`}>
                  <div className="space-y-3">
                    {currentSlide.bulletPoints.map((point, idx) => {
                      const isVisible = !revealMode || idx < revealedCount;
                      return (
                        <div
                          key={idx}
                          className={`flex items-start gap-3 p-3 rounded-2xl border transition-all duration-300 ${
                            isVisible
                              ? 'bg-white border-amber-200/80 shadow-2xs opacity-100 translate-y-0'
                              : 'bg-slate-100/60 border-dashed border-slate-200 opacity-20 blur-[3px] select-none'
                          }`}
                        >
                          <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                            {toThaiNum(idx + 1)}
                          </span>
                          <p
                            className={`flex-1 font-semibold text-slate-800 leading-relaxed ${
                              largeFont ? 'text-base sm:text-xl' : 'text-sm sm:text-base'
                            }`}
                          >
                            {point}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Compact Pali Vocabulary Strip */}
                  {currentSlide.paliTerms && currentSlide.paliTerms.length > 0 && (
                    <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-3.5 space-y-2">
                      <div className="text-[11px] font-bold text-amber-900 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-amber-600" />
                        <span>คำศัพท์สำคัญประจำหน้า</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {currentSlide.paliTerms.map((t, i) => (
                          <div
                            key={i}
                            className="bg-white border border-amber-200/90 rounded-xl px-3 py-1.5 text-xs shadow-2xs"
                          >
                            <span className="font-extrabold text-amber-900">{t.pali}</span>
                            <span className="text-slate-400 mx-1.5">•</span>
                            <span className="font-semibold text-slate-700">{t.translation}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column: Visual Image + Diagram Summary Cards */}
                {currentSlide.imageUrl && (
                  <div className="lg:col-span-5 space-y-4">
                    <div className="bg-white rounded-2xl border-2 border-amber-200/90 p-2.5 shadow-sm">
                      <div className="rounded-xl overflow-hidden bg-slate-900/5 flex items-center justify-center max-h-[300px]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={currentSlide.imageUrl}
                          alt={currentSlide.title}
                          className="w-full max-h-[300px] object-contain"
                        />
                      </div>
                    </div>

                    {currentSlide.diagramItems && currentSlide.diagramItems.length > 0 && (
                      <div className="grid grid-cols-2 gap-2">
                        {currentSlide.diagramItems.map((item, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-xl bg-amber-50/90 border border-amber-200 text-amber-950"
                          >
                            <div className="font-extrabold text-xs leading-snug">{item.label}</div>
                            <div className="text-[11px] text-slate-600 mt-0.5 leading-snug">{item.desc}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Key Takeaway Footer Ribbon */}
              <div className="px-5 sm:px-8 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Award className="w-5 h-5 text-yellow-200 shrink-0" />
                  <p className={`${largeFont ? 'text-sm sm:text-lg' : 'text-xs sm:text-sm'} font-bold leading-snug line-clamp-2`}>
                    สรุปหัวใจสำคัญ: {currentSlide.keyConcept}
                  </p>
                </div>
                {currentSlide.quiz && (
                  <button
                    onClick={() => setShowQuizOverlay(true)}
                    className="shrink-0 px-3 py-1.5 rounded-xl bg-white text-amber-900 hover:bg-amber-50 font-extrabold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
                    <span>ถาม–ตอบท้ายสไลด์</span>
                  </button>
                )}
              </div>

              {/* Teacher Notes Slide-Up Drawer */}
              {showNotes && (
                <div className="bg-indigo-950 text-indigo-50 border-t-2 border-indigo-400 px-5 sm:px-8 py-3.5 space-y-1.5 shrink-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                      <Lightbulb className="w-4 h-4" />
                      <span>โพยช่วยสอนสำหรับผู้สอน (Teacher Notes & เก็งสอบสนามหลวง)</span>
                    </span>
                    <button
                      onClick={() => setShowNotes(false)}
                      className="text-xs text-indigo-300 hover:text-white cursor-pointer"
                    >
                      ซ่อน
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm text-indigo-100 leading-relaxed">
                    <strong>แนวการสอน:</strong> {currentSlide.teacherNotes}
                  </p>
                  <p className="text-xs sm:text-sm text-amber-200 font-semibold leading-relaxed">
                    <strong>เก็งข้อสอบสนามหลวง:</strong> {currentSlide.examTip}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* SUMMARY SLIDE */}
          {isSummary && (
            <div className="flex-1 flex flex-col p-6 sm:p-10 overflow-y-auto space-y-5 bg-gradient-to-br from-emerald-50/70 via-white to-amber-50/70">
              <div className="text-center space-y-2 border-b border-emerald-200 pb-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>สรุปทบทวนท้ายบทเรียน</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  สรุปหัวใจสำคัญ: {deck.title}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {deck.slides.map((s, idx) => (
                  <div
                    key={s.id}
                    onClick={() => setFrameIndex(idx + 1)}
                    className="cursor-pointer p-4 rounded-2xl bg-white border border-amber-200 hover:border-amber-400 shadow-2xs space-y-1.5 transition-all"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-amber-500 text-white text-xs font-bold flex items-center justify-center shrink-0">
                        {toThaiNum(idx + 1)}
                      </span>
                      <h3 className="font-extrabold text-sm text-slate-900 line-clamp-1">{s.title}</h3>
                    </div>
                    <p className="text-xs sm:text-sm text-amber-900 font-medium leading-relaxed">
                      {s.keyConcept}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => setFrameIndex(0)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-amber-300 text-amber-900 font-bold text-sm hover:bg-amber-50 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>กลับหน้าปกบทเรียน</span>
                </button>
                <button
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>จบการนำเสนอ</span>
                </button>
              </div>
            </div>
          )}

          {/* INTERACTIVE CLASSROOM QUIZ OVERLAY */}
          {showQuizOverlay && currentSlide?.quiz && (
            <div className="absolute inset-0 z-30 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8">
              <div className="w-full max-w-3xl bg-white rounded-3xl border-2 border-indigo-300 shadow-2xl p-6 sm:p-8 space-y-5 max-h-full overflow-y-auto">
                <div className="flex items-center justify-between border-b border-indigo-100 pb-3">
                  <div className="flex items-center gap-2 text-indigo-900 font-extrabold text-sm sm:text-base">
                    <HelpCircle className="w-5 h-5 text-indigo-600" />
                    <span>คำถามชวนคิดในห้องเรียน (สไลด์ที่ {toThaiNum(frameIndex)})</span>
                  </div>
                  <button
                    onClick={() => setShowQuizOverlay(false)}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-lg sm:text-2xl font-extrabold text-slate-900 leading-relaxed">
                  {currentSlide.quiz.question}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentSlide.quiz.options.map((opt, idx) => {
                    const isCorrect = idx === currentSlide.quiz?.correctIndex;
                    const isSelected = selectedQuizOpt === idx;
                    let cls = 'bg-slate-50 border-slate-200 text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/40';
                    if (quizRevealed) {
                      if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-400/40 font-bold';
                      else if (isSelected) cls = 'bg-rose-50 border-rose-400 text-rose-900';
                      else cls = 'bg-slate-50 border-slate-200 text-slate-400 opacity-60';
                    } else if (isSelected) {
                      cls = 'bg-indigo-50 border-indigo-500 text-indigo-950 ring-2 ring-indigo-400/40 font-bold';
                    }
                    return (
                      <button
                        key={idx}
                        onClick={() => setSelectedQuizOpt(idx)}
                        className={`p-4 rounded-2xl border-2 text-left text-sm sm:text-base transition-all cursor-pointer flex items-start gap-2.5 ${cls}`}
                      >
                        <span className="w-6 h-6 rounded-lg bg-white border border-slate-300 text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                          {['ก', 'ข', 'ค', 'ง'][idx]}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {quizRevealed && (
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-sm sm:text-base leading-relaxed">
                    <strong>เฉลยและคำอธิบาย:</strong> {currentSlide.quiz.explanation}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-1">
                  {!quizRevealed ? (
                    <button
                      onClick={() => setQuizRevealed(true)}
                      className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-sm cursor-pointer"
                    >
                      เฉลยคำตอบ
                    </button>
                  ) : (
                    <button
                      onClick={() => setShowQuizOverlay(false)}
                      className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm shadow-sm cursor-pointer"
                    >
                      กลับสู่สไลด์นำเสนอ
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SLIDE DRAWER (JUMP TO ANY SLIDE) */}
          {showSlideDrawer && (
            <div className="absolute inset-y-0 right-0 z-30 w-72 sm:w-80 bg-slate-900/95 text-white border-l border-slate-700 p-4 flex flex-col shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-700 pb-3 mb-3">
                <span className="text-xs font-bold text-amber-300">สารบัญสไลด์ในบทนี้</span>
                <button
                  onClick={() => setShowSlideDrawer(false)}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto space-y-1.5">
                <button
                  onClick={() => {
                    setFrameIndex(0);
                    setShowSlideDrawer(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    frameIndex === 0 ? 'bg-amber-500 text-slate-950' : 'bg-slate-800/80 hover:bg-slate-800 text-slate-200'
                  }`}
                >
                  หน้าปก: {deck.title}
                </button>
                {deck.slides.map((s, idx) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setFrameIndex(idx + 1);
                      setShowSlideDrawer(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      frameIndex === idx + 1
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-800/80 hover:bg-slate-800 text-slate-200'
                    }`}
                  >
                    {toThaiNum(idx + 1)}. {s.title}
                  </button>
                ))}
                <button
                  onClick={() => {
                    setFrameIndex(totalFrames - 1);
                    setShowSlideDrawer(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    frameIndex === totalFrames - 1
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-800/80 hover:bg-slate-800 text-slate-200'
                  }`}
                >
                  สรุปท้ายบทเรียน
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* BOTTOM NAVIGATION BAR */}
      <div className="bg-slate-900/95 border-t border-slate-800 px-4 py-2.5 flex items-center justify-between gap-3 text-white shrink-0">
        <button
          onClick={goPrev}
          disabled={frameIndex === 0}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-xs sm:text-sm font-bold transition-all cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>ก่อนหน้า</span>
        </button>

        {/* Dot Indicators */}
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-[50vw] py-1">
          {Array.from({ length: totalFrames }).map((_, idx) => (
            <button
              key={idx}
              onClick={() => setFrameIndex(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer shrink-0 ${
                idx === frameIndex ? 'w-7 bg-amber-400' : 'w-2 bg-slate-600 hover:bg-slate-400'
              }`}
              title={`แผ่นที่ ${toThaiNum(idx + 1)}`}
            />
          ))}
        </div>

        <button
          onClick={goNext}
          disabled={frameIndex === totalFrames - 1 && (!revealMode || !currentSlide || revealedCount >= currentSlide.bulletPoints.length)}
          className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 disabled:opacity-30 text-xs sm:text-sm font-extrabold transition-all cursor-pointer"
        >
          <span>
            {currentSlide && revealMode && revealedCount < currentSlide.bulletPoints.length
              ? `เผยข้อถัดไป (${toThaiNum(revealedCount + 1)}/${toThaiNum(currentSlide.bulletPoints.length)})`
              : frameIndex === totalFrames - 1
              ? 'จบสไลด์'
              : 'ถัดไป'}
          </span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
