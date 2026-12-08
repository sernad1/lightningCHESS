"use client";

import { useEffect, useRef, useState } from "react";
import { Palette, X } from "lucide-react";
import {
  BOARD_THEMES,
  BOARD_THEME_PICKERS_UI,
  PIECE_THEMES,
  PIECE_THEME_PICKERS_UI,
} from "@/lib/constants";
import {
  usePreferencesActions,
  usePreferredBoardTheme,
  usePreferredPieceTheme,
} from "@/stores/usePreferencesStore";
import {
  BoardColorField,
  BoardTheme,
  PieceColorField,
  PieceTheme,
} from "@/types/zustand/preferences";
import { saveUserThemesAction } from "@/actions/preferences";
import { Button } from "@/components/ui/button";

export default function QuickThemeCustomizer() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"board" | "pieces">("board");
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const boardTheme = usePreferredBoardTheme();
  const pieceTheme = usePreferredPieceTheme();
  const { setBoardTheme, setPieceTheme } = usePreferencesActions();

  const persistThemesToDb = (
    nextBoard: BoardTheme,
    nextPiece: PieceTheme,
    immediate = false
  ) => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

    const runSave = () => {
      saveUserThemesAction(
        {
          name: nextBoard.name.trim() || "Custom Board",
          lightSquare: nextBoard.lightSquare.trim(),
          darkSquare: nextBoard.darkSquare.trim(),
          boardFrame: nextBoard.boardFrame.trim(),
        },
        {
          name: nextPiece.name.trim() || "Custom Pieces",
          whitePrimary: nextPiece.whitePrimary.trim(),
          blackPrimary: nextPiece.blackPrimary.trim(),
        }
      );
    };

    if (immediate) {
      runSave();
    } else {
      saveTimeoutRef.current = setTimeout(runSave, 600);
    }
  };

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, []);

  const handleSelectBoardPreset = (preset: BoardTheme) => {
    setBoardTheme(preset);
    persistThemesToDb(preset, pieceTheme, true);
  };

  const handleSelectPiecePreset = (preset: PieceTheme) => {
    setPieceTheme(preset);
    persistThemesToDb(boardTheme, preset, true);
  };

  const handleBoardColorChange = (field: BoardColorField, hex: string) => {
    const isPreset = BOARD_THEMES.some((p) => p.name === boardTheme.name);
    const updated: BoardTheme = {
      ...boardTheme,
      [field]: hex,
      ...(isPreset ? { name: "Custom Board" } : {}),
    };
    setBoardTheme(updated);
    persistThemesToDb(updated, pieceTheme);
  };

  const handlePieceColorChange = (field: PieceColorField, hex: string) => {
    const isPreset = PIECE_THEMES.some((p) => p.name === pieceTheme.name);
    const updated: PieceTheme = {
      ...pieceTheme,
      [field]: hex,
      ...(isPreset ? { name: "Custom Pieces" } : {}),
    };
    setPieceTheme(updated);
    persistThemesToDb(boardTheme, updated);
  };

  const handleBoardNameChange = (name: string) => {
    const updated = { ...boardTheme, name };
    setBoardTheme({ name });
    persistThemesToDb(updated, pieceTheme);
  };

  const handlePieceNameChange = (name: string) => {
    const updated = { ...pieceTheme, name };
    setPieceTheme({ name });
    persistThemesToDb(boardTheme, updated);
  };

  return (
    <div className="w-full">
      <Button
        type="button"
        variant="secondary"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full bg-main-dark hover:bg-main-dark/80 text-main-white border border-main-light/30 font-semibold py-5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
      >
        <Palette className="w-4 h-4 text-main-accent" />
        {isOpen ? "Zamknij motywy" : "Zmień kolor szachownicy"}
      </Button>

      {isOpen && (
        <div className="mt-2.5 p-3 rounded-xl bg-main-darkest/95 border border-main-dark/70 shadow-xl space-y-2.5">
          <div className="flex items-center gap-1.5">
            <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-main-dark/40 border border-main-dark/60 flex-1">
              <button
                type="button"
                onClick={() => setActiveTab("board")}
                className={`py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  activeTab === "board"
                    ? "bg-main-accent text-main-darkest"
                    : "text-main-light hover:text-main-white"
                }`}
              >
                Motyw szachownicy
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("pieces")}
                className={`py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  activeTab === "pieces"
                    ? "bg-main-accent text-main-darkest"
                    : "text-main-light hover:text-main-white"
                }`}
              >
                Motyw bierek
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Zamknij"
              className="p-1.5 rounded-lg text-main-light hover:text-main-white hover:bg-main-dark/50 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {activeTab === "board" && (
            <div className="space-y-2.5">
              <div className="space-y-1">
                <label className="block text-[11px] font-medium text-main-light">
                  Gotowe zestawy
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {BOARD_THEMES.map((preset) => {
                    const isSelected = boardTheme.name === preset.name;
                    return (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => handleSelectBoardPreset(preset)}
                        className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-main-dark border-main-accent text-main-white font-medium"
                            : "bg-main-darkest border-main-dark/70 text-main-light hover:border-main-light hover:text-main-white"
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-main-white/30"
                          style={{ backgroundColor: preset.lightSquare }}
                        />
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-main-white/30"
                          style={{ backgroundColor: preset.darkSquare }}
                        />
                        {preset.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-medium text-main-light">
                  Nazwa motywu
                </label>
                <input
                  type="text"
                  value={boardTheme.name}
                  onChange={(e) => handleBoardNameChange(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-main-darkest text-main-white border border-main-dark/80 rounded-lg focus:outline-none focus:border-main-accent transition-colors"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                {BOARD_THEME_PICKERS_UI.map(({ key, label }) => (
                  <label
                    key={key}
                    className="flex flex-col gap-1 bg-main-darkest p-2 rounded-lg border border-main-dark/70 hover:border-main-light/60 transition-colors cursor-pointer"
                  >
                    <span className="text-[10px] text-main-light truncate">
                      {label}
                    </span>
                    <input
                      type="color"
                      value={boardTheme[key]}
                      onChange={(e) =>
                        handleBoardColorChange(key, e.target.value)
                      }
                      className="w-full h-6 rounded cursor-pointer bg-transparent"
                    />
                    <span className="text-[10px] font-mono uppercase text-main-light/80">
                      {boardTheme[key]}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {activeTab === "pieces" && (
            <div className="space-y-2.5">
              <div className="space-y-1">
                <label className="block text-[11px] font-medium text-main-light">
                  Gotowe zestawy
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PIECE_THEMES.map((preset) => {
                    const isSelected = pieceTheme.name === preset.name;
                    return (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => handleSelectPiecePreset(preset)}
                        className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-main-dark border-main-accent text-main-white font-medium"
                            : "bg-main-darkest border-main-dark/70 text-main-light hover:border-main-light hover:text-main-white"
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-main-white/30"
                          style={{ backgroundColor: preset.whitePrimary }}
                        />
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-main-white/30"
                          style={{ backgroundColor: preset.blackPrimary }}
                        />
                        {preset.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-medium text-main-light">
                  Nazwa zestawu bierek
                </label>
                <input
                  type="text"
                  value={pieceTheme.name}
                  onChange={(e) => handlePieceNameChange(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-main-darkest text-main-white border border-main-dark/80 rounded-lg focus:outline-none focus:border-main-accent transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                {PIECE_THEME_PICKERS_UI.map(({ key, label }) => (
                  <label
                    key={key}
                    className="flex flex-col gap-1 bg-main-darkest p-2 rounded-lg border border-main-dark/70 hover:border-main-light/60 transition-colors cursor-pointer"
                  >
                    <span className="text-[10px] text-main-light truncate">
                      {label}
                    </span>
                    <input
                      type="color"
                      value={pieceTheme[key]}
                      onChange={(e) =>
                        handlePieceColorChange(key, e.target.value)
                      }
                      className="w-full h-6 rounded cursor-pointer bg-transparent"
                    />
                    <span className="text-[10px] font-mono uppercase text-main-light/80">
                      {pieceTheme[key]}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
