import React, { useState } from 'react';
import { ConfirmModal } from '../ui/ConfirmModal';
import {
  GameRecord,
  PlayerGameStat,
  ScoutingReport,
  StudentProfile,
  Team,
  Category,
  UserRole,
} from '../../types';
import {
  Trophy,
  Plus,
  Calendar,
  MapPin,
  ChevronDown,
  ChevronUp,
  Trash2,
  Edit2,
  X,
  CheckCircle2,
  Award,
  Users,
  Percent,
  Sparkles,
  BarChart2,
  FileText,
  Flame,
  Activity,
  AlertCircle,
  Youtube,
  Video,
  Shield,
} from 'lucide-react';

const TeamLogo: React.FC<{ url?: string; name: string; size?: string }> = ({ url, name, size = 'w-14 h-14' }) => {
  const [hasError, setHasError] = useState(false);

  return (
    <div className={`${size} rounded-2xl bg-slate-950 border-2 border-slate-800 p-1.5 flex items-center justify-center shrink-0 shadow-md overflow-hidden`}>
      {url && !hasError ? (
        <img
          src={url}
          alt={name}
          className="w-full h-full object-contain"
          onError={() => setHasError(true)}
        />
      ) : (
        <Shield className="w-7 h-7 text-amber-500 shrink-0" />
      )}
    </div>
  );
};

interface GamesModuleProps {
  games: GameRecord[];
  scoutingReports: ScoutingReport[];
  students: StudentProfile[];
  activeTeam: Team;
  activeCategory: Category;
  currentRole: UserRole;
  onSaveGame: (game: GameRecord) => void;
  onDeleteGame: (gameId: string) => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'warning') => void;
}

