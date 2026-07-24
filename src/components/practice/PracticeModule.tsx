import React, { useState, useEffect } from 'react';
import {
  PracticeWeek,
  PracticeDay,
  DrillBlock,
  CanvasDrillItem,
  DrillCategory,
  Play,
  UserRole,
  Drill,
  Category,
} from '../../types';
import {
  Calendar,
  Clock,
  Plus,
  Trash2,
  Copy,
  Share2,
  Save,
  RotateCcw,
  Search,
  Star,
  Play as PlayIcon,
  Flame,
  Sparkles,
  Shield,
  Trophy,
  Dumbbell,
  Video,
  Wind,
  GripVertical,
  CheckCircle2,
  AlertCircle,
  FileText,
  X,
  ExternalLink,
  Edit3,
  Layers,
  ChevronRight,
  ArrowLeft,
  Tag,
  Filter,
} from 'lucide-react';

interface PracticeModuleProps {
  practiceWeeks: PracticeWeek[];
  plays: Play[];
  currentRole: UserRole;
  drills?: Drill[];
  categories?: Category[];
  activeTeamId?: string;
  initialWeekId?: string;
  initialDayId?: string;
  onSaveWeek: (week: PracticeWeek) => void;
  onDuplicateWeek: (weekId: string) => void;
  onDeleteWeek: (weekId: string) => void;
  onOpenPlayById?: (playId: string) => void;
}

// Draggable Preset Section Blocks for Column 1
interface PresetBlock {
  type: string;
  title: string;
  defaultDuration: number;
  category: DrillCategory;
  icon: React.ElementType;
  colorClass: string;
  bgClass: string;
  borderColor: string;
  description: string;
}

const PRESET_BLOCKS: PresetBlock[] = [
  {
    type: 'warmup',
    title: 'Calentamiento / Movimiento',
    defaultDuration: 10,
    category: 'Calentamiento',
    icon: Flame,
    colorClass: 'text-amber-400',
    bgClass: 'bg-amber-500/10',
    borderColor: 'border-amber-500/30',
    description: 'Movilidad articular, activación muscular y elevación de pulso.',
  },
  {
    type: 'player_dev',
    title: 'Desarrollo de Jugadores',
    defaultDuration: 15,
    category: 'Fundamentos',
    icon: Sparkles,
    colorClass: 'text-emerald-400',
    bgClass: 'bg-emerald-500/10',
    borderColor: 'border-emerald-500/30',
    description: 'Técnica individual, manejo de balón, pie de pivote y tiro.',
  },
  {
    type: 'team_block',
    title: 'Bloque de Equipo',
    defaultDuration: 20,
    category: 'Táctica',
    icon: Shield,
    colorClass: 'text-blue-400',
    bgClass: 'bg-blue-500/10',
    borderColor: 'border-blue-500/30',
    description: 'Instalación de sistemas ofensivos, reglas defensivas y rotaciones.',
  },
  {
    type: 'live_play',
    title: 'Juego Real (Live Play)',
    defaultDuration: 25,
    category: 'Situacional',
    icon: Trophy,
    colorClass: 'text-purple-400',
    bgClass: 'bg-purple-500/10',
    borderColor: 'border-purple-500/30',
    description: 'Scrimmage 3v3, 4v4, 5v5 con condicionantes tácticos.',
  },
  {
    type: 'conditioning',
    title: 'Acondicionamiento',
    defaultDuration: 15,
    category: 'Físico',
    icon: Dumbbell,
    colorClass: 'text-rose-400',
    bgClass: 'bg-rose-500/10',
    borderColor: 'border-rose-500/30',
    description: 'Pliometría, velocidad de reacción y resistencia específica.',
  },
  {
    type: 'video_session',
    title: 'Vídeo / Scouting',
    defaultDuration: 10,
    category: 'Táctica',
    icon: Video,
    colorClass: 'text-cyan-400',
    bgClass: 'bg-cyan-500/10',
    borderColor: 'border-cyan-500/30',
    description: 'Análisis táctico en pista de clips de rivales o propios.',
  },
  {
    type: 'dynamic_warmup',
    title: 'Calentamiento Dinámico',
    defaultDuration: 10,
    category: 'Calentamiento',
    icon: Flame,
    colorClass: 'text-amber-400',
    bgClass: 'bg-amber-500/10',
    borderColor: 'border-amber-500/30',
    description: 'Movilidad articular, activación muscular y elevación de pulso.',
  },
  {
    type: 'player_dev',
    title: 'Desarrollo de Jugadores',
    defaultDuration: 15,
    category: 'Técnica',
    icon: Sparkles,
    colorClass: 'text-emerald-400',
    bgClass: 'bg-emerald-500/10',
    borderColor: 'border-emerald-500/30',
    description: 'Técnica individual, manejo de balón, pie de pivote y tiro.',
  },
  {
    type: 'team_block',
    title: 'Bloque de Equipo',
    defaultDuration: 20,
    category: 'Técnica',
    icon: Shield,
    colorClass: 'text-blue-400',
    bgClass: 'bg-blue-500/10',
    borderColor: 'border-blue-500/30',
    description: 'Instalación de sistemas ofensivos, reglas defensivas y rotaciones.',
  },
  {
    type: 'live_play',
    title: 'Juegos Reducidos (SSG)',
    defaultDuration: 25,
    category: 'Juegos Reducidos',
    icon: Trophy,
    colorClass: 'text-purple-400',
    bgClass: 'bg-purple-500/10',
    borderColor: 'border-purple-500/30',
    description: 'Situaciones reales 2v2, 3v3, 4v4 con condicionantes tácticos.',
  },
  {
    type: 'conditioning',
    title: 'Acondicionamiento',
    defaultDuration: 15,
    category: 'Calentamiento',
    icon: Dumbbell,
    colorClass: 'text-rose-400',
    bgClass: 'bg-rose-500/10',
    borderColor: 'border-rose-500/30',
    description: 'Pliometría, velocidad de reacción y resistencia específica.',
  },
  {
    type: 'video_session',
    title: 'Vídeo / Scouting',
    defaultDuration: 10,
    category: 'Técnica',
    icon: Video,
    colorClass: 'text-cyan-400',
    bgClass: 'bg-cyan-500/10',
    borderColor: 'border-cyan-500/30',
    description: 'Análisis táctico en pista de clips de rivales o propios.',
  },
  {
    type: 'cool_down',
    title: 'Vuelta a la Calma',
    defaultDuration: 5,
    category: 'Calentamiento',
    icon: Wind,
    colorClass: 'text-teal-400',
    bgClass: 'bg-teal-500/10',
    borderColor: 'border-teal-500/30',
    description: 'Tiros libres con fatiga, estiramientos y feedback del día.',
  },
];

