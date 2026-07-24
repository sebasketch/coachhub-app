import React, { useState } from 'react';
import {
  Play,
  PlayCategory,
  PlayFrame,
  GlossaryItem,
  Category,
  StudentProfile,
  UserRole,
} from '../../types';
import { CourtCanvas } from './CourtCanvas';
import {
  Plus,
  Search,
  BookOpen,
  Eye,
  Edit3,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Layers,
  BookMarked,
  ExternalLink,
  Filter,
  X,
  HelpCircle,
} from 'lucide-react';

interface PlaybookModuleProps {
  plays: Play[];
  glossaryItems?: GlossaryItem[];
  categories?: Category[];
  activeStudent?: StudentProfile;
  currentRole: UserRole;
  onSavePlay: (play: Play) => void;
  onTogglePublish: (playId: string) => void;
  onDeletePlay: (playId: string) => void;
  onIncrementViews: (playId: string) => void;
  onSaveGlossaryItem?: (item: GlossaryItem) => void;
  onDeleteGlossaryItem?: (itemId: string) => void;
  onShowToast?: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const PlaybookModule: React.FC<PlaybookModuleProps> = ({
  plays,
  glossaryItems = [],
  categories = [],
  activeStudent,
  currentRole,
  onSavePlay,
  onTogglePublish,
  onDeletePlay,
  onIncrementViews,
  onSaveGlossaryItem,
  onDeleteGlossaryItem,
  onShowToast,
}) => {
  const triggerToast = (msg: string, type?: 'success' | 'info' | 'error') => {
    if (onShowToast) onShowToast(msg, type);
  };
  const isCoach =
    currentRole === 'head_coach' ||
    currentRole === 'assistant_coach' ||
    (currentRole as string) === 'coach';

  // Student's assigned workshops
  const studentWorkshopIds = activeStudent
    ? activeStudent.tallerIds || activeStudent.talleresAsignados || [activeStudent.categoryId]
    : [];

  // Active filter states
  const [selectedWorkshopFilter, setSelectedWorkshopFilter] = useState<string>('my_all');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state for plays
  const [editingPlay, setEditingPlay] = useState<Play | null>(null);
  const [viewingPlay, setViewingPlay] = useState<Play | null>(null);
  const [activeFrameIndex, setActiveFrameIndex] = useState<number>(0);

  // Modals state for glossary
  const [showGlossaryModal, setShowGlossaryModal] = useState(false);
  const [editingGlossaryItem, setEditingGlossaryItem] = useState<GlossaryItem | null>(null);
  const [formTerm, setFormTerm] = useState('');
  const [formDefinition, setFormDefinition] = useState('');
  const [formCategoryType, setFormCategoryType] = useState<'técnico' | 'lingo'>('técnico');
  const [formTallerDestino, setFormTallerDestino] = useState<string[]>(['all']);
  const [formExampleUrl, setFormExampleUrl] = useState('');
  const [formTags, setFormTags] = useState('');

  // Filter Bar Pills Options (Simplified: Todos, Jugadas, Conceptos)
  const filterPills = [
    { id: 'Todos', label: 'Todos' },
    { id: 'Jugadas', label: 'Jugadas' },
    { id: 'Conceptos', label: 'Conceptos' },
  ];

  // 1. FILTER PLAYS
  const filteredPlays = plays.filter((play) => {
    // If user explicitly selected 'Conceptos', hide plays
    if (selectedCategory === 'Conceptos') {
      return false;
    }

    const matchesCategory =
      selectedCategory === 'Todos' ||
      selectedCategory === 'Jugadas' ||
      play.category === selectedCategory;

    const matchesSearch =
      play.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      play.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      play.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
      play.description.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  // 2. FILTER GLOSSARY ITEMS
  const filteredGlossaryItems = glossaryItems.filter((item) => {
    // If user explicitly selected 'Jugadas', hide glossary items
    if (selectedCategory === 'Jugadas') {
      return false;
    }

    // Category Type Filter
    if (selectedCategory === 'técnico' && item.categoryType !== 'técnico') return false;
    if (selectedCategory === 'lingo' && item.categoryType !== 'lingo') return false;

    // Search Query
    const matchesSearch =
      item.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.definition.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.categoryType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.tags && item.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())));

    if (!matchesSearch) return false;

    // Workshop scope filter
    if (!isCoach) {
      if (selectedWorkshopFilter === 'my_all') {
        return (
          item.tallerDestino.includes('all') ||
          item.tallerDestino.some((id) => studentWorkshopIds.includes(id))
        );
      } else {
        return (
          item.tallerDestino.includes('all') ||
          item.tallerDestino.includes(selectedWorkshopFilter)
        );
      }
    } else {
      if (selectedWorkshopFilter === 'my_all') return true;
      return (
        item.tallerDestino.includes('all') ||
        item.tallerDestino.includes(selectedWorkshopFilter)
      );
    }
  });

