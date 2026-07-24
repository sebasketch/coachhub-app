import React, { useState, useEffect } from 'react';
import {
  Category,
  Team,
  AttendanceRecord,
  StudentProfile,
  UserRole,
  PracticeWeek,
} from '../../types';
import {
  Calendar,
  Clock,
  MapPin,
  CheckSquare,
  Square,
  Plus,
  Trash2,
  Users,
  Layers,
  History,
  ChevronRight,
  Sparkles,
  ClipboardList,
  CheckCircle2,
  CalendarCheck,
  BookOpen,
  Edit3,
} from 'lucide-react';

interface CoachTask {
  id: string;
  title: string;
  completed: boolean;
}

interface CoachHomeModuleProps {
  categories: Category[];
  activeTeam: Team;
  students: StudentProfile[];
  attendanceRecords: AttendanceRecord[];
  practiceWeeks?: PracticeWeek[];
  onGoToAttendance: () => void;
  onGoToWorkouts: () => void;
  onGoToRoster: () => void;
  onGoToPractice?: (weekId?: string, dayId?: string) => void;
  onDeletePracticeWeek?: (weekId: string) => void;
}

const DEFAULT_COACH_TASKS: CoachTask[] = [
  { id: '1', title: 'Tomar lista de asistencia del taller de hoy', completed: false },
  { id: '2', title: 'Revisar y actualizar fichas de desarrollo personal de alumnos', completed: false },
  { id: '3', title: 'Planificar prácticas y drills para la próxima semana', completed: true },
  { id: '4', title: 'Publicar anuncios / noticias en el boletín del club', completed: false },
  { id: '5', title: 'Verificar ranking de tiros en el módulo de Workouts', completed: false },
];

