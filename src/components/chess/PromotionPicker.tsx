"use client";

import React from "react";
import { X } from "lucide-react";
import { PromotionPiece } from "@/types/zustand/game";
import { usePreferredPieceTheme } from "@/stores/usePreferencesStore";
import {
  useGameStoreActions,
  usePendingPromotion,
} from "@/stores/useGameStore";

interface PromotionPickerProps {
  boardFlipped: boolean;
}

const PROMOTION_OPTIONS: {
  piece: PromotionPiece;
  name: string;
  label: string;
}[] = [
  { piece: "q", name: "queen", label: "Hetman" },
  { piece: "n", name: "knight", label: "Skoczek" },
  { piece: "r", name: "rook", label: "Wieża" },
  { piece: "b", name: "bishop", label: "Goniec" },
];

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];

function hexToRgb(color: string): [number, number, number] {
  const hex = color.replace("#", "");
  return [
    parseInt(hex.substring(0, 2), 16) / 255,
    parseInt(hex.substring(2, 4), 16) / 255,
    parseInt(hex.substring(4, 6), 16) / 255,
  ];
}

export default function PromotionPicker({
  boardFlipped,
}: PromotionPickerProps) {
  const pending = usePendingPromotion();
  const { confirmPromotion, cancelPromotion } = useGameStoreActions();
  const { whitePrimary, blackPrimary } = usePreferredPieceTheme();

  if (!pending) return null;

  const [r, g, b] = hexToRgb(
    pending.color === "w" ? whitePrimary : blackPrimary,
  );
  const fileIndex = FILES.indexOf(pending.to[0]);
  const colIndex = boardFlipped ? 7 - fileIndex : fileIndex;
  const isAtTop =
    (pending.color === "w" && !boardFlipped) ||
    (pending.color === "b" && boardFlipped);

  const orderedOptions = isAtTop
    ? PROMOTION_OPTIONS
    : [...PROMOTION_OPTIONS].reverse();

  return (
    <div
      className="absolute inset-0 z-30 bg-black/35 flex items-center justify-center"
      onClick={cancelPromotion}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          left: `${colIndex * 12.5}%`,
          width: "12.5%",
          ...(isAtTop ? { top: 0 } : { bottom: 0 }),
        }}
        className="absolute flex flex-col bg-main-white rounded-md shadow-2xl overflow-hidden border border-main-dark/40"
      >
        {!isAtTop && (
          <button
            type="button"
            onClick={cancelPromotion}
            title="Anuluj promocję"
            className="w-full py-2 bg-neutral-200 hover:bg-neutral-300 text-neutral-600 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        )}

        {orderedOptions.map(({ piece, name, label }) => {
          const filterId = `promo-filter-${pending.color}-${piece}`;
          return (
            <button
              key={piece}
              type="button"
              onClick={() => confirmPromotion(piece)}
              title={label}
              className="w-full aspect-square p-1.5 hover:bg-amber-200/70 active:bg-amber-300/80 transition-colors flex items-center justify-center cursor-pointer"
            >
              <svg
                viewBox="0 0 100 100"
                className="w-full h-full pointer-events-none"
              >
                <defs>
                  <filter id={filterId} colorInterpolationFilters="sRGB">
                    <feColorMatrix
                      in="gray"
                      type="matrix"
                      values={`${r} 0 0 0 0 0 ${g} 0 0 0 0 0 ${b} 0 0 0 0 0 1 0`}
                    />
                  </filter>
                </defs>
                <image
                  href={`/assets/icons/${name}.svg`}
                  width="100%"
                  height="100%"
                  preserveAspectRatio="xMidYMid meet"
                  filter={`url(#${filterId})`}
                />
              </svg>
            </button>
          );
        })}

        {isAtTop && (
          <button
            type="button"
            onClick={cancelPromotion}
            title="Anuluj promocję"
            className="w-full py-2 bg-neutral-200 hover:bg-neutral-300 text-neutral-600 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        )}
      </div>
    </div>
  );
}
