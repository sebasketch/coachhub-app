import React, { useState } from 'react';
import {
  StudentProfile,
  WorkoutRoutine,
  WorkoutSubmission,
  WorkoutExercise,
  ExerciseResult,
  UserRole,
} from '../../types';
import {
  Trophy,
  Dumbbell,
  Target,
  Flame,
  Award,
  Plus,
  CheckCircle2,
  Calendar,
  Send,
  Zap,
  Search,
  ArrowLeft,
  Tag,
  Clock,
  Play,
  X,
  TrendingUp,
} from 'lucide-react';

interface WorkoutsModuleProps {
  students: StudentProfile[];
  routines: WorkoutRoutine[];
  submissions: WorkoutSubmission[];
  currentRole: UserRole;
  activeStudent: StudentProfile;
  onSubmitWorkout: (submission: Omit<WorkoutSubmission, 'id'>) => void;
  onSaveRoutine?: (routine: WorkoutRoutine) => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const WorkoutsModule: React.FC<WorkoutsModuleProps> = ({
  students,
  routines,
  submissions,
  currentRole,
  activeStudent,
  onSubmitWorkout,
  onSaveRoutine,
  onShowToast,
}) => {
  // Leaderboard Filter & Search
  const [leaderboardFilter, setLeaderboardFilter] = useState<
    'workouts' | 'shooting' | 'streak'
  >('workouts');
  const [studentSearch, setStudentSearch] = useState('');

  // Selected Workout Routine for Detail / Submission
  const [selectedRoutine, setSelectedRoutine] = useState<WorkoutRoutine | null>(null);

  // Student performing the workout (defaults to activeStudent)
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    activeStudent?.id || students[0]?.id || ''
  );

  // Per-exercise variable input state inside the selected workout
  const [exerciseInputs, setExerciseInputs] = useState<{
    [exerciseId: string]: {
      shotsAttempted: number;
      shotsMade: number;
      notes: string;
    };
  }>({});

  const [totalDurationMinutes, setTotalDurationMinutes] = useState<number>(30);
  const [generalNotes, setGeneralNotes] = useState<string>('');

  // Modal to Create New Workout Routine (For Coach)
  const [showCreateRoutineModal, setShowCreateRoutineModal] = useState(false);
  const [newRoutineTitle, setNewRoutineTitle] = useState('');
  const [newRoutineType, setNewRoutineType] = useState<
    'Tiro' | 'Dribbling' | 'Pliometría' | 'Fuerza'
  >('Tiro');
  const [newRoutineDesc, setNewRoutineDesc] = useState('');
  const [newRoutineMinutes, setNewRoutineMinutes] = useState(25);
  const [newRoutineExercises, setNewRoutineExercises] = useState<
    { name: string; targetReps: string; defaultAttempted: number; defaultMade: number }[]
  >([
    { name: '50 Triples desde Esquina Derecha', targetReps: '50 tiros', defaultAttempted: 50, defaultMade: 35 },
    { name: '50 Triples desde Esquina Izquierda', targetReps: '50 tiros', defaultAttempted: 50, defaultMade: 35 },
  ]);

  // Open Workout Execution View
  const handleOpenWorkout = (routine: WorkoutRoutine) => {
    setSelectedRoutine(routine);

    // Initialize per-exercise inputs
    const initialInputs: {
      [key: string]: { shotsAttempted: number; shotsMade: number; notes: string };
    } = {};

    const exercises = routine.exercises || [
      {
        id: 'ex-default-1',
        name: routine.title,
        targetReps: routine.targetMetrics,
        defaultAttempted: 100,
        defaultMade: 75,
      },
    ];

    exercises.forEach((ex) => {
      initialInputs[ex.id] = {
        shotsAttempted: ex.defaultAttempted || 50,
        shotsMade: ex.defaultMade || 38,
        notes: '',
      };
    });

    setExerciseInputs(initialInputs);
    setTotalDurationMinutes(routine.estimatedMinutes || 30);
  };

  // Update specific exercise inputs
  const handleUpdateExerciseInput = (
    exerciseId: string,
    field: 'shotsAttempted' | 'shotsMade' | 'notes',
    value: number | string
  ) => {
    setExerciseInputs((prev) => ({
      ...prev,
      [exerciseId]: {
        ...prev[exerciseId],
        [field]: value,
      },
    }));
  };

