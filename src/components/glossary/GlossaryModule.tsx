import React, { useState } from 'react';
import { GlossaryItem, Category, StudentProfile, UserRole } from '../../types';
import {
  BookOpen,
  Search,
  Plus,
  Tag,
  Layers,
  Sparkles,
  Edit2,
  Trash2,
  X,
  Check,
  ExternalLink,
  BookMarked,
  Filter,
  HelpCircle,
} from 'lucide-react';

interface GlossaryModuleProps {
  glossaryItems: GlossaryItem[];
  categories: Category[];
  activeStudent?: StudentProfile;
  currentRole: UserRole;
  onSaveGlossaryItem: (item: GlossaryItem) => void;
  onDeleteGlossaryItem: (itemId: string) => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const GlossaryModule: React.FC<GlossaryModuleProps> = ({
  glossaryItems,
  categories,
  activeStudent,
  currentRole,
  onSaveGlossaryItem,
  onDeleteGlossaryItem,
  onShowToast,
}) => {
  const isCoach = currentRole === 'head_coach' || currentRole === 'assistant_coach';

  // Student's assigned workshops
  const studentWorkshopIds = activeStudent
    ? activeStudent.tallerIds || activeStudent.talleresAsignados || [activeStudent.categoryId]
    : [];

  // Active filter states
  const [selectedWorkshopFilter, setSelectedWorkshopFilter] = useState<string>('my_all');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<'all' | 'técnico' | 'lingo'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<GlossaryItem | null>(null);
  const [formTerm, setFormTerm] = useState('');
  const [formDefinition, setFormDefinition] = useState('');
  const [formCategoryType, setFormCategoryType] = useState<'técnico' | 'lingo'>('técnico');
  const [formTallerDestino, setFormTallerDestino] = useState<string[]>(['all']);
  const [formExampleUrl, setFormExampleUrl] = useState('');
  const [formTags, setFormTags] = useState('');

  // Filter terms logic
  const filteredTerms = glossaryItems.filter((item) => {
    // 1. Text search
    const matchesSearch =
      item.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.definition.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.tags && item.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase())));

    if (!matchesSearch) return false;

    // 2. Type filter (técnico vs lingo)
    if (selectedTypeFilter !== 'all' && item.categoryType !== selectedTypeFilter) {
      return false;
    }