// Rich Library Drills for Column 3
const INITIAL_LIBRARY_DRILLS: CanvasDrillItem[] = [
  {
    id: 'lib-1',
    drillId: 'drill-spin-360',
    title: '360 Spin Single Leg Landing',
    category: 'Calentamiento',
    materials: ['Banda de Resistencia'],
    enfoques: ['Atleticismo'],
    durationMinutes: 10,
    thumbnailUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&q=80&w=400',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    notes: 'Enfocar en la amortiguación de rodilla y estabilización del tobillo al caer.',
  },
  {
    id: 'lib-2',
    drillId: 'drill-shell-4v4',
    title: 'Shell Drill 4v4 con Rotación de Ayudas',
    category: 'Juegos Reducidos',
    materials: ['Conos'],
    enfoques: ['Defensa', 'Pase'],
    durationMinutes: 20,
    thumbnailUrl: 'https://images.unsplash.com/photo-1519766304817-4f37bda74a29?auto=format&fit=crop&q=80&w=400',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    notes: 'Exigir comunicación verbal en voz alta ("¡Balón!", "¡Ayuda!").',
  },
  {
    id: 'lib-3',
    drillId: 'drill-3v2-2v1',
    title: '3v2 a 2v1 Continuo Transición',
    category: 'Juegos Reducidos',
    materials: ['Conos'],
    enfoques: ['Pase', 'Defensa'],
    durationMinutes: 15,
    thumbnailUrl: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&q=80&w=400',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    notes: 'Máximo 2 pases para finalizar en 3v2. Bajada rápida a defender 2v1.',
  },
  {
    id: 'lib-4',
    drillId: 'drill-shooting-100',
    title: 'Shooting Stars 100 en Codos y Esquinas',
    category: 'Técnica',
    materials: ['2 Balones', 'Conos'],
    enfoques: ['Lanzamiento'],
    durationMinutes: 12,
    thumbnailUrl: 'https://images.unsplash.com/photo-1518063319789-7217e6706b04?auto=format&fit=crop&q=80&w=400',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    notes: 'Anotar 20 triples desde cada una de las 5 posiciones principales.',
  },
  {
    id: 'lib-5',
    drillId: 'drill-pnr-read',
    title: 'Pick & Roll Read & React Drill',
    category: 'Juegos Reducidos',
    materials: ['Conos', 'Silla'],
    enfoques: ['Dribbling', 'Pase', 'Finalización'],
    durationMinutes: 15,
    thumbnailUrl: 'https://images.unsplash.com/photo-1504450758481-7338eba7524a?auto=format&fit=crop&q=80&w=400',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    notes: 'Ajustar la lectura según si la defensa hace Drop, Hedge o Switch.',
  },
  {
    id: 'lib-6',
    drillId: 'drill-closeout-1v1',
    title: '1v1 Closeout to Drive & Kick',
    category: 'Técnica',
    materials: ['Conos', 'Balón de Tennis'],
    enfoques: ['Finalización', 'Defensa'],
    durationMinutes: 10,
    thumbnailUrl: 'https://images.unsplash.com/photo-1519766304817-4f37bda74a29?auto=format&fit=crop&q=80&w=400',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    notes: 'Paso de caída defensivo sin perder el equilibrio.',
  },
];