  // Calculate totals from individual exercise inputs
  const exercises = selectedRoutine?.exercises || [];
  const exerciseResultsList: ExerciseResult[] = exercises.map((ex) => {
    const input = exerciseInputs[ex.id] || { shotsAttempted: 50, shotsMade: 35, notes: '' };
    return {
      exerciseId: ex.id,
      exerciseName: ex.name,
      shotsAttempted: input.shotsAttempted,
      shotsMade: input.shotsMade,
      notes: input.notes,
      completed: true,
    };
  });

  const totalShotsAttempted = exerciseResultsList.reduce(
    (acc, curr) => acc + (curr.shotsAttempted || 0),
    0
  );
  const totalShotsMade = exerciseResultsList.reduce(
    (acc, curr) => acc + (curr.shotsMade || 0),
    0
  );
  const overallAccuracy =
    totalShotsAttempted > 0
      ? Math.round((totalShotsMade / totalShotsAttempted) * 100)
      : 0;

  // Submit Workout Log
  const handleSubmitWorkoutLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoutine) return;

    const targetStudent =
      students.find((s) => s.id === selectedStudentId) || activeStudent;

    onSubmitWorkout({
      studentId: targetStudent.id,
      studentName: targetStudent.name,
      teamId: targetStudent.teamId,
      categoryId: targetStudent.categoryId,
      workoutRoutineId: selectedRoutine.id,
      workoutTitle: selectedRoutine.title,
      workoutType: selectedRoutine.type,
      date: new Date().toISOString().split('T')[0],
      shotsAttempted: selectedRoutine.type === 'Tiro' ? totalShotsAttempted : undefined,
      shotsMade: selectedRoutine.type === 'Tiro' ? totalShotsMade : undefined,
      durationMinutes: Number(totalDurationMinutes),
      notes: generalNotes || 'Entrenamiento completado y registrado con éxito.',
      verifiedByCoach: true,
      exerciseResults: exerciseResultsList,
    });

    onShowToast(
      `¡Workout "${selectedRoutine.title}" registrado para ${targetStudent.name}!`,
      'success'
    );
    setSelectedRoutine(null);
  };

  // Create New Workout Routine Handler
  const handleCreateRoutineSubmit = () => {
    if (!newRoutineTitle.trim()) return;

    const newRoutine: WorkoutRoutine = {
      id: 'wr-' + Date.now(),
      title: newRoutineTitle.trim(),
      type: newRoutineType,
      description: newRoutineDesc || 'Rutina creada por el cuerpo técnico.',
      targetMetrics: `${newRoutineExercises.length} ejercicios estructurados`,
      estimatedMinutes: Number(newRoutineMinutes) || 25,
      tags: [newRoutineType, 'Entrenador'],
      exercises: newRoutineExercises.map((ex, idx) => ({
        id: 'ex-new-' + idx + '-' + Date.now(),
        name: ex.name,
        targetReps: ex.targetReps || `${ex.defaultAttempted || 50} tiros`,
        defaultAttempted: Number(ex.defaultAttempted) || 50,
        defaultMade: Number(ex.defaultMade) || 35,
      })),
    };

    if (onSaveRoutine) {
      onSaveRoutine(newRoutine);
    }
    setShowCreateRoutineModal(false);
    onShowToast(`Rutina "${newRoutine.title}" creada correctamente`, 'success');
  };

  // Helper for workout type emoticons
  const getWorkoutEmoji = (type: string, title: string = '') => {
    const text = (type + ' ' + title).toLowerCase();
    if (text.includes('tiro') || text.includes('shooting') || text.includes('triple')) return '🔫';
    if (text.includes('dribbl') || text.includes('manejo') || text.includes('bote') || text.includes('balon')) return '🏀';
    if (text.includes('salto') || text.includes('plio') || text.includes('acrobata') || text.includes('brinco')) return '🤸';
    if (text.includes('fuerza') || text.includes('bicep') || text.includes('fisico') || text.includes('pesas')) return '💪';
    return '🏀';
  };

  // Filtered and Sorted Students for Leaderboard
  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.position.toLowerCase().includes(studentSearch.toLowerCase())
  );

  const sortedStudents = [...filteredStudents].sort((a, b) => {
    if (leaderboardFilter === 'shooting') {
      return b.shootingPct - a.shootingPct;
    }
    if (leaderboardFilter === 'streak') {
      return b.streakDays - a.streakDays;
    }
    return b.completedWorkouts - a.completedWorkouts;
  });

  return (
    <div className="space-y-6 text-slate-100 selection:bg-amber-500 selection:text-black">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Trophy className="text-amber-500" size={24} />
            <h1 className="text-xl font-extrabold text-white tracking-tight">
              Leaderboard & Workouts de Jugadores
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Revisa el ranking de alumnos a la izquierda y selecciona un workout para registrar tus tiros y variables.
          </p>
        </div>

        {currentRole !== 'player' && (
          <button
            onClick={() => setShowCreateRoutineModal(true)}
            className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Plus size={16} />
            <span>+ Crear Workout Creado por Entrenador</span>
          </button>
        )}
      </div>

      {/* ==================================================================== */}
      {/* MAIN LAYOUT: LEFT = LEADERBOARD, RIGHT = WORKOUTS LIST               */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: LEADERBOARD / RANKING DE ALUMNOS (5 cols in grid) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Trophy className="text-amber-500" size={18} />
              <h2 className="text-sm font-black text-white uppercase tracking-wider">
                Leaderboard de Alumnos
              </h2>
            </div>
            <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 font-bold">
              {sortedStudents.length} Jugadores
            </span>
          </div>

          {/* Search Input for Leaderboard */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-500" size={14} />
            <input
              type="text"
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              placeholder="Buscar alumno o posición..."
              className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none transition"
            />
          </div>

          {/* Leaderboard Category Filters */}
          <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-bold">
            <button
              onClick={() => setLeaderboardFilter('workouts')}
              className={`py-1.5 rounded-lg transition cursor-pointer flex items-center justify-center gap-1 ${
                leaderboardFilter === 'workouts'
                  ? 'bg-amber-500 text-slate-950 font-black shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Dumbbell size={12} />
              <span>Workouts</span>
            </button>

            <button
              onClick={() => setLeaderboardFilter('shooting')}
              className={`py-1.5 rounded-lg transition cursor-pointer flex items-center justify-center gap-1 ${
                leaderboardFilter === 'shooting'
                  ? 'bg-amber-500 text-slate-950 font-black shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Target size={12} />
              <span>% Tiro</span>
            </button>

            <button
              onClick={() => setLeaderboardFilter('streak')}
              className={`py-1.5 rounded-lg transition cursor-pointer flex items-center justify-center gap-1 ${
                leaderboardFilter === 'streak'
                  ? 'bg-amber-500 text-slate-950 font-black shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Flame size={12} />
              <span>Racha</span>
            </button>
          </div>

          {/* Student Leaderboard Ranked Cards */}
          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1 custom-scrollbar">
            {sortedStudents.map((student, idx) => (
              <div
                key={student.id}
                className="p-3 bg-slate-950 border border-slate-800/90 rounded-xl flex items-center justify-between hover:border-slate-700 transition"
              >
                <div className="flex items-center gap-3">
                  {/* Position Badge */}
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-xs shrink-0 ${
                      idx === 0
                        ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/30'
                        : idx === 1
                        ? 'bg-slate-300 text-slate-950 font-bold'
                        : idx === 2
                        ? 'bg-amber-700 text-white font-bold'
                        : 'bg-slate-800 text-slate-400 font-bold'
                    }`}
                  >
                    #{idx + 1}
                  </span>

                  <img
                    src={student.avatar}
                    alt={student.name}
                    className="w-9 h-9 rounded-full object-cover border border-slate-800 shrink-0"
                  />

                  <div>
                    <h3 className="font-extrabold text-xs text-white leading-tight">
                      {student.name}
                    </h3>
                    <p className="text-[10px] text-slate-400">
                      {student.position} • {student.streakDays} días racha
                    </p>
                  </div>
                </div>

                {/* Score Column */}
                <div className="text-right">
                  {leaderboardFilter === 'workouts' && (
                    <div>
                      <span className="text-sm font-black text-amber-400 block font-mono">
                        {student.completedWorkouts}
                      </span>
                      <span className="text-[9px] text-slate-500 uppercase font-bold">
                        Workouts
                      </span>
                    </div>
                  )}

                  {leaderboardFilter === 'shooting' && (
                    <div>
                      <span className="text-sm font-black text-emerald-400 block font-mono">
                        {student.shootingPct}%
                      </span>
                      <span className="text-[9px] text-slate-500 uppercase font-bold">
                        Efectividad
                      </span>
                    </div>
                  )}

                  {leaderboardFilter === 'streak' && (
                    <div className="flex items-center gap-1 text-orange-400 font-mono font-black text-sm">
                      <Flame size={14} fill="currentColor" />
                      <span>{student.streakDays}d</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN: WORKOUTS CREADOS POR EL ENTRENADOR (7 cols in grid) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Dumbbell className="text-amber-500" size={18} />
                <h2 className="text-sm font-black text-white uppercase tracking-wider">
                  Workouts Creados por el Entrenador
                </h2>
              </div>
              <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 font-bold">
                {routines.length} Disponibles
              </span>
            </div>

            <p className="text-xs text-slate-400">
              Haz clic en cualquier workout para abrir sus ejercicios y registrar las variables de tiros anotados e intentados.
            </p>

            {/* Routines Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {routines.map((routine) => {
                const exerciseCount = routine.exercises?.length || 1;

                return (
                  <div
                    key={routine.id}
                    className="group bg-slate-950 border border-slate-800/90 hover:border-amber-500/80 rounded-2xl p-4 transition-all hover:shadow-xl hover:shadow-amber-500/5 space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 flex items-center gap-1">
                          <span>{getWorkoutEmoji(routine.type, routine.title)}</span>
                          <span>{routine.type} • {routine.estimatedMinutes} MIN</span>
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold">
                          {exerciseCount} Ejercicios
                        </span>
                      </div>

                      <h3 className="text-sm font-extrabold text-white group-hover:text-amber-400 transition flex items-center gap-1.5">
                        <span>{getWorkoutEmoji(routine.type, routine.title)}</span>
                        <span>{routine.title}</span>
                      </h3>

                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-[11px] text-slate-300">
                        <span className="text-[10px] font-bold text-slate-500 uppercase block">
                          Objetivo:
                        </span>
                        <p className="font-semibold text-amber-300/90 truncate">
                          {routine.targetMetrics}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleOpenWorkout(routine)}
                      className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/10 flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <Play size={14} fill="currentColor" />
                      <span>Iniciar Workout</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* WORKOUT EXECUTION / VARIABLE INPUT MODAL                             */}
      {/* ==================================================================== */}
      {selectedRoutine && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 space-y-6 shadow-2xl relative my-8">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="text-[10px] font-black uppercase text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20 inline-flex items-center gap-1">
                  <span>{getWorkoutEmoji(selectedRoutine.type, selectedRoutine.title)}</span>
                  <span>{selectedRoutine.type} • {selectedRoutine.estimatedMinutes} MIN</span>
                </span>
                <h2 className="text-xl font-black text-white mt-1 flex items-center gap-2">
                  <span>{getWorkoutEmoji(selectedRoutine.type, selectedRoutine.title)}</span>
                  <span>{selectedRoutine.title}</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Registra los tiros convertidos e intentados de cada ejercicio para calcular la efectividad final.
                </p>
              </div>

              <button
                onClick={() => setSelectedRoutine(null)}
                className="p-2 bg-slate-950 text-slate-400 hover:text-white rounded-xl transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmitWorkoutLog} className="space-y-5">
              {/* Student Selector */}
              {currentRole === 'player' ? (
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={activeStudent?.avatar}
                      alt={activeStudent?.name}
                      className="w-9 h-9 rounded-full object-cover border border-slate-800"
                    />
                    <div>
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">
                        Alumno / Jugador:
                      </span>
                      <span className="text-xs font-black text-amber-400">
                        {activeStudent?.name} ({activeStudent?.position})
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-1 rounded border border-slate-800 font-bold">
                    ID: {activeStudent?.id}
                  </span>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Alumno que realiza el workout:
                  </label>
                  <select
                    value={selectedStudentId}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-2.5 text-xs text-white focus:outline-none font-bold"
                  >
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.position}) - {s.completedWorkouts} Workouts
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* INDIVIDUAL EXERCISES VARIABLE INPUT CARDS */}
              <div className="space-y-3">
                <h3 className="text-xs font-black text-white uppercase tracking-wider text-amber-400 flex items-center gap-2">
                  <Target size={16} />
                  <span>Ejercicios del Workout & Variables Individuales</span>
                </h3>

                {(selectedRoutine.exercises || [
                  {
                    id: 'ex-default-1',
                    name: selectedRoutine.title,
                    targetReps: selectedRoutine.targetMetrics,
                    defaultAttempted: 100,
                    defaultMade: 75,
                  },
                ]).map((exercise, index) => {
                  const input = exerciseInputs[exercise.id] || {
                    shotsAttempted: 50,
                    shotsMade: 35,
                    notes: '',
                  };
                  const accPct =
                    input.shotsAttempted > 0
                      ? Math.round((input.shotsMade / input.shotsAttempted) * 100)
                      : 0;

                  return (
                    <div
                      key={exercise.id}
                      className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 font-mono font-black text-[10px] flex items-center justify-center">
                            {index + 1}
                          </span>
                          <h4 className="text-xs font-extrabold text-white">
                            {exercise.name}
                          </h4>
                        </div>

                        <span className="text-[10px] font-mono font-black text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                          {accPct}% Efectividad
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                        <div>
                          <label className="block text-slate-400 text-[10px] font-bold mb-1">
                            Lanzamientos Intentados:
                          </label>
                          <input
                            type="number"
                            min={1}
                            value={input.shotsAttempted}
                            onChange={(e) =>
                              handleUpdateExerciseInput(
                                exercise.id,
                                'shotsAttempted',
                                Number(e.target.value)
                              )
                            }
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2 text-white font-mono font-bold focus:outline-none focus:border-amber-500"
                          />
                        </div>

                        <div>
                          <label className="block text-slate-400 text-[10px] font-bold mb-1">
                            Lanzamientos Convertidos:
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={input.shotsAttempted}
                            value={input.shotsMade}
                            onChange={(e) =>
                              handleUpdateExerciseInput(
                                exercise.id,
                                'shotsMade',
                                Number(e.target.value)
                              )
                            }
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2 text-amber-400 font-mono font-bold focus:outline-none focus:border-amber-500"
                          />
                        </div>

                        <div className="col-span-2 sm:col-span-1">
                          <label className="block text-slate-400 text-[10px] font-bold mb-1">
                            Porcentaje Calculado:
                          </label>
                          <div className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2 text-emerald-400 font-mono font-bold text-center">
                            {accPct}% ({input.shotsMade}/{input.shotsAttempted})
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Workout Summary Box */}
              <div className="bg-slate-950 border border-amber-500/30 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-extrabold text-amber-400 uppercase">
                    RESUMEN TOTAL DEL WORKOUT
                  </span>
                  <p className="text-sm font-black text-white font-mono">
                    {totalShotsMade} / {totalShotsAttempted} tiros anotados ({overallAccuracy}%)
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-400">Duración:</span>
                  <input
                    type="number"
                    value={totalDurationMinutes}
                    onChange={(e) => setTotalDurationMinutes(Number(e.target.value))}
                    className="w-16 bg-slate-900 border border-slate-800 rounded-xl p-1.5 text-center text-white font-mono font-bold focus:outline-none text-xs"
                  />
                  <span className="text-xs text-slate-500 font-bold">min</span>
                </div>
              </div>

              {/* General Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Notas de Feedback del Entrenamiento:
                </label>
                <textarea
                  rows={2}
                  placeholder="Ej: Buena mecánica de muñeca, cansancio en las últimas series..."
                  value={generalNotes}
                  onChange={(e) => setGeneralNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedRoutine(null)}
                  className="px-4 py-2.5 bg-slate-950 hover:bg-slate-800 text-slate-300 font-bold text-xs rounded-xl border border-slate-800 transition cursor-pointer"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-xl shadow-amber-500/20 flex items-center gap-2 transition cursor-pointer"
                >
                  <CheckCircle2 size={16} />
                  <span>Registrar Entrenamiento</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL: CREATE WORKOUT ROUTINE (COACH)                                 */}
      {/* ==================================================================== */}
      {showCreateRoutineModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-base font-black text-white flex items-center gap-2">
                <Plus size={18} className="text-amber-500" />
                <span>Crear Nuevo Workout para Alumnos</span>
              </h2>
              <button
                onClick={() => setShowCreateRoutineModal(false)}
                className="p-1 text-slate-500 hover:text-white transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Título del Workout:</label>
                <input
                  type="text"
                  placeholder="Ej: Desafío 200 Triples en Tránsito"
                  value={newRoutineTitle}
                  onChange={(e) => setNewRoutineTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Categoría:</label>
                  <select
                    value={newRoutineType}
                    onChange={(e) => setNewRoutineType(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none font-bold"
                  >
                    <option value="Tiro">🔫 Tiro</option>
                    <option value="Dribbling">🏀 Dribbling</option>
                    <option value="Pliometría">🤸 Pliometría / Salto</option>
                    <option value="Fuerza">💪 Fuerza / Físico</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Duración (min):</label>
                  <input
                    type="number"
                    value={newRoutineMinutes}
                    onChange={(e) => setNewRoutineMinutes(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Descripción:</label>
                <textarea
                  rows={2}
                  placeholder="Instrucciones tácticas para los alumnos..."
                  value={newRoutineDesc}
                  onChange={(e) => setNewRoutineDesc(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none"
                />
              </div>

              {/* Add Custom Exercises */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-slate-300 font-bold">Ejercicios & Variables de Tiro:</label>
                  <button
                    type="button"
                    onClick={() =>
                      setNewRoutineExercises((prev) => [
                        ...prev,
                        { name: 'Nuevo Ejercicio de Tiro', targetReps: '50 tiros', defaultAttempted: 50, defaultMade: 35 },
                      ])
                    }
                    className="text-amber-400 hover:text-white font-extrabold text-[11px] flex items-center gap-1 cursor-pointer"
                  >
                    <Plus size={12} />
                    <span>Añadir Ejercicio</span>
                  </button>
                </div>

                {newRoutineExercises.map((ex, idx) => (
                  <div key={idx} className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 font-mono font-bold text-[10px] flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <input
                        type="text"
                        value={ex.name}
                        onChange={(e) => {
                          const updated = [...newRoutineExercises];
                          updated[idx].name = e.target.value;
                          setNewRoutineExercises(updated);
                        }}
                        placeholder="Nombre del ejercicio (ej. 50 Triples desde 45°)"
                        className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-bold text-xs flex-1 focus:outline-none focus:border-amber-500"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setNewRoutineExercises((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer"
                      >
                        <X size={14} />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                      <div>
                        <label className="text-slate-400 font-bold block mb-0.5">Total Tiros Predeterminado:</label>
                        <input
                          type="number"
                          min={1}
                          value={ex.defaultAttempted || 50}
                          onChange={(e) => {
                            const updated = [...newRoutineExercises];
                            updated[idx].defaultAttempted = Number(e.target.value);
                            updated[idx].targetReps = `${e.target.value} tiros`;
                            setNewRoutineExercises(updated);
                          }}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-white font-mono font-bold focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="text-slate-400 font-bold block mb-0.5">Meta Anotaciones (Predeterminado):</label>
                        <input
                          type="number"
                          min={0}
                          value={ex.defaultMade || 35}
                          onChange={(e) => {
                            const updated = [...newRoutineExercises];
                            updated[idx].defaultMade = Number(e.target.value);
                            setNewRoutineExercises(updated);
                          }}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-amber-400 font-mono font-bold focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateRoutineModal(false)}
                  className="px-4 py-2 bg-slate-950 hover:bg-slate-800 text-slate-300 font-bold rounded-xl border border-slate-800"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleCreateRoutineSubmit}
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl shadow-lg shadow-amber-500/20"
                >
                  Guardar Workout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
