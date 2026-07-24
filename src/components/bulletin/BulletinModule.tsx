import React, { useState } from 'react';
import { BlogArticle, Announcement, UserRole, Category, AnnouncementType } from '../../types';
import {
  Newspaper,
  Megaphone,
  Plus,
  Clock,
  BookOpen,
  AlertCircle,
  AlertTriangle,
  Calendar,
  X,
  FileText,
  MessageSquare,
  Trophy,
  MapPin,
  CheckSquare,
  Square,
  Sparkles,
  Users,
  Tag,
  Filter,
} from 'lucide-react';

interface BulletinModuleProps {
  blogs: BlogArticle[];
  announcements: Announcement[];
  activeCategory: Category;
  categories?: Category[];
  currentRole: UserRole;
  onSaveBlog: (blog: BlogArticle) => void;
  onSaveAnnouncement: (announcement: Announcement) => void;
  onDeleteAnnouncement: (announcementId: string) => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const BulletinModule: React.FC<BulletinModuleProps> = ({
  blogs,
  announcements,
  activeCategory,
  categories = [activeCategory],
  currentRole,
  onSaveBlog,
  onSaveAnnouncement,
  onDeleteAnnouncement,
  onShowToast,
}) => {
  const [activeTab, setActiveTab] = useState<'blogs' | 'announcements'>('announcements');
  const [selectedArticle, setSelectedArticle] = useState<BlogArticle | null>(null);

  // New Blog Modal
  const [showBlogModal, setShowBlogModal] = useState(false);
  const [newBlog, setNewBlog] = useState<Partial<BlogArticle>>({
    title: '',
    category: 'Nutrición',
    summary: '',
    content: '',
    imageUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&q=80&w=600',
    readTimeMinutes: 4,
  });

  // New Announcement Modal State
  const [showAnnounceModal, setShowAnnounceModal] = useState(false);
  const [newAnnounce, setNewAnnounce] = useState<{
    title: string;
    message: string;
    urgency: AnnouncementType;
    eventDate: string;
    eventTime: string;
    eventLocation: string;
    rivalName: string;
    targetCategoryIds: string[];
  }>({
    title: '',
    message: '',
    urgency: 'Anuncio General',
    eventDate: '',
    eventTime: '',
    eventLocation: '',
    rivalName: '',
    targetCategoryIds: [activeCategory.id],
  });

  const canEdit = currentRole === 'head_coach' || currentRole === 'assistant_coach';

  // Toggle category selection for segmentation
  const toggleCategoryTarget = (catId: string) => {
    if (catId === 'all') {
      if (newAnnounce.targetCategoryIds.includes('all')) {
        setNewAnnounce((prev) => ({ ...prev, targetCategoryIds: [activeCategory.id] }));
      } else {
        setNewAnnounce((prev) => ({ ...prev, targetCategoryIds: ['all'] }));
      }
      return;
    }

    setNewAnnounce((prev) => {
      let current = prev.targetCategoryIds.filter((id) => id !== 'all');
      if (current.includes(catId)) {
        current = current.filter((id) => id !== catId);
      } else {
        current.push(catId);
      }
      if (current.length === 0) {
        current = [activeCategory.id];
      }
      return { ...prev, targetCategoryIds: current };
    });
  };

  const handleCreateBlog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlog.title || !newBlog.content) return;

    const created: BlogArticle = {
      id: 'blog-' + Date.now(),
      title: newBlog.title,
      category: (newBlog.category as any) || 'Nutrición',
      summary: newBlog.summary || newBlog.content.slice(0, 100),
      content: newBlog.content,
      imageUrl: newBlog.imageUrl || 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&q=80&w=600',
      author: 'Coach Facundo',
      readTimeMinutes: Number(newBlog.readTimeMinutes) || 3,
      publishedAt: new Date().toISOString().split('T')[0],
    };

