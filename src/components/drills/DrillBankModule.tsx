import React, { useState } from 'react';
import { Drill, DrillCategory, DrillMaterial, DrillEnfoque, UserRole, PlayFrame } from '../../types';
import { CourtCanvas } from '../playbook/CourtCanvas';
import { ConfirmModal } from '../ui/ConfirmModal';
import {
  Layers,
  Search,
  Plus,
  Clock,
  Users,
  Youtube,
  Trash2,
  Edit,
  X,
  Target,
  Dumbbell,
  Check,
  Filter,
  PenTool,
  Image as ImageIcon,
  Sparkles,
  Layout,
  Play,
  CheckCircle2,
  FileText,
} from 'lucide-react';

interface DrillBankModuleProps {
  drills: Drill[];
  currentRole: UserRole;
  onSaveDrill: (drill: Drill) => void;
  onDeleteDrill: (drillId: string) => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const DRILL_CATEGORIES: DrillCategory[] = [
  'Calentamiento',
  'Juegos Reducidos',
  'Técnica',
];

export const DRILL_MATERIALS: DrillMaterial[] = [
  'Balón de Tennis',
  '2 Balones',
  'Luces',
  'Conos',
  'Banda de Resistencia',
  'Silla',
  'Palo',
];

export const DRILL_ENFOQUES: DrillEnfoque[] = [
  'Lanzamiento',
  'Finalización',
  'Dribbling',
  'Defensa',
  'Atleticismo',
  'Pase',
];

export const ENFOQUE_EMOJIS: Record<string, string> = {
  'Lanzamiento': '🔫',
  'Finalización': '🏁',
  'Dribbling': '⚡',
  'Defensa': '🛡️',
  'Atleticismo': '🏃',
  'Pase': '🎯',
};

export const getDrillEmoji = (drill?: Partial<Drill> | null): string => {
  if (!drill) return '🏀';
  if (drill.enfoques && drill.enfoques.length > 0) {
    for (const enf of drill.enfoques) {
      if (ENFOQUE_EMOJIS[enf]) {
        return ENFOQUE_EMOJIS[enf];
      }
    }
  }
  return '🏀';
};

export const getDrillTitleWithEmoji = (drill?: { title?: string; enfoques?: string[] } | null): string => {
  if (!drill || !drill.title) return '';
  const emoji = getDrillEmoji(drill as Partial<Drill>);
  const hasEmojiAtStart = /^\p{Extended_Pictographic}/u.test(drill.title.trim());
  if (hasEmojiAtStart) {
    return drill.title;
  }
  return `${emoji} ${drill.title}`;
};

export const DrillBankModule: React.FC<DrillBankModuleProps> = ({
  drills,
  currentRole,
  onSaveDrill,
  onDeleteDrill,
  onShowToast,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedMaterial, setSelectedMaterial] = useState<string>('all');
  const [selectedEnfoque, setSelectedEnfoque] = useState<string>('all');
  const [activeVideoDrill, setActiveVideoDrill] = useState<Drill | null>(null);

  // Drill Detail & Whiteboard Drawer/Modal State
  const [viewingDrill, setViewingDrill] = useState<Drill | null>(null);
  const [showWhiteboard, setShowWhiteboard] = useState<boolean>(false);
  const [courtType, setCourtType] = useState<'half' | 'full' | 'key'>('half');
  const [whiteboardFrame, setWhiteboardFrame] = useState<PlayFrame>({
    id: 'drill-wb-frame',
    stepNumber: 1,
    title: 'Esquema del Ejercicio',
    description: '',
    tokens: [
      { id: 't1', label: '1', type: 'offense', x: 50, y: 82 },
      { id: 't2', label: '2', type: 'offense', x: 20, y: 75 },
      { id: 't3', label: '3', type: 'offense', x: 80, y: 75 },
      { id: 'tx1', label: 'X1', type: 'defense', x: 50, y: 70 },
      { id: 'tb', label: 'Ball', type: 'ball', x: 50, y: 86 },
    ],
    paths: [],
    annotations: [],
  });

  // Drill Create/Edit Modal State
  const [deletingDrill, setDeletingDrill] = useState<Drill | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingDrill, setEditingDrill] = useState<Partial<Drill>>({
    title: '',
    category: 'Técnica',
    durationMinutes: 15,
    minPlayers: 4,
    tags: ['Baloncesto'],
    description: '',
    objectives: ['Mejorar ejecución', 'Coordinación'],
    materials: ['Conos'],
    enfoques: ['Dribbling'],
    videoUrl: '',
  });