export const GamesModule: React.FC<GamesModuleProps> = ({
  games,
  scoutingReports,
  students,
  activeTeam,
  activeCategory,
  currentRole,
  onSaveGame,
  onDeleteGame,
  onShowToast,
}) => {
  const isCoach = currentRole === 'head_coach' || currentRole === 'assistant_coach';

  // State for filtering
  const [filterResult, setFilterResult] = useState<'all' | 'wins' | 'losses'>('all');
  const [expandedGameId, setExpandedGameId] = useState<string | null>(
    games.length > 0 ? games[0].id : null
  );

  // State for Modal
  const [deletingGame, setDeletingGame] = useState<GameRecord | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGameId, setEditingGameId] = useState<string | null>(null);

  // Form State
  const [rivalTeamName, setRivalTeamName] = useState('');
  const [rivalTeamId, setRivalTeamId] = useState('');
  const [rivalLogoUrl, setRivalLogoUrl] = useState('');
  const [matchDate, setMatchDate] = useState(new Date().toISOString().split('T')[0]);
  const [locationType, setLocationType] = useState<'Local' | 'Visitante'>('Local');
  const [competition, setCompetition] = useState('Liga Regional');
  const [myTeamScore, setMyTeamScore] = useState<number>(75);
  const [rivalScore, setRivalScore] = useState<number>(68);
  const [notes, setNotes] = useState('');
  const [videoUrl, setVideoUrl] = useState('');

  // Player Stats in Form
  const [formPlayerStats, setFormPlayerStats] = useState<PlayerGameStat[]>([]);

  // Filter games by active team and category
  const filteredGames = games
    .filter((g) => g.teamId === activeTeam.id && g.categoryId === activeCategory.id)
    .filter((g) => {
      if (filterResult === 'wins') return g.myTeamScore > g.rivalScore;
      if (filterResult === 'losses') return g.myTeamScore < g.rivalScore;
      return true;
    })
    .sort((a, b) => b.matchDate.localeCompare(a.matchDate));

  // Open Modal for New Game
  const handleOpenNewGameModal = () => {
    setEditingGameId(null);
    setRivalTeamName(scoutingReports[0]?.rivalTeam || 'Club Titanes');
    setRivalTeamId(scoutingReports[0]?.id || '');
    setRivalLogoUrl(scoutingReports[0]?.logoUrl || 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&q=80&w=150');
    setMatchDate(new Date().toISOString().split('T')[0]);
    setLocationType('Local');
    setCompetition('Liga Regional');
    setMyTeamScore(75);
    setRivalScore(68);
    setNotes('');
    setVideoUrl('');

    // Pre-fill player stats with first 5-6 active students from DB
    const initialStats: PlayerGameStat[] = students.slice(0, 6).map((s) => ({
      studentId: s.id,
      studentName: s.name,
      position: s.position,
      points: 12,
      rebounds: 4,
      assists: 3,
      steals: 1,
      turnovers: 1,
      fg2Made: 3,
      fg2Attempted: 5,
      fg3Made: 1,
      fg3Attempted: 3,
      ftMade: 3,
      ftAttempted: 4,
      minutesPlayed: 20,
    }));
    setFormPlayerStats(initialStats);
    setIsModalOpen(true);
  };

  // Open Modal for Editing Game
  const handleOpenEditGameModal = (game: GameRecord) => {
    setEditingGameId(game.id);
    setRivalTeamName(game.rivalTeamName);
    setRivalTeamId(game.rivalTeamId || '');
    setRivalLogoUrl(game.rivalLogoUrl || '');
    setMatchDate(game.matchDate);
    setLocationType(game.locationType);
    setCompetition(game.competition);
    setMyTeamScore(game.myTeamScore);
    setRivalScore(game.rivalScore);
    setNotes(game.notes || '');
    setVideoUrl(game.videoUrl || '');
    setFormPlayerStats(game.playerStats || []);
    setIsModalOpen(true);
  };

  // Handle Rival Dropdown Change in Form
  const handleRivalSelectChange = (val: string) => {
    const foundScout = scoutingReports.find((sr) => sr.id === val || sr.rivalTeam === val);
    if (foundScout) {
      setRivalTeamId(foundScout.id);
      setRivalTeamName(foundScout.rivalTeam);
      setRivalLogoUrl(foundScout.logoUrl || '');
    } else {
      setRivalTeamId('');
      setRivalTeamName(val);
      setRivalLogoUrl('https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&q=80&w=150');
    }
  };

  // Handle Add Player Row to Form
  const handleAddPlayerRow = () => {
    // Find a student not yet in formPlayerStats
    const unusedStudent = students.find(
      (s) => !formPlayerStats.some((p) => p.studentId === s.id)
    ) || students[0];

    if (!unusedStudent) return;

    const newRow: PlayerGameStat = {
      studentId: unusedStudent.id,
      studentName: unusedStudent.name,
      position: unusedStudent.position,
      points: 0,
      rebounds: 0,
      assists: 0,
      steals: 0,
      turnovers: 0,
      fg2Made: 0,
      fg2Attempted: 0,
      fg3Made: 0,
      fg3Attempted: 0,
      ftMade: 0,
      ftAttempted: 0,
      minutesPlayed: 15,
    };
    setFormPlayerStats((prev) => [...prev, newRow]);
  };

  // Handle Remove Player Row from Form
  const handleRemovePlayerRow = (index: number) => {
    setFormPlayerStats((prev) => prev.filter((_, i) => i !== index));
  };

  // Update Player Stat Row field
  const handleUpdatePlayerStat = (
    index: number,
    field: keyof PlayerGameStat,
    value: any
  ) => {
    setFormPlayerStats((prev) => {
      const updated = [...prev];
      const target = { ...updated[index] };

      if (field === 'studentId') {
        const selectedStu = students.find((s) => s.id === value);
        if (selectedStu) {
          target.studentId = selectedStu.id;
          target.studentName = selectedStu.name;
          target.position = selectedStu.position;
        }
      } else {
        (target as any)[field] = value;

        // Auto-calculate points if shot fields are modified
        if (
          field === 'fg2Made' ||
          field === 'fg3Made' ||
          field === 'ftMade'
        ) {
          const fg2 = field === 'fg2Made' ? Number(value) : target.fg2Made;
          const fg3 = field === 'fg3Made' ? Number(value) : target.fg3Made;
          const ft = field === 'ftMade' ? Number(value) : target.ftMade;
          target.points = fg2 * 2 + fg3 * 3 + ft * 1;
        }
      }

      updated[index] = target;
      return updated;
    });
  };

  // Handle Submit Form
  const handleSubmitGameForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rivalTeamName.trim()) {
      onShowToast('Por favor especifica el nombre del rival', 'warning');
      return;
    }

    const newGame: GameRecord = {
      id: editingGameId || 'game-' + Date.now(),
      teamId: activeTeam.id,
      categoryId: activeCategory.id,
      rivalTeamId,
      rivalTeamName: rivalTeamName.trim(),
      rivalLogoUrl: rivalLogoUrl || 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&q=80&w=150',
      matchDate,
      locationType,
      competition,
      myTeamScore: Number(myTeamScore),
      rivalScore: Number(rivalScore),
      playerStats: formPlayerStats,
      notes: notes.trim(),
      videoUrl: videoUrl.trim(),
      createdAt: new Date().toISOString(),
    };

    onSaveGame(newGame);
    setIsModalOpen(false);
    onShowToast(
      editingGameId ? 'Partido actualizado correctamente' : 'Partido guardado en el historial',
      'success'
    );
  };

  // Helper calculation for Game Team Totals
  const calculateTeamTotals = (playerStats: PlayerGameStat[]) => {
    const totals = playerStats.reduce(
      (acc, p) => {
        acc.points += p.points || 0;
        acc.rebounds += p.rebounds || 0;
        acc.assists += p.assists || 0;
        acc.steals += p.steals || 0;
        acc.turnovers += p.turnovers || 0;
        acc.fg2Made += p.fg2Made || 0;
        acc.fg2Attempted += p.fg2Attempted || 0;
        acc.fg3Made += p.fg3Made || 0;
        acc.fg3Attempted += p.fg3Attempted || 0;
        acc.ftMade += p.ftMade || 0;
        acc.ftAttempted += p.ftAttempted || 0;
        return acc;
      },
      {
        points: 0,
        rebounds: 0,
        assists: 0,
        steals: 0,
        turnovers: 0,
        fg2Made: 0,
        fg2Attempted: 0,
        fg3Made: 0,
        fg3Attempted: 0,
        ftMade: 0,
        ftAttempted: 0,
      }
    );

    const totalFgMade = totals.fg2Made + totals.fg3Made;
    const totalFgAttempted = totals.fg2Attempted + totals.fg3Attempted;
    const fgPct = totalFgAttempted > 0 ? Math.round((totalFgMade / totalFgAttempted) * 100) : 0;
    const fg2Pct = totals.fg2Attempted > 0 ? Math.round((totals.fg2Made / totals.fg2Attempted) * 100) : 0;
    const fg3Pct = totals.fg3Attempted > 0 ? Math.round((totals.fg3Made / totals.fg3Attempted) * 100) : 0;
    const ftPct = totals.ftAttempted > 0 ? Math.round((totals.ftMade / totals.ftAttempted) * 100) : 0;

    return {
      ...totals,
      totalFgMade,
      totalFgAttempted,
      fgPct,
      fg2Pct,
      fg3Pct,
      ftPct,
    };
  };

  // Helper for date formatting
  const formatDateDdMmYyyy = (dateStr: string) => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
    return dateStr;
  };

  // Overall season team stats for header metrics
  const totalGamesCount = filteredGames.length;
  const winsCount = filteredGames.filter((g) => g.myTeamScore > g.rivalScore).length;
  const lossesCount = filteredGames.filter((g) => g.myTeamScore < g.rivalScore).length;
  const avgPoints =
    totalGamesCount > 0
      ? (filteredGames.reduce((acc, g) => acc + g.myTeamScore, 0) / totalGamesCount).toFixed(1)
      : '0.0';

  return (
    <div className="space-y-6 text-slate-100 selection:bg-amber-500 selection:text-black">
      {/* HEADER BANNER */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20 flex items-center gap-1">
                <Trophy size={12} />
                Módulo de Partidos & Estadísticas Relacionales
              </span>
              <span className="text-[10px] font-bold text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                {activeTeam.name} • {activeCategory.name}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Historial de Partidos & Box Scores 📊
            </h1>

            <p className="text-xs text-slate-400 max-w-2xl">
              Registro relacional que conecta la base de datos de Alumnos con Scouting Reports de Equipos Rivales. Revisa métricas colectivas e individuales por juego.
            </p>
          </div>

          {/* Quick Stats & Action Button */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3 px-4 text-center">
              <span className="text-[10px] text-slate-500 font-bold uppercase block">Récord</span>
              <span className="text-lg font-black text-emerald-400 font-mono">
                {winsCount}V - {lossesCount}D
              </span>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3 px-4 text-center">
              <span className="text-[10px] text-slate-500 font-bold uppercase block">Prom. Puntos</span>
              <span className="text-lg font-black text-amber-400 font-mono">{avgPoints} PTS</span>
            </div>

            {isCoach && (
              <button
                onClick={handleOpenNewGameModal}
                className="px-4 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-2xl shadow-lg cursor-pointer transition flex items-center gap-2 shrink-0"
              >
                <Plus size={16} />
                <span>+ Registrar Nuevo Partido</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* FILTER & TABS TOOLBAR */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-400">Filtrar por resultado:</span>
          <div className="flex bg-slate-950 border border-slate-800 rounded-xl p-1 gap-1">
            <button
              onClick={() => setFilterResult('all')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                filterResult === 'all'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Todos ({games.length})
            </button>
            <button
              onClick={() => setFilterResult('wins')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                filterResult === 'wins'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Victorias ({winsCount})
            </button>
            <button
              onClick={() => setFilterResult('losses')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                filterResult === 'losses'
                  ? 'bg-rose-500 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Derrotas ({lossesCount})
            </button>
          </div>
        </div>

        <div className="text-xs text-slate-400 font-mono">
          Mostrando <span className="text-white font-bold">{filteredGames.length}</span> encuentros
        </div>
      </div>

      {/* GAMES LIST (OVERALL & EXPANDABLE BOX SCORE) */}
      {filteredGames.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center space-y-3">
          <BarChart2 size={40} className="mx-auto text-slate-600" />
          <h3 className="text-lg font-black text-white">No hay partidos registrados aún</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            {isCoach
              ? 'Haz clic en el botón "+ Registrar Nuevo Partido" para seleccionar un equipo rival del módulo de Scouting y registrar las estadísticas individuales de tus alumnos.'
              : 'No se han registrado partidos para este equipo todavía.'}
          </p>
          {isCoach && (
            <button
              onClick={handleOpenNewGameModal}
              className="mt-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow cursor-pointer transition inline-flex items-center gap-2"
            >
              <Plus size={16} />
              <span>Registrar Primer Partido</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredGames.map((game) => {
            const isWon = game.myTeamScore > game.rivalScore;
            const teamTotals = calculateTeamTotals(game.playerStats || []);
            const isExpanded = expandedGameId === game.id;

            return (
              <div
                key={game.id}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl overflow-hidden shadow-xl transition duration-200"
              >
                {/* OVERALL GAME CARD HEADER */}
                <div className="p-5 sm:p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 border-b border-slate-800/60">
                  {/* Left: Rival Logo & Score */}
                  <div className="flex items-center gap-4">
                    <TeamLogo url={game.rivalLogoUrl} name={game.rivalTeamName} />

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border ${
                            isWon
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                              : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                          }`}
                        >
                          {isWon ? 'VICTORIA' : 'DERROTA'}
                        </span>

                        <span className="text-[10px] font-bold text-slate-300 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                          {game.locationType}
                        </span>

                        <span className="text-[10px] text-slate-300 font-mono">
                          {formatDateDdMmYyyy(game.matchDate)}
                        </span>
                      </div>

                      <h3 className="text-lg font-black text-white flex items-center gap-2 flex-wrap">
                        <span>vs {game.rivalTeamName}</span>
                        {game.videoUrl && (
                          <a
                            href={game.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 hover:border-slate-600 rounded-lg text-xs font-bold transition shadow-sm shrink-0 cursor-pointer"
                            title="Ver partido en YouTube"
                          >
                            <Youtube size={15} className="text-red-500 shrink-0" />
                            <span>YouTube</span>
                          </a>
                        )}
                      </h3>

                      <p className="text-xs text-slate-300 flex items-center gap-2">
                        <Award size={12} className="text-amber-500" />
                        <span>{game.competition}</span>
                      </p>
                    </div>
                  </div>

                  {/* Middle: Score Board */}
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3 px-6 text-center flex items-center gap-4 shadow-inner self-center sm:self-auto">
                    <div className="text-center">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">
                        {activeTeam.code || 'PAN'}
                      </span>
                      <span
                        className={`text-2xl font-black font-mono ${
                          isWon ? 'text-emerald-400' : 'text-slate-300'
                        }`}
                      >
                        {game.myTeamScore}
                      </span>
                    </div>

                    <span className="text-slate-600 font-black text-xl">-</span>

                    <div className="text-center">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">
                        RIVAL
                      </span>
                      <span
                        className={`text-2xl font-black font-mono ${
                          !isWon ? 'text-rose-400' : 'text-slate-300'
                        }`}
                      >
                        {game.rivalScore}
                      </span>
                    </div>
                  </div>

                  {/* Right: Team General Summary & Actions */}
                  <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto justify-between lg:justify-end">
                    {/* General Summary Chips */}
                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2 px-3">
                        <span className="text-[9px] text-slate-400 font-bold uppercase block">
                          % TC
                        </span>
                        <span className="font-mono font-black text-amber-400">
                          {teamTotals.fgPct}%
                        </span>
                      </div>

                      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2 px-3">
                        <span className="text-[9px] text-slate-400 font-bold uppercase block">
                          REB Tot
                        </span>
                        <span className="font-mono font-black text-emerald-400">
                          {teamTotals.rebounds}
                        </span>
                      </div>

                      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2 px-3">
                        <span className="text-[9px] text-slate-400 font-bold uppercase block">
                          AST Tot
                        </span>
                        <span className="font-mono font-black text-sky-400">
                          {teamTotals.assists}
                        </span>
                      </div>
                    </div>

                    {/* Action buttons with explicit gap & hover */}
                    <div className="flex items-center gap-3 shrink-0">
                      {game.videoUrl && (
                        <a
                          href={game.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-slate-600 rounded-xl transition cursor-pointer flex items-center justify-center shadow-sm"
                          title="Abrir Video del Partido en YouTube"
                        >
                          <Youtube size={16} className="text-red-500 shrink-0" />
                        </a>
                      )}

                      <button
                        onClick={() => setExpandedGameId(isExpanded ? null : game.id)}
                        className="px-3.5 py-2 bg-slate-950 hover:bg-slate-800 text-amber-400 border border-slate-800 hover:border-slate-700 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 shadow-sm"
                      >
                        <span>{isExpanded ? 'Ocultar Box Score' : 'Ver Box Score'}</span>
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>

                      {isCoach && (
                        <div className="flex items-center gap-2.5 border-l border-slate-800/80 pl-3">
                          <button
                            onClick={() => handleOpenEditGameModal(game)}
                            className="p-2 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 rounded-xl transition cursor-pointer"
                            title="Editar Partido"
                          >
                            <Edit2 size={14} />
                          </button>

                          <button
                            onClick={() => setDeletingGame(game)}
                            className="p-2 bg-slate-950 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 border border-slate-800 hover:border-rose-800/80 rounded-xl transition cursor-pointer group"
                            title="Eliminar Partido"
                          >
                            <Trash2 size={14} className="group-hover:text-rose-400 transition" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* EXPANDED BOX SCORE TABLE */}
                {isExpanded && (
                  <div className="bg-slate-950 p-5 sm:p-6 space-y-4 border-t border-slate-800/80 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <FileText className="text-amber-500" size={16} />
                        <h4 className="text-xs font-black text-white uppercase tracking-wider">
                          Tabla de Rendimiento Individual (Box Score Completo)
                        </h4>
                      </div>

                      <span className="text-[10px] font-mono text-slate-400">
                        {game.playerStats?.length || 0} Alumnos Registrados
                      </span>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto rounded-xl border border-slate-800 custom-scrollbar">
                      <table className="w-full text-left text-xs text-slate-200 border-collapse">
                        <thead>
                          <tr className="bg-slate-900 border-b border-slate-800 text-[10px] uppercase font-mono text-slate-400">
                            <th className="p-3 font-bold">Jugador</th>
                            <th className="p-3 font-bold text-center">POS</th>
                            <th className="p-3 font-bold text-center">MIN</th>
                            <th className="p-3 font-bold text-center text-amber-400">PTS</th>
                            <th className="p-3 font-bold text-center text-emerald-400">REB</th>
                            <th className="p-3 font-bold text-center text-sky-400">AST</th>
                            <th className="p-3 font-bold text-center">ROB</th>
                            <th className="p-3 font-bold text-center">PER</th>
                            <th className="p-3 font-bold text-center">2PT (M/A)</th>
                            <th className="p-3 font-bold text-center">3PT (M/A)</th>
                            <th className="p-3 font-bold text-center">TL (M/A)</th>
                            <th className="p-3 font-bold text-center">% TC</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 font-mono">
                          {game.playerStats?.map((ps) => {
                            const fgM = ps.fg2Made + ps.fg3Made;
                            const fgA = ps.fg2Attempted + ps.fg3Attempted;
                            const playerFgPct = fgA > 0 ? Math.round((fgM / fgA) * 100) : 0;

                            return (
                              <tr key={ps.studentId} className="hover:bg-slate-900/60 transition">
                                <td className="p-3 font-bold text-white font-sans flex items-center gap-2">
                                  <span>{ps.studentName}</span>
                                </td>
                                <td className="p-3 text-center text-slate-400">{ps.position || 'G'}</td>
                                <td className="p-3 text-center text-slate-400">{ps.minutesPlayed || 0}'</td>
                                <td className="p-3 text-center font-black text-amber-400 text-sm">
                                  {ps.points}
                                </td>
                                <td className="p-3 text-center font-bold text-emerald-400">
                                  {ps.rebounds}
                                </td>
                                <td className="p-3 text-center font-bold text-sky-400">
                                  {ps.assists}
                                </td>
                                <td className="p-3 text-center text-slate-300">{ps.steals}</td>
                                <td className="p-3 text-center text-slate-400">{ps.turnovers}</td>
                                <td className="p-3 text-center text-slate-300 text-[11px]">
                                  {ps.fg2Made}/{ps.fg2Attempted}
                                </td>
                                <td className="p-3 text-center text-slate-300 text-[11px]">
                                  {ps.fg3Made}/{ps.fg3Attempted}
                                </td>
                                <td className="p-3 text-center text-slate-300 text-[11px]">
                                  {ps.ftMade}/{ps.ftAttempted}
                                </td>
                                <td className="p-3 text-center font-black text-white">
                                  {playerFgPct}%
                                </td>
                              </tr>
                            );
                          })}

                          {/* TEAM TOTALS ROW */}
                          <tr className="bg-slate-900 font-bold border-t-2 border-slate-700 text-white">
                            <td className="p-3 font-extrabold uppercase font-sans text-amber-400">
                              TOTALES EQUIPO
                            </td>
                            <td className="p-3 text-center text-slate-500">-</td>
                            <td className="p-3 text-center text-slate-400">-</td>
                            <td className="p-3 text-center font-black text-amber-400 text-sm">
                              {teamTotals.points}
                            </td>
                            <td className="p-3 text-center font-black text-emerald-400 text-sm">
                              {teamTotals.rebounds}
                            </td>
                            <td className="p-3 text-center font-black text-sky-400 text-sm">
                              {teamTotals.assists}
                            </td>
                            <td className="p-3 text-center text-slate-200">{teamTotals.steals}</td>
                            <td className="p-3 text-center text-slate-200">{teamTotals.turnovers}</td>
                            <td className="p-3 text-center text-amber-300 text-[11px]">
                              {teamTotals.fg2Made}/{teamTotals.fg2Attempted} ({teamTotals.fg2Pct}%)
                            </td>
                            <td className="p-3 text-center text-amber-300 text-[11px]">
                              {teamTotals.fg3Made}/{teamTotals.fg3Attempted} ({teamTotals.fg3Pct}%)
                            </td>
                            <td className="p-3 text-center text-amber-300 text-[11px]">
                              {teamTotals.ftMade}/{teamTotals.ftAttempted} ({teamTotals.ftPct}%)
                            </td>
                            <td className="p-3 text-center font-black text-amber-400 text-sm">
                              {teamTotals.fgPct}%
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Coach Game Notes */}
                    {game.notes && (
                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-xs text-slate-300 space-y-1">
                        <span className="font-extrabold text-amber-400 block">
                          📝 Apuntes Tácticos del Entrenador:
                        </span>
                        <p className="text-slate-300 leading-relaxed">{game.notes}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* FORM / MODAL FOR CREATING OR EDITING GAME */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden my-8 max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950 shrink-0">
              <div className="flex items-center gap-2">
                <Trophy size={18} className="text-amber-500" />
                <h3 className="text-base font-black text-white">
                  {editingGameId ? 'Editar Partido y Box Score' : 'Registrar Nuevo Partido'}
                </h3>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmitGameForm} className="p-6 space-y-6 overflow-y-auto custom-scrollbar flex-1">
              {/* SECTION 1: GENERAL GAME DETAILS */}
              <div className="space-y-4">
                <h4 className="text-xs font-black uppercase text-amber-400 tracking-wider flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                  1. Información del Encuentro & Rival (Scouting Database)
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Rival Selector Dropdown */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300 block">
                      Seleccionar Equipo Rival (Base de Datos):
                    </label>
                    <select
                      value={rivalTeamId || rivalTeamName}
                      onChange={(e) => handleRivalSelectChange(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-amber-400 font-extrabold focus:outline-none focus:border-amber-500 cursor-pointer"
                    >
                      {scoutingReports.map((sr) => (
                        <option key={sr.id} value={sr.id} className="bg-slate-900 text-white">
                          {sr.rivalTeam} ({sr.competition || 'Scouting DB'})
                        </option>
                      ))}
                      <option value="Club Titanes" className="bg-slate-900 text-white">
                        Club Titanes
                      </option>
                      <option value="Academia Espartanos" className="bg-slate-900 text-white">
                        Academia Espartanos
                      </option>
                      <option value="Otro Rival Personalizado" className="bg-slate-900 text-white">
                        + Otro Rival Personalizado
                      </option>
                    </select>
                  </div>

                  {/* Rival Name if Custom */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300 block">
                      Nombre Confirmado del Rival:
                    </label>
                    <input
                      type="text"
                      value={rivalTeamName}
                      onChange={(e) => setRivalTeamName(e.target.value)}
                      placeholder="Ej. Club Titanes"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  {/* Match Date */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300 block">Fecha:</label>
                    <input
                      type="date"
                      value={matchDate}
                      onChange={(e) => setMatchDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  {/* Local / Visitante */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300 block">Condición:</label>
                    <div className="flex bg-slate-950 border border-slate-800 rounded-xl p-1 gap-1">
                      <button
                        type="button"
                        onClick={() => setLocationType('Local')}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                          locationType === 'Local'
                            ? 'bg-amber-500 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Local
                      </button>
                      <button
                        type="button"
                        onClick={() => setLocationType('Visitante')}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                          locationType === 'Visitante'
                            ? 'bg-amber-500 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Visitante
                      </button>
                    </div>
                  </div>

                  {/* Competition */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300 block">Competición / Liga:</label>
                    <input
                      type="text"
                      value={competition}
                      onChange={(e) => setCompetition(e.target.value)}
                      placeholder="Ej. Liga Regional - Fecha 4"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  {/* Scores */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300 block">
                      Marcador Final (Nuestro : Rival):
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={myTeamScore}
                        onChange={(e) => setMyTeamScore(Number(e.target.value))}
                        className="w-1/2 bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-center font-mono font-black text-emerald-400 focus:outline-none focus:border-emerald-500"
                        placeholder="75"
                      />
                      <span className="text-slate-500 font-black">-</span>
                      <input
                        type="number"
                        value={rivalScore}
                        onChange={(e) => setRivalScore(Number(e.target.value))}
                        className="w-1/2 bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-center font-mono font-black text-rose-400 focus:outline-none focus:border-rose-500"
                        placeholder="68"
                      />
                    </div>
                  </div>

                  {/* Video URL (YouTube / Partido) */}
                  <div className="space-y-1 sm:col-span-2 lg:col-span-3">
                    <label className="text-xs font-bold text-slate-300 block flex items-center gap-1.5">
                      <Youtube size={15} className="text-red-500" />
                      <span>URL del Video / Edición de YouTube del Partido:</span>
                    </label>
                    <input
                      type="url"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      placeholder="Ej. https://www.youtube.com/watch?v=... o https://youtu.be/..."
                      className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl p-2.5 text-xs text-white placeholder:text-slate-600 focus:outline-none font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2: PLAYER STATS ENTRY LIST */}
              <div className="space-y-4 pt-2 border-t border-slate-800">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase text-amber-400 tracking-wider flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    2. Entrada de Datos por Alumno (Base de Datos Alumnos)
                  </h4>

                  <button
                    type="button"
                    onClick={handleAddPlayerRow}
                    className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 text-amber-400 border border-slate-800 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1 shrink-0"
                  >
                    <Plus size={14} />
                    <span>+ Añadir Alumno</span>
                  </button>
                </div>

                <p className="text-xs text-slate-400">
                  Selecciona a cada jugador de tu plantilla y completa sus estadísticas individuales.
                </p>

                {/* List of Player Stat Rows */}
                <div className="space-y-3">
                  {formPlayerStats.map((pStat, idx) => (
                    <div
                      key={idx}
                      className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        {/* Student Dropdown */}
                        <div className="flex items-center gap-2 flex-1 w-full sm:w-auto">
                          <span className="text-xs font-mono font-bold text-slate-500">
                            #{idx + 1}
                          </span>
                          <select
                            value={pStat.studentId}
                            onChange={(e) => handleUpdatePlayerStat(idx, 'studentId', e.target.value)}
                            className="bg-slate-900 border border-slate-800 rounded-xl p-2 text-xs font-bold text-white focus:outline-none focus:border-amber-500 cursor-pointer flex-1"
                          >
                            {students.map((s) => (
                              <option key={s.id} value={s.id} className="bg-slate-900 text-white">
                                {s.name} ({s.position})
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Total Calculated Points display & Remove button */}
                        <div className="flex items-center gap-3">
                          <div className="text-xs font-bold text-amber-400 bg-amber-500/10 px-3 py-1 rounded-xl border border-amber-500/20">
                            PTS: <span className="font-mono font-black text-sm">{pStat.points}</span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemovePlayerRow(idx)}
                            className="text-slate-500 hover:text-rose-400 p-1.5 transition cursor-pointer"
                            title="Quitar jugador"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      {/* Numerical Stats Inputs */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-xs">
                        <div>
                          <label className="text-[10px] text-slate-500 block font-bold">REB</label>
                          <input
                            type="number"
                            value={pStat.rebounds}
                            onChange={(e) => handleUpdatePlayerStat(idx, 'rebounds', Number(e.target.value))}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-center font-mono font-bold text-white"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] text-slate-500 block font-bold">AST</label>
                          <input
                            type="number"
                            value={pStat.assists}
                            onChange={(e) => handleUpdatePlayerStat(idx, 'assists', Number(e.target.value))}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-center font-mono font-bold text-white"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] text-slate-500 block font-bold">ROB</label>
                          <input
                            type="number"
                            value={pStat.steals}
                            onChange={(e) => handleUpdatePlayerStat(idx, 'steals', Number(e.target.value))}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-center font-mono font-bold text-white"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] text-slate-500 block font-bold">PER</label>
                          <input
                            type="number"
                            value={pStat.turnovers}
                            onChange={(e) => handleUpdatePlayerStat(idx, 'turnovers', Number(e.target.value))}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-center font-mono font-bold text-white"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] text-slate-500 block font-bold">2PM / 2PA</label>
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              value={pStat.fg2Made}
                              onChange={(e) => handleUpdatePlayerStat(idx, 'fg2Made', Number(e.target.value))}
                              className="w-1/2 bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-center font-mono font-bold text-emerald-400"
                              title="2PT Anotados"
                            />
                            <span className="text-slate-600">/</span>
                            <input
                              type="number"
                              value={pStat.fg2Attempted}
                              onChange={(e) => handleUpdatePlayerStat(idx, 'fg2Attempted', Number(e.target.value))}
                              className="w-1/2 bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-center font-mono font-bold text-slate-300"
                              title="2PT Intentados"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] text-slate-500 block font-bold">3PM / 3PA</label>
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              value={pStat.fg3Made}
                              onChange={(e) => handleUpdatePlayerStat(idx, 'fg3Made', Number(e.target.value))}
                              className="w-1/2 bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-center font-mono font-bold text-emerald-400"
                              title="3PT Anotados"
                            />
                            <span className="text-slate-600">/</span>
                            <input
                              type="number"
                              value={pStat.fg3Attempted}
                              onChange={(e) => handleUpdatePlayerStat(idx, 'fg3Attempted', Number(e.target.value))}
                              className="w-1/2 bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-center font-mono font-bold text-slate-300"
                              title="3PT Intentados"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] text-slate-500 block font-bold">FTM / FTA</label>
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              value={pStat.ftMade}
                              onChange={(e) => handleUpdatePlayerStat(idx, 'ftMade', Number(e.target.value))}
                              className="w-1/2 bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-center font-mono font-bold text-emerald-400"
                              title="Tiros Libres Anotados"
                            />
                            <span className="text-slate-600">/</span>
                            <input
                              type="number"
                              value={pStat.ftAttempted}
                              onChange={(e) => handleUpdatePlayerStat(idx, 'ftAttempted', Number(e.target.value))}
                              className="w-1/2 bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-center font-mono font-bold text-slate-300"
                              title="Tiros Libres Intentados"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] text-slate-500 block font-bold">Minutos</label>
                          <input
                            type="number"
                            value={pStat.minutesPlayed}
                            onChange={(e) => handleUpdatePlayerStat(idx, 'minutesPlayed', Number(e.target.value))}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-center font-mono font-bold text-white"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* SECTION 3: COACH NOTES */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <label className="text-xs font-bold text-slate-300 block">
                  Notas / Conclusiones del Entrenador:
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ej. Excelente intensidad en el 3er cuarto, se debe corregir el box out en tiros libres..."
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-3 text-xs text-white placeholder:text-slate-600 focus:outline-none min-h-[70px]"
                />
              </div>

              {/* Form Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-950 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg cursor-pointer transition flex items-center gap-2"
                >
                  <CheckCircle2 size={16} />
                  <span>Guardar Partido y Estadísticas</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL FOR DELETING GAME */}
      <ConfirmModal
        isOpen={!!deletingGame}
        title="Eliminar Partido"
        message={`¿Estás seguro de que deseas eliminar el partido vs ${deletingGame?.opponentName} del historial?`}
        confirmText="Eliminar Partido"
        onConfirm={() => {
          if (deletingGame) {
            onDeleteGame(deletingGame.id);
            onShowToast(`Partido vs ${deletingGame.opponentName} eliminado`, 'info');
            setDeletingGame(null);
          }
        }}
        onClose={() => setDeletingGame(null)}
      />
    </div>
  );
};