    // 3. Workshop scope filter
    if (!isCoach) {
      // Student mode:
      if (selectedWorkshopFilter === 'my_all') {
        // Show terms assigned to ANY of student's workshops OR assigned to 'all'
        const matchesStudentWorkshops =
          item.tallerDestino.includes('all') ||
          item.tallerDestino.some((id) => studentWorkshopIds.includes(id));
        return matchesStudentWorkshops;
      } else {
        // Specific workshop selected
        return (
          item.tallerDestino.includes('all') ||
          item.tallerDestino.includes(selectedWorkshopFilter)
        );
      }
    } else {
      // Coach mode:
      if (selectedWorkshopFilter === 'my_all' || selectedWorkshopFilter === 'all_workshops') {
        return true;
      }
      return (
        item.tallerDestino.includes('all') ||
        item.tallerDestino.includes(selectedWorkshopFilter)
      );
    }
  });

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormTerm('');
    setFormDefinition('');
    setFormCategoryType('técnico');
    setFormTallerDestino(['all']);
    setFormExampleUrl('');
    setFormTags('Fundamentos, Táctica');
    setShowModal(true);
  };

  const handleOpenEditModal = (item: GlossaryItem) => {
    setEditingItem(item);
    setFormTerm(item.term);
    setFormDefinition(item.definition);
    setFormCategoryType(item.categoryType);
    setFormTallerDestino(item.tallerDestino || ['all']);
    setFormExampleUrl(item.exampleUrl || '');
    setFormTags((item.tags || []).join(', '));
    setShowModal(true);
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTerm.trim() || !formDefinition.trim()) {
      onShowToast('El término y la definición son obligatorios', 'error');
      return;
    }

    const newItem: GlossaryItem = {
      id: editingItem ? editingItem.id : 'glo-' + Date.now(),
      term: formTerm.trim(),
      definition: formDefinition.trim(),
      categoryType: formCategoryType,
      tallerDestino: formTallerDestino.length > 0 ? formTallerDestino : ['all'],
      exampleUrl: formExampleUrl.trim() || undefined,
      tags: formTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      author: editingItem ? editingItem.author : isCoach ? 'Entrenador' : 'Staff Táctico',
      createdAt: editingItem ? editingItem.createdAt : new Date().toISOString().split('T')[0],
    };

    onSaveGlossaryItem(newItem);
    setShowModal(false);
    onShowToast(
      editingItem
        ? `Concepto "${newItem.term}" actualizado`
        : `Concepto "${newItem.term}" creado exitosamente`,
      'success'
    );
  };

  // Helper to map workshop IDs to readable names
  const getWorkshopNames = (destArray: string[]) => {
    if (destArray.includes('all')) return ['Todos los talleres'];
    return destArray.map((id) => {
      const cat = categories.find((c) => c.id === id);
      return cat ? cat.name : id;
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <BookMarked className="text-amber-500" size={26} />
              <h1 className="text-2xl font-black text-white tracking-tight">
                Glosario & Jerga del Club
              </h1>
              <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs px-2.5 py-0.5 rounded-full font-bold">
                {glossaryItems.length} Conceptos
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Diccionario interactivo de conceptos técnicos, coberturas defensivas y lingo del equipo
              segmentado dinámicamente por taller o categoría.
            </p>
          </div>

          {isCoach && (
            <button
              onClick={handleOpenAddModal}
              className="px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-amber-600/20 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus size={16} />
              <span>Añadir Concepto</span>
            </button>
          )}
        </div>
      </div>

      {/* STUDENT WORKSHOP PILL SELECTOR (MULTICATEGORÍA) */}
      {!isCoach && activeStudent && studentWorkshopIds.length > 0 && (
        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-black text-amber-400">
              <Sparkles size={15} />
              <span>TUS TALLERES ASIGNADOS ({studentWorkshopIds.length})</span>
            </div>
            <span className="text-[11px] text-slate-400">
              Filtra los términos específicos de cada taller
            </span>
          </div>

          {/* Pill Selector Buttons */}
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
      {isCoach && (
        <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
            <Filter size={15} className="text-amber-500" />
            <span>Ver Conceptos por Taller / Categoría:</span>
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

      {/* SEARCH AND TYPE FILTER BAR */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
        {/* Search Input */}
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar concepto, jugada o tag..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.value || e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        {/* Type Toggle Tabs: Todos / Técnico / Lingo */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          <button
            onClick={() => setSelectedTypeFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              selectedTypeFilter === 'all'
                ? 'bg-amber-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Todos
          </button>
          <button
            onClick={() => setSelectedTypeFilter('técnico')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              selectedTypeFilter === 'técnico'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Conceptos Técnicos
          </button>
          <button
            onClick={() => setSelectedTypeFilter('lingo')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              selectedTypeFilter === 'lingo'
                ? 'bg-amber-500 text-slate-950 font-black'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Lingo / Jerga
          </button>
        </div>
      </div>

      {/* GLOSSARY CARDS GRID */}
      {filteredTerms.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
          <HelpCircle size={36} className="mx-auto text-amber-500/60" />
          <h3 className="text-base font-bold text-white">No se encontraron conceptos</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Prueba ajustando el término de búsqueda o cambiando el filtro de talleres asignados.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTerms.map((item) => {
            const workshopNames = getWorkshopNames(item.tallerDestino);
            return (
              <div
                key={item.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-amber-500/40 transition-all shadow-xl flex flex-col justify-between group relative"
              >
                <div className="space-y-3">
                  {/* Top Badges */}
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider ${
                        item.categoryType === 'técnico'
                          ? 'bg-indigo-950 text-indigo-300 border border-indigo-800'
                          : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                      }`}
                    >
                      {item.categoryType === 'técnico' ? 'Técnico / Táctico' : 'Lingo / Jerga'}
                    </span>

                    {/* Actions for Coach */}
                    {isCoach && (
                      <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition">
                        <button
                          onClick={() => handleOpenEditModal(item)}
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition"
                          title="Editar término"
                        >
                          <Edit2 size={12} />
                        </button>
                        <button
                          onClick={() => {
                            if (
                              confirm(`¿Deseas eliminar el concepto "${item.term}" del glosario?`)
                            ) {
                              onDeleteGlossaryItem(item.id);
                              onShowToast('Concepto eliminado', 'info');
                            }
                          }}
                          className="p-1.5 bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 rounded-lg transition"
                          title="Eliminar término"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Term Title */}
                  <h3 className="text-lg font-black text-white group-hover:text-amber-400 transition">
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

      {/* CREATE / EDIT GLOSSARY MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="text-amber-500" size={20} />
                <h3 className="text-base font-extrabold text-white">
                  {editingItem ? 'Editar Concepto de Glosario' : 'Añadir Nuevo Concepto'}
                </h3>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-lg"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="p-6 space-y-4">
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
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                      formCategoryType === 'técnico'
                        ? 'bg-indigo-600 border-indigo-500 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    Concepto Técnico
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormCategoryType('lingo')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                      formCategoryType === 'lingo'
                        ? 'bg-amber-500 border-amber-400 text-slate-950 font-black'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    Lingo / Jerga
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
                              setFormTallerDestino(
                                formTallerDestino.filter((id) => id !== cat.id)
                              );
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
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-amber-600/20"
                >
                  {editingItem ? 'Guardar Cambios' : 'Crear Concepto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
