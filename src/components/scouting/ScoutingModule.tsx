import React, { useState, useEffect } from 'react';
import {
  ScoutingReport,
  RivalCategoryReport,
  RivalPlayer,
  Play,
  UserRole,
  GameRecord,
} from '../../types';
import {
  FileSearch,
  Upload,
  Plus,
  Users,
  ShieldAlert,
  Flame,
  CheckCircle,
  Trash2,
  Edit3,
  ChevronRight,
  Sparkles,
  FileSpreadsheet,
  Target,
  Calendar,
  MapPin,
  Image as ImageIcon,
  ArrowLeft,
  X,
  Search,
  Check,
  Tag,
  Shield,
  Layers,
  Swords,
  Edit,
  Youtube,
} from 'lucide-react';

interface ScoutingModuleProps {
  scoutingReports: ScoutingReport[];
  plays: Play[];
  games?: GameRecord[];
  currentRole: UserRole;
  initialTargetRival?: string;
  initialTargetCategory?: string;
  onSaveReport: (report: ScoutingReport) => void;
  onTogglePublish: (reportId: string) => void;
  onDeleteReport: (reportId: string) => void;
  onLogView?: (reportId: string) => void;
  onOpenPlayById?: (playId: string) => void;
}

export const ScoutingModule: React.FC<ScoutingModuleProps> = ({
  scoutingReports,
  plays,
  games = [],
  currentRole,
  initialTargetRival,
  initialTargetCategory,
  onSaveReport,
  onTogglePublish,
  onDeleteReport,
  onLogView,
  onOpenPlayById,
}) => {
  // Coach Role Check Helper (Head Coach, Assistant Coach, or Coach string)
  const isCoach = currentRole === 'head_coach' || currentRole === 'assistant_coach' || (currentRole as string) === 'coach';

  // Navigation State: null = Level 1 (Teams Grid)
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTabLevel3, setActiveTabLevel3] = useState<'roster' | 'tactics' | 'playbook'>('roster');

  // Modals
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [csvText, setCsvText] = useState('');
  const [showAddTeamModal, setShowAddTeamModal] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamLogo, setNewTeamLogo] = useState('');
  const [newTeamLocation, setNewTeamLocation] = useState('');

  // Edit Club Modal
  const [editingClub, setEditingClub] = useState<ScoutingReport | null>(null);
  const [editClubName, setEditClubName] = useState('');
  const [editClubLocation, setEditClubLocation] = useState('');
  const [editClubLogo, setEditClubLogo] = useState('');

  // Edit Category Modal
  const [editingCategory, setEditingCategory] = useState<RivalCategoryReport | null>(null);
  const [editCategoryName, setEditCategoryName] = useState('');

  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const [showAddPlayerModal, setShowAddPlayerModal] = useState(false);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerNumber, setNewPlayerNumber] = useState<number>(7);
  const [newPlayerPosition, setNewPlayerPosition] = useState<'PG' | 'SG' | 'SF' | 'PF' | 'C'>('PG');
  const [newPlayerHeight, setNewPlayerHeight] = useState('1.80m');
  const [newPlayerPpg, setNewPlayerPpg] = useState<number>(10);
  const [newPlayerRpg, setNewPlayerRpg] = useState<number>(3);
  const [newPlayerApg, setNewPlayerApg] = useState<number>(2);
  const [newPlayerFgPct, setNewPlayerFgPct] = useState<number>(45);
  const [newPlayer3pPct, setNewPlayer3pPct] = useState<number>(35);
  const [newPlayerTendencies, setNewPlayerTendencies] = useState('');
  const [newPlayerKeyThreat, setNewPlayerKeyThreat] = useState(false);

  // Editing Tactical Notes
  const [showTacticsModal, setShowTacticsModal] = useState(false);
  const [editOffensiveKeys, setEditOffensiveKeys] = useState<string>('');
  const [editDefensiveKeys, setEditDefensiveKeys] = useState<string>('');
  const [editWeaknesses, setEditWeaknesses] = useState<string>('');

  // Handle deep-linking / initial target selection from Student Home "Analizar Rival"
  useEffect(() => {
    if (initialTargetRival && scoutingReports.length > 0) {
      const matchedReport = scoutingReports.find((r) =>
        r.rivalTeam.toLowerCase().includes(initialTargetRival.toLowerCase())
      ) || scoutingReports[0];

      if (matchedReport) {
        setSelectedTeamId(matchedReport.id);

        // Find matching category or default to first category
        const cats = getReportCategories(matchedReport);
        if (cats.length > 0) {
          const matchedCat = initialTargetCategory
            ? cats.find((c) => c.categoryName.toLowerCase().includes(initialTargetCategory.toLowerCase())) || cats[0]
            : cats[0];
          setSelectedCategoryId(matchedCat.id);
        }
      }
    }
  }, [initialTargetRival, initialTargetCategory, scoutingReports]);

  // Helper to extract categories from report (supporting both legacy & 3-level structure)
  function getReportCategories(report: ScoutingReport): RivalCategoryReport[] {
    if (report.categories && report.categories.length > 0) {
      return report.categories;
    }
    // Fallback if report uses legacy flat format
    return [
      {
        id: 'cat-default-' + report.id,
        categoryName: 'General / Sub-13 Competitivo',
        matchDate: report.matchDate,
        competition: report.competition,
        roster: report.roster || [],
        depthChart: report.depthChart,
        tacticalNotes: report.tacticalNotes || {
          offensiveKeys: ['Puntos clave de ataque'],
          defensiveKeys: ['Puntos clave defensivos'],
          weaknessesToExploit: ['Debilidades del rival'],
        },
        linkedPlayIds: report.linkedPlayIds || [],
      },
    ];
  }

  // Current Active Objects
  const activeTeam = scoutingReports.find((r) => r.id === selectedTeamId) || null;
  const activeCategories = activeTeam ? getReportCategories(activeTeam) : [];
  const activeCategory = activeCategories.find((c) => c.id === selectedCategoryId) || activeCategories[0] || null;

  // Handler to upload / replace team logo
  const handleUploadLogo = (report: ScoutingReport, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const logoDataUrl = reader.result as string;
        onSaveReport({
          ...report,
          logoUrl: logoDataUrl,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  // Handler to open Edit Club modal
  const handleOpenEditClub = (report: ScoutingReport, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEditingClub(report);
    setEditClubName(report.rivalTeam);
    setEditClubLocation(report.location || '');
    setEditClubLogo(report.logoUrl || '');
  };

  // Handler to save Club edits (Name, Location, Logo/Icon)
  const handleSaveClubChanges = () => {
    if (!editingClub || !editClubName.trim()) return;
    onSaveReport({
      ...editingClub,
      rivalTeam: editClubName.trim(),
      location: editClubLocation.trim() || 'Sede Principal',
      logoUrl: editClubLogo.trim(),
    });
    setEditingClub(null);
  };

  // Filter games against the active team
  const rivalGames = activeTeam
    ? games.filter(
        (g) =>
          g.rivalTeamName.toLowerCase().includes(activeTeam.rivalTeam.toLowerCase()) ||
          g.rivalTeamId === activeTeam.id
      )
    : [];

  // Handler to create a new Rival Team
  const handleCreateTeam = () => {
    if (!newTeamName.trim()) return;
    const newReport: ScoutingReport = {
      id: 'scout-' + Date.now(),
      rivalTeam: newTeamName.trim(),
      logoUrl: newTeamLogo.trim() || 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&q=80&w=200',
      location: newTeamLocation.trim() || 'Gimnasio Rival',
      isPublished: true,
      createdAt: new Date().toISOString(),
      categories: [
        {
          id: 'cat-' + Date.now(),
          categoryName: 'Sub-13 Competitivo',
          matchDate: new Date().toISOString().split('T')[0],
          competition: 'Liga Regional de Baloncesto',
          roster: [],
          tacticalNotes: {
            offensiveKeys: ['Registrar táctica ofensiva'],
            defensiveKeys: ['Registrar táctica defensiva'],
            weaknessesToExploit: ['Registrar debilidades'],
          },
          linkedPlayIds: [],
        },
      ],
    };
    onSaveReport(newReport);
    setNewTeamName('');
    setNewTeamLogo('');
    setNewTeamLocation('');
    setShowAddTeamModal(false);
    setSelectedTeamId(newReport.id);
  };

  // Handler to create a new Category under an existing Rival Team
  const handleAddCategory = () => {
    if (!activeTeam || !newCategoryName.trim()) return;
    const newCat: RivalCategoryReport = {
      id: 'cat-' + Date.now(),
      categoryName: newCategoryName.trim(),
      matchDate: new Date().toISOString().split('T')[0],
      competition: 'Liga Regional de Baloncesto',
      roster: [],
      tacticalNotes: {
        offensiveKeys: ['Puntos clave ofensivos'],
        defensiveKeys: ['Puntos clave defensivos'],
        weaknessesToExploit: ['Debilidades a explotar'],
      },
      linkedPlayIds: [],
    };

    const updatedCategories = [...activeCategories, newCat];
    onSaveReport({
      ...activeTeam,
      categories: updatedCategories,
    });

    setNewCategoryName('');
    setShowAddCategoryModal(false);
    setSelectedCategoryId(newCat.id);
  };

  // Handler to open Edit Category modal
  const handleOpenEditCategory = (cat: RivalCategoryReport, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEditingCategory(cat);
    setEditCategoryName(cat.categoryName);
  };

  // Handler to save Category Name changes
  const handleSaveCategoryName = () => {
    if (!activeTeam || !editingCategory || !editCategoryName.trim()) return;
    const updatedCategories = activeCategories.map((c) =>
      c.id === editingCategory.id ? { ...c, categoryName: editCategoryName.trim() } : c
    );
    onSaveReport({
      ...activeTeam,
      categories: updatedCategories,
    });
    setEditingCategory(null);
  };

  // Handler to delete Category
  const handleDeleteCategory = (categoryId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!activeTeam) return;
    const updatedCategories = activeCategories.filter((c) => c.id !== categoryId);
    onSaveReport({
      ...activeTeam,
      categories: updatedCategories,
    });
    if (selectedCategoryId === categoryId) {
      setSelectedCategoryId(null);
    }
  };

  // Handler to add player to current category
  const handleAddPlayer = () => {
    if (!activeTeam || !activeCategory || !newPlayerName.trim()) return;

    const newPlayer: RivalPlayer = {
      id: 'rp-' + Date.now(),
      name: newPlayerName.trim(),
      number: newPlayerNumber,
      position: newPlayerPosition,
      height: newPlayerHeight,
      ppg: newPlayerPpg,
      rpg: newPlayerRpg,
      apg: newPlayerApg,
      fgPct: newPlayerFgPct,
      threePct: newPlayer3pPct,
      tendencies: newPlayerTendencies.trim() || 'Jugador observado en scouting.',
      isKeyThreat: newPlayerKeyThreat,
      currentTeamName: `${activeTeam.rivalTeam} ${activeCategory.categoryName}`,
    };

    const updatedRoster = [...activeCategory.roster, newPlayer];
    const updatedCategory = { ...activeCategory, roster: updatedRoster };
    const updatedCategories = activeCategories.map((c) => (c.id === activeCategory.id ? updatedCategory : c));

    onSaveReport({
      ...activeTeam,
      categories: updatedCategories,
    });

    setNewPlayerName('');
    setNewPlayerTendencies('');
    setShowAddPlayerModal(false);
  };

  // Delete Player from current category
  const handleDeletePlayer = (playerId: string) => {
    if (!activeTeam || !activeCategory) return;
    const updatedRoster = activeCategory.roster.filter((p) => p.id !== playerId);
    const updatedCategory = { ...activeCategory, roster: updatedRoster };
    const updatedCategories = activeCategories.map((c) => (c.id === activeCategory.id ? updatedCategory : c));

    onSaveReport({
      ...activeTeam,
      categories: updatedCategories,
    });
  };

  // CSV Import Parser for current category
  const handleImportCsv = () => {
    if (!activeTeam || !activeCategory || !csvText.trim()) return;

    const lines = csvText.trim().split('\n');
    const newPlayers: RivalPlayer[] = [];

    lines.forEach((line, idx) => {
      if (idx === 0 && line.toLowerCase().includes('nombre')) return;
      const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
      if (cols.length >= 2) {
        newPlayers.push({
          id: 'rm-csv-' + Date.now() + '-' + idx,
          name: cols[0] || 'Jugador ' + idx,
          number: parseInt(cols[1]) || idx + 10,
          position: (['PG', 'SG', 'SF', 'PF', 'C'].includes(cols[2]?.toUpperCase())
            ? cols[2].toUpperCase()
            : 'PG') as any,
          height: cols[3] || '1.85m',
          ppg: parseFloat(cols[4]) || 10.0,
          rpg: parseFloat(cols[5]) || 3.0,
          apg: parseFloat(cols[6]) || 2.0,
          fgPct: parseFloat(cols[7]) || 45.0,
          threePct: parseFloat(cols[8]) || 35.0,
          tendencies: cols[9] || 'Importado por CSV.',
          isKeyThreat: parseFloat(cols[4]) > 12.0,
          currentTeamName: `${activeTeam.rivalTeam} ${activeCategory.categoryName}`,
        });
      }
    });

    if (newPlayers.length > 0) {
      const updatedRoster = [...activeCategory.roster, ...newPlayers];
      const updatedCategory = { ...activeCategory, roster: updatedRoster };
      const updatedCategories = activeCategories.map((c) => (c.id === activeCategory.id ? updatedCategory : c));

      onSaveReport({
        ...activeTeam,
        categories: updatedCategories,
      });

      setCsvText('');
      setShowCsvModal(false);
    }
  };

  // Save edited tactical notes
  const handleSaveTactics = () => {
    if (!activeTeam || !activeCategory) return;
    const updatedCategory: RivalCategoryReport = {
      ...activeCategory,
      tacticalNotes: {
        offensiveKeys: editOffensiveKeys.split('\n').filter((k) => k.trim() !== ''),
        defensiveKeys: editDefensiveKeys.split('\n').filter((k) => k.trim() !== ''),
        weaknessesToExploit: editWeaknesses.split('\n').filter((k) => k.trim() !== ''),
      },
    };
    const updatedCategories = activeCategories.map((c) => (c.id === activeCategory.id ? updatedCategory : c));

    onSaveReport({
      ...activeTeam,
      categories: updatedCategories,
    });
    setShowTacticsModal(false);
  };

  // Open Tactics edit modal with current notes
  const handleOpenTacticsModal = () => {
    if (!activeCategory) return;
    setEditOffensiveKeys(activeCategory.tacticalNotes.offensiveKeys.join('\n'));
    setEditDefensiveKeys(activeCategory.tacticalNotes.defensiveKeys.join('\n'));
    setEditWeaknesses(activeCategory.tacticalNotes.weaknessesToExploit.join('\n'));
    setShowTacticsModal(true);
  };

  // Filtered reports for Level 1 overview
  const filteredReports = scoutingReports.filter((r) =>
    r.rivalTeam.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* HEADER BANNER & BREADCRUMBS */}
      <div className="bg-slate-900 p-5 sm:p-6 rounded-3xl border border-slate-800 shadow-2xl space-y-4">
        {/* Breadcrumb Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 overflow-x-auto">
            <button
              onClick={() => {
                setSelectedTeamId(null);
                setSelectedCategoryId(null);
              }}
              className={`hover:text-amber-400 transition cursor-pointer flex items-center gap-1 shrink-0 ${
                !selectedTeamId ? 'text-amber-400 font-extrabold' : ''
              }`}
            >
              <FileSearch size={14} />
              <span>Equipos Rivales</span>
            </button>

            {activeTeam && (
              <>
                <ChevronRight size={14} className="text-slate-600 shrink-0" />
                <button
                  onClick={() => setSelectedCategoryId(null)}
                  className={`hover:text-amber-400 transition cursor-pointer shrink-0 ${
                    selectedTeamId && !selectedCategoryId ? 'text-amber-400 font-extrabold' : ''
                  }`}
                >
                  {activeTeam.rivalTeam}
                </button>
              </>
            )}

            {activeCategory && selectedCategoryId && (
              <>
                <ChevronRight size={14} className="text-slate-600 shrink-0" />
                <span className="text-emerald-400 font-extrabold shrink-0">
                  {activeCategory.categoryName}
                </span>
              </>
            )}
          </div>

          {/* Role badge */}
          <span className="text-[10px] font-mono font-black uppercase px-2.5 py-1 rounded-full bg-slate-950 text-slate-400 border border-slate-800">
            Modo: {isCoach ? 'Entrenador (Edición Táctica Activa)' : 'Alumno (Lectura de Scouting)'}
          </span>
        </div>

        {/* Dynamic Title based on Navigation Level */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-amber-500 font-black text-xs uppercase tracking-wider mb-1">
              <ShieldAlert size={16} />
              <span>Inteligencia Táctica & Scouting de Rivales</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {!selectedTeamId
                ? 'Directorio de Equipos Rivales'
                : !selectedCategoryId
                ? `Categorías del Club: ${activeTeam?.rivalTeam}`
                : `Scouting Táctico: ${activeTeam?.rivalTeam} (${activeCategory?.categoryName})`}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {!selectedTeamId
                ? 'Selecciona un club rival para explorar sus categorías, informes de jugadores y planes de juego.'
                : !selectedCategoryId
                ? 'Explora las categorías registradas de este equipo para revisar su plantilla y claves defensivas.'
                : 'Análisis detallado de jugadores clave, tendencias individuales y notas tácticas de juego.'}
            </p>
          </div>

          {/* Action Buttons Depending on Level */}
          {!selectedTeamId && isCoach && (
            <button
              onClick={() => setShowAddTeamModal(true)}
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-2xl shadow-lg shadow-amber-500/20 flex items-center gap-2 transition cursor-pointer shrink-0"
            >
              <Plus size={16} />
              <span>+ Agregar Club Rival</span>
            </button>
          )}

          {selectedTeamId && !selectedCategoryId && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedTeamId(null)}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 flex items-center gap-1.5 transition cursor-pointer"
              >
                <ArrowLeft size={14} />
                <span>Volver a Equipos</span>
              </button>
              {isCoach && activeTeam && (
                <>
                  <button
                    onClick={() => handleOpenEditClub(activeTeam)}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs rounded-xl border border-slate-700 flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Edit size={14} />
                    <span>Modificar Club / Icono</span>
                  </button>
                  <button
                    onClick={() => setShowAddCategoryModal(true)}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow flex items-center gap-2 transition cursor-pointer"
                  >
                    <Plus size={15} />
                    <span>+ Agregar Categoría</span>
                  </button>
                </>
              )}
            </div>
          )}

          {selectedCategoryId && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedCategoryId(null)}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 flex items-center gap-1.5 transition cursor-pointer"
              >
                <ArrowLeft size={14} />
                <span>Volver a Categorías</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* LEVEL 1: OVERVIEW - GRID LAYOUT OF RIVAL TEAMS                             */}
      {/* ========================================================================= */}
      {!selectedTeamId && (
        <div className="space-y-6">
          {/* Search bar */}
          <div className="relative max-w-md">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar club rival (ej. Club Titanes)..."
              className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          {filteredReports.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center space-y-3">
              <FileSearch size={44} className="mx-auto text-slate-600" />
              <h3 className="text-base font-bold text-slate-300">
                No se encontraron equipos rivales registrados
              </h3>
              <p className="text-xs text-slate-500">
                Usa el botón superior para agregar un nuevo equipo rival o limpia la búsqueda.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredReports.map((report) => {
                const cats = getReportCategories(report);
                const totalPlayers = cats.reduce((sum, c) => sum + c.roster.length, 0);
                const keyThreatsCount = cats.reduce(
                  (sum, c) => sum + c.roster.filter((p) => p.isKeyThreat).length,
                  0
                );

                return (
                  <div
                    key={report.id}
                    onClick={() => {
                      setSelectedTeamId(report.id);
                      if (onLogView) onLogView(report.id);
                    }}
                    className="bg-slate-900 border border-slate-800 hover:border-amber-500/60 rounded-3xl p-5 shadow-xl transition flex flex-col justify-between space-y-4 group relative overflow-hidden cursor-pointer hover:shadow-amber-500/5"
                  >
                    <div className="space-y-4">
                      {/* Logo Container & Upload Button */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="relative w-16 h-16 rounded-2xl bg-slate-950 border-2 border-slate-800 overflow-hidden shrink-0 shadow-inner flex items-center justify-center group/logo">
                          {report.logoUrl ? (
                            <img
                              src={report.logoUrl}
                              alt={report.rivalTeam}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                              }}
                            />
                          ) : (
                            <Shield size={28} className="text-slate-600" />
                          )}

                          {/* Upload Logo Overlay Button */}
                          {isCoach && (
                            <label
                              htmlFor={`upload-logo-${report.id}`}
                              className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs opacity-0 group-hover/logo:opacity-100 flex flex-col items-center justify-center text-[9px] font-extrabold text-amber-400 cursor-pointer transition"
                              title="Subir o cambiar logo del equipo"
                            >
                              <Upload size={14} />
                              <span>Subir Logo</span>
                              <input
                                id={`upload-logo-${report.id}`}
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => handleUploadLogo(report, e)}
                              />
                            </label>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-slate-950 text-slate-300 border border-slate-800">
                            {cats.length} Categoría{cats.length === 1 ? '' : 's'}
                          </span>
                          {isCoach && (
                            <>
                              <button
                                onClick={(e) => handleOpenEditClub(report, e)}
                                className="p-1.5 bg-slate-950 hover:bg-slate-800 text-amber-400 hover:text-amber-300 rounded-xl border border-slate-800 transition cursor-pointer"
                                title="Editar club e ícono"
                              >
                                <Edit size={14} />
                              </button>
                              <button
                                onClick={() => onDeleteReport(report.id)}
                                className="p-1.5 bg-slate-950 hover:bg-rose-950/60 text-slate-500 hover:text-rose-400 rounded-xl border border-slate-800 transition cursor-pointer"
                                title="Eliminar equipo rival"
                              >
                                <Trash2 size={14} />
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Team Name & Location */}
                      <div>
                        <h3 className="text-xl font-black text-white group-hover:text-amber-400 transition leading-snug">
                          {report.rivalTeam}
                        </h3>
                        <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                          <MapPin size={12} className="text-amber-500 shrink-0" />
                          <span>{report.location || 'Sede Principal'}</span>
                        </p>
                      </div>

                      {/* Summary Metrics */}
                      <div className="grid grid-cols-2 gap-2 bg-slate-950 p-3 rounded-2xl border border-slate-800/80 text-xs">
                        <div>
                          <span className="text-[10px] font-bold text-slate-500 block uppercase">
                            Jugadores
                          </span>
                          <span className="font-mono font-black text-slate-200">
                            {totalPlayers} Scouteados
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-slate-500 block uppercase">
                            Amenazas
                          </span>
                          <span className="font-mono font-black text-rose-400 flex items-center gap-1">
                            <Flame size={12} /> {keyThreatsCount} Claves
                          </span>
                        </div>
                      </div>

                      {/* Categories Preview Pills */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {cats.map((c) => (
                          <span
                            key={c.id}
                            className="text-[10px] font-bold bg-slate-950 text-slate-300 px-2.5 py-1 rounded-xl border border-slate-800"
                          >
                            {c.categoryName}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* LEVEL 2: CATEGORIES OF RIVAL TEAM                                         */}
      {/* ========================================================================= */}
      {selectedTeamId && !selectedCategoryId && activeTeam && (
        <div className="space-y-6">
          {/* Team Info Header Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-slate-950 border-2 border-amber-500/40 overflow-hidden shrink-0 flex items-center justify-center shadow-lg">
                {activeTeam.logoUrl ? (
                  <img
                    src={activeTeam.logoUrl}
                    alt={activeTeam.rivalTeam}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Shield size={28} className="text-amber-500" />
                )}
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
                  Club Rival
                </span>
                <h2 className="text-2xl font-black text-white mt-0.5">{activeTeam.rivalTeam}</h2>
                <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                  <MapPin size={13} className="text-amber-500" />
                  <span>{activeTeam.location || 'Gimnasio Central Rival'}</span>
                  <span>•</span>
                  <span>{activeCategories.length} Categoría{activeCategories.length === 1 ? '' : 's'}</span>
                </p>
              </div>
            </div>

            {isCoach && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenEditClub(activeTeam)}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs rounded-2xl border border-slate-700 flex items-center gap-2 transition cursor-pointer"
                >
                  <Edit size={16} />
                  <span>Modificar Club / Icono</span>
                </button>
                <button
                  onClick={() => setShowAddCategoryModal(true)}
                  className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-2xl shadow flex items-center gap-2 transition cursor-pointer shrink-0"
                >
                  <Plus size={16} />
                  <span>+ Agregar Categoría</span>
                </button>
              </div>
            )}
          </div>

          {/* Categories Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {activeCategories.map((cat) => {
              const threats = cat.roster.filter((p) => p.isKeyThreat).length;

              return (
                <div
                  key={cat.id}
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className="bg-slate-900 border border-slate-800 hover:border-amber-500/60 hover:bg-slate-800/60 rounded-3xl p-5 shadow-xl transition space-y-4 cursor-pointer group relative flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xl font-black text-white group-hover:text-amber-400 transition flex items-center gap-2">
                        <span>{cat.categoryName}</span>
                      </h3>

                      <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                        {isCoach && (
                          <>
                            <button
                              onClick={(e) => handleOpenEditCategory(cat, e)}
                              className="p-1.5 text-slate-400 hover:text-amber-400 rounded-lg hover:bg-slate-800 border border-transparent hover:border-slate-700 transition cursor-pointer"
                              title="Editar nombre de la categoría"
                            >
                              <Edit size={15} />
                            </button>
                            <button
                              onClick={(e) => handleDeleteCategory(cat.id, e)}
                              className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-800 border border-transparent hover:border-slate-700 transition cursor-pointer"
                              title="Eliminar categoría"
                            >
                              <Trash2 size={15} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Threat highlight */}
                    {threats > 0 && (
                      <div className="bg-rose-950/40 border border-rose-500/30 rounded-xl p-2.5 text-xs text-rose-300 font-bold flex items-center gap-2">
                        <Flame size={14} className="text-rose-400 shrink-0 animate-pulse" />
                        <span>{threats} Jugador{threats === 1 ? '' : 'es'} catalogado{threats === 1 ? '' : 's'} como Amenaza Clave</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Partidos Recientes contra este Club */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <Swords size={18} />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">
                    Partidos Recientes contra {activeTeam.rivalTeam}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Historial de marcadores y enfrentamientos directos
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-950 text-slate-300 border border-slate-800">
                {rivalGames.length} Partido{rivalGames.length === 1 ? '' : 's'}
              </span>
            </div>

            {rivalGames.length === 0 ? (
              <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-6 text-center space-y-2">
                <Calendar size={32} className="mx-auto text-slate-600" />
                <p className="text-xs font-bold text-slate-300">
                  Sin partidos registrados previamente contra {activeTeam.rivalTeam}
                </p>
                <p className="text-[11px] text-slate-500 max-w-md mx-auto">
                  Los marcadores registrados en la sección <span className="text-amber-400 font-bold">Partidos & Stats</span> que correspondan a este rival se sincronizarán aquí automáticamente.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {rivalGames.map((game) => {
                  const isWin = game.myTeamScore > game.rivalScore;
                  const isDraw = game.myTeamScore === game.rivalScore;
                  return (
                    <div
                      key={game.id}
                      className={`p-4 rounded-2xl border transition space-y-3 ${
                        isWin
                          ? 'bg-emerald-950/20 border-emerald-500/30'
                          : isDraw
                          ? 'bg-amber-950/20 border-amber-500/30'
                          : 'bg-rose-950/20 border-rose-500/30'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-slate-400 flex items-center gap-1 font-sans">
                          <Calendar size={12} className="text-slate-500" />
                          {game.matchDate}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {game.videoUrl && (
                            <a
                              href={game.videoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-extrabold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-slate-600 transition shadow-sm cursor-pointer"
                              title="Ver video del partido en YouTube"
                            >
                              <Youtube size={13} className="text-red-500 shrink-0" />
                              <span>YouTube</span>
                            </a>
                          )}
                          <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-slate-950 border border-slate-800 text-slate-300">
                            {game.locationType} • {game.competition}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
                        <div className="text-center">
                          <span className="text-[10px] text-slate-400 font-bold block uppercase">Mi Equipo</span>
                          <span className="text-xl font-black text-white font-mono">{game.myTeamScore}</span>
                        </div>
                        <div className="text-center">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                              isWin
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : isDraw
                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            }`}
                          >
                            {isWin ? 'Victoria' : isDraw ? 'Empate' : 'Derrota'}
                          </span>
                        </div>
                        <div className="text-center">
                          <span className="text-[10px] text-slate-400 font-bold block uppercase">{activeTeam.rivalTeam}</span>
                          <span className="text-xl font-black text-slate-300 font-mono">{game.rivalScore}</span>
                        </div>
                      </div>

                      {game.notes && (
                        <p className="text-xs text-slate-300 italic bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                          "{game.notes}"
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* LEVEL 3: JUGADORES Y TÁCTICA (ROSTER & TACTICAL NOTES)                   */}
      {/* ========================================================================= */}
      {selectedCategoryId && activeCategory && activeTeam && (
        <div className="space-y-6">
          {/* Header Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden shrink-0 flex items-center justify-center">
                  {activeTeam.logoUrl ? (
                    <img
                      src={activeTeam.logoUrl}
                      alt={activeTeam.rivalTeam}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Shield size={24} className="text-amber-500" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      {activeTeam.rivalTeam}
                    </span>
                    <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {activeCategory.categoryName}
                    </span>
                  </div>
                  <h2 className="text-2xl font-black text-white mt-1">
                    Informe de Scouting Táctico
                  </h2>
                </div>
              </div>

              {isCoach && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setShowCsvModal(true)}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <FileSpreadsheet size={15} className="text-amber-400" />
                    <span>Importar CSV</span>
                  </button>
                  <button
                    onClick={() => setShowAddPlayerModal(true)}
                    className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Plus size={15} />
                    <span>+ Agregar Jugador</span>
                  </button>
                  <button
                    onClick={handleOpenTacticsModal}
                    className="px-3.5 py-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs rounded-xl shadow flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Edit3 size={15} />
                    <span>Editar Táctica</span>
                  </button>
                </div>
              )}
            </div>

            {/* Level 3 Tabs */}
            <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800 max-w-md">
              <button
                onClick={() => setActiveTabLevel3('roster')}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 cursor-pointer ${
                  activeTabLevel3 === 'roster'
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Users size={15} />
                <span>Jugadores & Scouting ({activeCategory.roster.length})</span>
              </button>

              <button
                onClick={() => setActiveTabLevel3('tactics')}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 cursor-pointer ${
                  activeTabLevel3 === 'tactics'
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <ShieldAlert size={15} />
                <span>Notas Tácticas</span>
              </button>

              <button
                onClick={() => setActiveTabLevel3('playbook')}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 cursor-pointer ${
                  activeTabLevel3 === 'playbook'
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Layers size={15} />
                <span>Plan de Juego</span>
              </button>
            </div>
          </div>

          {/* TAB 1: JUGADORES Y SCOUTING INDIVIDUAL */}
          {activeTabLevel3 === 'roster' && (
            <div className="space-y-4">
              {activeCategory.roster.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-10 text-center space-y-3">
                  <Users size={40} className="mx-auto text-slate-600" />
                  <p className="text-sm font-bold text-slate-300">
                    No hay jugadores registrados aún en la plantilla de {activeCategory.categoryName}.
                  </p>
                  {isCoach && (
                    <button
                      onClick={() => setShowAddPlayerModal(true)}
                      className="px-4 py-2 bg-amber-500 text-slate-950 font-black text-xs rounded-xl"
                    >
                      + Agregar Primer Jugador
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeCategory.roster.map((player) => (
                    <div
                      key={player.id}
                      className={`bg-slate-900 border rounded-3xl p-5 shadow-xl space-y-3 relative ${
                        player.isKeyThreat
                          ? 'border-rose-500/80 bg-gradient-to-br from-rose-950/30 via-slate-900 to-slate-950'
                          : 'border-slate-800'
                      }`}
                    >
                      {/* Top Header Row */}
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                        <div className="flex items-center gap-3">
                          <span className="w-9 h-9 rounded-2xl bg-slate-950 border border-slate-800 text-amber-400 font-mono font-black text-sm flex items-center justify-center shadow">
                            #{player.number}
                          </span>
                          <div>
                            <h3 className="text-base font-black text-white flex items-center gap-2">
                              <span>{player.name}</span>
                              {player.isKeyThreat && (
                                <span className="text-[9px] font-black uppercase bg-rose-500 text-white px-2 py-0.5 rounded-full flex items-center gap-1 shadow">
                                  <Flame size={11} /> Amenaza Clave
                                </span>
                              )}
                            </h3>
                            <p className="text-xs text-slate-400 font-mono">
                              {player.position} • {player.height}
                            </p>
                          </div>
                        </div>

                        {isCoach && (
                          <button
                            onClick={() => handleDeletePlayer(player.id)}
                            className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition"
                            title="Eliminar jugador"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>

                      {/* Stats Grid */}
                      <div className="grid grid-cols-4 gap-2 bg-slate-950 p-2.5 rounded-2xl border border-slate-800/80 text-center text-xs font-mono">
                        <div>
                          <span className="text-[9px] text-slate-500 font-bold block uppercase font-sans">
                            PPG
                          </span>
                          <span className="font-black text-amber-400 text-sm">
                            {player.ppg}
                          </span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-500 font-bold block uppercase font-sans">
                            RPG
                          </span>
                          <span className="font-black text-slate-200 text-sm">
                            {player.rpg}
                          </span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-500 font-bold block uppercase font-sans">
                            APG
                          </span>
                          <span className="font-black text-slate-200 text-sm">
                            {player.apg}
                          </span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-500 font-bold block uppercase font-sans">
                            %TC
                          </span>
                          <span className="font-black text-emerald-400 text-sm">
                            {player.fgPct}%
                          </span>
                        </div>
                      </div>

                      {/* Individual Scouting Notes Highlight Box */}
                      <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-3.5 space-y-1">
                        <span className="text-[10px] font-black uppercase text-amber-400 tracking-wider flex items-center gap-1">
                          <Target size={12} /> Nota de Scouting Individual:
                        </span>
                        <p className="text-xs text-slate-200 leading-relaxed font-semibold">
                          "{player.tendencies}"
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: NOTAS TÁCTICAS DEL EQUIPO */}
          {activeTabLevel3 === 'tactics' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Card 1: Claves Ofensivas */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <Flame size={16} /> Claves Ofensivas del Rival
                  </h3>
                </div>
                <ul className="space-y-2 text-xs text-slate-200 leading-relaxed">
                  {activeCategory.tacticalNotes.offensiveKeys.map((k, i) => (
                    <li key={i} className="flex items-start gap-2 bg-slate-950 p-3 rounded-2xl border border-slate-800">
                      <span className="text-amber-400 font-black">•</span>
                      <span>{k}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Card 2: Claves Defensivas */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="text-xs font-black uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                    <ShieldAlert size={16} /> Esquemas Defensivos
                  </h3>
                </div>
                <ul className="space-y-2 text-xs text-slate-200 leading-relaxed">
                  {activeCategory.tacticalNotes.defensiveKeys.map((k, i) => (
                    <li key={i} className="flex items-start gap-2 bg-slate-950 p-3 rounded-2xl border border-slate-800">
                      <span className="text-sky-400 font-black">•</span>
                      <span>{k}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Card 3: Debilidades a Explotar */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle size={16} /> Debilidades a Explotar
                  </h3>
                </div>
                <ul className="space-y-2 text-xs text-slate-200 leading-relaxed">
                  {activeCategory.tacticalNotes.weaknessesToExploit.map((k, i) => (
                    <li key={i} className="flex items-start gap-2 bg-slate-950 p-3 rounded-2xl border border-slate-800">
                      <span className="text-emerald-400 font-black">•</span>
                      <span>{k}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* TAB 3: PLAN DE JUEGO (PLAYBOOK LINKED) */}
          {activeTabLevel3 === 'playbook' && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-base font-black text-white">
                    Sistemas Anti-Rival del Playbook
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Jugadas diseñadas para contrarrestar los esquemas de {activeTeam.rivalTeam}.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(activeCategory.linkedPlayIds || []).map((pId) => {
                  const play = plays.find((p) => p.id === pId);
                  if (!play) return null;

                  return (
                    <div
                      key={play.id}
                      onClick={() => onOpenPlayById && onOpenPlayById(play.id)}
                      className="bg-slate-950 p-4 rounded-2xl border border-slate-800 hover:border-amber-500/50 cursor-pointer transition flex items-center justify-between gap-3 group"
                    >
                      <div>
                        <span className="text-[10px] font-black uppercase text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
                          {play.category}
                        </span>
                        <h4 className="font-extrabold text-sm text-white group-hover:text-amber-400 mt-1">
                          {play.title}
                        </h4>
                        <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                          {play.description}
                        </p>
                      </div>
                      <ChevronRight size={18} className="text-slate-600 group-hover:text-amber-400 shrink-0" />
                    </div>
                  );
                })}

                {(!activeCategory.linkedPlayIds || activeCategory.linkedPlayIds.length === 0) && (
                  <p className="text-xs text-slate-500 italic col-span-2 py-4">
                    No hay jugadas del Playbook vinculadas directamente a este informe de scouting.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODALS                                                                    */}
      {/* ========================================================================= */}

      {/* Modal: Add Rival Team */}
      {showAddTeamModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Plus size={18} className="text-amber-500" />
                Registrar Nuevo Equipo Rival
              </h3>
              <button onClick={() => setShowAddTeamModal(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Nombre del Club Rival</label>
                <input
                  type="text"
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  placeholder="ej. Club Titanes"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">URL del Logo (Opcional)</label>
                <input
                  type="text"
                  value={newTeamLogo}
                  onChange={(e) => setNewTeamLogo(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Sede / Ubicación</label>
                <input
                  type="text"
                  value={newTeamLocation}
                  onChange={(e) => setNewTeamLocation(e.target.value)}
                  placeholder="ej. Gimnasio Central Municipal"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowAddTeamModal(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 font-bold text-xs rounded-xl"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateTeam}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow"
              >
                Guardar Equipo Rival
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add Category */}
      {showAddCategoryModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Plus size={18} className="text-amber-500" />
                Agregar Categoría a {activeTeam?.rivalTeam}
              </h3>
              <button onClick={() => setShowAddCategoryModal(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Nombre de la Categoría</label>
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="ej. Sub-16 Competitivo, Primera División..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowAddCategoryModal(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 font-bold text-xs rounded-xl"
              >
                Cancelar
              </button>
              <button
                onClick={handleAddCategory}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow"
              >
                Crear Categoría
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add Player */}
      {showAddPlayerModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Users size={18} className="text-amber-500" />
                Agregar Jugador Rival
              </h3>
              <button onClick={() => setShowAddPlayerModal(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="col-span-2">
                <label className="block text-slate-400 font-bold mb-1">Nombre Completo</label>
                <input
                  type="text"
                  value={newPlayerName}
                  onChange={(e) => setNewPlayerName(e.target.value)}
                  placeholder="ej. Gonzalo Pérez"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Dorsal (#)</label>
                <input
                  type="number"
                  value={newPlayerNumber}
                  onChange={(e) => setNewPlayerNumber(parseInt(e.target.value) || 0)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Posición</label>
                <select
                  value={newPlayerPosition}
                  onChange={(e) => setNewPlayerPosition(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500 font-mono"
                >
                  <option value="PG">PG (Base)</option>
                  <option value="SG">SG (Escolta)</option>
                  <option value="SF">SF (Alero)</option>
                  <option value="PF">PF (Ala-Pívot)</option>
                  <option value="C">C (Pívot)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Altura</label>
                <input
                  type="text"
                  value={newPlayerHeight}
                  onChange={(e) => setNewPlayerHeight(e.target.value)}
                  placeholder="1.82m"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Puntos / Juego (PPG)</label>
                <input
                  type="number"
                  step="0.1"
                  value={newPlayerPpg}
                  onChange={(e) => setNewPlayerPpg(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-slate-400 font-bold mb-1">Tendencias y Scouting Individual</label>
                <textarea
                  rows={3}
                  value={newPlayerTendencies}
                  onChange={(e) => setNewPlayerTendencies(e.target.value)}
                  placeholder="ej. Tirador en racha, negarle la mano derecha y puntear tiros de esquina..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="col-span-2 flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="chk-threat"
                  checked={newPlayerKeyThreat}
                  onChange={(e) => setNewPlayerKeyThreat(e.target.checked)}
                  className="w-4 h-4 rounded bg-slate-950 border-slate-800 text-amber-500 focus:ring-amber-500"
                />
                <label htmlFor="chk-threat" className="text-slate-300 font-bold cursor-pointer flex items-center gap-1">
                  <Flame size={14} className="text-rose-500" />
                  <span>Marcar como Amenaza Clave del equipo</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowAddPlayerModal(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 font-bold text-xs rounded-xl"
              >
                Cancelar
              </button>
              <button
                onClick={handleAddPlayer}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow"
              >
                Guardar Jugador
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Edit Tactics */}
      {showTacticsModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <ShieldAlert size={18} className="text-sky-400" />
                Editar Notas Tácticas del Equipo
              </h3>
              <button onClick={() => setShowTacticsModal(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-amber-400 font-bold mb-1">Claves Ofensivas (1 por línea)</label>
                <textarea
                  rows={3}
                  value={editOffensiveKeys}
                  onChange={(e) => setEditOffensiveKeys(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-sky-400 font-bold mb-1">Claves Defensivas (1 por línea)</label>
                <textarea
                  rows={3}
                  value={editDefensiveKeys}
                  onChange={(e) => setEditDefensiveKeys(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-emerald-400 font-bold mb-1">Debilidades a Explotar (1 por línea)</label>
                <textarea
                  rows={3}
                  value={editWeaknesses}
                  onChange={(e) => setEditWeaknesses(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowTacticsModal(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 font-bold text-xs rounded-xl"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveTactics}
                className="px-4 py-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs rounded-xl shadow"
              >
                Guardar Notas Tácticas
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: CSV Import */}
      {showCsvModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <FileSpreadsheet className="text-amber-500" size={18} />
                Importar Plantilla CSV para {activeCategory?.categoryName}
              </h3>
              <button onClick={() => setShowCsvModal(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Pega las filas CSV con el formato:
              <br />
              <code className="text-amber-400 font-mono text-[11px]">
                Nombre, Número, Posición, Altura, PPG, RPG, APG, FG%, 3P%, Tendencias
              </code>
            </p>

            <textarea
              rows={6}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder={`Facundo Campazzo, 7, PG, 1.78m, 14.2, 3.1, 6.8, 46.5, 38.2, Penetrador veloz por derecha
Dzanan Musa, 31, SG, 2.05m, 15.8, 2.8, 2.5, 48.0, 41.5, Anotador tras bloqueos indirectos`}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-white focus:outline-none focus:border-amber-500"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowCsvModal(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 font-bold text-xs rounded-xl"
              >
                Cancelar
              </button>
              <button
                onClick={handleImportCsv}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow"
              >
                Procesar e Importar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Editar Club / Icono */}
      {editingClub && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Edit3 className="text-amber-500" size={18} />
                Editar Club Rival e Ícono
              </h3>
              <button onClick={() => setEditingClub(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Nombre del Club Rival</label>
                <input
                  type="text"
                  value={editClubName}
                  onChange={(e) => setEditClubName(e.target.value)}
                  placeholder="ej. Club Deportivo Titanes"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Sede / Ubicación</label>
                <input
                  type="text"
                  value={editClubLocation}
                  onChange={(e) => setEditClubLocation(e.target.value)}
                  placeholder="ej. Gimnasio Municipal, Cancha Principal"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">URL de Ícono / Logo</label>
                <input
                  type="text"
                  value={editClubLogo}
                  onChange={(e) => setEditClubLogo(e.target.value)}
                  placeholder="https://... o sube una imagen abajo"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Subir Archivo de Imagen / Logo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setEditClubLogo(reader.result as string);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-slate-400 text-xs cursor-pointer file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-amber-500 file:text-slate-950"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <span className="text-slate-400 font-bold">Vista Previa:</span>
                <div className="w-12 h-12 rounded-xl bg-slate-950 border border-amber-500/40 overflow-hidden flex items-center justify-center">
                  {editClubLogo ? (
                    <img src={editClubLogo} alt="Logo preview" className="w-full h-full object-cover" />
                  ) : (
                    <Shield size={24} className="text-amber-500" />
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setEditingClub(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 font-bold text-xs rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveClubChanges}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow cursor-pointer"
              >
                Guardar Cambios
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Editar Nombre de Categoría */}
      {editingCategory && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Edit className="text-amber-500" size={18} />
                Editar Categoría / Taller
              </h3>
              <button onClick={() => setEditingCategory(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Nombre de la Categoría</label>
                <input
                  type="text"
                  value={editCategoryName}
                  onChange={(e) => setEditCategoryName(e.target.value)}
                  placeholder="ej. Sub-15 Competitivo, Taller Baloncesto"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500 font-bold"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setEditingCategory(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 font-bold text-xs rounded-xl cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveCategoryName}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow cursor-pointer"
              >
                Guardar Cambios
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
