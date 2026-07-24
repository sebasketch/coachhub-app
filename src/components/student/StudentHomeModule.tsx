import React, { useState } from 'react';
import {
  StudentProfile,
  AttendanceRecord,
  WorkoutSubmission,
  Category,
  Team,
  UserRole,
  GameRecord,
  Announcement,
} from '../../types';
import {
  Trophy,
  CalendarCheck,
  Dumbbell,
  Target,
  Flame,
  User,
  Shield,
  Layers,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  TrendingUp,
  Clock,
  MapPin,
  Calendar,
  Sparkles,
  Award,
  BarChart2,
  Percent,
  Megaphone,
  ChevronDown,
  ChevronUp,
  Filter,
  Tag,
  Users,
  FileSearch,
} from 'lucide-react';

interface StudentHomeModuleProps {
  student: StudentProfile;
  students: StudentProfile[];
  attendanceRecords: AttendanceRecord[];
  workoutSubmissions: WorkoutSubmission[];
  categories: Category[];
  activeTeam: Team;
  currentRole: UserRole;
  games?: GameRecord[];
  announcements?: Announcement[];
  onGoToWorkouts: () => void;
  onGoToAttendance: () => void;
  onGoToGames?: () => void;
  onGoToBulletin?: () => void;
  onGoToScouting?: (rivalTeamName?: string, categoryName?: string) => void;
}