export const CoachHomeModule: React.FC<CoachHomeModuleProps> = ({
  categories,
  activeTeam,
  students,
  attendanceRecords,
  practiceWeeks = [],
  onGoToAttendance,
  onGoToWorkouts,
  onGoToRoster,
  onGoToPractice,
  onDeletePracticeWeek,
}) => {
  // Coach Checklist State (persisted in localStorage if available)
  const [tasks, setTasks] = useState<CoachTask[]>(() => {
    try {
      const saved = localStorage.getItem('coach_hub_checklist');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // ignore
    }
    return DEFAULT_COACH_TASKS;
  });

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [deleteModalWeek, setDeleteModalWeek] = useState<{ id: string; title: string } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('coach_hub_checklist', JSON.stringify(tasks));
    } catch (e) {
      // ignore
    }
  }, [tasks]);

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const newTask: CoachTask = {
      id: Date.now().toString(),
      title: newTaskTitle.trim(),
      completed: false,
    };
    setTasks((prev) => [newTask, ...prev]);
    setNewTaskTitle('');
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const formatDdMmYyyy = (dateStr: string) => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateStr;
  };

  // Recent attendance records sorted by date descending
  const recentAttendance = [...attendanceRecords].sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <div className="space-y-6 text-slate-100 selection:bg-amber-500 selection:text-black">
      {/* HEADER BANNER */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
                Panel de Control de Entrenador
              </span>
              <span className="text-[10px] font-bold text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                {activeTeam?.name || 'Equipo Activo'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              ¡Bienvenido, Coach! 🏀
            </h1>

            <p className="text-xs text-slate-400">
              Resumen ejecutivo de clases recientes, checklist de responsabilidades del día y calendario de talleres.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3 px-4 text-center">
              <span className="text-[10px] text-slate-500 font-bold uppercase block">Talleres</span>
              <span className="text-xl font-black text-amber-400 font-mono">{categories.length}</span>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3 px-4 text-center">
              <span className="text-[10px] text-slate-500 font-bold uppercase block">Alumnos</span>
              <span className="text-xl font-black text-emerald-400 font-mono">{students.length}</span>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3 px-4 text-center">
              <span className="text-[10px] text-slate-500 font-bold uppercase block">Sesiones</span>
              <span className="text-xl font-black text-amber-400 font-mono">{attendanceRecords.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN TWO-COLUMN DASHBOARD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (7 COLS): ÚLTIMAS CLASES & CALENDARIO DE TALLERES */}
        <div className="lg:col-span-7 space-y-6">
          {/* BOX 1: OVERVIEW DE ÚLTIMOS PLANES DE PRÁCTICAS */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="text-amber-500" size={18} />
                <h2 className="text-sm font-black text-white uppercase tracking-wider">
                  Últimos Planes de Prácticas ({practiceWeeks?.length || 0})
                </h2>
              </div>

              {onGoToPractice && (
                <button
                  onClick={onGoToPractice}
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow cursor-pointer transition flex items-center gap-1.5"
                >
                  <Plus size={15} />
                  <span>Crear Plan de Práctica</span>
                </button>
              )}
            </div>

            {(!practiceWeeks || practiceWeeks.length === 0) ? (
              <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-6 text-center text-xs text-slate-400 space-y-2">
                <p className="font-extrabold text-white text-sm">No hay planes de práctica diseñados aún.</p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Crea tus sesiones de entrenamiento con bloques de drills, tiempos y canvas táctico.
                </p>
                {onGoToPractice && (
                  <button
                    onClick={onGoToPractice}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs rounded-xl transition cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Plus size={15} />
                    <span>Crear Mi Primer Plan</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1 custom-scrollbar">
                {practiceWeeks.slice(0, 5).map((week) => {
                  const categoryName =
                    categories.find((c) => c.id === week.categoryId)?.name || 'General';
                  const totalBlocks = (week.days || []).reduce(
                    (acc, d) => acc + (d.blocks?.length || 0),
                    0
                  );
                  const totalDuration = (week.days || []).reduce((acc, d) => {
                    return (
                      acc +
                      (d.blocks || []).reduce((bAcc, b) => {
                        if (b.drills && b.drills.length > 0) {
                          return bAcc + b.drills.reduce((drAcc, dr) => drAcc + (dr.durationMinutes || 0), 0);
                        }
                        return bAcc + (b.durationMinutes || 0);
                      }, 0)
                    );
                  }, 0);

                  return (
                    <div
                      key={week.id}
                      onClick={() => {
                        if (onGoToPractice) onGoToPractice(week.id, week.days[0]?.id);
                      }}
                      className="bg-slate-950 border border-slate-800 hover:border-amber-500/50 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition group cursor-pointer"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-black text-[10px] uppercase">
                            {categoryName}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {week.startDate}
                          </span>
                        </div>

                        <h3 className="text-sm font-extrabold text-white group-hover:text-amber-400 transition">
                          {week.title}
                        </h3>

                        <div className="flex items-center gap-3 text-xs text-slate-400">
                          <span className="flex items-center gap-1">
                            <Clock size={12} className="text-amber-500" />
                            <strong className="text-slate-200 font-mono">{totalDuration} min</strong>
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Layers size={12} className="text-amber-500" />
                            <strong className="text-slate-200 font-mono">{totalBlocks} bloques</strong>
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onGoToPractice) onGoToPractice(week.id, week.days[0]?.id);
                          }}
                          className="px-3.5 py-2 bg-slate-900 hover:bg-amber-500 text-amber-400 hover:text-slate-950 border border-slate-800 hover:border-amber-500 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
                        >
                          <Edit3 size={13} />
                          <span>Ver Plan</span>
                        </button>

                        {onDeletePracticeWeek && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteModalWeek({ id: week.id, title: week.title });
                            }}
                            className="p-2 bg-rose-950/60 hover:bg-rose-900 text-rose-400 hover:text-white border border-rose-800/80 rounded-xl transition cursor-pointer"
                            title="Eliminar este plan de práctica"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* BOX 2: CALENDARIO & OVERVIEW DE TALLERES Y HORARIOS */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Calendar className="text-amber-500" size={18} />
                <h2 className="text-sm font-black text-white uppercase tracking-wider">
                  Calendario & Overview de Talleres ({categories.length})
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {categories.map((cat) => {
                const enrolledCount = students.filter((s) => s.categoryId === cat.id).length;

                return (
                  <div
                    key={cat.id}
                    className="bg-slate-950 border border-slate-800/90 rounded-2xl p-4 space-y-3 hover:border-amber-500/40 transition"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
                        {enrolledCount} Alumnos Inscritos
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 font-bold">
                        ID: {cat.id}
                      </span>
                    </div>

                    <h3 className="text-sm font-black text-white">{cat.name}</h3>

                    <div className="space-y-1.5 text-xs text-slate-300">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-amber-500 shrink-0" />
                        <span className="font-semibold text-slate-300">
                          {cat.scheduleDays?.join(', ') || 'Lunes, Miércoles, Viernes'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-amber-500 shrink-0" />
                        <span className="font-extrabold text-amber-400 font-mono">
                          {cat.scheduleTime || '16:00 - 18:00 hrs'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-amber-500 shrink-0" />
                        <span className="text-slate-400">
                          {cat.location || 'Gimnasio Principal Club'}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={onGoToAttendance}
                      className="w-full mt-2 py-2 bg-slate-900 hover:bg-amber-500 hover:text-slate-950 text-amber-400 font-extrabold text-xs rounded-xl border border-slate-800 transition cursor-pointer flex items-center justify-center gap-2"
                    >
                      <CalendarCheck size={14} />
                      <span>Tomar Asistencia de Taller</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (5 COLS): CHECKLIST MODIFICABLE DE RESPONSABILIDADES */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <ClipboardList className="text-amber-500" size={18} />
              <h2 className="text-sm font-black text-white uppercase tracking-wider">
                Checklist de Responsabilidades
              </h2>
            </div>

            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 font-bold">
              {completedCount} / {tasks.length} Listas
            </span>
          </div>

          <p className="text-xs text-slate-400">
            Tareas y pendientes del cuerpo técnico. Puedes añadir nuevas tareas, marcar completadas o eliminarlas.
          </p>

          {/* Form to add a new task */}
          <form onSubmit={handleAddTask} className="flex items-center gap-2">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Añadir nueva responsabilidad o tarea..."
              className="flex-1 bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none"
            />
            <button
              type="submit"
              className="p-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl shadow cursor-pointer font-black shrink-0"
            >
              <Plus size={16} />
            </button>
          </form>

          {/* Task Progress Bar */}
          {tasks.length > 0 && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
                <span>Progreso Tareas</span>
                <span>{Math.round((completedCount / tasks.length) * 100)}%</span>
              </div>
              <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-800">
                <div
                  className="bg-amber-500 h-full transition-all duration-300"
                  style={{ width: `${(completedCount / tasks.length) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* Tasks List */}
          <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1 custom-scrollbar">
            {tasks.map((task) => (
              <div
                key={task.id}
                className={`p-3 rounded-xl border transition flex items-center justify-between gap-3 ${
                  task.completed
                    ? 'bg-slate-950/60 border-slate-800/60 opacity-60'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div
                  onClick={() => handleToggleTask(task.id)}
                  className="flex items-start gap-2.5 cursor-pointer flex-1 select-none"
                >
                  <button type="button" className="mt-0.5 text-amber-500 shrink-0">
                    {task.completed ? (
                      <CheckCircle2 size={16} className="text-emerald-400" fill="currentColor" />
                    ) : (
                      <Square size={16} className="text-slate-500" />
                    )}
                  </button>

                  <span
                    className={`text-xs font-medium leading-snug ${
                      task.completed ? 'line-through text-slate-500' : 'text-slate-200 font-bold'
                    }`}
                  >
                    {task.title}
                  </span>
                </div>

                <button
                  onClick={() => handleDeleteTask(task.id)}
                  className="text-slate-600 hover:text-rose-400 p-1 transition cursor-pointer shrink-0"
                  title="Eliminar tarea"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CUSTOM DELETE CONFIRMATION MODAL (Iframe safe) */}
      {deleteModalWeek && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-2xl">
                <Trash2 size={24} />
              </div>
              <div>
                <h3 className="text-lg font-black text-white">¿Eliminar Plan de Práctica?</h3>
                <p className="text-xs text-slate-400 mt-0.5">Esta acción no se puede deshacer.</p>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-slate-300">
              Vas a eliminar el plan: <br />
              <strong className="text-white text-sm font-bold mt-1 block">"{deleteModalWeek.title}"</strong>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteModalWeek(null)}
                className="px-4 py-2 bg-slate-950 hover:bg-slate-800 text-slate-300 text-xs font-bold rounded-xl border border-slate-800 transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onDeletePracticeWeek) {
                    onDeletePracticeWeek(deleteModalWeek.id);
                  }
                  setDeleteModalWeek(null);
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-black rounded-xl shadow-lg shadow-rose-600/20 transition cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 size={15} />
                <span>Sí, Eliminar</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