    onSaveBlog(created);
    setShowBlogModal(false);
    onShowToast(`Artículo "${created.title}" publicado`, 'success');
  };

  const handleCreateAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnnounce.title || !newAnnounce.message) return;

    // Resolve human-readable category names for target workshops
    let targetNames: string[] = [];
    if (newAnnounce.targetCategoryIds.includes('all')) {
      targetNames = ['Todos los Talleres (Público General)'];
    } else {
      targetNames = categories
        .filter((c) => newAnnounce.targetCategoryIds.includes(c.id))
        .map((c) => c.name);
    }

    const created: Announcement = {
      id: 'ann-' + Date.now(),
      teamId: announcements[0]?.teamId || 'team-panteras',
      categoryId: activeCategory.id,
      targetCategoryIds:
        newAnnounce.targetCategoryIds.length > 0 ? newAnnounce.targetCategoryIds : ['all'],
      targetCategoryNames: targetNames,
      title: newAnnounce.title,
      message: newAnnounce.message,
      urgency: newAnnounce.urgency,
      eventDate: newAnnounce.eventDate || undefined,
      eventTime: newAnnounce.eventTime || undefined,
      eventLocation: newAnnounce.eventLocation || undefined,
      rivalName: newAnnounce.rivalName || undefined,
      createdAt: new Date().toISOString(),
      author: 'Coach Facundo',
    };

    onSaveAnnouncement(created);
    setShowAnnounceModal(false);
    // Reset form
    setNewAnnounce({
      title: '',
      message: '',
      urgency: 'Anuncio General',
      eventDate: '',
      eventTime: '',
      eventLocation: '',
      rivalName: '',
      targetCategoryIds: [activeCategory.id],
    });
    onShowToast('Anuncio publicado exitosamente con segmentación', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Megaphone className="text-amber-500" size={24} />
            <h1 className="text-xl font-extrabold text-white tracking-tight">Comunicación & Contenido</h1>
            <span className="text-xs bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-0.5 rounded-full font-bold">
              {activeCategory.name}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Tablón de avisos para alumnos y blog informativo de nutrición, mentalidad y táctica.
          </p>
        </div>

        {canEdit && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAnnounceModal(true)}
              className="px-3.5 py-2 bg-amber-600 hover:bg-amber-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-amber-600/20 flex items-center gap-1.5 transition cursor-pointer"
            >
              <Megaphone size={14} />
              <span>Publicar Anuncio</span>
            </button>

            <button
              onClick={() => setShowBlogModal(true)}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-extrabold text-xs rounded-xl border border-slate-700 flex items-center gap-1.5 transition cursor-pointer"
            >
              <Plus size={14} />
              <span>Nuevo Artículo Blog</span>
            </button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800">
        <button
          onClick={() => setActiveTab('announcements')}
          className={`py-3 px-5 text-xs font-extrabold border-b-2 transition flex items-center gap-2 cursor-pointer ${
            activeTab === 'announcements'
              ? 'border-amber-500 text-amber-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Megaphone size={16} />
          <span>Tablón de Anuncios del Equipo ({announcements.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('blogs')}
          className={`py-3 px-5 text-xs font-extrabold border-b-2 transition flex items-center gap-2 cursor-pointer ${
            activeTab === 'blogs'
              ? 'border-amber-500 text-amber-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Newspaper size={16} />
          <span>Blogs Informativos ({blogs.length})</span>
        </button>
      </div>

      {/* TAB 1: TABLÓN DE ANUNCIOS */}
      {activeTab === 'announcements' && (
        <div className="space-y-4">
          {announcements.length === 0 ? (
            <div className="py-12 text-center bg-slate-900 border border-slate-800 rounded-2xl">
              <p className="text-slate-400 text-sm font-medium">No hay anuncios publicados para este equipo.</p>
            </div>
          ) : (
            announcements.map((a) => {
              const isUrgent = a.urgency === 'Alerta Urgente' || a.urgency === 'Urgente';
              const isGame = a.urgency === 'Próximo Partido' || a.urgency === 'Partido';
              const isEvent = a.urgency === 'Evento';

              return (
                <div
                  key={a.id}
                  className={`bg-slate-900 border rounded-2xl p-5 shadow-xl space-y-3.5 relative transition ${
                    isUrgent
                      ? 'border-rose-500/80 bg-rose-950/20 shadow-rose-950/40'
                      : isGame
                      ? 'border-amber-500/70 bg-slate-900 shadow-amber-950/20'
                      : isEvent
                      ? 'border-emerald-500/70 bg-slate-900 shadow-emerald-950/20'
                      : 'border-slate-800'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase flex items-center gap-1.5 ${
                          isUrgent
                            ? 'bg-rose-500 text-white shadow-md shadow-rose-500/30'
                            : isGame
                            ? 'bg-amber-500 text-slate-950 font-black'
                            : isEvent
                            ? 'bg-emerald-500 text-slate-950 font-black'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {isUrgent && <AlertTriangle size={12} className="animate-pulse" />}
                        {isGame && <Trophy size={12} />}
                        {isEvent && <Calendar size={12} />}
                        <span>{a.urgency}</span>
                      </span>

                      {/* Segmented Workshop Tags */}
                      {a.targetCategoryNames && a.targetCategoryNames.length > 0 && (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {a.targetCategoryNames.map((tag, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] font-extrabold bg-slate-950 text-slate-300 border border-slate-800 px-2 py-0.5 rounded-full flex items-center gap-1"
                            >
                              <Tag size={10} className="text-amber-400" />
                              <span>{tag}</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(a.createdAt).toLocaleDateString()} • {a.author}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-black text-white">{a.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed mt-1">{a.message}</p>
                  </div>

                  {/* Event or Match Info Box if present */}
                  {(a.eventDate || a.eventTime || a.eventLocation || a.rivalName) && (
                    <div className="bg-slate-950/90 border border-slate-800/80 rounded-xl p-3 flex flex-wrap items-center gap-4 text-xs font-mono">
                      {a.eventDate && (
                        <div className="flex items-center gap-1.5 text-amber-400 font-bold">
                          <Calendar size={14} />
                          <span>{a.eventDate}</span>
                        </div>
                      )}
                      {a.eventTime && (
                        <div className="flex items-center gap-1.5 text-slate-300">
                          <Clock size={14} className="text-sky-400" />
                          <span>{a.eventTime}</span>
                        </div>
                      )}
                      {a.eventLocation && (
                        <div className="flex items-center gap-1.5 text-slate-300">
                          <MapPin size={14} className="text-emerald-400" />
                          <span>{a.eventLocation}</span>
                        </div>
                      )}
                      {a.rivalName && (
                        <div className="flex items-center gap-1.5 text-rose-400 font-bold">
                          <Trophy size={14} />
                          <span>Rival: {a.rivalName}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {canEdit && (
                    <div className="flex justify-end pt-1">
                      <button
                        onClick={() => {
                          onDeleteAnnouncement(a.id);
                          onShowToast('Anuncio eliminado', 'info');
                        }}
                        className="text-[10px] text-slate-500 hover:text-rose-400 font-bold underline transition cursor-pointer"
                      >
                        Eliminar Anuncio
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: BLOGS INFORMATIVOS */}
      {activeTab === 'blogs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {blogs.map((b) => (
            <div
              key={b.id}
              onClick={() => setSelectedArticle(b)}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl overflow-hidden shadow-xl transition cursor-pointer group flex flex-col justify-between"
            >
              <div className="aspect-video w-full overflow-hidden relative">
                <img
                  src={b.imageUrl}
                  alt={b.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 bg-slate-950/80 backdrop-blur-md text-amber-400 text-[10px] font-black rounded-lg border border-slate-800">
                  {b.category}
                </span>
              </div>

              <div className="p-5 space-y-2 flex-1">
                <div className="flex items-center gap-3 text-[10px] font-bold text-slate-400">
                  <span>{b.publishedAt}</span>
                  <span>•</span>
                  <span>{b.readTimeMinutes} min de lectura</span>
                </div>

                <h3 className="text-base font-extrabold text-white group-hover:text-amber-400 transition">
                  {b.title}
                </h3>

                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{b.summary}</p>
              </div>

              <div className="px-5 pb-5 pt-2">
                <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
                  <span>Leer Artículo Completo</span>
                  <span>→</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FULL ARTICLE READER MODAL */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="px-2.5 py-1 bg-amber-500/10 text-amber-400 text-[10px] font-black rounded-lg">
                {selectedArticle.category}
              </span>
              <button
                onClick={() => setSelectedArticle(null)}
                className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-lg transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-extrabold text-white">{selectedArticle.title}</h2>
              <p className="text-xs text-slate-400">
                Publicado por {selectedArticle.author} • {selectedArticle.publishedAt}
              </p>
            </div>

            <img
              src={selectedArticle.imageUrl}
              alt={selectedArticle.title}
              className="w-full h-48 object-cover rounded-xl border border-slate-800"
            />

            <div className="text-xs text-slate-200 leading-relaxed whitespace-pre-line space-y-2">
              {selectedArticle.content}
            </div>
          </div>
        </div>
      )}

      {/* CREATE ANNOUNCEMENT MODAL */}
      {showAnnounceModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleCreateAnnouncement}
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 my-8"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <Megaphone className="text-amber-500" size={20} />
                <span>Publicar Anuncio / Evento Segmentado</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowAnnounceModal(false)}
                className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-xl transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* 1. TIPO DE PUBLICACIÓN (TOGGLE BUTTONS) */}
              <div>
                <label className="block text-slate-300 font-extrabold mb-1.5 uppercase tracking-wider text-[11px]">
                  Tipo de Publicación:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewAnnounce({ ...newAnnounce, urgency: 'Anuncio General' })}
                    className={`p-2.5 rounded-xl border font-bold flex items-center gap-2 justify-center transition cursor-pointer ${
                      newAnnounce.urgency === 'Anuncio General'
                        ? 'bg-sky-500/20 border-sky-500 text-sky-400 shadow-md shadow-sky-500/10'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Megaphone size={16} />
                    <span>Anuncio General</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewAnnounce({ ...newAnnounce, urgency: 'Alerta Urgente' })}
                    className={`p-2.5 rounded-xl border font-bold flex items-center gap-2 justify-center transition cursor-pointer ${
                      newAnnounce.urgency === 'Alerta Urgente'
                        ? 'bg-rose-500/20 border-rose-500 text-rose-400 shadow-md shadow-rose-500/10'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <AlertTriangle size={16} />
                    <span>Alerta Urgente</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewAnnounce({ ...newAnnounce, urgency: 'Próximo Partido' })}
                    className={`p-2.5 rounded-xl border font-bold flex items-center gap-2 justify-center transition cursor-pointer ${
                      newAnnounce.urgency === 'Próximo Partido'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-400 shadow-md shadow-amber-500/10'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Trophy size={16} />
                    <span>Próximo Partido</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewAnnounce({ ...newAnnounce, urgency: 'Evento' })}
                    className={`p-2.5 rounded-xl border font-bold flex items-center gap-2 justify-center transition cursor-pointer ${
                      newAnnounce.urgency === 'Evento'
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400 shadow-md shadow-emerald-500/10'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Sparkles size={16} />
                    <span>Evento / Clínica</span>
                  </button>
                </div>
              </div>

              {/* 2. SEGMENTACIÓN POR TALLER / CATEGORÍA (CHECKBOXES MULTI-SELECT) */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-slate-300 font-extrabold uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                    <Users size={14} className="text-amber-400" />
                    <span>Segmentar por Taller / Grupo:</span>
                  </label>
                  <span className="text-[10px] text-slate-500">¿Quién podrá ver esta publicación?</span>
                </div>

                <div className="space-y-1.5 pt-1">
                  {/* Option: Todos los talleres */}
                  <label
                    onClick={() => toggleCategoryTarget('all')}
                    className={`flex items-center gap-2.5 p-2 rounded-xl border cursor-pointer transition ${
                      newAnnounce.targetCategoryIds.includes('all')
                        ? 'bg-amber-500/10 border-amber-500/50 text-amber-300 font-bold'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:bg-slate-900'
                    }`}
                  >
                    {newAnnounce.targetCategoryIds.includes('all') ? (
                      <CheckSquare size={16} className="text-amber-400 shrink-0" />
                    ) : (
                      <Square size={16} className="text-slate-600 shrink-0" />
                    )}
                    <span>Todos los Talleres (Público General)</span>
                  </label>

                  {/* Individual Categories/Workshops */}
                  {categories.map((cat) => {
                    const isChecked =
                      !newAnnounce.targetCategoryIds.includes('all') &&
                      newAnnounce.targetCategoryIds.includes(cat.id);

                    return (
                      <label
                        key={cat.id}
                        onClick={() => toggleCategoryTarget(cat.id)}
                        className={`flex items-center gap-2.5 p-2 rounded-xl border cursor-pointer transition ${
                          isChecked
                            ? 'bg-amber-500/10 border-amber-500/50 text-amber-300 font-bold'
                            : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:bg-slate-900'
                        }`}
                      >
                        {isChecked ? (
                          <CheckSquare size={16} className="text-amber-400 shrink-0" />
                        ) : (
                          <Square size={16} className="text-slate-600 shrink-0" />
                        )}
                        <span>{cat.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* 3. TÍTULO */}
              <div>
                <label className="block text-slate-300 font-extrabold mb-1">Título de la Publicación:</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Clase Suspendida por Lluvia / Próximo Duelo"
                  value={newAnnounce.title}
                  onChange={(e) => setNewAnnounce({ ...newAnnounce, title: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500 font-bold"
                />
              </div>

              {/* 4. FECHA / HORA / UBICACIÓN (OPCIONAL/OBLIGATORIO) */}
              {(newAnnounce.urgency === 'Próximo Partido' ||
                newAnnounce.urgency === 'Evento' ||
                newAnnounce.urgency === 'Alerta Urgente') && (
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 space-y-3">
                  <span className="text-[11px] font-extrabold text-amber-400 uppercase tracking-wider block">
                    Detalles del Evento / Partido:
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-400 font-bold mb-1">Fecha del Evento:</label>
                      <input
                        type="date"
                        value={newAnnounce.eventDate}
                        onChange={(e) => setNewAnnounce({ ...newAnnounce, eventDate: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-bold mb-1">Hora:</label>
                      <input
                        type="text"
                        placeholder="Ej: 18:30 hrs"
                        value={newAnnounce.eventTime}
                        onChange={(e) => setNewAnnounce({ ...newAnnounce, eventTime: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-400 font-bold mb-1">Ubicación / Cancha:</label>
                      <input
                        type="text"
                        placeholder="Ej: Gimnasio Central — Cancha 1"
                        value={newAnnounce.eventLocation}
                        onChange={(e) => setNewAnnounce({ ...newAnnounce, eventLocation: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    {newAnnounce.urgency === 'Próximo Partido' && (
                      <div>
                        <label className="block text-slate-400 font-bold mb-1">Rival / Oponente:</label>
                        <input
                          type="text"
                          placeholder="Ej: Club Titanes"
                          value={newAnnounce.rivalName}
                          onChange={(e) => setNewAnnounce({ ...newAnnounce, rivalName: e.target.value })}
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2 text-white focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 5. MENSAJE */}
              <div>
                <label className="block text-slate-300 font-extrabold mb-1">Mensaje para Alumnos:</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Escribe la descripción detallada del anuncio o indicación oficial..."
                  value={newAnnounce.message}
                  onChange={(e) => setNewAnnounce({ ...newAnnounce, message: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500 leading-relaxed"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowAnnounceModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold cursor-pointer transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-black shadow-lg shadow-amber-600/20 cursor-pointer transition"
              >
                Publicar Anuncio Segmentado
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CREATE BLOG MODAL */}
      {showBlogModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateBlog}
            className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
              <Newspaper className="text-amber-500" size={20} />
              <span>Publicar Nuevo Artículo</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Título del Artículo:</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Preparación Física Pre-Partido"
                  value={newBlog.title}
                  onChange={(e) => setNewBlog({ ...newBlog, title: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Categoría:</label>
                <select
                  value={newBlog.category}
                  onChange={(e) => setNewBlog({ ...newBlog, category: e.target.value as any })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="Nutrición">Nutrición</option>
                  <option value="Mentalidad">Mentalidad</option>
                  <option value="Preparación Física">Preparación Física</option>
                  <option value="Táctica">Táctica</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Contenido Markdown:</label>
                <textarea
                  rows={5}
                  required
                  placeholder="Escribe el artículo..."
                  value={newBlog.content}
                  onChange={(e) => setNewBlog({ ...newBlog, content: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowBlogModal(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-amber-600/20 cursor-pointer"
              >
                Guardar Artículo
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