export const StudentHomeModule: React.FC<StudentHomeModuleProps> = ({
  student,
  students,
  attendanceRecords,
  workoutSubmissions,
  categories,
  activeTeam,
  currentRole,
  games = [],
  announcements = [],
  onGoToWorkouts,
  onGoToAttendance,
  onGoToGames,
  onGoToBulletin,
  onGoToScouting,
}) => {
  const [expandedAnnounceIds, setExpandedAnnounceIds] = useState<Record<string, boolean>>({});

  if (!student) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-3 text-slate-400">
        <User size={32} className="mx-auto text-amber-500" />
        <p className="text-sm font-bold text-white">No hay alumno seleccionado.</p>
        <p className="text-xs">Por favor selecciona un alumno activo en la barra superior para ver su Inicio.</p>
      </div>
    );
  }

  // 1. Registered Workshop / Category
  const registeredCategory = categories.find((c) => c.id === student.categoryId) || categories[0];

  // 2. Attendance Stats for this student
  const studentAttendanceLogs = attendanceRecords.filter((rec) =>
    rec.records.some((r) => r.studentId === student.id)
  );

  let presentCount = 0;
  let totalSessionsForStudent = studentAttendanceLogs.length;

  studentAttendanceLogs.forEach((rec) => {
    const log = rec.records.find((r) => r.studentId === student.id);
    if (log && log.status === 'present') {
      presentCount++;
    }
  });

  const calculatedAttendancePct =
    totalSessionsForStudent > 0
      ? Math.round((presentCount / totalSessionsForStudent) * 100)
      : student.attendancePct || 100;

  // 3. Workout Submissions for this student
  const myWorkoutSubmissions = workoutSubmissions.filter((sub) => sub.studentId === student.id);

  // 4. Ranking Position
  const sortedByWorkouts = [...students].sort((a, b) => b.completedWorkouts - a.completedWorkouts);
  const workoutRankIndex = sortedByWorkouts.findIndex((s) => s.id === student.id);
  const workoutRank = workoutRankIndex >= 0 ? workoutRankIndex + 1 : 1;

  const sortedByShooting = [...students].sort((a, b) => b.shootingPct - a.shootingPct);
  const shootingRankIndex = sortedByShooting.findIndex((s) => s.id === student.id);
  const shootingRank = shootingRankIndex >= 0 ? shootingRankIndex + 1 : 1;

  // 5. Match Statistics & Performance for this Student
  const studentGamesWithStats = games
    .filter((g) => g.playerStats?.some((ps) => ps.studentId === student.id))
    .sort((a, b) => b.matchDate.localeCompare(a.matchDate));

  const recent3Games = studentGamesWithStats.slice(0, 3);

  let totalPoints = 0;
  let totalRebounds = 0;
  let totalAssists = 0;
  let totalSteals = 0;
  let totalFg2M = 0;
  let totalFg2A = 0;
  let totalFg3M = 0;
  let totalFg3A = 0;
  let totalFtM = 0;
  let totalFtA = 0;
  const gamesPlayedCount = studentGamesWithStats.length;

  studentGamesWithStats.forEach((g) => {
    const ps = g.playerStats.find((p) => p.studentId === student.id);
    if (ps) {
      totalPoints += ps.points || 0;
      totalRebounds += ps.rebounds || 0;
      totalAssists += ps.assists || 0;
      totalSteals += ps.steals || 0;
      totalFg2M += ps.fg2Made || 0;
      totalFg2A += ps.fg2Attempted || 0;
      totalFg3M += ps.fg3Made || 0;
      totalFg3A += ps.fg3Attempted || 0;
      totalFtM += ps.ftMade || 0;
      totalFtA += ps.ftAttempted || 0;
    }
  });

  const ppg = gamesPlayedCount > 0 ? (totalPoints / gamesPlayedCount).toFixed(1) : '0.0';
  const rpg = gamesPlayedCount > 0 ? (totalRebounds / gamesPlayedCount).toFixed(1) : '0.0';
  const apg = gamesPlayedCount > 0 ? (totalAssists / gamesPlayedCount).toFixed(1) : '0.0';

  const fg2Pct = totalFg2A > 0 ? Math.round((totalFg2M / totalFg2A) * 100) : 0;
  const fg3Pct = totalFg3A > 0 ? Math.round((totalFg3M / totalFg3A) * 100) : 0;
  const ftPct = totalFtA > 0 ? Math.round((totalFtM / totalFtA) * 100) : 0;

  const formatDdMmYyyy = (dateStr: string) => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateStr;
  };

  const studentWorkshopName = student.taller || registeredCategory.name;

  const studentAnnouncements = (announcements || []).filter((a) => {
    if (!a.targetCategoryIds || a.targetCategoryIds.length === 0 || a.targetCategoryIds.includes('all')) {
      return true;
    }
    if (a.targetCategoryIds.includes(student.categoryId) || a.categoryId === student.categoryId) {
      return true;
    }
    if (a.targetCategoryNames?.some((n) => n.toLowerCase().includes(studentWorkshopName.toLowerCase()))) {
      return true;
    }
    return false;
  });

  return (
    <div className="space-y-6 text-slate-100 selection:bg-amber-500 selection:text-black">
      {/* HEADER BANNER: STUDENT GREETING & PROFILE HIGHLIGHT */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
          <Trophy size={260} className="text-amber-500" />
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-5">
            <div className="relative">
              <img
                src={student.avatar}
                alt={student.name}
                className="w-20 h-20 rounded-2xl object-cover border-2 border-amber-500 shadow-xl shadow-amber-500/20"
              />
              <span className="absolute -bottom-2 -right-2 bg-amber-500 text-slate-950 font-black text-[11px] px-2 py-0.5 rounded-full border border-slate-900 shadow">
                #{student.position}
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
                  Panel Principal de Alumno
                </span>
                <span className="text-[10px] font-bold text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                  {activeTeam?.name || 'Equipo'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                ¡Hola, {student.name}! 👋
              </h1>

              <p className="text-xs text-slate-400 flex flex-wrap items-center gap-3">
                <span>Posición: <strong className="text-white">{student.position}</strong></span>
                <span>•</span>
                <span>Edad: <strong className="text-white">{student.age} años</strong></span>
                <span>•</span>
                <span>Estatura: <strong className="text-white">{student.height}</strong></span>
              </p>

              {/* Badges de Talleres Asignados */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Talleres:</span>
                {(student.tallerIds || student.talleresAsignados || [student.categoryId]).map((tid) => {
                  const cat = (registeredCategory && registeredCategory.id === tid) ? registeredCategory : null;
                  const catName = cat ? cat.name : (tid === 'cat-sub13' ? 'Sub-13 Competitivo' : tid === 'cat-sub15' ? 'Sub-15 Desarrollo' : tid === 'cat-taller-tiro' ? 'Taller de Tiro Verano' : tid);
                  return (
                    <span
                      key={tid}
                      className="px-2.5 py-0.5 bg-amber-500/15 border border-amber-500/30 text-amber-400 font-extrabold text-[10px] rounded-lg shadow-sm"
                    >
                      {catName}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onGoToWorkouts}
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-2 transition cursor-pointer"
            >
              <Dumbbell size={16} />
              <span>Mis Workouts</span>
            </button>
          </div>
        </div>
      </div>

      {/* CENTRO DE NOVEDADES Y PRÓXIMOS EVENTOS (SEGMENTADO POR TALLER) */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Megaphone size={18} />
              </span>
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <span>Centro de Novedades y Próximos Eventos</span>
                  <span className="text-[10px] font-black uppercase bg-amber-500 text-slate-950 px-2.5 py-0.5 rounded-full">
                    En Vivo
                  </span>
                </h2>
                <p className="text-xs text-slate-400">
                  Anuncios oficiales y citaciones filtradas para tu taller: <strong className="text-amber-400">{studentWorkshopName}</strong>
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-stretch sm:self-auto bg-slate-950 px-3 py-1.5 rounded-2xl border border-slate-800 text-xs font-black text-amber-400">
            <Target size={14} className="text-amber-400" />
            <span>Mi Taller ({studentAnnouncements.length})</span>
          </div>
        </div>

        {/* ANNOUNCEMENT FEED LIST */}
        {studentAnnouncements.length === 0 ? (
          <div className="py-10 text-center bg-slate-950/60 border border-slate-800/80 rounded-2xl p-6 space-y-2">
            <Sparkles size={28} className="mx-auto text-amber-400/60" />
            <p className="text-sm font-bold text-slate-300">No hay avisos pendientes para tu taller ({studentWorkshopName}).</p>
            <p className="text-xs text-slate-500">
              ¡Estás al día! Revisa periódicamente para enterarte de citaciones a partidos y cambios de horario.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {studentAnnouncements.map((a) => {
              const isUrgent = a.urgency === 'Alerta Urgente' || a.urgency === 'Urgente';
              const isGame = a.urgency === 'Próximo Partido' || a.urgency === 'Partido';
              const isEvent = a.urgency === 'Evento';
              const isExpanded = !!expandedAnnounceIds[a.id];

              return (
                <div
                  key={a.id}
                  className={`rounded-2xl p-4.5 shadow-xl transition flex flex-col justify-between space-y-3 relative overflow-hidden ${
                    isUrgent
                      ? 'bg-gradient-to-br from-rose-950/80 via-slate-900 to-slate-950 border-2 border-rose-500 shadow-rose-950/40'
                      : isGame
                      ? 'bg-gradient-to-br from-amber-950/50 via-slate-900 to-slate-950 border border-amber-500/80 shadow-amber-950/20'
                      : isEvent
                      ? 'bg-gradient-to-br from-emerald-950/50 via-slate-900 to-slate-950 border border-emerald-500/80 shadow-emerald-950/20'
                      : 'bg-slate-950 border border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {/* Decorative glowing background accent for urgent */}
                  {isUrgent && (
                    <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-full blur-2xl pointer-events-none" />
                  )}

                  <div className="space-y-2.5 relative z-10">
                    {/* Header Tags */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase flex items-center gap-1.5 ${
                            isUrgent
                              ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30'
                              : isGame
                              ? 'bg-amber-500 text-slate-950 font-black'
                              : isEvent
                              ? 'bg-emerald-500 text-slate-950 font-black'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {isUrgent && <AlertTriangle size={12} className="animate-pulse" />}
                          {isGame && <Trophy size={12} />}
                          {isEvent && <Sparkles size={12} />}
                          {!isUrgent && !isGame && !isEvent && <Megaphone size={12} />}
                          <span>{a.urgency}</span>
                        </span>

                        {a.targetCategoryNames && a.targetCategoryNames.length > 0 && (
                          <span className="text-[10px] font-bold text-slate-300 bg-slate-900 px-2 py-0.5 rounded-full border border-slate-800 flex items-center gap-1">
                            <Tag size={10} className="text-amber-400" />
                            <span>{a.targetCategoryNames[0]}</span>
                          </span>
                        )}
                      </div>

                      <span className="text-[10px] font-mono text-slate-400 font-bold">
                        {new Date(a.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    {/* Title */}
                    <h3
                      className={`text-sm font-black leading-snug ${
                        isUrgent ? 'text-rose-200' : isGame ? 'text-amber-200' : 'text-white'
                      }`}
                    >
                      {a.title}
                    </h3>

                    {/* Game or Event Highlight Box */}
                    {(a.eventDate || a.eventTime || a.eventLocation || a.rivalName) && (
                      <div className="bg-slate-950/90 border border-slate-800/90 rounded-xl p-3 space-y-2 text-xs font-mono">
                        {a.rivalName && (
                          <div className="flex items-center justify-between text-rose-400 font-black text-xs">
                            <div className="flex items-center gap-2">
                              <Trophy size={14} />
                              <span>VS {a.rivalName}</span>
                            </div>
                            <span className="text-[10px] bg-rose-500/10 text-rose-300 px-2 py-0.5 rounded border border-rose-500/20 font-sans uppercase">
                              Partido Confirmado
                            </span>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-3 text-slate-300 text-[11px]">
                          {a.eventDate && (
                            <div className="flex items-center gap-1 text-amber-400 font-bold">
                              <Calendar size={13} />
                              <span>{formatDdMmYyyy(a.eventDate)}</span>
                            </div>
                          )}
                          {a.eventTime && (
                            <div className="flex items-center gap-1 text-sky-400 font-bold">
                              <Clock size={13} />
                              <span>{a.eventTime}</span>
                            </div>
                          )}
                          {a.eventLocation && (
                            <div className="flex items-center gap-1 text-emerald-400 font-bold">
                              <MapPin size={13} />
                              <span>{a.eventLocation}</span>
                            </div>
                          )}
                        </div>

                        {/* Tactical Bridge Button for Scouting Analysis */}
                        {(a.rivalName || isGame) && onGoToScouting && (
                          <div className="pt-1.5 border-t border-slate-800/80">
                            <button
                              onClick={() =>
                                onGoToScouting(
                                  a.rivalName || 'Club Titanes',
                                  student.taller || 'Sub-13 Competitivo'
                                )
                              }
                              className="w-full px-3 py-2 bg-gradient-to-r from-sky-500/20 via-emerald-500/20 to-sky-500/20 hover:from-sky-500/30 hover:to-emerald-500/30 text-sky-300 hover:text-white border border-sky-500/50 hover:border-emerald-400 font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 transition cursor-pointer shadow-md shadow-sky-950/40 group font-sans"
                            >
                              <FileSearch size={15} className="text-sky-400 group-hover:scale-110 transition-transform" />
                              <span>🔍 Analizar Rival (Scouting)</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Message Body */}
                    <div className="text-xs text-slate-300 leading-relaxed space-y-1">
                      <p className={!isExpanded && a.message.length > 120 ? 'line-clamp-2' : ''}>
                        {a.message}
                      </p>

                      {a.message.length > 120 && (
                        <button
                          onClick={() =>
                            setExpandedAnnounceIds((prev) => ({
                              ...prev,
                              [a.id]: !prev[a.id],
                            }))
                          }
                          className="text-[11px] text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 cursor-pointer pt-1"
                        >
                          <span>{isExpanded ? 'Ver menos' : 'Leer mensaje completo'}</span>
                          {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Footer Author & Link */}
                  <div className="flex items-center justify-between text-[10px] text-slate-500 pt-2 border-t border-slate-800/60 relative z-10">
                    <span>Publicado por: {a.author}</span>
                    {onGoToBulletin && (
                      <button
                        onClick={onGoToBulletin}
                        className="text-amber-400 hover:underline font-bold cursor-pointer"
                      >
                        Ver en Tablón →
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* METRICS ROW (4 KEY CARDS) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Asistencia */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
              ASISTENCIA
            </span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <CalendarCheck size={16} />
            </div>
          </div>
          <div>
            <span className="text-2xl font-black text-white font-mono">{calculatedAttendancePct}%</span>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {presentCount} de {totalSessionsForStudent || student.attendancePct ? totalSessionsForStudent : 0} clases presentes
            </p>
          </div>
        </div>

        {/* Metric 2: Workouts Completados */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
              WORKOUTS TERMINADAS
            </span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Dumbbell size={16} />
            </div>
          </div>
          <div>
            <span className="text-2xl font-black text-emerald-400 font-mono">
              {myWorkoutSubmissions.length || student.completedWorkouts}
            </span>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Entrenamientos registrados
            </p>
          </div>
        </div>

        {/* Metric 3: Ranking General */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
              POSICIÓN RANKING
            </span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Trophy size={16} />
            </div>
          </div>
          <div>
            <span className="text-2xl font-black text-amber-400 font-mono">#{workoutRank}</span>
            <p className="text-[11px] text-slate-400 mt-0.5">
              De {students.length} alumnos en el ranking
            </p>
          </div>
        </div>

        {/* Metric 4: % Tiro & Racha */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
              EFECTIVIDAD & RACHA
            </span>
            <div className="p-2 rounded-xl bg-orange-500/10 text-orange-400 border border-orange-500/20">
              <Flame size={16} />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xl font-black text-white font-mono">{student.shootingPct}%</span>
              <p className="text-[10px] text-slate-400">% Tiro Global</p>
            </div>
            <div className="text-right">
              <span className="text-xl font-black text-orange-400 font-mono">{student.streakDays}d</span>
              <p className="text-[10px] text-slate-400">Racha activa</p>
            </div>
          </div>
        </div>
      </div>

      {/* MATCH STATS SECTION (TARJETA 1 & TARJETA 2) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* TARJETA 2: ESTADÍSTICAS ACUMULADAS (OVERVIEW) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <BarChart2 className="text-amber-500" size={18} />
                <h2 className="text-sm font-black text-white uppercase tracking-wider">
                  Estadísticas Acumuladas (Overview)
                </h2>
              </div>
              <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
                {gamesPlayedCount} Partidos
              </span>
            </div>

            {/* Big Metrics Grid (PPG, RPG, APG) */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-center">
                <span className="text-[10px] text-slate-500 font-extrabold uppercase block">PPG</span>
                <span className="text-2xl font-black text-amber-400 font-mono">{ppg}</span>
                <span className="text-[9px] text-slate-500 font-semibold block mt-0.5">Puntos / Partido</span>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-center">
                <span className="text-[10px] text-slate-500 font-extrabold uppercase block">RPG</span>
                <span className="text-2xl font-black text-emerald-400 font-mono">{rpg}</span>
                <span className="text-[9px] text-slate-500 font-semibold block mt-0.5">Rebotes / Partido</span>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-center">
                <span className="text-[10px] text-slate-500 font-extrabold uppercase block">APG</span>
                <span className="text-2xl font-black text-sky-400 font-mono">{apg}</span>
                <span className="text-[9px] text-slate-500 font-semibold block mt-0.5">Asist. / Partido</span>
              </div>
            </div>

            {/* Shooting Percentage Progress Bars */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3.5">
              <span className="text-xs font-black text-slate-300 uppercase tracking-wider block">
                % Efectividad de Tiro en Partidos
              </span>

              {/* 2PT Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400 font-sans font-bold">Tiros de 2 Puntos (2PT)</span>
                  <span className="font-bold text-amber-400">{fg2Pct}% ({totalFg2M}/{totalFg2A})</span>
                </div>
                <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className="h-full bg-amber-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(fg2Pct, 100)}%` }}
                  ></div>
                </div>
              </div>

              {/* 3PT Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400 font-sans font-bold">Triples (3PT)</span>
                  <span className="font-bold text-sky-400">{fg3Pct}% ({totalFg3M}/{totalFg3A})</span>
                </div>
                <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className="h-full bg-sky-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(fg3Pct, 100)}%` }}
                  ></div>
                </div>
              </div>

              {/* FT Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400 font-sans font-bold">Tiros Libres (TL)</span>
                  <span className="font-bold text-emerald-400">{ftPct}% ({totalFtM}/{totalFtA})</span>
                </div>
                <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(ftPct, 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {onGoToGames && (
            <button
              onClick={onGoToGames}
              className="w-full py-2.5 bg-slate-950 hover:bg-slate-800 text-amber-400 font-black text-xs rounded-xl border border-slate-800 transition cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Ver Todos los Partidos & Box Scores Completos</span>
              <BarChart2 size={14} />
            </button>
          )}
        </div>

        {/* TARJETA 1: MI RENDIMIENTO RECIENTE (ÚLTIMOS 3 PARTIDOS) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Trophy className="text-amber-500" size={18} />
              <h2 className="text-sm font-black text-white uppercase tracking-wider">
                Mi Rendimiento Reciente (Últimos Partidos)
              </h2>
            </div>
            {onGoToGames && (
              <button
                onClick={onGoToGames}
                className="text-xs text-amber-400 hover:text-amber-300 font-extrabold transition cursor-pointer"
              >
                Ver Módulo Completo →
              </button>
            )}
          </div>

          {recent3Games.length === 0 ? (
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-8 text-center space-y-2 text-slate-400">
              <Award size={32} className="mx-auto text-slate-600" />
              <p className="text-xs font-bold text-white">No hay estadísticas de partidos para tu usuario aún.</p>
              <p className="text-[11px] text-slate-500">
                Tu entrenador ingresará tus estadísticas cuando juegues en los partidos oficiales del equipo.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {recent3Games.map((game) => {
                const ps = game.playerStats.find((p) => p.studentId === student.id);
                if (!ps) return null;

                const isWon = game.myTeamScore > game.rivalScore;
                const fgM = ps.fg2Made + ps.fg3Made;
                const fgA = ps.fg2Attempted + ps.fg3Attempted;
                const matchFgPct = fgA > 0 ? Math.round((fgM / fgA) * 100) : 0;

                return (
                  <div
                    key={game.id}
                    className="bg-slate-950 border border-slate-800 hover:border-amber-500/50 rounded-2xl p-4 space-y-3 shadow-xl transition flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      {/* Game Header */}
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-[9px] font-black uppercase px-2 py-0.5 rounded border ${
                            isWon
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                              : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                          }`}
                        >
                          {isWon ? 'VICTORIA' : 'DERROTA'}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {formatDdMmYyyy(game.matchDate)}
                        </span>
                      </div>

                      {/* Opponent & Score */}
                      <div>
                        <h3 className="text-xs font-black text-white truncate">
                          vs {game.rivalTeamName}
                        </h3>
                        <p className="text-[11px] font-mono text-slate-400 font-bold mt-0.5">
                          Marcador: <span className="text-white">{game.myTeamScore} - {game.rivalScore}</span>
                        </p>
                      </div>

                      {/* Individual Stats Highlights */}
                      <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-2.5 space-y-2">
                        <div className="flex items-center justify-around text-center">
                          <div>
                            <span className="text-[9px] text-slate-500 font-bold uppercase block">PTS</span>
                            <span className="text-base font-black text-amber-400 font-mono">{ps.points}</span>
                          </div>
                          <div className="w-px h-6 bg-slate-800"></div>
                          <div>
                            <span className="text-[9px] text-slate-500 font-bold uppercase block">REB</span>
                            <span className="text-base font-black text-emerald-400 font-mono">{ps.rebounds}</span>
                          </div>
                          <div className="w-px h-6 bg-slate-800"></div>
                          <div>
                            <span className="text-[9px] text-slate-500 font-bold uppercase block">AST</span>
                            <span className="text-base font-black text-sky-400 font-mono">{ps.assists}</span>
                          </div>
                        </div>

                        <div className="border-t border-slate-800/80 pt-1.5 text-[10px] font-mono text-slate-400 flex items-center justify-between">
                          <span>ROB: <strong className="text-white">{ps.steals}</strong></span>
                          <span>%TC: <strong className="text-amber-400">{matchFgPct}%</strong></span>
                          <span>MIN: <strong className="text-slate-300">{ps.minutesPlayed}'</strong></span>
                        </div>
                      </div>
                    </div>

                    <div className="text-[10px] text-slate-500 font-mono text-center">
                      2PT: {ps.fg2Made}/{ps.fg2Attempted} • 3PT: {ps.fg3Made}/{ps.fg3Attempted}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* MAIN TWO-COLUMN DASHBOARD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (7 COLS): WORKOUTS, TALLERES & ASISTENCIAS */}
        <div className="lg:col-span-7 space-y-6">
          {/* Box 1: Workouts Completadas */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Dumbbell className="text-amber-500" size={18} />
                <h2 className="text-sm font-black text-white uppercase tracking-wider">
                  Workouts Terminadas ({myWorkoutSubmissions.length})
                </h2>
              </div>
              <button
                onClick={onGoToWorkouts}
                className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow cursor-pointer transition"
              >
                + Iniciar Nuevo Workout
              </button>
            </div>

            {myWorkoutSubmissions.length === 0 ? (
              <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-6 text-center text-xs text-slate-400 space-y-2">
                <p className="font-bold text-white">¡Aún no has completado tu primer workout!</p>
                <p className="text-[11px] text-slate-500">
                  Ve al módulo de Workouts & Ranking para registrar tus tiros y subir en el ranking.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {myWorkoutSubmissions.map((sub) => {
                  const shotPct =
                    sub.shotsAttempted && sub.shotsAttempted > 0
                      ? Math.round(((sub.shotsMade || 0) / sub.shotsAttempted) * 100)
                      : null;

                  return (
                    <div
                      key={sub.id}
                      className="bg-slate-950 border border-slate-800/90 rounded-2xl p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-slate-400 font-bold">
                          📅 {formatDdMmYyyy(sub.date)} • {sub.durationMinutes} min
                        </span>
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          Completado
                        </span>
                      </div>

                      <h3 className="text-sm font-extrabold text-white">{sub.workoutTitle}</h3>

                      {shotPct !== null && (
                        <div className="flex items-center gap-3 bg-slate-900 p-2.5 rounded-xl border border-slate-800 text-xs">
                          <Target size={16} className="text-amber-500 shrink-0" />
                          <div>
                            <span className="text-[10px] text-slate-500 font-bold block uppercase">
                              Tiros Lanzados:
                            </span>
                            <span className="font-mono font-black text-amber-400">
                              {sub.shotsMade} / {sub.shotsAttempted} ({shotPct}% efectividad)
                            </span>
                          </div>
                        </div>
                      )}

                      {sub.notes && (
                        <p className="text-xs text-slate-400 italic bg-slate-900/50 p-2 rounded-lg border border-slate-800/50">
                          "{sub.notes}"
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Box 2: Taller Registrado */}
          {registeredCategory && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Layers className="text-amber-500" size={18} />
                  <h2 className="text-sm font-black text-white uppercase tracking-wider">
                    Taller Registrado
                  </h2>
                </div>
                <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20 font-bold">
                  Inscrito
                </span>
              </div>

              <div>
                <h3 className="text-base font-black text-amber-400">{registeredCategory.name}</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Categoría oficial asignada en el club.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center gap-2">
                  <Calendar size={16} className="text-amber-500 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block uppercase">DÍAS</span>
                    <span className="font-extrabold text-white text-[11px]">
                      {registeredCategory.scheduleDays?.join(', ') || 'Lunes, Miércoles'}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center gap-2">
                  <Clock size={16} className="text-amber-500 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block uppercase">HORARIO</span>
                    <span className="font-extrabold text-amber-400 text-[11px]">
                      {registeredCategory.scheduleTime || '16:00 - 18:00 hrs'}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center gap-2">
                  <MapPin size={16} className="text-amber-500 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block uppercase">LUGAR</span>
                    <span className="font-semibold text-slate-300 text-[11px]">
                      {registeredCategory.location || 'Gimnasio Principal'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Box 3: Mis Asistencias Recientes */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <CalendarCheck className="text-amber-500" size={18} />
                <h2 className="text-sm font-black text-white uppercase tracking-wider">
                  Historial de Asistencias Recientes
                </h2>
              </div>
            </div>

            {studentAttendanceLogs.length === 0 ? (
              <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-6 text-center text-xs text-slate-400">
                Aún no hay registros de asistencia guardados para tu perfil.
              </div>
            ) : (
              <div className="space-y-2">
                {studentAttendanceLogs.slice(0, 5).map((session) => {
                  const log = session.records.find((r) => r.studentId === student.id);
                  const status = log ? log.status : 'present';

                  return (
                    <div
                      key={session.id}
                      className="bg-slate-950 border border-slate-800/90 rounded-xl p-3 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-xs font-black text-white">{session.sessionName}</p>
                        <span className="text-[11px] text-slate-400 font-mono">
                          📅 {formatDdMmYyyy(session.date)}
                        </span>
                      </div>

                      <span
                        className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-md border ${
                          status === 'present'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : status === 'absent'
                            ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                            : status === 'tardy'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                            : 'bg-sky-500/10 text-sky-400 border-sky-500/30'
                        }`}
                      >
                        {status === 'present'
                          ? 'Presente'
                          : status === 'absent'
                          ? 'Ausente'
                          : status === 'tardy'
                          ? 'Atrasado'
                          : 'Justificado'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN (5 COLS): PERFIL DE DESARROLLO PERSONAL (CREADO POR EL ENTRENADOR) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="text-amber-500" size={18} />
              <h2 className="text-sm font-black text-white uppercase tracking-wider">
                Perfil de Desarrollo Personal
              </h2>
            </div>
            <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 font-bold">
              Ficha Técnica Coach
            </span>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Evaluación técnica, fortalezas, debilidades y plan de acción definidos por el entrenador en tu ficha individual.
          </p>

          {/* 1. FORTALEZAS */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
            <h3 className="text-xs font-black text-emerald-400 uppercase tracking-wider flex items-center gap-2">
              <CheckCircle2 size={16} />
              <span>Fortalezas Principales</span>
            </h3>

            {student.strengths && student.strengths.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {student.strengths.map((str, idx) => (
                  <span
                    key={idx}
                    className="text-xs font-extrabold text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-xl"
                  >
                    💪 {str}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">No hay fortalezas ingresadas aún.</p>
            )}
          </div>

          {/* 2. DEBILIDADES / PUNTOS DE MEJORA */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
            <h3 className="text-xs font-black text-rose-400 uppercase tracking-wider flex items-center gap-2">
              <AlertCircle size={16} />
              <span>Puntos a Mejorar / Debilidades</span>
            </h3>

            {student.improvementPoints && student.improvementPoints.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {student.improvementPoints.map((pt, idx) => (
                  <span
                    key={idx}
                    className="text-xs font-extrabold text-rose-300 bg-rose-500/10 border border-rose-500/30 px-3 py-1 rounded-xl"
                  >
                    ⚠️ {pt}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">No hay puntos de mejora ingresados aún.</p>
            )}
          </div>

          {/* 3. PLAN DE ACCIÓN Y OBJETIVOS MENSUALES */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
            <h3 className="text-xs font-black text-amber-400 uppercase tracking-wider flex items-center gap-2">
              <Target size={16} />
              <span>Plan de Acción / Objetivos Mensuales</span>
            </h3>

            {student.monthlyObjectives && student.monthlyObjectives.length > 0 ? (
              <ul className="space-y-2 pt-1">
                {student.monthlyObjectives.map((obj, idx) => (
                  <li
                    key={idx}
                    className="text-xs text-slate-200 bg-slate-900 border border-slate-800 p-2.5 rounded-xl flex items-start gap-2"
                  >
                    <span className="w-4 h-4 rounded-full bg-amber-500/20 text-amber-400 font-mono font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="font-semibold">{obj}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500 italic">No hay objetivos fijados para este mes.</p>
            )}
          </div>

          {/* 4. NOTAS E INSTRUCCIONES DEL ENTRENADOR */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
            <h3 className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Award size={16} className="text-amber-500" />
              <span>Notas e Instrucciones del Coach</span>
            </h3>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-300 leading-relaxed font-normal">
              {student.coachNotes || 'Sin notas especiales registradas por el cuerpo técnico.'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
