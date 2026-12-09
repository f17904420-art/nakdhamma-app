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
  SlidersHorizontal,
  Layers,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface SlidePresentationModalProps {
  deck: SlideDeck;
  initialSlideIndex: number;
  onClose: () => void;
  onSyncSlideIndex?: (index: number) => void;
}

const toThaiNum = (n: number) => n.toString().replace(/\d/g, (d) => '๐๑๒๓๔๕๖๗๘๙'[Number(d)]);

type FontScale = 'large' | 'xlarge';

export const SlidePresentationModal: React.FC<SlidePresentationModalProps> = ({
  deck,
  initialSlideIndex,
  onClose,
  onSyncSlideIndex,
}) => {
  // Frames: 0 = Cover, 1..N = deck.slides[0..N-1], N+1 = Summary
  const totalFrames = deck.slides.length + 2;
  const [frameIndex, setFrameIndex] = useState<number>(initialSlideIndex + 1);
  const [fontScale, setFontScale] = useState<FontScale>('large');
  const [revealMode, setRevealMode] = useState<boolean>(false);
  const [revealedCount, setRevealedCount] = useState<number>(1);
  const [showNotes, setShowNotes] = useState<boolean>(false);
  const [showQuizOverlay, setShowQuizOverlay] = useState<boolean>(false);
  const [selectedQuizOpt, setSelectedQuizOpt] = useState<number | null>(null);
  const [quizRevealed, setQuizRevealed] = useState<boolean>(false);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState<boolean>(false);
  const [showToolsMenu, setShowToolsMenu] = useState<boolean>(false);
  const [showSlideDrawer, setShowSlideDrawer] = useState<boolean>(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const toolsMenuRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  const isCover = frameIndex === 0;
  const isSummary = frameIndex === totalFrames - 1;
  const currentSlide: SlideContent | null =
    !isCover && !isSummary ? deck.slides[frameIndex - 1] : null;

  useEffect(() => {
    setRevealedCount(1);
    setShowQuizOverlay(false);
    setSelectedQuizOpt(null);
    setQuizRevealed(false);
    if (onSyncSlideIndex && frameIndex >= 1 && frameIndex <= deck.slides.length) {
      onSyncSlideIndex(frameIndex - 1);
    }
  }, [frameIndex, deck.slides.length, onSyncSlideIndex]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsNativeFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Close tools dropdown on outside click
  useEffect(() => {
    if (!showToolsMenu) return;
    const handleOutside = (e: MouseEvent) => {
      if (toolsMenuRef.current && !toolsMenuRef.current.contains(e.target as Node)) {
        setShowToolsMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [showToolsMenu]);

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

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'Escape') {
        if (showQuizOverlay) setShowQuizOverlay(false);
        else if (showSlideDrawer) setShowSlideDrawer(false);
        else if (showToolsMenu) setShowToolsMenu(false);
        else {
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
  }, [goNext, goPrev, onClose, showQuizOverlay, showSlideDrawer, showToolsMenu, currentSlide, toggleNativeFullscreen]);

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
  const isXL = fontScale === 'xlarge';

  return (
    <div
      ref={stageRef}
      className="fixed inset-0 z-[100] bg-[#FFFDF8] text-slate-900 flex flex-col select-none overflow-hidden"
    >
      {/* ULTRA-CLEAN MINIMAL TOP BAR */}
      <header className="bg-white/95 backdrop-blur-xs border-b border-amber-200/80 px-4 sm:px-6 py-2 flex items-center justify-between gap-3 shrink-0 z-30">
        {/* Left: Clean Subject & Slide Counter */}
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="px-3 py-1 rounded-full bg-amber-500 text-white text-xs sm:text-sm font-extrabold shrink-0">
            {isCover
              ? 'หน้าปก'
              : isSummary
              ? 'สรุปบท'
              : `หน้า ${toThaiNum(frameIndex)}/${toThaiNum(deck.slides.length)}`}
          </span>
          <span className="text-sm sm:text-base font-bold text-slate-800 truncate">
            {deck.title}
          </span>
        </div>

        {/* Right: Only 4 Clean, Easy-to-Understand Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* 1. Font Size Toggle (ใหญ่ / ใหญ่พิเศษ) */}
          <button
            onClick={() => setFontScale((s) => (s === 'large' ? 'xlarge' : 'large'))}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
              isXL
                ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
            }`}
            title="ปรับขนาดตัวอักษรให้ใหญ่ขึ้นสำหรับนักเรียนที่นั่งไกล"
          >
            {isXL ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
            <span>{isXL ? 'ตัวใหญ่พิเศษ' : 'ขยายตัวอักษร'}</span>
          </button>

          {/* 2. Classroom Quiz Button (if slide has quiz) */}
          {currentSlide?.quiz && (
            <button
              onClick={() => setShowQuizOverlay((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                showQuizOverlay
                  ? 'bg-indigo-600 text-white border-indigo-700'
                  : 'bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100'
              }`}
              title="เปิดคำถามถาม–ตอบในห้องเรียน (ปุ่ม Q)"
            >
              <HelpCircle className="w-4 h-4" />
              <span className="hidden sm:inline">ถาม–ตอบ</span>
            </button>
          )}

          {/* 3. Clean Tools Dropdown (keeps top bar uncluttered!) */}
          <div className="relative" ref={toolsMenuRef}>
            <button
              onClick={() => setShowToolsMenu((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                showToolsMenu || showNotes || revealMode || autoPlay
                  ? 'bg-slate-800 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
              title="เครื่องมือช่วยสอนเพิ่มเติม"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">เครื่องมือ</span>
            </button>

            {showToolsMenu && (
              <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 space-y-1 z-50 text-slate-800">
                {currentSlide && (
                  <button
                    onClick={() => {
                      setRevealMode((v) => !v);
                      setRevealedCount(1);
                      setShowToolsMenu(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                      revealMode ? 'bg-emerald-50 text-emerald-800' : 'hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {revealMode ? <Eye className="w-4 h-4 text-emerald-600" /> : <EyeOff className="w-4 h-4 text-slate-500" />}
                      <span>เผยเนื้อหาทีละข้อ</span>
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100">
                      {revealMode ? 'เปิด' : 'ปิด'}
                    </span>
                  </button>
                )}

                {currentSlide && (
                  <button
                    onClick={() => {
                      setShowNotes((v) => !v);
                      setShowToolsMenu(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                      showNotes ? 'bg-indigo-50 text-indigo-800' : 'hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-indigo-600" />
                      <span>โพยบันทึกช่วยสอน</span>
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100">
                      {showNotes ? 'เปิด' : 'ปิด'}
                    </span>
                  </button>
                )}

                <button
                  onClick={() => {
                    setShowSlideDrawer(true);
                    setShowToolsMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all cursor-pointer"
                >
                  <Layers className="w-4 h-4 text-amber-600" />
                  <span>สารบัญสไลด์ทั้งหมด</span>
                </button>

                <button
                  onClick={() => {
                    setAutoPlay((v) => !v);
                    setShowToolsMenu(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                    autoPlay ? 'bg-rose-50 text-rose-700' : 'hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {autoPlay ? <Pause className="w-4 h-4 text-rose-600" /> : <Play className="w-4 h-4 text-slate-600" />}
                    <span>เล่นสไลด์อัตโนมัติ</span>
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100">
                    {autoPlay ? 'เปิด' : 'ปิด'}
                  </span>
                </button>

                <button
                  onClick={() => {
                    toggleNativeFullscreen();
                    setShowToolsMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all cursor-pointer"
                >
                  {isNativeFullscreen ? (
                    <Minimize2 className="w-4 h-4 text-slate-600" />
                  ) : (
                    <Maximize2 className="w-4 h-4 text-slate-600" />
                  )}
                  <span>{isNativeFullscreen ? 'ออกจากเต็มจอ' : 'ขยายเต็มหน้าจอ (F)'}</span>
                </button>
              </div>
            )}
          </div>

          {/* 4. Close Button */}
          <button
            onClick={() => {
              if (document.fullscreenElement) {
                document.exitFullscreen?.().catch(() => {});
              }
              onClose();
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-bold transition-all cursor-pointer"
            title="ปิดโหมดสื่อการสอน (ปุ่ม Esc)"
          >
            <X className="w-4 h-4" />
            <span>ปิด</span>
          </button>
        </div>
      </header>

      {/* Thin Progress Indicator */}
      <div className="w-full h-1.5 bg-amber-100 shrink-0">
        <div
          className="h-1.5 bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* EDGE-TO-EDGE FULL-VIEWPORT SLIDE STAGE (Zero wasted dark margins!) */}
      <main
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="flex-1 relative flex flex-col overflow-hidden bg-gradient-to-br from-[#FFFDF8] via-white to-amber-50/50"
      >
        {/* COVER SLIDE */}
        {isCover && (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-6 sm:px-14 py-8 space-y-6 overflow-y-auto">
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-amber-500 text-white text-sm sm:text-lg font-extrabold shadow-sm">
              <Sparkles className="w-5 h-5" />
              <span>{deck.grade} • {deck.subjectName}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 leading-tight max-w-5xl">
              {deck.title}
            </h1>

            <p className="text-base sm:text-2xl text-amber-900/85 max-w-4xl font-semibold leading-relaxed">
              {deck.description}
            </p>

            {/* Clean Outline Grid */}
            <div className="w-full max-w-5xl bg-white border-2 border-amber-200 rounded-3xl p-5 sm:p-7 text-left space-y-4 shadow-sm">
              <div className="text-sm sm:text-lg font-extrabold text-amber-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-amber-600" />
                <span>หัวข้อบทเรียนทั้งหมด ({toThaiNum(deck.slides.length)} หัวข้อ)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {deck.slides.map((s, idx) => (
                  <button
                    key={s.id}
                    onClick={() => setFrameIndex(idx + 1)}
                    className="flex items-center gap-3 p-3.5 rounded-2xl bg-amber-50/70 hover:bg-amber-100 border border-amber-200 text-left transition-all cursor-pointer"
                  >
                    <span className="w-9 h-9 rounded-xl bg-amber-500 text-white text-base sm:text-lg font-extrabold flex items-center justify-center shrink-0">
                      {toThaiNum(idx + 1)}
                    </span>
                    <span className="text-base sm:text-xl font-bold text-slate-900 line-clamp-1">
                      {s.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={goNext}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-extrabold text-lg sm:text-2xl shadow-lg shadow-amber-500/25 transition-all active:scale-95 cursor-pointer"
            >
              <span>เริ่มนำเสนอสไลด์ที่ ๑</span>
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        )}

        {/* CONTENT SLIDE (GIANT CLASSROOM-READABLE TYPOGRAPHY) */}
        {currentSlide && (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Big Clear Slide Heading */}
            <div className="px-6 sm:px-10 lg:px-14 pt-5 sm:pt-7 pb-4 border-b border-amber-200/70 bg-gradient-to-r from-amber-50/80 via-white to-orange-50/40 shrink-0">
              <div className="flex items-center justify-between gap-3 mb-1.5">
                <span className="px-3.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-xs sm:text-sm font-extrabold">
                  {currentSlide.categoryTag}
                </span>
                {revealMode && (
                  <button
                    onClick={() => setRevealedCount(currentSlide.bulletPoints.length)}
                    className="text-xs sm:text-sm font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 px-3 py-1 rounded-full cursor-pointer"
                  >
                    เผยแล้ว {toThaiNum(Math.min(revealedCount, currentSlide.bulletPoints.length))}/{toThaiNum(currentSlide.bulletPoints.length)} • แสดงทั้งหมด
                  </button>
                )}
              </div>
              <h2
                className={`font-extrabold text-slate-950 leading-tight ${
                  isXL ? 'text-3xl sm:text-5xl lg:text-[52px]' : 'text-2xl sm:text-4xl lg:text-[42px]'
                }`}
              >
                {currentSlide.title}
              </h2>
              {currentSlide.subtitle && (
                <p
                  className={`text-amber-800 font-bold mt-1.5 leading-snug ${
                    isXL ? 'text-lg sm:text-2xl' : 'text-base sm:text-xl'
                  }`}
                >
                  {currentSlide.subtitle}
                </p>
              )}
            </div>

            {/* Edge-to-Edge 2-Column Teaching Canvas */}
            <div className="flex-1 overflow-y-auto px-6 sm:px-10 lg:px-14 py-5 sm:py-7 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* Left Column: Large High-Contrast Bullet Points */}
              <div className={`${currentSlide.imageUrl ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-4`}>
                <div className="space-y-3.5">
                  {currentSlide.bulletPoints.map((point, idx) => {
                    const isVisible = !revealMode || idx < revealedCount;
                    return (
                      <div
                        key={idx}
                        className={`flex items-start gap-4 p-4 sm:p-5 rounded-2xl border-2 transition-all duration-300 ${
                          isVisible
                            ? 'bg-white border-amber-200/90 shadow-xs opacity-100'
                            : 'bg-slate-100/60 border-dashed border-slate-200 opacity-15 blur-[4px] select-none'
                        }`}
                      >
                        <span
                          className={`rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white font-extrabold flex items-center justify-center shrink-0 mt-0.5 shadow-xs ${
                            isXL ? 'w-11 h-11 text-xl sm:text-2xl' : 'w-9 h-9 text-base sm:text-xl'
                          }`}
                        >
                          {toThaiNum(idx + 1)}
                        </span>
                        <p
                          className={`flex-1 font-bold text-slate-900 leading-relaxed ${
                            isXL
                              ? 'text-xl sm:text-2xl lg:text-[28px] leading-snug'
                              : 'text-lg sm:text-xl lg:text-[23px] leading-relaxed'
                          }`}
                        >
                          {point}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Large Readable Pali Vocabulary Pills */}
                {currentSlide.paliTerms && currentSlide.paliTerms.length > 0 && (
                  <div className="bg-amber-50/90 border-2 border-amber-200 rounded-2xl p-4 sm:p-5 space-y-3">
                    <div className="text-sm sm:text-base font-extrabold text-amber-900 flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-amber-600" />
                      <span>คำศัพท์สำคัญ</span>
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      {currentSlide.paliTerms.map((t, i) => (
                        <div
                          key={i}
                          className={`bg-white border border-amber-300 rounded-xl px-4 py-2 shadow-2xs ${
                            isXL ? 'text-base sm:text-xl' : 'text-sm sm:text-lg'
                          }`}
                        >
                          <span className="font-extrabold text-amber-950">{t.pali}</span>
                          <span className="text-amber-400 mx-2">•</span>
                          <span className="font-bold text-slate-800">{t.translation}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Large Artwork + Readable Key Cards */}
              {currentSlide.imageUrl && (
                <div className="lg:col-span-5 space-y-4">
                  <div className="bg-white rounded-3xl border-2 border-amber-200 p-3 shadow-sm">
                    <div className="rounded-2xl overflow-hidden bg-slate-900/5 flex items-center justify-center max-h-[420px]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={currentSlide.imageUrl}
                        alt={currentSlide.title}
                        className="w-full max-h-[420px] object-contain"
                      />
                    </div>
                  </div>

                  {currentSlide.diagramItems && currentSlide.diagramItems.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {currentSlide.diagramItems.map((item, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 sm:p-4 rounded-2xl bg-amber-50 border-2 border-amber-200 text-amber-950"
                        >
                          <div className={`font-extrabold leading-snug ${isXL ? 'text-lg sm:text-xl' : 'text-base sm:text-lg'}`}>
                            {item.label}
                          </div>
                          <div className={`text-slate-700 font-semibold mt-1 leading-snug ${isXL ? 'text-base sm:text-lg' : 'text-sm sm:text-base'}`}>
                            {item.desc}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* High-Contrast Key Takeaway Banner */}
            <div className="px-6 sm:px-10 lg:px-14 py-3.5 sm:py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <Award className="w-7 h-7 text-yellow-200 shrink-0" />
                <p
                  className={`font-extrabold leading-snug ${
                    isXL ? 'text-lg sm:text-2xl' : 'text-base sm:text-xl'
                  }`}
                >
                  สรุปหัวใจสำคัญ: {currentSlide.keyConcept}
                </p>
              </div>
              {currentSlide.quiz && (
                <button
                  onClick={() => setShowQuizOverlay(true)}
                  className="shrink-0 px-4 py-2 rounded-xl bg-white text-amber-900 hover:bg-amber-50 font-extrabold text-sm sm:text-base shadow-sm transition-all cursor-pointer hidden sm:flex items-center gap-1.5"
                >
                  <HelpCircle className="w-4 h-4 text-amber-600" />
                  <span>ถาม–ตอบ</span>
                </button>
              )}
            </div>

            {/* Optional Teacher Notes Drawer */}
            {showNotes && (
              <div className="bg-indigo-950 text-indigo-50 border-t-2 border-indigo-400 px-6 sm:px-10 lg:px-14 py-4 space-y-1.5 shrink-0">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-amber-300 flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4" />
                    <span>โพยช่วยสอนสำหรับผู้สอน</span>
                  </span>
                  <button
                    onClick={() => setShowNotes(false)}
                    className="text-xs font-bold text-indigo-200 hover:text-white bg-indigo-900 px-2.5 py-1 rounded-lg cursor-pointer"
                  >
                    ซ่อน
                  </button>
                </div>
                <p className="text-sm sm:text-base text-indigo-100 leading-relaxed">
                  <strong>แนวการสอน:</strong> {currentSlide.teacherNotes}
                </p>
                <p className="text-sm sm:text-base text-amber-200 font-bold leading-relaxed">
                  <strong>เก็งข้อสอบสนามหลวง:</strong> {currentSlide.examTip}
                </p>
              </div>
            )}
          </div>
        )}

        {/* SUMMARY SLIDE */}
        {isSummary && (
          <div className="flex-1 flex flex-col px-6 sm:px-12 lg:px-16 py-8 overflow-y-auto space-y-6 bg-gradient-to-br from-emerald-50/70 via-white to-amber-50/70">
            <div className="text-center space-y-2 border-b-2 border-emerald-200 pb-5">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-600 text-white text-sm sm:text-base font-extrabold">
                <CheckCircle2 className="w-5 h-5" />
                <span>สรุปทบทวนท้ายบทเรียน</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900">
                {deck.title}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-6xl mx-auto w-full">
              {deck.slides.map((s, idx) => (
                <div
                  key={s.id}
                  onClick={() => setFrameIndex(idx + 1)}
                  className="cursor-pointer p-5 rounded-2xl bg-white border-2 border-amber-200 hover:border-amber-400 shadow-xs space-y-2 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-xl bg-amber-500 text-white text-base font-extrabold flex items-center justify-center shrink-0">
                      {toThaiNum(idx + 1)}
                    </span>
                    <h3 className="font-extrabold text-lg sm:text-xl text-slate-900 line-clamp-1">{s.title}</h3>
                  </div>
                  <p className="text-base sm:text-lg text-amber-950 font-semibold leading-relaxed">
                    {s.keyConcept}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-center gap-4 pt-2">
              <button
                onClick={() => setFrameIndex(0)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white border-2 border-amber-300 text-amber-900 font-extrabold text-base sm:text-lg hover:bg-amber-50 cursor-pointer"
              >
                <RotateCcw className="w-5 h-5" />
                <span>กลับหน้าปก</span>
              </button>
              <button
                onClick={onClose}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-base sm:text-lg shadow-sm cursor-pointer"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>จบการนำเสนอ</span>
              </button>
            </div>
          </div>
        )}

        {/* INTERACTIVE CLASSROOM QUIZ OVERLAY (BIG & READABLE) */}
        {showQuizOverlay && currentSlide?.quiz && (
          <div className="absolute inset-0 z-40 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8">
            <div className="w-full max-w-4xl bg-white rounded-3xl border-2 border-indigo-300 shadow-2xl p-6 sm:p-10 space-y-6 max-h-full overflow-y-auto">
              <div className="flex items-center justify-between border-b border-indigo-100 pb-4">
                <div className="flex items-center gap-2 text-indigo-900 font-extrabold text-lg sm:text-xl">
                  <HelpCircle className="w-6 h-6 text-indigo-600" />
                  <span>คำถามชวนคิดในห้องเรียน</span>
                </div>
                <button
                  onClick={() => setShowQuizOverlay(false)}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xl sm:text-3xl font-extrabold text-slate-950 leading-snug">
                {currentSlide.quiz.question}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {currentSlide.quiz.options.map((opt, idx) => {
                  const isCorrect = idx === currentSlide.quiz?.correctIndex;
                  const isSelected = selectedQuizOpt === idx;
                  let cls = 'bg-slate-50 border-slate-200 text-slate-900 hover:border-indigo-400 hover:bg-indigo-50/40';
                  if (quizRevealed) {
                    if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-400/40 font-extrabold';
                    else if (isSelected) cls = 'bg-rose-50 border-rose-400 text-rose-900';
                    else cls = 'bg-slate-50 border-slate-200 text-slate-400 opacity-60';
                  } else if (isSelected) {
                    cls = 'bg-indigo-50 border-indigo-500 text-indigo-950 ring-2 ring-indigo-400/40 font-extrabold';
                  }
                  return (
                    <button
                      key={idx}
                      onClick={() => setSelectedQuizOpt(idx)}
                      className={`p-4 sm:p-5 rounded-2xl border-2 text-left text-base sm:text-xl font-bold transition-all cursor-pointer flex items-start gap-3 ${cls}`}
                    >
                      <span className="w-8 h-8 rounded-xl bg-white border-2 border-slate-300 text-base font-extrabold flex items-center justify-center shrink-0">
                        {['ก', 'ข', 'ค', 'ง'][idx]}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {quizRevealed && (
                <div className="p-5 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-emerald-950 text-base sm:text-xl font-semibold leading-relaxed">
                  <strong>เฉลย:</strong> {currentSlide.quiz.explanation}
                </div>
              )}

              <div className="flex items-center justify-end gap-3">
                {!quizRevealed ? (
                  <button
                    onClick={() => setQuizRevealed(true)}
                    className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-base sm:text-lg shadow-sm cursor-pointer"
                  >
                    เฉลยคำตอบ
                  </button>
                ) : (
                  <button
                    onClick={() => setShowQuizOverlay(false)}
                    className="px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-base sm:text-lg shadow-sm cursor-pointer"
                  >
                    กลับสู่สไลด์
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* CLEAN SLIDE JUMP DRAWER */}
        {showSlideDrawer && (
          <div className="absolute inset-y-0 right-0 z-40 w-80 sm:w-96 bg-white border-l-2 border-amber-200 p-5 flex flex-col shadow-2xl">
            <div className="flex items-center justify-between border-b border-amber-100 pb-3 mb-3">
              <span className="text-base font-extrabold text-amber-950">สารบัญสไลด์ในบทนี้</span>
              <button
                onClick={() => setShowSlideDrawer(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2">
              <button
                onClick={() => {
                  setFrameIndex(0);
                  setShowSlideDrawer(false);
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                  frameIndex === 0 ? 'bg-amber-500 text-white' : 'bg-amber-50/70 hover:bg-amber-100 text-slate-800'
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
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                    frameIndex === idx + 1
                      ? 'bg-amber-500 text-white'
                      : 'bg-slate-50 hover:bg-amber-50 text-slate-800'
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
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                  frameIndex === totalFrames - 1
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900'
                }`}
              >
                สรุปท้ายบทเรียน
              </button>
            </div>
          </div>
        )}
      </main>

      {/* SIMPLE, CLEAN BOTTOM NAVIGATION BAR */}
      <footer className="bg-white border-t border-amber-200/80 px-4 sm:px-8 py-2.5 flex items-center justify-between gap-3 shrink-0 z-30">
        <button
          onClick={goPrev}
          disabled={frameIndex === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-30 text-slate-800 text-sm sm:text-base font-extrabold transition-all cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
          <span>ก่อนหน้า</span>
        </button>

        {/* Simple Dot Indicators */}
        <div className="flex items-center gap-2 overflow-x-auto max-w-[50vw] py-1">
          {Array.from({ length: totalFrames }).map((_, idx) => (
            <button
              key={idx}
              onClick={() => setFrameIndex(idx)}
              className={`h-2.5 rounded-full transition-all cursor-pointer shrink-0 ${
                idx === frameIndex ? 'w-8 bg-amber-500' : 'w-2.5 bg-amber-200 hover:bg-amber-400'
              }`}
              title={`แผ่นที่ ${toThaiNum(idx + 1)}`}
            />
          ))}
        </div>

        <button
          onClick={goNext}
          disabled={
            frameIndex === totalFrames - 1 &&
            (!revealMode || !currentSlide || revealedCount >= currentSlide.bulletPoints.length)
          }
          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white disabled:opacity-30 text-sm sm:text-base font-extrabold shadow-xs transition-all cursor-pointer"
        >
          <span>
            {currentSlide && revealMode && revealedCount < currentSlide.bulletPoints.length
              ? `เผยข้อถัดไป (${toThaiNum(revealedCount + 1)}/${toThaiNum(currentSlide.bulletPoints.length)})`
              : frameIndex === totalFrames - 1
              ? 'จบสไลด์'
              : 'ถัดไป'}
          </span>
          <ChevronRight className="w-5 h-5" />
        </button>
      </footer>
    </div>
  );
};
