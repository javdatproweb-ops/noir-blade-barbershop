"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";

interface GalleryItem {
  id: string;
  imageUrl: string;
  caption?: string | null;
}

export function BarberGallery({ items, barberName }: { items: GalleryItem[]; barberName: string }) {
  const [index, setIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (items.length === 0) return null;

  const current = items[index] ?? items[0];
  const prev = () => setIndex((i) => (i - 1 + items.length) % items.length);
  const next = () => setIndex((i) => (i + 1) % items.length);

  return (
    <div className="space-y-4">
      <div className="relative aspect-[16/10] rounded-3xl overflow-hidden border border-white/10 bg-[#111114] group">
        <AnimatePresence mode="wait">
          <motion.img
            key={current.id}
            src={current.imageUrl}
            alt={current.caption || `Работа мастера ${barberName}`}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={() => setLightboxOpen(true)}
            className="h-full w-full object-cover cursor-zoom-in"
          />
        </AnimatePresence>

        <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#09090B]/90 via-[#09090B]/40 to-transparent flex items-end justify-between gap-4">
          <p className="text-sm text-zinc-100">{current.caption || `Работа ${index + 1}`}</p>
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="h-9 w-9 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-[#C9A96E] hover:text-[#09090B] transition-colors"
            aria-label="Открыть во весь экран"
          >
            <Expand className="h-4 w-4" />
          </button>
        </div>

        {items.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Предыдущее фото"
              className="absolute left-4 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-[#09090B]/70 backdrop-blur-md border border-white/15 flex items-center justify-center text-white hover:border-[#C9A96E] transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Следующее фото"
              className="absolute right-4 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-[#09090B]/70 backdrop-blur-md border border-white/15 flex items-center justify-center text-white hover:border-[#C9A96E] transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {items.length > 1 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-1">
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setIndex(i)}
              className={`relative h-16 w-24 rounded-xl overflow-hidden border shrink-0 transition-all ${
                i === index
                  ? "border-[#C9A96E] ring-1 ring-[#C9A96E]"
                  : "border-white/10 opacity-60 hover:opacity-100"
              }`}
            >
              <img
                src={item.imageUrl}
                alt={item.caption || `Превью ${i + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 bg-black/92 backdrop-blur-lg flex items-center justify-center p-4 sm:p-8"
          >
            <button
              type="button"
              aria-label="Закрыть"
              onClick={() => setLightboxOpen(false)}
              className="absolute top-6 right-6 h-11 w-11 rounded-full border border-white/20 flex items-center justify-center text-white hover:border-[#C9A96E]"
            >
              <X className="h-5 w-5" />
            </button>
            <div
              className="relative max-w-4xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={current.imageUrl}
                alt={current.caption || barberName}
                className="w-full max-h-[80vh] object-contain rounded-2xl"
              />
              {current.caption && (
                <p className="text-center text-sm text-zinc-300 mt-4">{current.caption}</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