  // Create new play template
  const handleCreateNewPlay = () => {
    const newPlay: Play = {
      id: 'play-' + Date.now(),
      title: 'Nueva Jugada Táctica',
      category: 'Ataque',
      tags: ['Set Play', 'Transición'],
      courtType: 'half',
      description: 'Descripción de los objetivos tácticos de esta jugada.',
      notes: 'Notas de ejecución para el staff.',
      author: 'Coach',
      isPublished: true,
      viewsCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      frames: [
        {
          id: 'f1-' + Date.now(),
          stepNumber: 1,
          title: 'Secuencia 1: Posicionamiento Inicial',
          description: 'Alineación inicial y primer pase.',
          tokens: [
            { id: 't1', label: '1', type: 'offense', x: 50, y: 82 },
            { id: 't4', label: '4', type: 'offense', x: 38, y: 48 },
            { id: 't5', label: '5', type: 'offense', x: 62, y: 48 },
            { id: 't2', label: '2', type: 'offense', x: 15, y: 82 },
            { id: 't3', label: '3', type: 'offense', x: 85, y: 82 },
            { id: 'tx1', label: 'X1', type: 'defense', x: 50, y: 74 },
            { id: 'tx4', label: 'X4', type: 'defense', x: 38, y: 42 },
            { id: 'tx5', label: 'X5', type: 'defense', x: 62, y: 42 },
            { id: 'tx2', label: 'X2', type: 'defense', x: 18, y: 78 },
            { id: 'tx3', label: 'X3', type: 'defense', x: 82, y: 78 },
            { id: 'tb', label: 'Ball', type: 'ball', x: 50, y: 86 },
          ],
          paths: [],
          annotations: [],
        },
      ],
    };
    setEditingPlay(newPlay);
  };

  const handleOpenPlay = (play: Play) => {
    setViewingPlay(play);
    setActiveFrameIndex(0);
    onIncrementViews(play.id);
  };

  // Glossary Add / Edit handlers
  const handleOpenAddGlossary = () => {
    setEditingGlossaryItem(null);
    setFormTerm('');
    setFormDefinition('');
    setFormCategoryType('técnico');
    setFormTallerDestino(['all']);
    setFormExampleUrl('');
    setFormTags('Fundamentos, Táctica');
    setShowGlossaryModal(true);
  };

  const handleOpenEditGlossary = (item: GlossaryItem) => {
    setEditingGlossaryItem(item);
    setFormTerm(item.term);
    setFormDefinition(item.definition);
    setFormCategoryType(item.categoryType);
    setFormTallerDestino(item.tallerDestino || ['all']);
    setFormExampleUrl(item.exampleUrl || '');
    setFormTags((item.tags || []).join(', '));
    setShowGlossaryModal(true);
  };

