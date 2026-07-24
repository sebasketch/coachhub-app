import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  PlayFrame,
  PlayerToken,
  DrawingPath,
  TextAnnotation,
  DrawingTool,
} from '../../types';
import {
  Move,
  ArrowUpRight,
  Minus,
  TrendingUp,
  Type,
  Trash2,
  RotateCcw,
} from 'lucide-react';

interface CourtCanvasProps {
  frame: PlayFrame;
  courtType: 'half' | 'full' | 'key';
  onUpdateFrame: (updatedFrame: PlayFrame) => void;
  readOnly?: boolean;
  canvasId?: string;
}

const COLOR_OPTIONS = [
  { id: 'white', value: '#ffffff', label: 'Blanco' },
  { id: 'orange', value: '#f97316', label: 'Naranja' },
  { id: 'blue', value: '#3b82f6', label: 'Azul' },
  { id: 'green', value: '#22c55e', label: 'Verde' },
  { id: 'red', value: '#ef4444', label: 'Rojo' },
];

export const CourtCanvas: React.FC<CourtCanvasProps> = ({
  frame,
  courtType,
  onUpdateFrame,
  readOnly = false,
  canvasId,
}) => {
  const [activeTool, setActiveTool] = useState<DrawingTool>('select');
  const [strokeColor, setStrokeColor] = useState<string>('#f97316');

  // Selected item state (for deletion or highlighting)
  const [selectedItem, setSelectedItem] = useState<{
    id: string;
    type: 'token' | 'path' | 'annotation';
  } | null>(null);

  // Active token dragging state (active ONLY while pointer is pressed)
  const [draggingTokenId, setDraggingTokenId] = useState<string | null>(null);

  // Line drawing in progress state
  const [isDrawingLine, setIsDrawingLine] = useState(false);
  const [lineStart, setLineStart] = useState<{ x: number; y: number } | null>(null);
  const [lineEnd, setLineEnd] = useState<{ x: number; y: number } | null>(null);
  const [startTokenId, setStartTokenId] = useState<string | undefined>(undefined);

  const svgRef = useRef<SVGSVGElement | null>(null);

  // Helper to find closest player token within radius (default 8% court distance)
  const findClosestToken = useCallback(
    (pos: { x: number; y: number }, radius = 8) => {
      let closest: PlayerToken | undefined = undefined;
      let minDist = radius;

      for (const token of frame.tokens) {
        const dist = Math.hypot(token.x - pos.x, token.y - pos.y);
        if (dist < minDist) {
          minDist = dist;
          closest = token;
        }
      }
      return closest;
    },
    [frame.tokens]
  );

  // Convert screen coordinates to SVG 0-100 viewBox coordinates
  const getPointerPos = useCallback(
    (e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent) => {
      if (!svgRef.current) return { x: 50, y: 50 };
      const svg = svgRef.current;
      const pt = svg.createSVGPoint();

      let clientX = 0;
      let clientY = 0;

      if ('touches' in e && e.touches && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else if ('clientX' in e) {
        clientX = (e as MouseEvent).clientX;
        clientY = (e as MouseEvent).clientY;
      } else {
        return { x: 50, y: 50 };
      }

      pt.x = clientX;
      pt.y = clientY;

      const ctm = svg.getScreenCTM();
      if (!ctm) return { x: 50, y: 50 };

      const svgP = pt.matrixTransform(ctm.inverse());

      return {
        x: Math.max(2, Math.min(98, Math.round(svgP.x * 10) / 10)),
        y: Math.max(2, Math.min(98, Math.round(svgP.y * 10) / 10)),
      };
    },
    []
  );

  // Token Mouse/Touch Down -> Select & Start Dragging
  const handleTokenMouseDown = (id: string, e: React.MouseEvent | React.TouchEvent) => {
    if (readOnly) return;
    e.stopPropagation();
    setSelectedItem({ id, type: 'token' });
    setDraggingTokenId(id);
  };

  // SVG Canvas Mouse/Touch Down -> Start drawing line or adding text annotation
  const handleSvgMouseDown = (e: React.MouseEvent<SVGSVGElement> | React.TouchEvent<SVGSVGElement>) => {
    if (readOnly) return;
    const pos = getPointerPos(e);

    if (activeTool === 'text') {
      const text = prompt('Añadir nota / anotación táctica:', 'Corte ciego');
      if (text && text.trim()) {
        const newAnno: TextAnnotation = {
          id: 'anno-' + Date.now(),
          text: text.trim(),
          x: pos.x,
          y: pos.y,
          color: strokeColor,
        };
        onUpdateFrame({ ...frame, annotations: [...frame.annotations, newAnno] });
      }
      setActiveTool('select');
      return;
    }

    if (activeTool !== 'select') {
      // Start drawing line
      const nearToken = findClosestToken(pos);
      const startPos = nearToken ? { x: nearToken.x, y: nearToken.y } : pos;

      setIsDrawingLine(true);
      setStartTokenId(nearToken?.id);
      setLineStart(startPos);
      setLineEnd(startPos);
    } else {
      // Clicked background -> clear selection
      setSelectedItem(null);
    }
  };

  // Global Pointer Drag & Release Handlers
  useEffect(() => {
    if (!draggingTokenId && !isDrawingLine) return;

    const handleGlobalMove = (e: MouseEvent | TouchEvent) => {
      const pos = getPointerPos(e);

      if (draggingTokenId && activeTool === 'select') {
        // 1. Move token
        const updatedTokens = frame.tokens.map((t) =>
          t.id === draggingTokenId ? { ...t, x: pos.x, y: pos.y } : t
        );

        // 2. Update attached path endpoints cleanly so lines follow player token
        const updatedPaths = frame.paths.map((p) => {
          let pts = [...p.points];
          let modified = false;

          if (p.startTokenId === draggingTokenId && pts.length > 0) {
            pts[0] = { x: pos.x, y: pos.y };
            modified = true;
          }
          if (p.endTokenId === draggingTokenId && pts.length > 1) {
            pts[pts.length - 1] = { x: pos.x, y: pos.y };
            modified = true;
          }

          return modified ? { ...p, points: pts } : p;
        });

        onUpdateFrame({ ...frame, tokens: updatedTokens, paths: updatedPaths });
      } else if (isDrawingLine && lineStart) {
        setLineEnd(pos);
      }
    };

    const handleGlobalEnd = () => {
      if (draggingTokenId) {
        setDraggingTokenId(null);
      }

      if (isDrawingLine && lineStart && lineEnd) {
        const dist = Math.hypot(lineEnd.x - lineStart.x, lineEnd.y - lineStart.y);
        if (dist > 2) {
          const pathTypeMap: Record<string, DrawingPath['type']> = {
            move_line: 'move',
            pass_line: 'pass',
            dribble_line: 'dribble',
            screen_line: 'screen',
          };

          if (pathTypeMap[activeTool]) {
            const endToken = findClosestToken(lineEnd);
            const finalEnd = endToken ? { x: endToken.x, y: endToken.y } : lineEnd;

            const newPath: DrawingPath = {
              id: 'path-' + Date.now(),
              type: pathTypeMap[activeTool],
              points: [lineStart, finalEnd],
              color: strokeColor,
              startTokenId,
              endTokenId: endToken?.id,
            };

            onUpdateFrame({
              ...frame,
              paths: [...frame.paths, newPath],
            });
          }
        }

        setIsDrawingLine(false);
        setLineStart(null);
        setLineEnd(null);
        setStartTokenId(undefined);
      }
    };

    window.addEventListener('mousemove', handleGlobalMove);
    window.addEventListener('mouseup', handleGlobalEnd);
    window.addEventListener('touchmove', handleGlobalMove);
    window.addEventListener('touchend', handleGlobalEnd);

    return () => {
      window.removeEventListener('mousemove', handleGlobalMove);
      window.removeEventListener('mouseup', handleGlobalEnd);
      window.removeEventListener('touchmove', handleGlobalMove);
      window.removeEventListener('touchend', handleGlobalEnd);
    };
  }, [
    draggingTokenId,
    isDrawingLine,
    lineStart,
    lineEnd,
    activeTool,
    frame,
    startTokenId,
    strokeColor,
    getPointerPos,
    findClosestToken,
    onUpdateFrame,
  ]);

  // Keyboard Shortcuts: Ctrl+Z for Undo, Delete/Backspace for Suprimir
  useEffect(() => {
    if (readOnly) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      // Ctrl + Z or Cmd + Z
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
      }

      // Delete / Backspace / Suprimir
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedItem) {
          e.preventDefault();
          deleteSelectedItem();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [readOnly, selectedItem, frame]);

  // Undo last action
  const handleUndo = () => {
    if (frame.paths.length > 0) {
      onUpdateFrame({ ...frame, paths: frame.paths.slice(0, -1) });
    } else if (frame.annotations.length > 0) {
      onUpdateFrame({ ...frame, annotations: frame.annotations.slice(0, -1) });
    }
  };

  // Delete selected element
  const deleteSelectedItem = () => {
    if (!selectedItem) return;

    if (selectedItem.type === 'token') {
      const updatedTokens = frame.tokens.filter((t) => t.id !== selectedItem.id);
      const updatedPaths = frame.paths.map((p) => ({
        ...p,
        startTokenId: p.startTokenId === selectedItem.id ? undefined : p.startTokenId,
        endTokenId: p.endTokenId === selectedItem.id ? undefined : p.endTokenId,
      }));
      onUpdateFrame({ ...frame, tokens: updatedTokens, paths: updatedPaths });
    } else if (selectedItem.type === 'path') {
      const updatedPaths = frame.paths.filter((p) => p.id !== selectedItem.id);
      onUpdateFrame({ ...frame, paths: updatedPaths });
    } else if (selectedItem.type === 'annotation') {
      const updatedAnnos = frame.annotations.filter((a) => a.id !== selectedItem.id);
      onUpdateFrame({ ...frame, annotations: updatedAnnos });
    }
    setSelectedItem(null);
  };

  // Toggle Attackers (Max 5)
  const toggleOffensivePlayer = (label: string) => {
    const existing = frame.tokens.find((t) => t.type === 'offense' && t.label === label);
    if (existing) {
      const updatedTokens = frame.tokens.filter((t) => t.id !== existing.id);
      onUpdateFrame({ ...frame, tokens: updatedTokens });
    } else {
      const currentOffCount = frame.tokens.filter((t) => t.type === 'offense').length;
      if (currentOffCount >= 5) {
        alert('Máximo 5 atacantes permitidos en cancha.');
        return;
      }
      const defaultPositions: Record<string, { x: number; y: number }> = {
        '1': { x: 50, y: 82 },
        '2': { x: 20, y: 70 },
        '3': { x: 80, y: 70 },
        '4': { x: 35, y: 45 },
        '5': { x: 65, y: 45 },
      };
      const pos = defaultPositions[label] || { x: 50, y: 75 };
      const newToken: PlayerToken = {
        id: `t-off-${label}-${Date.now()}`,
        label,
        type: 'offense',
        x: pos.x,
        y: pos.y,
      };
      onUpdateFrame({ ...frame, tokens: [...frame.tokens, newToken] });
    }
  };

  // Toggle Defenders (Max 5)
  const toggleDefensivePlayer = (label: string) => {
    const existing = frame.tokens.find((t) => t.type === 'defense' && t.label === label);
    if (existing) {
      const updatedTokens = frame.tokens.filter((t) => t.id !== existing.id);
      onUpdateFrame({ ...frame, tokens: updatedTokens });
    } else {
      const currentDefCount = frame.tokens.filter((t) => t.type === 'defense').length;
      if (currentDefCount >= 5) {
        alert('Máximo 5 defensores permitidos en cancha.');
        return;
      }
      const defaultPositions: Record<string, { x: number; y: number }> = {
        X1: { x: 50, y: 74 },
        X2: { x: 22, y: 64 },
        X3: { x: 78, y: 64 },
        X4: { x: 35, y: 38 },
        X5: { x: 65, y: 38 },
      };
      const pos = defaultPositions[label] || { x: 50, y: 68 };
      const newToken: PlayerToken = {
        id: `t-def-${label}-${Date.now()}`,
        label,
        type: 'defense',
        x: pos.x,
        y: pos.y,
      };
      onUpdateFrame({ ...frame, tokens: [...frame.tokens, newToken] });
    }
  };

  const isOffensePresent = (label: string) =>
    frame.tokens.some((t) => t.type === 'offense' && t.label === label);
  const isDefensePresent = (label: string) =>
    frame.tokens.some((t) => t.type === 'defense' && t.label === label);

  return (
    <div className="w-full flex flex-col md:flex-row gap-4 items-start">
      {/* LEFT SIDEBAR TOOLBAR */}
      {!readOnly && (
        <div className="w-full md:w-64 shrink-0 bg-[#0b121e] border border-slate-800 rounded-2xl p-4 flex flex-col gap-5 shadow-xl">
          {/* Section: HERRAMIENTA DE TRAZADO */}
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-2">
              HERRAMIENTA DE TRAZADO
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setActiveTool('select')}
                className={`p-2.5 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                  activeTool === 'select'
                    ? 'bg-amber-600/90 text-white border border-amber-500 shadow-md shadow-amber-600/20'
                    : 'bg-[#131c2e] text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800/80'
                }`}
              >
                <Move size={16} />
                <span>Mover / Conectar</span>
              </button>

              <button
                onClick={() => setActiveTool('move_line')}
                className={`p-2.5 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                  activeTool === 'move_line'
                    ? 'bg-amber-600/90 text-white border border-amber-500 shadow-md shadow-amber-600/20'
                    : 'bg-[#131c2e] text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800/80'
                }`}
              >
                <ArrowUpRight size={16} />
                <span>Corte</span>
              </button>

              <button
                onClick={() => setActiveTool('pass_line')}
                className={`p-2.5 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                  activeTool === 'pass_line'
                    ? 'bg-amber-600/90 text-white border border-amber-500 shadow-md shadow-amber-600/20'
                    : 'bg-[#131c2e] text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800/80'
                }`}
              >
                <Minus size={16} className="border-b-2 border-dashed border-current" />
                <span>Pase</span>
              </button>

              <button
                onClick={() => setActiveTool('dribble_line')}
                className={`p-2.5 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                  activeTool === 'dribble_line'
                    ? 'bg-amber-600/90 text-white border border-amber-500 shadow-md shadow-amber-600/20'
                    : 'bg-[#131c2e] text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800/80'
                }`}
              >
                <TrendingUp size={16} />
                <span>Dribleo</span>
              </button>

              <button
                onClick={() => setActiveTool('screen_line')}
                className={`p-2.5 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                  activeTool === 'screen_line'
                    ? 'bg-amber-600/90 text-white border border-amber-500 shadow-md shadow-amber-600/20'
                    : 'bg-[#131c2e] text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800/80'
                }`}
              >
                <span className="font-extrabold text-sm">┬</span>
                <span>Pantalla</span>
              </button>

              <button
                onClick={() => setActiveTool('text')}
                className={`p-2.5 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                  activeTool === 'text'
                    ? 'bg-amber-600/90 text-white border border-amber-500 shadow-md shadow-amber-600/20'
                    : 'bg-[#131c2e] text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800/80'
                }`}
              >
                <Type size={16} />
                <span>Texto</span>
              </button>
            </div>
          </div>

          {/* Section: COLOR DEL TRAZO */}
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-2">
              COLOR DEL TRAZO
            </span>
            <div className="flex items-center gap-2.5">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setStrokeColor(c.value)}
                  className={`w-7 h-7 rounded-full border-2 transition-all cursor-pointer ${
                    strokeColor === c.value
                      ? 'scale-110 border-white ring-2 ring-amber-500/50 shadow-md'
                      : 'border-transparent opacity-80 hover:opacity-100 hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.value }}
                  title={c.label}
                />
              ))}
            </div>
          </div>

          {/* Section: AGREGAR ATACANTE */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                AGREGAR ATACANTE
              </span>
              <span className="text-[10px] text-amber-500 font-bold">
                ({frame.tokens.filter((t) => t.type === 'offense').length}/5)
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {['1', '2', '3', '4', '5'].map((num) => {
                const present = isOffensePresent(num);
                return (
                  <button
                    key={num}
                    onClick={() => toggleOffensivePlayer(num)}
                    className={`py-2 rounded-lg font-black text-xs transition cursor-pointer ${
                      present
                        ? 'bg-amber-600 text-white border border-amber-400 shadow-md'
                        : 'bg-[#131c2e] text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
                    }`}
                  >
                    {num}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section: AGREGAR DEFENSOR */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                AGREGAR DEFENSOR
              </span>
              <span className="text-[10px] text-rose-500 font-bold">
                ({frame.tokens.filter((t) => t.type === 'defense').length}/5)
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {['X1', 'X2', 'X3', 'X4', 'X5'].map((def) => {
                const present = isDefensePresent(def);
                return (
                  <button
                    key={def}
                    onClick={() => toggleDefensivePlayer(def)}
                    className={`py-2 rounded-lg font-black text-xs transition cursor-pointer ${
                      present
                        ? 'bg-rose-600 text-white border border-rose-400 shadow-md'
                        : 'bg-[#131c2e] text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
                    }`}
                  >
                    {def}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Actions: Undo & Delete */}
          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
            <button
              onClick={handleUndo}
              title="Deshacer (Ctrl+Z)"
              className="flex-1 py-2 px-3 bg-[#131c2e] hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-bold border border-slate-800 flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <RotateCcw size={14} />
              <span>Deshacer</span>
            </button>

            {selectedItem && (
              <button
                onClick={deleteSelectedItem}
                title="Eliminar elemento seleccionado (Supr / Delete)"
                className="py-2 px-3 bg-red-950/60 hover:bg-red-900/80 text-red-300 border border-red-800/60 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Trash2 size={14} />
                <span>Suprimir</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* MAIN CANVAS COURT DISPLAY */}
      <div className="flex-1 w-full relative">
        <div className="relative w-full aspect-[16/11] bg-[#0b121e] border-2 border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl select-none">
          <svg
            ref={svgRef}
            id={canvasId}
            viewBox="0 0 100 100"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-full cursor-crosshair touch-none"
            onMouseDown={handleSvgMouseDown}
            onTouchStart={handleSvgMouseDown}
          >
            <defs>
              {/* Markers for line arrowheads */}
              {COLOR_OPTIONS.map((c) => (
                <marker
                  key={`arrow-${c.id}`}
                  id={`arrow-${c.id}`}
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={c.value} />
                </marker>
              ))}
            </defs>

            {/* Court Floor Background */}
            <rect width="100" height="100" fill="#0f172a" />

            {/* Subtle Texture Grid */}
            <line x1="0" y1="25" x2="100" y2="25" stroke="#1e293b" strokeWidth="0.2" />
            <line x1="0" y1="50" x2="100" y2="50" stroke="#1e293b" strokeWidth="0.2" />
            <line x1="0" y1="75" x2="100" y2="75" stroke="#1e293b" strokeWidth="0.2" />

            {/* Outer Boundary Line */}
            <rect
              x="5"
              y="5"
              width="90"
              height="90"
              fill="none"
              stroke="#94A3B8"
              strokeOpacity="0.85"
              strokeWidth="1.2"
            />

            {/* Hoop Basket & Backboard (Top center) */}
            <line x1="44" y1="9" x2="56" y2="9" stroke="#ffffff" strokeWidth="1.4" />
            <circle cx="50" cy="11.5" r="2.2" fill="none" stroke="#f97316" strokeWidth="1.0" />

            {/* Key / Paint Area */}
            <rect
              x="36"
              y="5"
              width="28"
              height="35"
              fill="#1e293b"
              fillOpacity="0.4"
              stroke="#94A3B8"
              strokeOpacity="0.85"
              strokeWidth="1.2"
            />
            {/* Free throw circle */}
            <path
              d="M 36 40 A 14 14 0 0 0 64 40"
              fill="none"
              stroke="#94A3B8"
              strokeOpacity="0.85"
              strokeWidth="1.2"
            />
            <path
              d="M 36 40 A 14 14 0 0 1 64 40"
              fill="none"
              stroke="#94A3B8"
              strokeOpacity="0.85"
              strokeWidth="1.2"
              strokeDasharray="1.5,1.5"
            />

            {/* Restricted Area Arc */}
            <path
              d="M 44 11.5 A 6 6 0 0 0 56 11.5"
              fill="none"
              stroke="#94A3B8"
              strokeOpacity="0.85"
              strokeWidth="1.0"
            />

            {/* 3-Point Line */}
            <path
              d="M 12 5 L 12 20 A 40 40 0 0 0 88 20 L 88 5"
              fill="none"
              stroke="#94A3B8"
              strokeOpacity="0.85"
              strokeWidth="1.2"
            />

            {/* Center Court Segment */}
            <path
              d="M 36 95 A 14 14 0 0 1 64 95"
              fill="none"
              stroke="#94A3B8"
              strokeOpacity="0.85"
              strokeWidth="1.2"
            />

            {/* DRAWN TACTICAL LINES */}
            {frame.paths.map((p) => {
              if (!p.points || p.points.length < 2) return null;
              const pt0 = p.points[0];
              const pt1 = p.points[p.points.length - 1];
              const isSelected = selectedItem?.id === p.id;

              const pathColor = p.color || '#f97316';
              const colorObj = COLOR_OPTIONS.find((c) => c.value === pathColor);
              const markerId = colorObj ? `url(#arrow-${colorObj.id})` : 'url(#arrow-orange)';

              if (p.type === 'move') {
                return (
                  <g
                    key={p.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedItem({ id: p.id, type: 'path' });
                    }}
                    className="cursor-pointer group"
                  >
                    <line
                      x1={pt0.x}
                      y1={pt0.y}
                      x2={pt1.x}
                      y2={pt1.y}
                      stroke="transparent"
                      strokeWidth="6"
                    />
                    <line
                      x1={pt0.x}
                      y1={pt0.y}
                      x2={pt1.x}
                      y2={pt1.y}
                      stroke={isSelected ? '#38bdf8' : pathColor}
                      strokeWidth={isSelected ? '2.0' : '1.4'}
                      strokeLinecap="round"
                      markerEnd={markerId}
                    />
                  </g>
                );
              } else if (p.type === 'pass') {
                return (
                  <g
                    key={p.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedItem({ id: p.id, type: 'path' });
                    }}
                    className="cursor-pointer group"
                  >
                    <line
                      x1={pt0.x}
                      y1={pt0.y}
                      x2={pt1.x}
                      y2={pt1.y}
                      stroke="transparent"
                      strokeWidth="6"
                    />
                    <line
                      x1={pt0.x}
                      y1={pt0.y}
                      x2={pt1.x}
                      y2={pt1.y}
                      stroke={isSelected ? '#38bdf8' : pathColor}
                      strokeWidth={isSelected ? '2.0' : '1.4'}
                      strokeDasharray="2.5,1.8"
                      strokeLinecap="round"
                      markerEnd={markerId}
                    />
                  </g>
                );
              } else if (p.type === 'dribble') {
                return (
                  <g
                    key={p.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedItem({ id: p.id, type: 'path' });
                    }}
                    className="cursor-pointer group"
                  >
                    <line
                      x1={pt0.x}
                      y1={pt0.y}
                      x2={pt1.x}
                      y2={pt1.y}
                      stroke="transparent"
                      strokeWidth="6"
                    />
                    <line
                      x1={pt0.x}
                      y1={pt0.y}
                      x2={pt1.x}
                      y2={pt1.y}
                      stroke={isSelected ? '#38bdf8' : pathColor}
                      strokeWidth={isSelected ? '2.0' : '1.4'}
                      strokeDasharray="1.0,1.2"
                      strokeLinecap="round"
                      markerEnd={markerId}
                    />
                  </g>
                );
              } else if (p.type === 'screen') {
                const dx = pt1.x - pt0.x;
                const dy = pt1.y - pt0.y;
                const len = Math.hypot(dx, dy) || 1;
                const ux = (dx / len) * 2.8;
                const uy = (dy / len) * 2.8;
                const px = -uy;
                const py = ux;

                return (
                  <g
                    key={p.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedItem({ id: p.id, type: 'path' });
                    }}
                    className="cursor-pointer group"
                  >
                    <line
                      x1={pt0.x}
                      y1={pt0.y}
                      x2={pt1.x}
                      y2={pt1.y}
                      stroke="transparent"
                      strokeWidth="6"
                    />
                    <line
                      x1={pt0.x}
                      y1={pt0.y}
                      x2={pt1.x}
                      y2={pt1.y}
                      stroke={isSelected ? '#38bdf8' : pathColor}
                      strokeWidth={isSelected ? '2.0' : '1.6'}
                      strokeLinecap="round"
                    />
                    <line
                      x1={pt1.x - px}
                      y1={pt1.y - py}
                      x2={pt1.x + px}
                      y2={pt1.y + py}
                      stroke={isSelected ? '#38bdf8' : pathColor}
                      strokeWidth={isSelected ? '2.2' : '1.8'}
                      strokeLinecap="round"
                    />
                  </g>
                );
              }
              return null;
            })}

            {/* ACTIVE DRAWING LINE PREVIEW */}
            {isDrawingLine && lineStart && lineEnd && (
              <line
                x1={lineStart.x}
                y1={lineStart.y}
                x2={lineEnd.x}
                y2={lineEnd.y}
                stroke={strokeColor}
                strokeWidth="1.4"
                strokeDasharray="1.5,1.5"
                strokeLinecap="round"
              />
            )}

            {/* TEXT ANNOTATIONS */}
            {frame.annotations.map((anno) => {
              const isSelected = selectedItem?.id === anno.id;
              return (
                <text
                  key={anno.id}
                  x={anno.x}
                  y={anno.y}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedItem({ id: anno.id, type: 'annotation' });
                  }}
                  fill={isSelected ? '#38bdf8' : anno.color || '#f1f5f9'}
                  fontSize="3.2"
                  fontWeight="bold"
                  textAnchor="middle"
                  className="drop-shadow-md cursor-pointer select-none"
                >
                  {anno.text}
                </text>
              );
            })}

            {/* PLAYER TOKENS */}
            {frame.tokens.map((token) => {
              const isOffense = token.type === 'offense';
              const isBall = token.type === 'ball';
              const isSelected = selectedItem?.id === token.id;

              if (isBall) {
                return (
                  <g
                    key={token.id}
                    transform={`translate(${token.x}, ${token.y})`}
                    onMouseDown={(e) => handleTokenMouseDown(token.id, e)}
                    onTouchStart={(e) => handleTokenMouseDown(token.id, e)}
                    className="group cursor-grab active:cursor-grabbing"
                  >
                    <circle r="6" fill="transparent" />
                    <circle
                      r="4.2"
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="0.8"
                      className={`transition-opacity ${
                        isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                      }`}
                    />
                    <circle
                      r="2.8"
                      fill="#ea580c"
                      stroke="#ffffff"
                      strokeWidth="0.6"
                      className="drop-shadow-md"
                    />
                    <path d="M -2 0 Q 0 2 2 0" stroke="#000000" strokeWidth="0.4" fill="none" />
                    <path d="M 0 -2 L 0 2" stroke="#000000" strokeWidth="0.4" />
                  </g>
                );
              }

              return (
                <g
                  key={token.id}
                  transform={`translate(${token.x}, ${token.y})`}
                  onMouseDown={(e) => handleTokenMouseDown(token.id, e)}
                  onTouchStart={(e) => handleTokenMouseDown(token.id, e)}
                  className="group cursor-grab active:cursor-grabbing"
                >
                  {/* Invisible enlarged hit target */}
                  <circle r="6" fill="transparent" />

                  {/* Selection highlight ring */}
                  <circle
                    r="4.8"
                    fill="none"
                    stroke={isSelected ? '#38bdf8' : isOffense ? '#f59e0b' : '#f43f5e'}
                    strokeWidth="1.0"
                    className={`transition-opacity ${
                      isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-80'
                    }`}
                  />

                  {/* Token Circle */}
                  <circle
                    r="3.8"
                    fill={isOffense ? '#ea580c' : '#dc2626'}
                    stroke="#ffffff"
                    strokeWidth="0.8"
                    className="drop-shadow-lg"
                  />

                  {/* Token Label (1-5 or X1-X5) */}
                  <text
                    y="1.0"
                    fill="#ffffff"
                    fontSize="3"
                    fontWeight="black"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="pointer-events-none select-none"
                  >
                    {token.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
};