export const PracticeModule: React.FC<PracticeModuleProps> = ({
  practiceWeeks,
  plays,
  currentRole,
  drills = [],
  categories = [],
  activeTeamId,
  initialWeekId,
  initialDayId,
  onSaveWeek,
  onDuplicateWeek,
  onDeleteWeek,
  onOpenPlayById,
}) => {
  // Access check
  if (currentRole === 'player') {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto border border-amber-500/20">
          <Calendar size={24} />
        </div>
        <h2 className="text-xl font-bold text-white">Acceso Exclusivo para Entrenadores</h2>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          El Diseñador de Prácticas y la planificación de sesiones están reservados para el cuerpo técnico (Coach / Staff).
        </p>
      </div>
    );
  }

  // Navigation state: 'overview' (first view with cards & tags) vs 'builder' (3-column canvas)
  const [viewMode, setViewMode] = useState<'overview' | 'builder'>('overview');

  // Overview search & filters
  const [overviewSearch, setOverviewSearch] = useState('');
  const [selectedTagFilter, setSelectedTagFilter] = useState<string>('all');
  const [selectedWorkshopFilter, setSelectedWorkshopFilter] = useState<string>('all');

  const getCategoryName = (catId?: string) => {
    if (!catId) return categories[0]?.name || 'Taller Principal';
    const found = categories.find((c) => c.id === catId);
    return found ? found.name : categories[0]?.name || 'Taller Principal';
  };

  // Active Week & Day selection in Builder Mode
  const [activeWeekId, setActiveWeekId] = useState<string>(
    practiceWeeks[0]?.id || ''
  );
  const [activeDayId, setActiveDayId] = useState<string>(
    practiceWeeks[0]?.days[0]?.id || ''
  );

  // Auto-open specific plan if requested from homepage
  useEffect(() => {
    if (initialWeekId) {
      setActiveWeekId(initialWeekId);
      if (initialDayId) {
        setActiveDayId(initialDayId);
      } else {
        const w = practiceWeeks.find((x) => x.id === initialWeekId);
        if (w && w.days[0]) setActiveDayId(w.days[0].id);
      }
      setViewMode('builder');
    }
  }, [initialWeekId, initialDayId]);

  // Ensure active IDs stay valid when practiceWeeks prop changes or items are deleted
  useEffect(() => {
    if (practiceWeeks && practiceWeeks.length > 0) {
      const activeWeekExists = practiceWeeks.some((w) => w.id === activeWeekId);
      if (!activeWeekExists) {
        const fallbackWeek = practiceWeeks[0];
        setActiveWeekId(fallbackWeek.id);
        setActiveDayId(fallbackWeek.days[0]?.id || '');
      } else {
        const w = practiceWeeks.find((x) => x.id === activeWeekId);
        const activeDayExists = w?.days.some((d) => d.id === activeDayId);
        if (!activeDayExists && w?.days[0]) {
          setActiveDayId(w.days[0].id);
        }
      }
    }
  }, [practiceWeeks, activeWeekId, activeDayId]);

  const currentWeek =
    practiceWeeks.find((w) => w.id === activeWeekId) || practiceWeeks[0];
  const currentDay =
    currentWeek?.days.find((d) => d.id === activeDayId) || currentWeek?.days[0];

  // Canvas State: Editable blocks list on active canvas day
  const [canvasBlocks, setCanvasBlocks] = useState<DrillBlock[]>([]);
  const [planTitle, setPlanTitle] = useState<string>('');
  const [planTags, setPlanTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);

  // Sync state when day changes
  useEffect(() => {
    if (currentDay) {
      setPlanTitle(currentDay.title || 'Sesión de Entrenamiento Táctico');
      setPlanTags(currentDay.tags || currentWeek?.tags || ['Transición', 'Táctica', 'Defensa']);
      const formatted = (currentDay.blocks || []).map((b) => {
        if (!b.drills || b.drills.length === 0) {
          const defaultDrill: CanvasDrillItem = {
            id: 'item-' + b.id,
            drillId: b.drillId,
            title: b.title,
            durationMinutes: b.durationMinutes,
            category: b.category,
            notes: b.description || 'Notas del ejercicio...',
            intensity: b.intensity,
          };
          return {
            ...b,
            drills: [defaultDrill],
          };
        }
        return b;
      });
      setCanvasBlocks(formatted);
    }
  }, [activeWeekId, activeDayId, currentDay?.id]);

  // Drag & Drop feedback states
  const [draggingOverCanvas, setDraggingOverCanvas] = useState(false);
  const [draggingOverBlockId, setDraggingOverBlockId] = useState<string | null>(null);

  // Column 3 Library Tabs & Search Filters
  const [libraryTab, setLibraryTab] = useState<'all' | 'bookmarks' | 'myDrills'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [bookmarkedDrillIds, setBookmarkedDrillIds] = useState<string[]>(['lib-1', 'lib-2']);

  // Modals
  const [showCustomBlockModal, setShowCustomBlockModal] = useState(false);
  const [customBlockName, setCustomBlockName] = useState('');
  const [customBlockCategory, setCustomBlockCategory] = useState<DrillCategory>('Táctica');
  const [customBlockMinutes, setCustomBlockMinutes] = useState(15);

  const [quickDrillTargetBlockId, setQuickDrillTargetBlockId] = useState<string | null>(null);
  const [quickDrillTitle, setQuickDrillTitle] = useState('');
  const [quickDrillDuration, setQuickDrillDuration] = useState(10);

  const [activeVideoDrill, setActiveVideoDrill] = useState<CanvasDrillItem | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [deleteModalPlan, setDeleteModalPlan] = useState<{
    weekId: string;
    dayId?: string;
    title: string;
  } | null>(null);
  const [showClearCanvasModal, setShowClearCanvasModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Flattened practice plans for the overview grid
  const allPracticePlans = practiceWeeks.flatMap((week) =>
    week.days.map((day) => ({
      weekId: week.id,
      weekTitle: week.title,
      startDate: week.startDate,
      dayId: day.id,
      dayOfWeek: day.dayOfWeek,
      dateStr: day.dateStr,
      title: day.title,
      categoryId: week.categoryId,
      tags: day.tags || week.tags || ['Transición', 'Táctica', 'Defensa'],
      blocks: day.blocks,
      targetDurationMinutes: day.targetDurationMinutes,
      totalDuration: day.blocks.reduce((acc, b) => acc + (b.durationMinutes || 0), 0),
    }))
  );

  // Collect unique tags for filter
  const allAvailableTags = Array.from(
    new Set(allPracticePlans.flatMap((p) => p.tags))
  );

  // Filtered practice plans for overview
  const filteredPlans = allPracticePlans.filter((plan) => {
    const matchesSearch =
      plan.title.toLowerCase().includes(overviewSearch.toLowerCase()) ||
      plan.weekTitle.toLowerCase().includes(overviewSearch.toLowerCase()) ||
      plan.dateStr.includes(overviewSearch);
    const matchesTag =
      selectedTagFilter === 'all' || plan.tags.includes(selectedTagFilter);
    const matchesWorkshop =
      selectedWorkshopFilter === 'all' || plan.categoryId === selectedWorkshopFilter;
    return matchesSearch && matchesTag && matchesWorkshop;
  });

  // Calculate accumulated time metrics for active day
  const getBlockTotalMinutes = (block: DrillBlock): number => {
    if (block.drills && block.drills.length > 0) {
      return block.drills.reduce((acc, d) => acc + (d.durationMinutes || 0), 0);
    }
    return block.durationMinutes || 0;
  };

  const totalAccumulatedMinutes = canvasBlocks.reduce(
    (acc, b) => acc + getBlockTotalMinutes(b),
    0
  );

  const targetMinutes = currentDay?.targetDurationMinutes || 90;

  // Tag Handlers in Builder
  const handleAddTag = () => {
    if (!newTagInput.trim()) return;
    const tag = newTagInput.trim();
    if (!planTags.includes(tag)) {
      setPlanTags((prev) => [...prev, tag]);
    }
    setNewTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setPlanTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  // Open existing plan in Builder
  const handleOpenPlan = (weekId: string, dayId: string) => {
    setActiveWeekId(weekId);
    setActiveDayId(dayId);
    setViewMode('builder');
  };

  // Duplicate a SINGLE selected practice plan
  const handleDuplicateSinglePlan = (weekId: string, dayId: string) => {
    const targetWeek = practiceWeeks.find((w) => w.id === weekId);
    if (!targetWeek) return;
    const targetDay = targetWeek.days.find((d) => d.id === dayId);
    if (!targetDay) return;

    const newDayId = 'day-' + Date.now();
    const newWeekId = 'week-' + Date.now();
    const newWeek: PracticeWeek = {
      id: newWeekId,
      teamId: targetWeek.teamId,
      title: `${targetDay.title} (Copia)`,
      startDate: new Date().toISOString().split('T')[0],
      categoryId: targetWeek.categoryId,
      tags: [...(targetDay.tags || targetWeek.tags || [])],
      days: [
        {
          ...JSON.parse(JSON.stringify(targetDay)),
          id: newDayId,
          title: `${targetDay.title} (Copia)`,
        },
      ],
    };
    onSaveWeek(newWeek);
    triggerToast(`Plan "${targetDay.title}" duplicado exitosamente`);
  };

  // Request deletion of a SINGLE selected practice plan (opens custom iframe-safe modal)
  const handleDeleteSinglePlan = (weekId: string, dayId: string, title: string) => {
    setDeleteModalPlan({ weekId, dayId, title });
  };

  // Perform deletion after user confirms in custom modal
  const executeDeletePlan = () => {
    if (!deleteModalPlan) return;
    const { weekId, dayId, title } = deleteModalPlan;
    const targetWeek = practiceWeeks.find((w) => w.id === weekId);

    if (targetWeek) {
      if (dayId) {
        const remainingDays = targetWeek.days.filter((d) => d.id !== dayId);
        if (remainingDays.length === 0) {
          onDeleteWeek(weekId);
        } else {
          onSaveWeek({
            ...targetWeek,
            days: remainingDays,
          });
        }
      } else {
        onDeleteWeek(weekId);
      }
    } else {
      onDeleteWeek(weekId);
    }

    setDeleteModalPlan(null);
    triggerToast(`Plan "${title}" eliminado exitosamente`);
  };

  // Create new plan
  const handleCreateNewPlan = () => {
    const newDayId = 'day-' + Date.now();
    const newWeekId = 'week-' + Date.now();
    const defaultTitle = 'Nuevo Plan de Entrenamiento';
    const defaultTags = ['Calentamiento', 'Técnica', 'Juegos Reducidos'];
    const todayStr = new Date().toISOString().split('T')[0];

    const targetTeamId =
      activeTeamId || currentWeek?.teamId || practiceWeeks[0]?.teamId || 'team-panteras';
    const targetCategoryId = categories[0]?.id || 'cat-sub13';

    const newDay: PracticeDay = {
      id: newDayId,
      dayOfWeek: 'Lunes',
      dateStr: todayStr,
      title: defaultTitle,
      tags: defaultTags,
      targetDurationMinutes: 90,
      blocks: [],
    };

    const newWeek: PracticeWeek = {
      id: newWeekId,
      teamId: targetTeamId,
      categoryId: targetCategoryId,
      title: defaultTitle,
      startDate: todayStr,
      tags: defaultTags,
      days: [newDay],
    };

    onSaveWeek(newWeek);
    setActiveWeekId(newWeekId);
    setActiveDayId(newDayId);
    setPlanTitle(defaultTitle);
    setPlanTags(defaultTags);
    setCanvasBlocks([]);

    // Clear filters so the new plan is guaranteed to show in overview
    setOverviewSearch('');
    setSelectedTagFilter('all');
    setSelectedWorkshopFilter('all');

    setViewMode('builder');
    triggerToast('¡Nuevo plan creado! Agrega bloques para diseñar la práctica.');
  };

  // Save Plan
  const handleSavePlan = (andReturnToOverview: boolean = false) => {
    if (!currentWeek || !currentDay) return;

    const finalTitle = planTitle || currentDay.title || 'Plan de Entrenamiento';

    const updatedDays = currentWeek.days.map((d) => {
      if (d.id === currentDay.id) {
        return {
          ...d,
          title: finalTitle,
          tags: planTags,
          blocks: canvasBlocks,
        };
      }
      return d;
    });

    const updatedWeek: PracticeWeek = {
      ...currentWeek,
      title: finalTitle,
      tags: planTags,
      days: updatedDays,
    };

    onSaveWeek(updatedWeek);
    triggerToast('¡Plan de entrenamiento guardado correctamente!');

    if (andReturnToOverview) {
      setOverviewSearch('');
      setSelectedTagFilter('all');
      setSelectedWorkshopFilter('all');
      setViewMode('overview');
    }
  };

  // Clear Canvas (opens custom modal)
  const handleClearCanvas = () => {
    setShowClearCanvasModal(true);
  };

  const executeClearCanvas = () => {
    setCanvasBlocks([]);
    setShowClearCanvasModal(false);
    triggerToast('Lienzo vaciado');
  };

  // Add Preset Section Block to Canvas
  const handleAddSectionBlock = (preset: PresetBlock) => {
    const newBlock: DrillBlock = {
      id: 'block-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      title: preset.title,
      durationMinutes: preset.defaultDuration,
      category: preset.category,
      description: preset.description,
      objective: 'Optimización de ejecuciones tácticas',
      intensity: 'Media',
      drills: [],
    };
    setCanvasBlocks((prev) => [...prev, newBlock]);
    triggerToast(`Bloque "${preset.title}" añadido al plan`);
  };

  // Delete Section Block
  const handleDeleteBlock = (blockId: string) => {
    setCanvasBlocks((prev) => prev.filter((b) => b.id !== blockId));
    triggerToast('Bloque eliminado del lienzo');
  };

  // Move Block Up / Down
  const handleMoveBlock = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= canvasBlocks.length) return;
    const updated = [...canvasBlocks];
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;
    setCanvasBlocks(updated);
  };

  // Add Drill to specific Block
  const handleAddDrillToBlock = (blockId: string, item: CanvasDrillItem) => {
    setCanvasBlocks((prev) =>
      prev.map((block) => {
        if (block.id === blockId) {
          const newDrills = [...(block.drills || []), { ...item, id: 'drill-item-' + Date.now() }];
          const updatedDuration = newDrills.reduce((acc, d) => acc + d.durationMinutes, 0);
          return {
            ...block,
            drills: newDrills,
            durationMinutes: updatedDuration,
          };
        }
        return block;
      })
    );
    triggerToast(`Ejercicio "${item.title}" colocado en el bloque`);
  };

  // Update Block Duration
  const handleUpdateBlockDuration = (blockId: string, newDuration: number) => {
    const validMinutes = Math.max(1, Math.min(180, newDuration));
    setCanvasBlocks((prev) =>
      prev.map((block) => {
        if (block.id === blockId) {
          return {
            ...block,
            durationMinutes: validMinutes,
          };
        }
        return block;
      })
    );
  };

  // Update Drill Duration inside a Block
  const handleUpdateDrillDuration = (blockId: string, drillId: string, newDuration: number) => {
    const validMinutes = Math.max(1, Math.min(120, newDuration));
    setCanvasBlocks((prev) =>
      prev.map((block) => {
        if (block.id === blockId) {
          const updatedDrills = (block.drills || []).map((drill) =>
            drill.id === drillId ? { ...drill, durationMinutes: validMinutes } : drill
          );
          const totalMins = updatedDrills.reduce((acc, d) => acc + (d.durationMinutes || 0), 0);
          return {
            ...block,
            drills: updatedDrills,
            durationMinutes: totalMins > 0 ? totalMins : block.durationMinutes,
          };
        }
        return block;
      })
    );
  };

  // Update Drill Notes inside a Block
  const handleUpdateDrillNotes = (blockId: string, drillId: string, notes: string) => {
    setCanvasBlocks((prev) =>
      prev.map((block) => {
        if (block.id === blockId) {
          const updatedDrills = (block.drills || []).map((drill) =>
            drill.id === drillId ? { ...drill, notes } : drill
          );
          return {
            ...block,
            drills: updatedDrills,
          };
        }
        return block;
      })
    );
  };

  // Remove Drill from Block
  const handleRemoveDrillFromBlock = (blockId: string, drillId: string) => {
    setCanvasBlocks((prev) =>
      prev.map((block) => {
        if (block.id === blockId) {
          const updatedDrills = (block.drills || []).filter((d) => d.id !== drillId);
          const totalMins = updatedDrills.reduce((acc, d) => acc + (d.durationMinutes || 0), 0);
          return {
            ...block,
            drills: updatedDrills,
            durationMinutes: totalMins > 0 ? totalMins : block.durationMinutes,
          };
        }
        return block;
      })
    );
  };

  // Library Items
  const allLibraryItems: CanvasDrillItem[] = [
    ...INITIAL_LIBRARY_DRILLS,
    ...drills.map((d) => ({
      id: d.id,
      drillId: d.id,
      title: d.title,
      category: d.category,
      durationMinutes: d.durationMinutes,
      intensity: d.intensity,
      videoUrl: d.videoUrl,
      thumbnailUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&q=80&w=400',
      notes: d.description,
    })),
  ];

  const filteredLibrary = allLibraryItems.filter((item) => {
    if (selectedCategory !== 'all' && item.category !== selectedCategory) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6 text-slate-100 selection:bg-amber-500 selection:text-black">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 border border-amber-500/50 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 animate-bounce">
          <CheckCircle2 size={18} className="text-amber-400" />
          <span className="text-xs font-extrabold">{toastMessage}</span>
        </div>
      )}

      {/* ==================================================================== */}
      {/* VIEW 1: OVERVIEW OF CREATED PRACTICE PLANS WITH DATES & TAGS        */}
      {/* ==================================================================== */}
      {viewMode === 'overview' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Calendar className="text-amber-500" size={24} />
                <h1 className="text-2xl font-black text-white tracking-tight">
                  Planes de Prácticas
                </h1>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Visualiza tus entrenamientos creados, fechas de práctica y enfoques tácticos guardados.
              </p>
            </div>

            <button
              onClick={handleCreateNewPlan}
              className="px-5 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs rounded-xl shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Plus size={18} />
              <span>+ Crear Nuevo Plan</span>
            </button>
          </div>

          {/* Search & Tag Filter Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 text-slate-500" size={16} />
              <input
                type="text"
                value={overviewSearch}
                onChange={(e) => setOverviewSearch(e.target.value)}
                placeholder="Buscar por fecha, título de sesión o contenido..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none transition"
              />
            </div>

            {/* Workshop / Category Filter */}
            {categories.length > 0 && (
              <div className="flex items-center gap-1.5 border-l md:border-l-0 md:border-r border-slate-800 pr-3 shrink-0">
                <span className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                  <Layers size={12} className="text-amber-500" />
                  Taller:
                </span>
                <select
                  value={selectedWorkshopFilter}
                  onChange={(e) => setSelectedWorkshopFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-800 text-white font-extrabold text-xs rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-amber-500 cursor-pointer"
                >
                  <option value="all">Todos los Talleres</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Tag Chips Filter */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
              <span className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1 shrink-0">
                <Filter size={12} />
                Enfoque:
              </span>
              <button
                onClick={() => setSelectedTagFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                  selectedTagFilter === 'all'
                    ? 'bg-amber-500 text-slate-950 font-black'
                    : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Todos
              </button>

              {allAvailableTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setSelectedTagFilter(tag)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition cursor-pointer flex items-center gap-1 ${
                    selectedTagFilter === tag
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50 font-black'
                      : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <Tag size={12} />
                  <span>{tag}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Practice Plans Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPlans.length === 0 ? (
              <div className="col-span-full bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-slate-800 text-amber-500 flex items-center justify-center mx-auto border border-slate-700">
                  <Calendar size={24} />
                </div>
                <h3 className="text-base font-bold text-white">No se encontraron planes de práctica</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Crea tu primera sesión de entrenamiento o ajusta los filtros de búsqueda.
                </p>
                <button
                  onClick={handleCreateNewPlan}
                  className="px-4 py-2 bg-amber-500 text-slate-950 font-extrabold text-xs rounded-xl shadow-lg shadow-amber-500/20 inline-flex items-center gap-2 cursor-pointer"
                >
                  <Plus size={16} />
                  <span>Crear Primer Plan</span>
                </button>
              </div>
            ) : (
              filteredPlans.map((plan) => (
                <div
                  key={`${plan.weekId}-${plan.dayId}`}
                  onClick={() => handleOpenPlan(plan.weekId, plan.dayId)}
                  className="group bg-slate-900 border border-slate-800 hover:border-amber-500/60 rounded-2xl p-5 shadow-xl transition flex flex-col justify-between space-y-4 hover:shadow-amber-500/5 cursor-pointer"
                >
                  <div className="space-y-3">
                    {/* Workshop, Date & Day Header */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20 font-black text-[11px] uppercase flex items-center gap-1 shrink-0">
                        <Layers size={13} className="text-amber-500" />
                        <span>Taller: {getCategoryName(plan.categoryId)}</span>
                      </span>

                      <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[11px] font-bold">
                        <Calendar size={13} className="text-amber-500" />
                        <span>{plan.dateStr}</span>
                      </div>
                    </div>

                    {/* Title */}
                    <div>
                      <h2 className="text-base font-black text-white group-hover:text-amber-400 transition tracking-tight line-clamp-2">
                        {plan.title}
                      </h2>
                      <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">
                        {plan.weekTitle}
                      </p>
                    </div>

                    {/* Enfoques / Focus Tags */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {plan.tags.map((t, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-slate-950 text-slate-300 border border-slate-800 flex items-center gap-1"
                        >
                          <Tag size={10} className="text-amber-500" />
                          <span>{t}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Footer Metrics & Actions */}
                  <div className="border-t border-slate-800/80 pt-3 space-y-3">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock size={13} className="text-amber-500" />
                        <strong className="text-white font-mono">{plan.totalDuration} min</strong>
                      </span>

                      <span className="flex items-center gap-1">
                        <Layers size={13} className="text-amber-500" />
                        <strong className="text-white font-mono">{plan.blocks.length} bloques</strong>
                      </span>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDuplicateSinglePlan(plan.weekId, plan.dayId);
                        }}
                        className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 rounded-xl transition cursor-pointer flex items-center gap-1.5 text-xs font-bold"
                        title="Duplicar este plan"
                      >
                        <Copy size={13} />
                        <span>Duplicar</span>
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSinglePlan(plan.weekId, plan.dayId, plan.title);
                        }}
                        className="p-1.5 bg-rose-950/60 hover:bg-rose-900 text-rose-400 hover:text-white border border-rose-800/80 rounded-xl transition cursor-pointer flex items-center gap-1 text-xs font-bold"
                        title="Eliminar este plan de práctica"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* VIEW 2: BUILDER WORKSPACE (3-COLUMN CANVAS DESIGNER)                 */}
      {/* ==================================================================== */}
      {viewMode === 'builder' && (
        <div className="space-y-4">
          {/* Back to Overview Header */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleSavePlan(true)}
                className="px-4 py-2 bg-slate-950 hover:bg-slate-800 text-amber-400 font-extrabold text-xs rounded-xl border border-slate-800 inline-flex items-center gap-2 transition cursor-pointer w-fit"
              >
                <ArrowLeft size={16} />
                <span>← Volver al Resumen de Planes</span>
              </button>

              {/* Workshop Category Selector in Builder Mode */}
              {categories.length > 0 && (
                <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5">
                  <Layers size={14} className="text-amber-500 shrink-0" />
                  <span className="text-[11px] font-extrabold text-slate-400 uppercase hidden sm:inline">Taller / Categoría:</span>
                  <select
                    value={currentWeek?.categoryId || (categories[0]?.id || '')}
                    onChange={(e) => {
                      const newCatId = e.target.value;
                      if (currentWeek) {
                        onSaveWeek({ ...currentWeek, categoryId: newCatId });
                        triggerToast(`Plan asignado al taller "${getCategoryName(newCatId)}"`);
                      }
                    }}
                    className="bg-transparent text-xs font-black text-amber-400 focus:outline-none cursor-pointer"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id} className="bg-slate-900 text-white font-bold">
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Tag Management in Builder */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1">
                <Tag size={12} className="text-amber-500" />
                Tags de Enfoque:
              </span>
              {planTags.map((t, idx) => (
                <span
                  key={idx}
                  className="text-xs font-black px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center gap-1"
                >
                  <span>{t}</span>
                  <button
                    onClick={() => handleRemoveTag(t)}
                    className="hover:text-rose-400 transition ml-0.5"
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}

              <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-xl px-2 py-1">
                <input
                  type="text"
                  placeholder="+ Añadir Tag"
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                  className="bg-transparent text-xs text-white placeholder:text-slate-600 focus:outline-none w-24"
                />
                <button
                  onClick={handleAddTag}
                  className="text-amber-400 hover:text-white font-extrabold text-xs px-1"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Day / Week Strip Selector */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 sm:p-4 flex flex-col md:flex-row items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto">
              <div className="flex items-center gap-2 text-amber-500 font-extrabold text-xs uppercase tracking-wider shrink-0">
                <Calendar size={18} />
                <span className="hidden sm:inline">Días de Semana:</span>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
                {currentWeek?.days.map((day, idx) => {
                  const isActive = day.id === currentDay?.id;
                  const dayTotalMins = (day.blocks || []).reduce((sum, b) => {
                    if (b.drills && b.drills.length > 0) {
                      return sum + b.drills.reduce((dSum, d) => dSum + (d.durationMinutes || 0), 0);
                    }
                    return sum + (b.durationMinutes || 0);
                  }, 0);

                  const dayNames = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
                  const displayDayLabel =
                    day.dayOfWeek && !day.dayOfWeek.toLowerCase().startsWith('día') && day.dayOfWeek !== 'Lunes'
                      ? day.dayOfWeek
                      : dayNames[idx % 7] || `Sesión ${idx + 1}`;

                  return (
                    <button
                      key={day.id}
                      onClick={() => {
                        handleSavePlan();
                        setActiveDayId(day.id);
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition cursor-pointer flex items-center gap-2 ${
                        isActive
                          ? 'bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/20'
                          : 'bg-slate-950 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800'
                      }`}
                    >
                      <span>{displayDayLabel}</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                          isActive ? 'bg-slate-950/30 text-slate-950' : 'bg-slate-800 text-amber-400'
                        }`}
                      >
                        {dayTotalMins}m
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => onDuplicateWeek(currentWeek.id)}
                className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 transition cursor-pointer"
                title="Duplicar esta semana"
              >
                <Copy size={14} />
                <span className="hidden sm:inline">Duplicar Semana</span>
              </button>

              <button
                onClick={() => {
                  if (currentWeek && currentDay) {
                    handleDeleteSinglePlan(currentWeek.id, currentDay.id, currentDay.title || currentWeek.title);
                    setViewMode('overview');
                  }
                }}
                className="flex items-center gap-1 px-3 py-1.5 bg-rose-950/60 hover:bg-rose-900 text-rose-400 hover:text-white text-xs font-bold rounded-xl border border-rose-800/80 transition cursor-pointer"
                title="Eliminar este plan de práctica"
              >
                <Trash2 size={14} />
                <span className="hidden sm:inline">Eliminar Plan</span>
              </button>
            </div>
          </div>

          {/* MAIN 3-COLUMN WORKSPACE GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* COLUMN 1: PRESET BLOCKS (25%) */}
            <aside className="lg:col-span-3 bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3 shadow-xl">
              <div className="border-b border-slate-800/80 pb-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-black text-white flex items-center gap-2 tracking-tight">
                    <Layers className="text-amber-500" size={18} />
                    <span>Constructor de Prácticas</span>
                  </h2>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Arrastra bloques a tu plan para estructurar las fases del entrenamiento.
                </p>
              </div>

              <div className="space-y-2 overflow-y-auto max-h-[calc(100vh-280px)] pr-1 custom-scrollbar">
                {PRESET_BLOCKS.map((preset) => {
                  const IconComp = preset.icon;
                  return (
                    <div
                      key={preset.type}
                      draggable={true}
                      onDragStart={(e) => {
                        e.dataTransfer.setData(
                          'application/json',
                          JSON.stringify({
                            type: 'NEW_BLOCK',
                            presetType: preset.type,
                            title: preset.title,
                            category: preset.category,
                            defaultDuration: preset.defaultDuration,
                            description: preset.description,
                          })
                        );
                      }}
                      className={`group relative bg-slate-950 border ${preset.borderColor} hover:border-amber-500/80 rounded-xl p-3 transition-all cursor-grab active:cursor-grabbing hover:shadow-lg hover:shadow-amber-500/5 hover:-translate-y-0.5`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2">
                          <div className={`p-1.5 rounded-lg ${preset.bgClass} ${preset.colorClass}`}>
                            <IconComp size={16} />
                          </div>
                          <span className="text-xs font-black text-white group-hover:text-amber-400 transition">
                            {preset.title}
                          </span>
                        </div>

                        <span className="text-[10px] font-mono font-black text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20 shrink-0">
                          ~{preset.defaultDuration} min
                        </span>
                      </div>

                      <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed pl-7">
                        {preset.description}
                      </p>

                      <div className="flex items-center justify-between pt-2 mt-2 border-t border-slate-900/80 text-[10px]">
                        <span className="text-slate-500 font-bold flex items-center gap-1">
                          <GripVertical size={12} className="text-slate-600" />
                          Arrastrable
                        </span>
                        <button
                          onClick={() => handleAddSectionBlock(preset)}
                          className="text-amber-400 font-extrabold hover:text-white flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/10 hover:bg-amber-600 transition cursor-pointer"
                        >
                          <Plus size={12} />
                          <span>Añadir</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </aside>

            {/* COLUMN 2: CANVAS (50%) */}
            <main className="lg:col-span-6 space-y-4 min-w-0">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
                  <div className="flex items-center gap-2 flex-1">
                    {isEditingTitle ? (
                      <input
                        type="text"
                        value={planTitle}
                        onChange={(e) => setPlanTitle(e.target.value)}
                        onBlur={() => setIsEditingTitle(false)}
                        onKeyDown={(e) => e.key === 'Enter' && setIsEditingTitle(false)}
                        autoFocus
                        className="bg-slate-950 border border-amber-500 text-amber-400 font-black text-lg sm:text-xl rounded-xl px-3 py-1 w-full focus:outline-none"
                      />
                    ) : (
                      <div
                        onClick={() => setIsEditingTitle(true)}
                        className="flex items-center gap-2 cursor-pointer group"
                      >
                        <h1 className="text-lg sm:text-xl font-black text-white group-hover:text-amber-400 transition tracking-tight">
                          {planTitle || 'Plan sin título'}
                        </h1>
                        <Edit3 size={15} className="text-slate-500 group-hover:text-amber-400 transition" />
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleSavePlan(true)}
                      className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-md shadow-amber-500/20 flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Save size={15} />
                      <span>Guardar Plan</span>
                    </button>

                    <button
                      onClick={handleClearCanvas}
                      className="p-2 bg-slate-950 hover:bg-rose-950/50 text-slate-400 hover:text-rose-400 border border-slate-800 rounded-xl transition cursor-pointer"
                      title="Limpiar lienzo"
                    >
                      <RotateCcw size={15} />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs bg-slate-950/90 border border-slate-800/80 rounded-xl p-3">
                  <div className="flex items-center gap-2">
                    <Clock size={16} className="text-amber-500" />
                    <div>
                      <span className="text-slate-400 font-bold block text-[10px] uppercase">
                        Tiempo Total Acumulado
                      </span>
                      <span className="text-white font-mono font-black text-sm">
                        {totalAccumulatedMinutes} min
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-slate-400 font-bold block text-[10px] uppercase">
                      Límite Objetivo
                    </span>
                    <span
                      className={`font-mono font-black text-sm ${
                        totalAccumulatedMinutes > targetMinutes
                          ? 'text-rose-400'
                          : 'text-emerald-400'
                      }`}
                    >
                      {totalAccumulatedMinutes} / {targetMinutes} min
                    </span>
                  </div>
                </div>
              </div>

              {/* CANVAS DROPZONE */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDraggingOverCanvas(true);
                }}
                onDragLeave={() => setDraggingOverCanvas(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDraggingOverCanvas(false);
                  const dataStr = e.dataTransfer.getData('application/json');
                  if (!dataStr) return;
                  try {
                    const data = JSON.parse(dataStr);
                    if (data.type === 'NEW_BLOCK') {
                      const newBlock: DrillBlock = {
                        id: 'block-' + Date.now(),
                        title: data.title,
                        durationMinutes: data.defaultDuration,
                        category: data.category,
                        description: data.description,
                        objective: 'Estructura táctica',
                        intensity: 'Media',
                        drills: [],
                      };
                      setCanvasBlocks((prev) => [...prev, newBlock]);
                      triggerToast(`Bloque "${data.title}" colocado en el lienzo`);
                    }
                  } catch (err) {
                    console.error('Invalid drag payload');
                  }
                }}
                className={`min-h-[480px] rounded-2xl p-4 transition-all space-y-4 ${
                  draggingOverCanvas
                    ? 'bg-amber-500/10 border-2 border-dashed border-amber-500 shadow-2xl scale-[1.002]'
                    : 'bg-slate-900/60 border border-slate-800/80'
                }`}
              >
                {canvasBlocks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-slate-800 rounded-2xl bg-slate-950/40 p-6 space-y-3">
                    <div className="w-14 h-14 rounded-full bg-slate-800/80 text-amber-500 flex items-center justify-center border border-slate-700">
                      <Layers size={28} />
                    </div>
                    <h3 className="text-base font-black text-white">El lienzo de entrenamiento está vacío</h3>
                    <p className="text-xs text-slate-400 max-w-sm">
                      Arrastra bloques desde la columna izquierda para estructurar las secciones de tu práctica.
                    </p>
                  </div>
                ) : (
                  (() => {
                    let cumulativeStart = 0;
                    return canvasBlocks.map((block, index) => {
                      const blockMins = getBlockTotalMinutes(block);
                      const startMin = cumulativeStart;
                      const endMin = startMin + blockMins;
                      cumulativeStart = endMin;
                      const timeRangeStr = `${startMin} - ${endMin} min`;

                      return (
                        <div
                          key={block.id}
                          className="bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 shadow-xl space-y-3 transition"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-900 pb-2">
                            <div className="flex items-center gap-2">
                              <div className="flex flex-col items-center gap-0.5 text-slate-600">
                                <button
                                  disabled={index === 0}
                                  onClick={() => handleMoveBlock(index, 'up')}
                                  className="text-[10px] text-slate-500 hover:text-amber-400 disabled:opacity-20 transition"
                                >
                                  ▲
                                </button>
                                <button
                                  disabled={index === canvasBlocks.length - 1}
                                  onClick={() => handleMoveBlock(index, 'down')}
                                  className="text-[10px] text-slate-500 hover:text-amber-400 disabled:opacity-20 transition"
                                >
                                  ▼
                                </button>
                              </div>

                              <div>
                                <div className="flex items-center gap-2">
                                  <h3 className="text-sm font-black text-white">{block.title}</h3>
                                  <span className="text-[10px] font-mono font-extrabold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                    {timeRangeStr}
                                  </span>
                                </div>
                                <p className="text-[10px] text-slate-400">
                                  {block.category} • Tiempo Total Bloque: <span className="text-amber-400 font-bold">{blockMins} min</span>
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {/* Block Duration Quick Control */}
                              <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-lg p-1">
                                <span className="text-[10px] text-slate-400 font-bold px-1">Segmento:</span>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateBlockDuration(block.id, blockMins - 5)}
                                  className="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-amber-400 text-[10px] font-black rounded cursor-pointer"
                                  title="Restar 5 minutos"
                                >
                                  -5m
                                </button>
                                <input
                                  type="number"
                                  min={1}
                                  max={180}
                                  value={blockMins}
                                  onChange={(e) =>
                                    handleUpdateBlockDuration(block.id, parseInt(e.target.value) || 1)
                                  }
                                  className="w-10 bg-slate-950 border border-slate-800 text-center text-xs text-amber-400 font-mono font-black rounded py-0.5 focus:outline-none focus:border-amber-500"
                                />
                                <span className="text-[10px] text-slate-400 font-bold">m</span>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateBlockDuration(block.id, blockMins + 5)}
                                  className="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-amber-400 text-[10px] font-black rounded cursor-pointer"
                                  title="Sumar 5 minutos"
                                >
                                  +5m
                                </button>
                              </div>

                              <button
                                onClick={() => handleDeleteBlock(block.id)}
                                className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg transition"
                                title="Eliminar bloque"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </div>

                          <div
                            onDragOver={(e) => {
                              e.preventDefault();
                              setDraggingOverBlockId(block.id);
                            }}
                            onDragLeave={() => setDraggingOverBlockId(null)}
                            onDrop={(e) => {
                              e.preventDefault();
                              setDraggingOverBlockId(null);
                              const dataStr = e.dataTransfer.getData('application/json');
                              if (!dataStr) return;
                              try {
                                const data = JSON.parse(dataStr);
                                if (data.type === 'DRILL_ITEM') {
                                  handleAddDrillToBlock(block.id, data.drill);
                                }
                              } catch (err) {
                                console.error('Invalid drill payload');
                              }
                            }}
                            className={`min-h-[80px] rounded-xl p-3 border-2 border-dashed transition space-y-2 ${
                              draggingOverBlockId === block.id
                                ? 'bg-amber-500/10 border-amber-400'
                                : 'bg-slate-900/50 border-slate-800'
                            }`}
                          >
                            {!block.drills || block.drills.length === 0 ? (
                              <div className="text-center py-3 text-slate-500 text-xs font-bold">
                                Arrastra ejercicios desde la biblioteca derecha aquí.
                              </div>
                            ) : (
                              block.drills.map((drill) => (
                                <div
                                  key={drill.id}
                                  className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2.5"
                                >
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div>
                                      <h4 className="text-xs font-black text-white">{drill.title}</h4>
                                    </div>

                                    {/* Ergonomic Stepper Duration Control */}
                                    <div className="flex items-center gap-2">
                                      <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 shadow-inner">
                                        <button
                                          type="button"
                                          onClick={() => handleUpdateDrillDuration(block.id, drill.id, drill.durationMinutes - 1)}
                                          className="w-7 h-7 flex items-center justify-center bg-slate-800 hover:bg-slate-700 active:bg-slate-950 text-amber-400 font-black text-sm rounded-lg cursor-pointer transition select-none"
                                          title="Disminuir 1 minuto"
                                        >
                                          -
                                        </button>
                                        <div className="flex items-center px-1.5">
                                          <input
                                            type="number"
                                            min={1}
                                            max={120}
                                            value={drill.durationMinutes}
                                            onChange={(e) =>
                                              handleUpdateDrillDuration(
                                                block.id,
                                                drill.id,
                                                parseInt(e.target.value) || 1
                                              )
                                            }
                                            className="w-10 bg-transparent text-center font-mono font-black text-amber-400 text-xs focus:outline-none"
                                          />
                                          <span className="text-[10px] text-slate-400 font-bold">min</span>
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() => handleUpdateDrillDuration(block.id, drill.id, drill.durationMinutes + 1)}
                                          className="w-7 h-7 flex items-center justify-center bg-slate-800 hover:bg-slate-700 active:bg-slate-950 text-amber-400 font-black text-sm rounded-lg cursor-pointer transition select-none"
                                          title="Aumentar 1 minuto"
                                        >
                                          +
                                        </button>
                                      </div>

                                      <button
                                        type="button"
                                        onClick={() => handleRemoveDrillFromBlock(block.id, drill.id)}
                                        className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-950/60 rounded-xl transition border border-transparent hover:border-rose-900/40 cursor-pointer"
                                        title="Quitar ejercicio"
                                      >
                                        <Trash2 size={14} />
                                      </button>
                                    </div>
                                  </div>

                                  {/* Notes field below exercise */}
                                  <div className="pt-1 border-t border-slate-900">
                                    <input
                                      type="text"
                                      placeholder="Añadir notas / observaciones para este ejercicio..."
                                      value={drill.notes || ''}
                                      onChange={(e) => handleUpdateDrillNotes(block.id, drill.id, e.target.value)}
                                      className="w-full bg-slate-900/90 border border-slate-800 focus:border-amber-500/80 rounded-lg px-2.5 py-1 text-xs text-slate-200 placeholder-slate-500 focus:outline-none font-medium transition"
                                    />
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      );
                    });
                  })()
                )}
              </div>
            </main>

            {/* COLUMN 3: DRILL LIBRARY (25%) */}
            <aside className="lg:col-span-3 bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3 shadow-xl">
              <div className="border-b border-slate-800/80 pb-3">
                <h2 className="text-sm font-black text-white flex items-center justify-between tracking-tight">
                  <span>Biblioteca de Drills</span>
                  <span className="text-[10px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-full font-bold">
                    {filteredLibrary.length}
                  </span>
                </h2>
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-2.5 text-slate-500" size={14} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar ejercicio..."
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none"
                />
              </div>

              <div className="space-y-2 overflow-y-auto max-h-[calc(100vh-320px)] pr-1 custom-scrollbar">
                {filteredLibrary.map((item) => (
                  <div
                    key={item.id}
                    draggable={true}
                    onDragStart={(e) => {
                      e.dataTransfer.setData(
                        'application/json',
                        JSON.stringify({ type: 'DRILL_ITEM', drill: item })
                      );
                    }}
                    className="bg-slate-950 border border-slate-800 hover:border-amber-500/60 rounded-xl p-3 cursor-grab active:cursor-grabbing transition space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-white">{item.title}</span>
                      <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">
                        {item.durationMinutes}m
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 line-clamp-2">{item.notes}</p>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </div>
      )}

      {/* CUSTOM DELETE CONFIRMATION MODAL (Iframe safe) */}
      {deleteModalPlan && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-2xl">
                <Trash2 size={24} />
              </div>
              <div>
                <h3 className="text-lg font-black text-white">¿Eliminar Plan de Práctica?</h3>
                <p className="text-xs text-slate-400 mt-0.5">Esta acción eliminará la sesión seleccionada.</p>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-slate-300">
              Vas a eliminar el plan: <br />
              <strong className="text-white text-sm font-bold mt-1 block">"{deleteModalPlan.title}"</strong>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteModalPlan(null)}
                className="px-4 py-2 bg-slate-950 hover:bg-slate-800 text-slate-300 text-xs font-bold rounded-xl border border-slate-800 transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={executeDeletePlan}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-black rounded-xl shadow-lg shadow-rose-600/20 transition cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 size={15} />
                <span>Sí, Eliminar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOM VACIAR LIENZO MODAL (Iframe safe) */}
      {showClearCanvasModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-amber-400">
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl">
                <RotateCcw size={24} />
              </div>
              <div>
                <h3 className="text-lg font-black text-white">¿Vaciar Lienzo de Entrenamiento?</h3>
                <p className="text-xs text-slate-400 mt-0.5">Se eliminarán todos los bloques colocados en el lienzo actual.</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowClearCanvasModal(false)}
                className="px-4 py-2 bg-slate-950 hover:bg-slate-800 text-slate-300 text-xs font-bold rounded-xl border border-slate-800 transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={executeClearCanvas}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black rounded-xl shadow-lg shadow-amber-500/20 transition cursor-pointer flex items-center gap-1.5"
              >
                <RotateCcw size={15} />
                <span>Sí, Vaciar</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