  const handleSaveGlossary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTerm.trim() || !formDefinition.trim()) {
      triggerToast('El término y la definición son obligatorios', 'error');
      return;
    }

    const newItem: GlossaryItem = {
      id: editingGlossaryItem ? editingGlossaryItem.id : 'glo-' + Date.now(),
      term: formTerm.trim(),
      definition: formDefinition.trim(),
      categoryType: formCategoryType,
      tallerDestino: formTallerDestino.length > 0 ? formTallerDestino : ['all'],
      exampleUrl: formExampleUrl.trim() || undefined,
      tags: formTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      author: editingGlossaryItem ? editingGlossaryItem.author : 'Entrenador',
      createdAt: editingGlossaryItem
        ? editingGlossaryItem.createdAt
        : new Date().toISOString().split('T')[0],
    };

    if (onSaveGlossaryItem) {
      onSaveGlossaryItem(newItem);
    }
    setShowGlossaryModal(false);
    triggerToast(
      editingGlossaryItem
        ? `Concepto "${newItem.term}" actualizado`
        : `Concepto "${newItem.term}" creado exitosamente`,
      'success'
    );
  };

  // Frame manipulation in play editor
  const handleAddFrame = () => {
    if (!editingPlay) return;
    const lastFrame = editingPlay.frames[editingPlay.frames.length - 1];
    const newFrame: PlayFrame = {
      id: 'f-' + Date.now(),
      stepNumber: editingPlay.frames.length + 1,
      title: `Secuencia ${editingPlay.frames.length + 1}`,
      description: 'Siguiente fase de la jugada.',
      tokens: JSON.parse(JSON.stringify(lastFrame ? lastFrame.tokens : [])),
      paths: [],
      annotations: [],
    };
    setEditingPlay({
      ...editingPlay,
      frames: [...editingPlay.frames, newFrame],
    });
    setActiveFrameIndex(editingPlay.frames.length);
  };

  const handleDeleteFrame = (index: number) => {
    if (!editingPlay || editingPlay.frames.length <= 1) return;
    const updated = editingPlay.frames.filter((_, i) => i !== index);
    setEditingPlay({ ...editingPlay, frames: updated });
    setActiveFrameIndex(Math.max(0, index - 1));
  };

  // Helper to map workshop IDs to names
  const getWorkshopNames = (destArray: string[]) => {
    if (destArray.includes('all')) return ['Todos los talleres'];
    return destArray.map((id) => {
      const cat = categories.find((c) => c.id === id);
      return cat ? cat.name : id;
    });
  };

  const totalResults = filteredPlays.length + filteredGlossaryItems.length;

  return (
    <div className="space-y-6">
      {/* TOP HEADER CONTROLS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-amber-500 font-extrabold text-xs uppercase tracking-wider mb-1">
            <BookOpen size={18} />
            <span>Centro Táctico Integrado</span>
            <span className="bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[10px] px-2 py-0.5 rounded-full font-extrabold ml-1">
              {totalResults} Elementos
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Playbook Digital & Glosario
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            Lienzo interactivo de pizarras tácticas, terminología técnica y lingo del equipo
            sincronizado dinámicamente con tus talleres asignados.
          </p>
        </div>

        {isCoach && (
          <div className="flex flex-wrap items-center gap-2 relative z-10">
            <button
              onClick={handleCreateNewPlay}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold text-xs shadow-lg shadow-amber-600/20 transition-all cursor-pointer"
            >
              <Plus size={16} />
              <span>+ Crear Jugada</span>
            </button>
            <button
              onClick={handleOpenAddGlossary}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-amber-400 border border-amber-500/30 rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              <BookMarked size={16} />
              <span>+ Nuevo Concepto</span>
            </button>
          </div>
        )}
      </div>

      {/* COMPONENTE DE FILTRO DE TALLERES SUPERIOR (TUS TALLERES ASIGNADOS) */}
      {!isCoach && activeStudent && studentWorkshopIds.length > 0 && (
        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-black text-amber-400">
              <Sparkles size={15} />
              <span>TUS TALLERES ASIGNADOS ({studentWorkshopIds.length})</span>
            </div>
            <span className="text-[11px] text-slate-400">
              Filtra la pizarra táctica y los conceptos de cada taller
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setSelectedWorkshopFilter('my_all')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition flex items-center gap-2 cursor-pointer ${
                selectedWorkshopFilter === 'my_all'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <Layers size={14} />
              <span>Todos mis talleres</span>
            </button>

            {studentWorkshopIds.map((wId) => {
              const cat = categories.find((c) => c.id === wId);
              const isSelected = selectedWorkshopFilter === wId;
              return (
                <button
                  key={wId}
                  onClick={() => setSelectedWorkshopFilter(wId)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                    isSelected
                      ? 'bg-amber-600 text-white border border-amber-400/40 shadow-md'
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <span>{cat ? cat.name : wId}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* COACH WORKSHOP FILTER SELECTOR */}
      {isCoach && categories.length > 0 && (
        <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
            <Filter size={15} className="text-amber-500" />
            <span>Filtrar Contenido por Taller / Categoría:</span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar">
            <button
              onClick={() => setSelectedWorkshopFilter('my_all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                selectedWorkshopFilter === 'my_all'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              Todos los talleres
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedWorkshopFilter(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                  selectedWorkshopFilter === cat.id
                    ? 'bg-amber-600 text-white shadow-md'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* INTEGRATED FILTERS BAR (Pills + Search) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
        {/* Toggle options: Todos | Jugadas | Conceptos */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 shrink-0">
          {filterPills.map((pill) => {
            const isSelected = selectedCategory === pill.id;
            return (
              <button
                key={pill.id}
                onClick={() => setSelectedCategory(pill.id)}
                className={`px-4 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72 shrink-0">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar jugada, concepto o tag..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs font-medium text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition"
          />
        </div>
      </div>

      {/* UNIFIED FEED (HYBRID GRID) */}
      {totalResults === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
          <HelpCircle size={40} className="mx-auto text-amber-500/60" />
          <h3 className="text-lg font-bold text-slate-300">
            No se encontraron elementos tácticos
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Prueba ajustando los filtros de búsqueda o el taller seleccionado arriba.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* RENDER PLAYS */}
          {filteredPlays.map((play) => (
            <div
              key={play.id}
              className="group bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-2xl p-4 flex flex-col justify-between transition-all shadow-xl hover:shadow-amber-500/5 relative"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-slate-800 text-amber-400 border border-amber-500/20 flex items-center gap-1">
                    <BookOpen size={10} />
                    <span>{play.category}</span>
                  </span>

                  <div className="flex items-center gap-2">
                    {isCoach && (
                      <button
                        onClick={() => onTogglePublish(play.id)}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                          play.isPublished
                            ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800/60'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}
                        title="Cambiar visibilidad para los jugadores"
                      >
                        {play.isPublished ? 'Publicado' : 'Borrador'}
                      </button>
                    )}
                    <span className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Eye size={12} />
                      {play.viewsCount}
                    </span>
                  </div>
                </div>

                {/* Court Thumbnail Preview */}
                <div
                  onClick={() => handleOpenPlay(play)}
                  className="cursor-pointer my-2 rounded-xl overflow-hidden border border-slate-800 bg-slate-950 p-1 group-hover:border-amber-500/30 transition-all"
                >
                  <CourtCanvas
                    frame={play.frames[0]}
                    courtType={play.courtType}
                    onUpdateFrame={() => {}}
                    readOnly={true}
                  />
                </div>

                <h3
                  onClick={() => handleOpenPlay(play)}
                  className="font-extrabold text-lg text-white hover:text-amber-400 cursor-pointer transition line-clamp-1"
                >
                  {play.title}
                </h3>
                <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                  {play.description}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {play.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] font-medium text-slate-400 bg-slate-950 px-2 py-0.5 rounded-md border border-slate-800"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between border-t border-slate-800/80 pt-3 mt-4">
                <span className="text-[11px] text-slate-500 font-semibold">
                  {play.frames.length} {play.frames.length === 1 ? 'paso' : 'pasos'}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleOpenPlay(play)}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1 transition cursor-pointer"
                  >
                    <Eye size={14} />
                    <span>Ver Pizarra</span>
                  </button>

                  {isCoach && (
                    <>
                      <button
                        onClick={() => {
                          setEditingPlay(play);
                          setActiveFrameIndex(0);
                        }}
                        className="p-2 rounded-lg bg-slate-800 hover:bg-amber-600/20 text-slate-300 hover:text-amber-400 transition cursor-pointer"
                        title="Editar jugada"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        onClick={() => onDeletePlay(play.id)}
                        className="p-2 rounded-lg bg-slate-800 hover:bg-red-950/40 text-slate-400 hover:text-red-400 transition cursor-pointer"
                        title="Eliminar jugada"
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* RENDER GLOSSARY ITEMS */}
          {filteredGlossaryItems.map((item) => {
            const workshopNames = getWorkshopNames(item.tallerDestino);
            return (
              <div
                key={item.id}
                className="group bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-2xl p-5 flex flex-col justify-between transition-all shadow-xl hover:shadow-amber-500/5 relative"
              >
                <div className="space-y-3">
                  {/* Top Badges */}
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 ${
                        item.categoryType === 'técnico'
                          ? 'bg-indigo-950 text-indigo-300 border border-indigo-800'
                          : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                      }`}
                    >
                      <BookMarked size={12} />
                      <span>
                        {item.categoryType === 'técnico' ? '📚 Concepto Técnico' : '💬 Lingo / Jerga'}
                      </span>
                    </span>

                    {/* Actions for Coach */}
                    {isCoach && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEditGlossary(item)}
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition cursor-pointer"
                          title="Editar concepto"
                        >
                          <Edit3 size={12} />
                        </button>
                        {onDeleteGlossaryItem && (
                          <button
                            onClick={() => {
                              if (
                                confirm(
                                  `¿Deseas eliminar el concepto "${item.term}" del glosario?`
                                )
                              ) {
                                onDeleteGlossaryItem(item.id);
                                triggerToast('Concepto eliminado', 'info');
                              }
                            }}
                            className="p-1.5 bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 rounded-lg transition cursor-pointer"
                            title="Eliminar concepto"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Term Title */}
                  <h3 className="text-xl font-black text-white group-hover:text-amber-400 transition">
                    {item.term}
                  </h3>

                  {/* Definition */}
                  <p className="text-xs text-slate-300 leading-relaxed">{item.definition}</p>

                  {/* External Example Link */}
                  {item.exampleUrl && (
                    <a
                      href={item.exampleUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-400 hover:underline pt-1"
                    >
                      <ExternalLink size={12} />
                      <span>Ver demostración o video</span>
                    </a>
                  )}
                </div>

                {/* Footer Meta & Target Workshops */}
                <div className="pt-4 mt-4 border-t border-slate-800/80 space-y-2">
                  {/* Workshop Tags */}
                  <div className="flex flex-wrap gap-1">
                    {workshopNames.map((wName, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 bg-slate-950 text-slate-400 border border-slate-800 rounded font-medium text-[10px] flex items-center gap-1"
                      >
                        <Layers size={10} className="text-amber-500" />
                        <span>{wName}</span>
                      </span>
                    ))}
                  </div>

                  {/* Tags */}
                  {item.tags && item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {item.tags.map((t, idx) => (
                        <span key={idx} className="text-[10px] text-amber-500/80 font-bold">
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW PLAY PRESENTATION MODAL */}
      {viewingPlay && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-4xl p-6 shadow-2xl relative space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    {viewingPlay.category}
                  </span>
                  <span className="text-xs text-slate-500">
                    Por {viewingPlay.author} • {viewingPlay.frames.length} Secuencias
                  </span>
                </div>
                <h2 className="text-2xl font-black text-white">{viewingPlay.title}</h2>
              </div>

              <button
                onClick={() => setViewingPlay(null)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
              >
                ✕ Cerrar
              </button>
            </div>

            {/* Frame Viewer */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              <div className="lg:col-span-2 space-y-3">
                <CourtCanvas
                  frame={viewingPlay.frames[activeFrameIndex] || viewingPlay.frames[0]}
                  courtType={viewingPlay.courtType}
                  onUpdateFrame={() => {}}
                  readOnly={true}
                />

                {/* Sequence Steps Controls */}
                <div className="flex items-center justify-between bg-slate-950 p-3 rounded-2xl border border-slate-800">
                  <button
                    disabled={activeFrameIndex === 0}
                    onClick={() => setActiveFrameIndex((prev) => Math.max(0, prev - 1))}
                    className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <div className="flex items-center gap-1.5">
                    {viewingPlay.frames.map((f, idx) => (
                      <button
                        key={f.id}
                        onClick={() => setActiveFrameIndex(idx)}
                        className={`w-8 h-8 rounded-xl font-bold text-xs flex items-center justify-center transition cursor-pointer ${
                          activeFrameIndex === idx
                            ? 'bg-amber-600 text-white shadow-md'
                            : 'bg-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    ))}
                  </div>

                  <button
                    disabled={activeFrameIndex === viewingPlay.frames.length - 1}
                    onClick={() =>
                      setActiveFrameIndex((prev) =>
                        Math.min(viewingPlay.frames.length - 1, prev + 1)
                      )
                    }
                    className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>

              {/* Step Description & Staff Notes */}
              <div className="space-y-4">
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                  <h4 className="text-xs uppercase font-extrabold text-amber-500 tracking-wider mb-1">
                    Paso {activeFrameIndex + 1}:{' '}
                    {viewingPlay.frames[activeFrameIndex]?.title || 'Secuencia'}
                  </h4>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {viewingPlay.frames[activeFrameIndex]?.description ||
                      'Sin instrucciones específicas.'}
                  </p>
                </div>

                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                  <h4 className="text-xs uppercase font-extrabold text-slate-400 tracking-wider mb-1">
                    Notas Generales de Ejecución
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed italic">
                    "{viewingPlay.notes}"
                  </p>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5">
                  {viewingPlay.tags.map((t) => (
                    <span
                      key={t}
                      className="text-xs font-semibold bg-slate-800 text-amber-400 px-2.5 py-1 rounded-lg"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDIT PLAY MODAL */}
      {editingPlay && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-5xl p-6 shadow-2xl relative space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h2 className="text-xl font-extrabold text-white">Editor de Jugadas Tácticas</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    onSavePlay(editingPlay);
                    setEditingPlay(null);
                  }}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-amber-600/30 cursor-pointer"
                >
                  Guardar Jugada
                </button>
                <button
                  onClick={() => setEditingPlay(null)}
                  className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>

            {/* Play Form Details */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">
                  Nombre de la Jugada
                </label>
                <input
                  type="text"
                  value={editingPlay.title}
                  onChange={(e) => setEditingPlay({ ...editingPlay, title: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white font-semibold focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">
                  Categoría
                </label>
                <select
                  value={editingPlay.category}
                  onChange={(e) =>
                    setEditingPlay({
                      ...editingPlay,
                      category: e.target.value as PlayCategory,
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white font-semibold focus:outline-none focus:border-amber-500 cursor-pointer"
                >
                  <option value="Ataque">Ataque</option>
                  <option value="Defensa">Defensa</option>
                  <option value="Transición">Transición</option>
                  <option value="ABP (Saques)">ABP (Saques)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">
                  Etiquetas (separadas por coma)
                </label>
                <input
                  type="text"
                  value={editingPlay.tags.join(', ')}
                  onChange={(e) =>
                    setEditingPlay({
                      ...editingPlay,
                      tags: e.target.value.split(',').map((s) => s.trim()),
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white font-semibold focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Description & Staff Notes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">
                  Descripción Corta
                </label>
                <input
                  type="text"
                  value={editingPlay.description}
                  onChange={(e) => setEditingPlay({ ...editingPlay, description: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase mb-1 block">
                  Notas de Ejecución / Staff
                </label>
                <input
                  type="text"
                  value={editingPlay.notes}
                  onChange={(e) => setEditingPlay({ ...editingPlay, notes: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Interactive Canvas Editor */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-sm text-slate-300 uppercase tracking-wider">
                  Lienzo de Dibujo — Secuencia {activeFrameIndex + 1} de {editingPlay.frames.length}
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleAddFrame}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs rounded-lg transition cursor-pointer"
                  >
                    <Plus size={14} />
                    <span>Añadir Secuencia</span>
                  </button>
                  {editingPlay.frames.length > 1 && (
                    <button
                      onClick={() => handleDeleteFrame(activeFrameIndex)}
                      className="p-1.5 bg-red-950/40 text-red-400 hover:bg-red-900 rounded-lg text-xs cursor-pointer"
                      title="Eliminar este paso"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>

              {/* Step Title & Details Input */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-950 p-3 rounded-2xl border border-slate-800">
                <input
                  type="text"
                  value={editingPlay.frames[activeFrameIndex]?.title || ''}
                  onChange={(e) => {
                    const updatedFrames = [...editingPlay.frames];
                    updatedFrames[activeFrameIndex] = {
                      ...updatedFrames[activeFrameIndex],
                      title: e.target.value,
                    };
                    setEditingPlay({ ...editingPlay, frames: updatedFrames });
                  }}
                  placeholder="Título de la secuencia (ej. Pase inicial)..."
                  className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500 font-bold"
                />
                <input
                  type="text"
                  value={editingPlay.frames[activeFrameIndex]?.description || ''}
                  onChange={(e) => {
                    const updatedFrames = [...editingPlay.frames];
                    updatedFrames[activeFrameIndex] = {
                      ...updatedFrames[activeFrameIndex],
                      description: e.target.value,
                    };
                    setEditingPlay({ ...editingPlay, frames: updatedFrames });
                  }}
                  placeholder="Instrucciones para este paso..."
                  className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Canvas Component */}
              <CourtCanvas
                frame={editingPlay.frames[activeFrameIndex]}
                courtType={editingPlay.courtType}
                onUpdateFrame={(updatedFrame) => {
                  const updatedFrames = [...editingPlay.frames];
                  updatedFrames[activeFrameIndex] = updatedFrame;
                  setEditingPlay({ ...editingPlay, frames: updatedFrames });
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* CREATE / EDIT GLOSSARY MODAL */}
      {showGlossaryModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookMarked className="text-amber-500" size={20} />
                <h3 className="text-base font-extrabold text-white">
                  {editingGlossaryItem ? 'Editar Concepto de Glosario' : 'Añadir Nuevo Concepto'}
                </h3>
              </div>
              <button
                onClick={() => setShowGlossaryModal(false)}
                className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-lg cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveGlossary} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Nombre del Término / Concepto *
                </label>
                <input
                  type="text"
                  required
                  placeholder="ej. Horns Flare, Drop Defense, Tortuga"
                  value={formTerm}
                  onChange={(e) => setFormTerm(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Tipo de Concepto *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormCategoryType('técnico')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      formCategoryType === 'técnico'
                        ? 'bg-indigo-600 border-indigo-500 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    📚 Concepto Técnico
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormCategoryType('lingo')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      formCategoryType === 'lingo'
                        ? 'bg-amber-500 border-amber-400 text-slate-950 font-black'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    💬 Lingo / Jerga
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Definición Explicativa *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Describe detalladamente el concepto técnico o término del vestuario..."
                  value={formDefinition}
                  onChange={(e) => setFormDefinition(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Dynamic Workshops selector */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Talleres / Categorías Destino
                </label>
                <p className="text-[10px] text-slate-400 mb-2">
                  Selecciona a qué talleres aplica este término
                </p>
                <div className="space-y-1.5 max-h-36 overflow-y-auto custom-scrollbar p-2 bg-slate-950 rounded-xl border border-slate-800">
                  <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formTallerDestino.includes('all')}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFormTallerDestino(['all']);
                        } else {
                          setFormTallerDestino([]);
                        }
                      }}
                      className="accent-amber-500 rounded"
                    />
                    <span className="font-bold text-amber-400">Todos los talleres (Global)</span>
                  </label>

                  {categories.map((cat) => {
                    const isChecked = formTallerDestino.includes(cat.id);
                    return (
                      <label
                        key={cat.id}
                        className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer pl-2"
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              const filtered = formTallerDestino.filter((id) => id !== 'all');
                              setFormTallerDestino([...filtered, cat.id]);
                            } else {
                              setFormTallerDestino(formTallerDestino.filter((id) => id !== cat.id));
                            }
                          }}
                          className="accent-amber-500 rounded"
                        />
                        <span>{cat.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  URL Video o Demostración (Opcional)
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={formExampleUrl}
                  onChange={(e) => setFormExampleUrl(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Etiquetas / Tags (separadas por coma)
                </label>
                <input
                  type="text"
                  placeholder="Ataque, Transición, Pick & Roll"
                  value={formTags}
                  onChange={(e) => setFormTags(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowGlossaryModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-amber-600/20 cursor-pointer"
                >
                  {editingGlossaryItem ? 'Guardar Cambios' : 'Crear Concepto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