  const canEdit = currentRole === 'head_coach' || currentRole === 'assistant_coach';

  const filteredDrills = drills.filter((d) => {
    const matchesSearch =
      d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (d.description && d.description.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCat = selectedCategory === 'all' || d.category === selectedCategory;

    const matchesMaterial =
      selectedMaterial === 'all' ||
      (d.materials && d.materials.includes(selectedMaterial));

    const matchesEnfoque =
      selectedEnfoque === 'all' ||
      (d.enfoques && d.enfoques.includes(selectedEnfoque as DrillEnfoque));

    return matchesSearch && matchesCat && matchesMaterial && matchesEnfoque;
  });

  const handleOpenDrillDetail = (drill: Drill) => {
    setViewingDrill(drill);
    setShowWhiteboard(false);
    setWhiteboardFrame({
      id: 'drill-wb-' + drill.id,
      stepNumber: 1,
      title: drill.title,
      description: drill.description || '',
      tokens: [
        { id: 't1', label: '1', type: 'offense', x: 50, y: 82 },
        { id: 't2', label: '2', type: 'offense', x: 20, y: 75 },
        { id: 't3', label: '3', type: 'offense', x: 80, y: 75 },
        { id: 'tx1', label: 'X1', type: 'defense', x: 50, y: 70 },
        { id: 'tb', label: 'Ball', type: 'ball', x: 50, y: 86 },
      ],
      paths: [],
      annotations: [],
    });
  };

  const saveWhiteboardAsImage = () => {
    if (!viewingDrill) return;
    const svgEl = document.querySelector<SVGSVGElement>('#drill-court-canvas-svg');
    if (!svgEl) {
      onShowToast('Abre la pizarra táctica para capturar la imagen', 'error');
      return;
    }

    try {
      const svgData = new XMLSerializer().serializeToString(svgEl);
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);

      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const width = svgEl.clientWidth || 800;
        const height = svgEl.clientHeight || 550;
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#0b121e';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
        }
        const pngUrl = canvas.toDataURL('image/png');
        URL.revokeObjectURL(url);

        const updatedDrill: Drill = {
          ...viewingDrill,
          imageUrl: pngUrl,
        };
        setViewingDrill(updatedDrill);
        onSaveDrill(updatedDrill);
        onShowToast('¡Esquema de la pizarra guardado como imagen del drill!', 'success');
      };
      img.src = url;
    } catch (err) {
      console.error('Error saving whiteboard image:', err);
      onShowToast('No se pudo convertir la pizarra a imagen', 'error');
    }
  };

  const handleToggleMaterial = (mat: string) => {
    const current = editingDrill.materials || [];
    if (current.includes(mat)) {
      setEditingDrill({ ...editingDrill, materials: current.filter((m) => m !== mat) });
    } else {
      setEditingDrill({ ...editingDrill, materials: [...current, mat] });
    }
  };

  const handleToggleEnfoque = (enf: DrillEnfoque) => {
    const current = editingDrill.enfoques || [];
    if (current.includes(enf)) {
      setEditingDrill({ ...editingDrill, enfoques: current.filter((e) => e !== enf) });
    } else {
      setEditingDrill({ ...editingDrill, enfoques: [...current, enf] });
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDrill.title) return;

    // Helper extract youtube ID
    let youtubeId = editingDrill.youtubeId;
    if (editingDrill.videoUrl) {
      const match = editingDrill.videoUrl.match(/(?:v=|\/embed\/|\/watch\?v=|\/)([\w-]{11})/);
      if (match) {
        youtubeId = match[1];
      }
    }

    const savedDrill: Drill = {
      id: editingDrill.id || 'drill-' + Date.now(),
      title: editingDrill.title,
      category: (editingDrill.category as DrillCategory) || 'Técnica',
      materials: editingDrill.materials || ['Conos'],
      enfoques: editingDrill.enfoques || ['Dribbling'],
      durationMinutes: Number(editingDrill.durationMinutes) || 15,
      minPlayers: Number(editingDrill.minPlayers) || 2,
      tags: Array.isArray(editingDrill.tags)
        ? editingDrill.tags
        : typeof editingDrill.tags === 'string'
        ? (editingDrill.tags as string).split(',').map((t: string) => t.trim())
        : ['Baloncesto'],
      description: editingDrill.description || '',
      objectives: Array.isArray(editingDrill.objectives)
        ? editingDrill.objectives.map((o) => o.trim()).filter(Boolean)
        : typeof editingDrill.objectives === 'string'
        ? (editingDrill.objectives as string).split('\n').map((o: string) => o.trim()).filter(Boolean)
        : ['Mejorar técnica'],
      videoUrl: editingDrill.videoUrl,
      youtubeId: youtubeId || 'dQw4w9WgXcQ',
      imageUrl: editingDrill.imageUrl,
      createdBy: 'Entrenador',
    };

    onSaveDrill(savedDrill);
    setShowModal(false);
    onShowToast(`Ejercicio "${savedDrill.title}" guardado en el Drill Bank`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* Module Title Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="text-amber-500" size={24} />
            <h1 className="text-xl font-extrabold text-white tracking-tight">Almacén Global de Drills</h1>
            <span className="text-xs bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-0.5 rounded-full font-bold">
              {drills.length} Drills
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Biblioteca reutilizable de ejercicios con materiales específicos, enfoques técnicos y tutoriales.
          </p>
        </div>

        {canEdit && (
          <button
            onClick={() => {
              setEditingDrill({
                title: '',
                category: 'Técnica',
                durationMinutes: 15,
                minPlayers: 4,
                tags: ['Baloncesto'],
                description: '',
                objectives: ['Técnica individual'],
                materials: ['Conos'],
                enfoques: ['Dribbling'],
                videoUrl: '',
              });
              setShowModal(true);
            }}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-amber-600/20 transition cursor-pointer"
          >
            <Plus size={16} />
            <span>Nuevo Ejercicio</span>
          </button>
        )}
      </div>

      {/* Search & Multi-Filter Toolbar */}
      <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 shadow-lg space-y-3">
        {/* Row 1: Search & Categories */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="relative w-full md:w-80">
            <Search size={16} className="absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por nombre, tag o descripción..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
              Categoría:
            </span>
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              Todas
            </button>
            {DRILL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-amber-600 text-white shadow-md'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Row 2: Materiales & Enfoque Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-800/80">
          {/* Materiales Filter */}
          <div className="flex items-center gap-2 overflow-x-auto">
            <div className="flex items-center gap-1 text-[10px] font-black text-amber-400 uppercase tracking-wider shrink-0">
              <Dumbbell size={13} />
              <span>Materiales:</span>
            </div>
            <select
              value={selectedMaterial}
              onChange={(e) => setSelectedMaterial(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-white font-bold text-xs rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-amber-500 cursor-pointer w-full md:w-auto"
            >
              <option value="all">Todos los Materiales</option>
              {DRILL_MATERIALS.map((mat) => (
                <option key={mat} value={mat}>
                  {mat}
                </option>
              ))}
            </select>
          </div>

          {/* Enfoque Filter */}
          <div className="flex items-center gap-2 overflow-x-auto">
            <div className="flex items-center gap-1 text-[10px] font-black text-amber-400 uppercase tracking-wider shrink-0">
              <Target size={13} />
              <span>Enfoque:</span>
            </div>
            <select
              value={selectedEnfoque}
              onChange={(e) => setSelectedEnfoque(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-white font-bold text-xs rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-amber-500 cursor-pointer w-full md:w-auto"
            >
              <option value="all">Todos los Enfoques</option>
              {DRILL_ENFOQUES.map((enf) => (
                <option key={enf} value={enf}>
                  {ENFOQUE_EMOJIS[enf] || '🏀'} {enf}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Drills Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredDrills.length === 0 ? (
          <div className="col-span-full py-12 text-center bg-slate-900 border border-slate-800 rounded-2xl">
            <p className="text-slate-400 text-sm font-medium">No se encontraron drills con los filtros seleccionados.</p>
          </div>
        ) : (
          filteredDrills.map((drill) => (
            <div
              key={drill.id}
              onClick={() => handleOpenDrillDetail(drill)}
              className="bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-2xl p-5 shadow-xl flex flex-col justify-between transition group cursor-pointer hover:shadow-2xl hover:shadow-amber-500/5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="px-2.5 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 font-black text-[10px] rounded-lg uppercase">
                    {drill.category}
                  </span>

                  {/* Enfoque chips */}
                  {drill.enfoques && drill.enfoques.length > 0 && (
                    <div className="flex items-center gap-1 flex-wrap">
                      {drill.enfoques.map((e, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 bg-sky-500/10 text-sky-400 border border-sky-500/20 text-[10px] font-bold rounded flex items-center gap-1"
                        >
                          <span>{ENFOQUE_EMOJIS[e] || '🏀'}</span>
                          <span>{e}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Cover Image Preview if provided */}
                {drill.imageUrl && (
                  <div className="w-full h-36 rounded-xl overflow-hidden bg-slate-950 border border-slate-800 relative group-hover:border-amber-500/40 transition">
                    <img
                      src={drill.imageUrl}
                      alt={drill.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}

                <h3 className="text-base font-extrabold text-white group-hover:text-amber-400 transition">
                  {getDrillTitleWithEmoji(drill)}
                </h3>

                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {drill.description}
                </p>

                {/* Materiales Badges */}
                {drill.materials && drill.materials.length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap pt-1">
                    <span className="text-[10px] font-extrabold text-slate-500 flex items-center gap-1">
                      <Dumbbell size={11} className="text-amber-500" />
                      Materiales:
                    </span>
                    {drill.materials.map((m, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold rounded-lg"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                )}

                {/* Metrics */}
                <div className="flex items-center gap-4 text-xs font-bold text-slate-300 pt-1">
                  <span className="flex items-center gap-1">
                    <Clock size={14} className="text-amber-500" />
                    <span>{drill.durationMinutes} min</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Users size={14} className="text-amber-500" />
                    <span>Min. {drill.minPlayers} jug.</span>
                  </span>
                </div>

                {/* Objectives */}
                {drill.objectives && drill.objectives.length > 0 && (
                  <div className="pt-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      OBJETIVOS:
                    </span>
                    <ul className="text-xs text-slate-300 space-y-0.5">
                      {drill.objectives.slice(0, 2).map((obj, idx) => (
                        <li key={idx} className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                          <span className="truncate">{obj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Card Footer Actions */}
              <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-between">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveVideoDrill(drill);
                  }}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 hover:border-slate-600 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-sm"
                >
                  <Youtube size={15} className="text-red-500 shrink-0" />
                  <span>Ver Video</span>
                </button>

                {canEdit && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingDrill(drill);
                        setShowModal(true);
                      }}
                      className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded-lg transition cursor-pointer"
                      title="Editar ejercicio"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeletingDrill(drill);
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-950/60 rounded-lg transition cursor-pointer group"
                      title="Eliminar ejercicio"
                    >
                      <Trash2 size={14} className="group-hover:text-rose-400 transition" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* CONFIRMATION MODAL FOR DELETING DRILL */}
      <ConfirmModal
        isOpen={!!deletingDrill}
        title="Eliminar Ejercicio del Almacén"
        message={`¿Estás seguro de que deseas eliminar "${deletingDrill?.title}"? Esta acción removerá el ejercicio del almacén.`}
        confirmText="Eliminar Ejercicio"
        onConfirm={() => {
          if (deletingDrill) {
            onDeleteDrill(deletingDrill.id);
            if (viewingDrill?.id === deletingDrill.id) {
              setViewingDrill(null);
            }
            onShowToast(`Ejercicio "${deletingDrill.title}" eliminado correctamente`, 'info');
            setDeletingDrill(null);
          }
        }}
        onClose={() => setDeletingDrill(null)}
      />

      {/* DRILL FULL DETAIL & WHITEBOARD MODAL */}
      {viewingDrill && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-4xl w-full p-5 sm:p-6 shadow-2xl space-y-5 my-6 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="px-2.5 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 font-black text-xs rounded-lg uppercase">
                    {viewingDrill.category}
                  </span>
                  {viewingDrill.enfoques?.map((e, i) => (
                    <span key={i} className="px-2 py-0.5 bg-sky-500/10 text-sky-400 border border-sky-500/20 text-xs font-bold rounded flex items-center gap-1">
                      <span>{ENFOQUE_EMOJIS[e] || '🏀'}</span>
                      <span>{e}</span>
                    </span>
                  ))}
                  <span className="text-xs text-slate-400 font-bold flex items-center gap-1">
                    <Clock size={13} className="text-amber-500" />
                    {viewingDrill.durationMinutes} min
                  </span>
                  <span className="text-xs text-slate-400 font-bold flex items-center gap-1">
                    <Users size={13} className="text-amber-500" />
                    Min. {viewingDrill.minPlayers} jug.
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white">{getDrillTitleWithEmoji(viewingDrill)}</h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {canEdit && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDrill(viewingDrill);
                        setViewingDrill(null);
                        setShowModal(true);
                      }}
                      className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <Edit size={14} />
                      <span className="hidden sm:inline">Editar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingDrill(viewingDrill)}
                      className="p-2 bg-rose-950/60 hover:bg-rose-900 text-rose-400 border border-rose-800/80 rounded-xl transition cursor-pointer"
                      title="Eliminar ejercicio"
                    >
                      <Trash2 size={16} />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setViewingDrill(null)}
                  className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-xl transition cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* View Mode Toggle Switch */}
            <div className="flex items-center justify-between gap-3 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
              <div className="flex items-center gap-1 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setShowWhiteboard(false)}
                  className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-extrabold transition cursor-pointer flex items-center justify-center gap-2 ${
                    !showWhiteboard
                      ? 'bg-amber-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <FileText size={15} />
                  <span>Ficha del Drill & Video</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowWhiteboard(true)}
                  className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-extrabold transition cursor-pointer flex items-center justify-center gap-2 ${
                    showWhiteboard
                      ? 'bg-amber-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <PenTool size={15} />
                  <span>Pizarra Táctica (Whiteboard)</span>
                </button>
              </div>

              {showWhiteboard && (
                <button
                  type="button"
                  onClick={saveWhiteboardAsImage}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-600/20 transition flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Sparkles size={14} />
                  <span>Guardar Esquema como Imagen</span>
                </button>
              )}
            </div>

            {/* TAB CONTENT 1: DRILL DETAILS & VIDEO */}
            {!showWhiteboard ? (
              <div className="space-y-5">
                {/* Image Cover / Diagram preview */}
                {viewingDrill.imageUrl && (
                  <div className="w-full max-h-72 rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 relative group">
                    <img
                      src={viewingDrill.imageUrl}
                      alt={viewingDrill.title}
                      className="w-full h-full object-contain bg-slate-950"
                    />
                    <div className="absolute bottom-3 right-3 bg-slate-950/90 backdrop-blur border border-slate-800 px-3 py-1 rounded-xl text-[11px] text-amber-400 font-bold flex items-center gap-1">
                      <ImageIcon size={13} />
                      <span>Diagrama / Imagen Adjunta</span>
                    </div>
                  </div>
                )}

                {/* Description & Objectives Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Objectives Card */}
                  <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2">
                    <span className="text-xs font-black text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Target size={15} />
                      <span>Objetivos del Ejercicio</span>
                    </span>
                    {viewingDrill.objectives && viewingDrill.objectives.length > 0 ? (
                      <ul className="space-y-1.5 pt-1">
                        {viewingDrill.objectives.map((obj, i) => (
                          <li key={i} className="text-xs text-slate-200 font-medium flex items-start gap-2">
                            <CheckCircle2 size={14} className="text-amber-500 shrink-0 mt-0.5" />
                            <span>{obj}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-slate-500 italic">No se indicaron objetivos específicos.</p>
                    )}
                  </div>

                  {/* Materials & Details Card */}
                  <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-3">
                    <div>
                      <span className="text-xs font-black text-amber-400 uppercase tracking-wider block mb-1">
                        Materiales Necesarios
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {viewingDrill.materials && viewingDrill.materials.length > 0 ? (
                          viewingDrill.materials.map((m, i) => (
                            <span
                              key={i}
                              className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold rounded-lg flex items-center gap-1"
                            >
                              <Dumbbell size={12} />
                              <span>{m}</span>
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-slate-500">Sin materiales específicos</span>
                        )}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-800/80">
                      <span className="text-xs font-black text-slate-400 uppercase tracking-wider block mb-1">
                        Descripción Corta & Ejecución
                      </span>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {viewingDrill.description || 'Sin descripción detallada.'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Video Tutorial Section */}
                {(viewingDrill.videoUrl || viewingDrill.youtubeId) && (
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-black text-white">
                      <Youtube size={18} className="text-red-500" />
                      <span>Video Tutorial Demonstrativo</span>
                    </div>
                    <div className="aspect-video w-full bg-black rounded-xl overflow-hidden border border-slate-800">
                      <iframe
                        className="w-full h-full"
                        src={`https://www.youtube.com/embed/${viewingDrill.youtubeId || 'dQw4w9WgXcQ'}`}
                        title={viewingDrill.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* TAB CONTENT 2: WHITEBOARD DRAWING CANVAS */
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 flex-wrap bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="flex items-center gap-2">
                    <PenTool size={16} className="text-amber-500" />
                    <span className="text-xs font-black text-white">Pizarra Táctica interactiva</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase mr-1">Cancha:</span>
                    {(['half', 'full', 'key'] as const).map((ct) => (
                      <button
                        key={ct}
                        type="button"
                        onClick={() => setCourtType(ct)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer capitalize ${
                          courtType === ct
                            ? 'bg-amber-600 text-white'
                            : 'bg-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {ct === 'half' ? 'Media Cancha' : ct === 'full' ? 'Entera' : 'Llave'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="w-full">
                  <CourtCanvas
                    frame={whiteboardFrame}
                    courtType={courtType}
                    onUpdateFrame={setWhiteboardFrame}
                    canvasId="drill-court-canvas-svg"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* YOUTUBE EMBED MODAL */}
      {activeVideoDrill && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-white">{activeVideoDrill.title}</h3>
                <span className="text-xs text-amber-400 font-bold">{activeVideoDrill.category}</span>
              </div>
              <button
                onClick={() => setActiveVideoDrill(null)}
                className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-xl transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Video Player Frame */}
            <div className="aspect-video w-full bg-black rounded-xl overflow-hidden border border-slate-800">
              <iframe
                className="w-full h-full"
                src={`https://www.youtube.com/embed/${activeVideoDrill.youtubeId || 'dQw4w9WgXcQ'}`}
                title={activeVideoDrill.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            <p className="text-xs text-slate-300">{activeVideoDrill.description}</p>
          </div>
        </div>
      )}

      {/* DRILL CREATE / EDIT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 my-8"
          >
            <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
              <Layers className="text-amber-500" size={20} />
              <span>{editingDrill.id ? 'Editar Ejercicio' : 'Nuevo Ejercicio'}</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Nombre del Drill:</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: 2v2 Closeout & Read"
                  value={editingDrill.title}
                  onChange={(e) => setEditingDrill({ ...editingDrill, title: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Categoría:</label>
                <select
                  value={editingDrill.category}
                  onChange={(e) =>
                    setEditingDrill({ ...editingDrill, category: e.target.value as DrillCategory })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                >
                  {DRILL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Materiales Selector */}
              <div>
                <label className="block text-slate-400 font-bold mb-1 flex items-center gap-1">
                  <Dumbbell size={13} className="text-amber-500" />
                  <span>Materiales requeridos:</span>
                </label>
                <div className="flex flex-wrap gap-1.5 p-2 bg-slate-950 border border-slate-800 rounded-xl">
                  {DRILL_MATERIALS.map((mat) => {
                    const selected = (editingDrill.materials || []).includes(mat);
                    return (
                      <button
                        type="button"
                        key={mat}
                        onClick={() => handleToggleMaterial(mat)}
                        className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition flex items-center gap-1 cursor-pointer ${
                          selected
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
                            : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                        }`}
                      >
                        {selected && <Check size={12} />}
                        <span>{mat}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Enfoque Selector */}
              <div>
                <label className="block text-slate-400 font-bold mb-1 flex items-center gap-1">
                  <Target size={13} className="text-amber-500" />
                  <span>Enfoque del ejercicio:</span>
                </label>
                <div className="flex flex-wrap gap-1.5 p-2 bg-slate-950 border border-slate-800 rounded-xl">
                  {DRILL_ENFOQUES.map((enf) => {
                    const selected = (editingDrill.enfoques || []).includes(enf);
                    return (
                      <button
                        type="button"
                        key={enf}
                        onClick={() => handleToggleEnfoque(enf)}
                        className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition flex items-center gap-1 cursor-pointer ${
                          selected
                            ? 'bg-sky-500/20 text-sky-400 border border-sky-500/50'
                            : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                        }`}
                      >
                        {selected && <Check size={12} />}
                        <span>{enf}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Duración (Minutos):</label>
                  <input
                    type="number"
                    value={editingDrill.durationMinutes}
                    onChange={(e) =>
                      setEditingDrill({ ...editingDrill, durationMinutes: Number(e.target.value) })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1">Mín. Jugadores:</label>
                  <input
                    type="number"
                    value={editingDrill.minPlayers}
                    onChange={(e) =>
                      setEditingDrill({ ...editingDrill, minPlayers: Number(e.target.value) })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Enlace Video YouTube:</label>
                <input
                  type="text"
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={editingDrill.videoUrl || ''}
                  onChange={(e) => setEditingDrill({ ...editingDrill, videoUrl: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">
                  Imagen de Cover (Link/URL de Internet):
                </label>
                <input
                  type="url"
                  placeholder="Ej: https://images.unsplash.com/photo-1546519638-68e109498ffc"
                  value={editingDrill.imageUrl || ''}
                  onChange={(e) => setEditingDrill({ ...editingDrill, imageUrl: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500 font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Descripción Corta:</label>
                <textarea
                  rows={2}
                  value={editingDrill.description}
                  onChange={(e) => setEditingDrill({ ...editingDrill, description: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1 flex items-center justify-between">
                  <span>Objetivos del Ejercicio (uno por línea):</span>
                  <span className="text-[10px] text-amber-500 font-normal">Soporta múltiples objetivos</span>
                </label>
                <textarea
                  rows={3}
                  placeholder="Ej: Trabajar la toma de decisiones en el closeout&#10;Perfeccionar la técnica del pase picado&#10;Mejorar comunicación en defensa hablada"
                  value={
                    Array.isArray(editingDrill.objectives)
                      ? editingDrill.objectives.join('\n')
                      : typeof editingDrill.objectives === 'string'
                      ? editingDrill.objectives
                      : ''
                  }
                  onChange={(e) =>
                    setEditingDrill({
                      ...editingDrill,
                      objectives: e.target.value.split('\n'),
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500 leading-relaxed font-medium"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-amber-600/20 cursor-pointer"
              >
                Guardar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

