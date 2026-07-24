import React, { useState, useEffect } from 'react';
import { StudentProfile, AttendanceRecord, UserRole, Category } from '../../types';
import { ConfirmModal } from '../ui/ConfirmModal';
import {
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  HelpCircle,
  Plus,
  Save,
  MessageCircle,
  ShieldAlert,
  Award,
  Users,
  ArrowLeft,
  Calendar,
  MapPin,
  ChevronRight,
  History,
  Check,
  Edit3,
  Layers,
  Trash2,
  X,
} from 'lucide-react';

interface AttendanceModuleProps {
  students: StudentProfile[];
  allStudents?: StudentProfile[];
  attendanceRecords: AttendanceRecord[];
  activeCategory: Category;
  teamCategories?: Category[];
  activeTeamName?: string;
  currentRole: UserRole;
  onSaveAttendance: (record: AttendanceRecord) => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onSelectCategory?: (categoryId: string) => void;
  onSaveCategory?: (category: Category) => void;
  onDeleteCategory?: (categoryId: string) => void;
  onDeleteStudent?: (studentId: string) => void;
}

export const AttendanceModule: React.FC<AttendanceModuleProps> = ({
  students,
  allStudents = [],
  attendanceRecords,
  activeCategory,
  teamCategories = [],
  activeTeamName = 'Equipo Principal',
  currentRole,
  onSaveAttendance,
  onShowToast,
  onSelectCategory,
  onSaveCategory,
  onDeleteCategory,
  onDeleteStudent,
}) => {
  // Step navigation: 'workshops' | 'day_selection' | 'sheet'
  const [step, setStep] = useState<'workshops' | 'day_selection' | 'sheet'>('workshops');

  // Currently selected category/workshop
  const [selectedCat, setSelectedCat] = useState<Category>(activeCategory);

  // Workshop Modal State (Creation & Edition)
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Partial<Category>>({
    name: '',
    scheduleDays: ['Lunes', 'Miércoles', 'Viernes'],
    scheduleTime: '16:00 - 18:00 hrs',
    location: 'Gimnasio Principal',
    scheduledSessionsCount: 12,
  });
  const [selectedDays, setSelectedDays] = useState<string[]>(['Lunes', 'Miércoles', 'Viernes']);

  const weekDaysOptions = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

  // Selected date & session title
  const [sessionDate, setSessionDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [sessionName, setSessionName] = useState<string>('');

  // Map studentId -> status and notes
  const [statusMap, setStatusMap] = useState<
    Record<string, 'present' | 'absent' | 'tardy' | 'excused'>
  >({});
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});

  useEffect(() => {
    setSelectedCat(activeCategory);
  }, [activeCategory.id]);

  const availableCategories = teamCategories.length > 0 ? teamCategories : [activeCategory];

  const canEditCategory = currentRole === 'head_coach' || currentRole === 'assistant_coach';

  const handleOpenNewCategoryModal = () => {
    setEditingCategory({
      name: '',
      scheduleDays: ['Lunes', 'Miércoles', 'Viernes'],
      scheduleTime: '16:00 - 18:00 hrs',
      location: 'Gimnasio Principal - Cancha 1',
      scheduledSessionsCount: 12,
    });
    setSelectedDays(['Lunes', 'Miércoles', 'Viernes']);
    setShowCategoryModal(true);
  };

  const handleOpenEditCategoryModal = (cat: Category) => {
    setEditingCategory(cat);
    setSelectedDays(cat.scheduleDays && cat.scheduleDays.length > 0 ? cat.scheduleDays : ['Lunes', 'Miércoles', 'Viernes']);
    setShowCategoryModal(true);
  };

  const handleToggleDay = (day: string) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter((d) => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const handleSaveWorkshopSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory.name) return;

    const catToSave: Category = {
      id: editingCategory.id || 'cat-' + Date.now(),
      name: editingCategory.name,
      scheduleDays: selectedDays.length > 0 ? selectedDays : ['Lunes', 'Miércoles', 'Viernes'],
      scheduleTime: editingCategory.scheduleTime || '16:00 - 18:00 hrs',
      location: editingCategory.location || 'Gimnasio Principal',
      scheduledSessionsCount: Number(editingCategory.scheduledSessionsCount) || 12,
    };

    if (onSaveCategory) {
      onSaveCategory(catToSave);
      onShowToast(`Taller "${catToSave.name}" guardado exitosamente`, 'success');
    }
    setShowCategoryModal(false);
  };

  // Workshop & Student Deletion State
  const [deletingWorkshop, setDeletingWorkshop] = useState<{ id: string; name: string } | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<StudentProfile | null>(null);

  const handleDeleteWorkshopClick = (catId: string, catName: string) => {
    if (availableCategories.length <= 1) {
      onShowToast('Debes conservar al menos un taller registrado', 'error');
      return;
    }
    setDeletingWorkshop({ id: catId, name: catName });
  };

  // Get students for a specific category
  const getStudentsForCategory = (catId: string): StudentProfile[] => {
    const list = allStudents.filter((s) => s.categoryId === catId);
    if (list.length > 0) return list;
    return students.filter((s) => s.categoryId === catId);
  };

  const categoryStudents = getStudentsForCategory(selectedCat.id);

  // Category specific attendance records
  const categoryAttendanceRecords = attendanceRecords.filter(
    (r) => r.categoryId === selectedCat.id
  );

  const canEdit = currentRole === 'head_coach' || currentRole === 'assistant_coach';

  // Stats for selected category
  const totalCategoryStudents = categoryStudents.length;
  const avgAttendance =
    totalCategoryStudents > 0
      ? Math.round(
          categoryStudents.reduce((acc, curr) => acc + curr.attendancePct, 0) / totalCategoryStudents
        )
      : 0;

  const perfectStudents = categoryStudents.filter((s) => s.attendancePct >= 95);
  const atRiskStudents = categoryStudents.filter((s) => s.attendancePct < 70);

  // Handle opening attendance sheet for a specific date
  const handleOpenSessionSheet = (date: string, existingRecord?: AttendanceRecord) => {
    setSessionDate(date);

    const dateParts = date.split('-');
    const formattedDate =
      dateParts.length === 3 ? `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}` : date;

    if (existingRecord) {
      setSessionName(existingRecord.sessionName || `Sesión ${date}`);
      const newStatusMap: Record<string, 'present' | 'absent' | 'tardy' | 'excused'> = {};
      const newNotesMap: Record<string, string> = {};
      existingRecord.records.forEach((r) => {
        newStatusMap[r.studentId] = r.status;
        if (r.note) newNotesMap[r.studentId] = r.note;
      });
      categoryStudents.forEach((s) => {
        if (!newStatusMap[s.id]) newStatusMap[s.id] = 'present';
      });
      setStatusMap(newStatusMap);
      setNotesMap(newNotesMap);
    } else {
      setSessionName(`Entrenamiento — ${selectedCat.name} (${formattedDate})`);
      const initial: Record<string, 'present' | 'absent' | 'tardy' | 'excused'> = {};
      categoryStudents.forEach((s) => {
        initial[s.id] = 'present';
      });
      setStatusMap(initial);
      setNotesMap({});
    }

    setStep('sheet');
  };

  const handleStatusChange = (
    studentId: string,
    status: 'present' | 'absent' | 'tardy' | 'excused'
  ) => {
    setStatusMap((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleSaveSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (categoryStudents.length === 0) return;

    const record: AttendanceRecord = {
      id: 'att-' + Date.now(),
      teamId: categoryStudents[0]?.teamId || 'team-panteras',
      categoryId: selectedCat.id,
      date: sessionDate,
      sessionName: sessionName || `Sesión ${sessionDate}`,
      records: categoryStudents.map((s) => ({
        studentId: s.id,
        status: statusMap[s.id] || 'present',
        note: notesMap[s.id] || '',
      })),
    };

    onSaveAttendance(record);
    onShowToast(`Asistencia guardada exitosamente para ${sessionName}`, 'success');
  };

  // Recent/suggested days
  const getSuggestedDates = () => {
    const dates: { dateStr: string; label: string; dayName: string }[] = [];
    const today = new Date();
    const dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

    for (let i = 0; i <= 5; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const iso = d.toISOString().split('T')[0];
      const dayName = dayNames[d.getDay()];
      const label = i === 0 ? 'Hoy' : i === 1 ? 'Ayer' : `Hace ${i} días`;
      dates.push({ dateStr: iso, label, dayName });
    }
    return dates;
  };

  const suggestedDates = getSuggestedDates();

  return (
    <div className="space-y-6">
      {/* ==================================================================== */}
      {/* STEP 1: OVERVIEW DE TALLERES Y CATEGORÍAS QUE DIRIGO EN EL EQUIPO      */}
      {/* ==================================================================== */}
      {step === 'workshops' && (
        <div className="space-y-6">
          {/* Main Title Banner */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <CalendarCheck className="text-amber-500" size={26} />
                <h1 className="text-2xl font-black text-white tracking-tight">
                  Control de Asistencia — Resumen de Talleres
                </h1>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Overview de las categorías y talleres dictados en <strong className="text-amber-400">{activeTeamName}</strong>. Configura los días de la semana, horarios y ubicaciones o toma lista.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-slate-950 px-4 py-2.5 rounded-xl border border-slate-800">
                <Layers size={18} className="text-amber-500" />
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Talleres Activos</span>
                  <span className="text-sm font-black text-white">{availableCategories.length} Categorías</span>
                </div>
              </div>

              {canEditCategory && (
                <button
                  type="button"
                  onClick={handleOpenNewCategoryModal}
                  className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/20 transition cursor-pointer shrink-0"
                >
                  <Plus size={16} />
                  <span>Nuevo Taller</span>
                </button>
              )}
            </div>
          </div>

          {/* Grid of Workshops / Categories */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {availableCategories.map((cat) => {
              const catStus = getStudentsForCategory(cat.id);
              const catAvg =
                catStus.length > 0
                  ? Math.round(catStus.reduce((a, b) => a + b.attendancePct, 0) / catStus.length)
                  : 0;

              const catRecords = attendanceRecords.filter((r) => r.categoryId === cat.id);

              const scheduleDaysStr = cat.scheduleDays?.join(', ') || 'Lunes, Miércoles, Viernes';
              const scheduleTimeStr = cat.scheduleTime || '16:00 - 18:00 hrs';
              const locationStr = cat.location || 'Gimnasio Principal';

              return (
                <div
                  key={cat.id}
                  className="bg-slate-900 border border-slate-800 hover:border-amber-500/60 rounded-2xl p-5 shadow-xl transition-all duration-200 flex flex-col justify-between space-y-4 group"
                >
                  <div className="space-y-3">
                    {/* Header with Edit / Delete actions */}
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        Taller / Categoría
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-400 font-bold flex items-center gap-1">
                          <Users size={12} className="text-amber-500" />
                          {catStus.length} Alumnos
                        </span>
                        {canEditCategory && (
                          <div className="flex items-center gap-1 border-l border-slate-800 pl-2">
                            <button
                              type="button"
                              onClick={() => handleOpenEditCategoryModal(cat)}
                              className="p-1 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded transition cursor-pointer"
                              title="Editar Taller (Días, Horario, Ubicación)"
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteWorkshopClick(cat.id, cat.name)}
                              className="p-1 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded transition cursor-pointer"
                              title="Eliminar Taller"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <h2 className="text-lg font-black text-white group-hover:text-amber-400 transition tracking-tight">
                        {cat.name}
                      </h2>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {catRecords.length} de {cat.scheduledSessionsCount} sesiones tomadas
                      </p>
                    </div>

                    {/* Schedule Details Box */}
                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2 text-xs">
                      <div className="flex items-center gap-2 text-slate-300">
                        <Calendar size={14} className="text-amber-500 shrink-0" />
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold block uppercase">Días de Taller</span>
                          <span className="font-extrabold text-white">{scheduleDaysStr}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-slate-300">
                        <Clock size={14} className="text-amber-500 shrink-0" />
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold block uppercase">Horario Dictado</span>
                          <span className="font-extrabold text-amber-400">{scheduleTimeStr}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-slate-300">
                        <MapPin size={14} className="text-amber-500 shrink-0" />
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold block uppercase">Lugar / Cancha</span>
                          <span className="font-medium text-slate-300">{locationStr}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Footer Metrics & Selection Button */}
                  <div className="border-t border-slate-800/80 pt-3 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-medium">Asistencia Promedio:</span>
                      <span className="font-black text-amber-400 font-mono text-sm">{catAvg}%</span>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedCat(cat);
                        if (onSelectCategory) onSelectCategory(cat.id);
                        setStep('day_selection');
                      }}
                      className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <span>Elegir Día y Tomar Lista</span>
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* STEP 2: ELECCIÓN DEL DÍA / FECHA A TOMAR LISTA                        */}
      {/* ==================================================================== */}
      {step === 'day_selection' && (
        <div className="space-y-6">
          {/* Header & Back Action */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <button
              onClick={() => setStep('workshops')}
              className="px-3.5 py-1.5 bg-slate-950 hover:bg-slate-800 text-amber-400 font-extrabold text-xs rounded-xl border border-slate-800 inline-flex items-center gap-2 transition cursor-pointer"
            >
              <ArrowLeft size={16} />
              <span>← Volver al Resumen de Talleres</span>
            </button>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-t border-slate-800 pt-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-0.5 rounded-full font-bold">
                    {selectedCat.name}
                  </span>
                  <h1 className="text-xl font-black text-white">Seleccionar Día para Tomar Asistencia</h1>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Horario habitual: <strong className="text-slate-200">{selectedCat.scheduleDays?.join(', ')} ({selectedCat.scheduleTime})</strong> en <span className="text-amber-400">{selectedCat.location}</span>
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="bg-slate-950 px-3.5 py-2 rounded-xl border border-slate-800 text-center">
                  <span className="text-[10px] text-slate-400 font-bold block">ALUMNOS</span>
                  <span className="text-sm font-black text-white">{categoryStudents.length}</span>
                </div>
                <div className="bg-slate-950 px-3.5 py-2 rounded-xl border border-slate-800 text-center">
                  <span className="text-[10px] text-slate-400 font-bold block">ASISTENCIA</span>
                  <span className="text-sm font-black text-amber-400">{avgAttendance}%</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {/* Box 1: Crear Hoja de Asistencia (Select Date) */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
                <CalendarCheck className="text-amber-500" size={20} />
                <h3 className="text-sm font-black text-white uppercase tracking-wider">
                  Crear Hoja de Asistencia
                </h3>
              </div>
              <p className="text-xs text-slate-400">
                Selecciona la fecha de la sesión para abrir la plantilla y tomar asistencia de los alumnos inscritos en este taller.
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-3">
                <input
                  type="date"
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                  className="w-full sm:w-auto flex-1 bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500 text-sm font-mono font-bold"
                />

                <button
                  onClick={() => {
                    const existing = categoryAttendanceRecords.find((r) => r.date === sessionDate);
                    handleOpenSessionSheet(sessionDate, existing);
                  }}
                  className="w-full sm:w-auto px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap"
                >
                  <span>Crear Hoja de Asistencia</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            {/* Box 2: Lista de Clases Totales en el Medio */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <History className="text-amber-500" size={18} />
                  <h2 className="text-sm font-black text-white uppercase tracking-wider">
                    Lista de Clases Totales / Sesiones Tomadas ({categoryAttendanceRecords.length})
                  </h2>
                </div>
                <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20 font-bold">
                  {categoryAttendanceRecords.length} Clases Registradas
                </span>
              </div>

              {categoryAttendanceRecords.length === 0 ? (
                <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-8 text-center text-xs text-slate-400 space-y-2">
                  <p className="font-extrabold text-white text-sm">Aún no hay clases registradas para este taller.</p>
                  <p className="text-xs text-slate-400">
                    Utiliza la sección de arriba "Crear Hoja de Asistencia" para registrar la primera clase.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {categoryAttendanceRecords.map((record) => {
                    const presentCount = record.records.filter((r) => r.status === 'present').length;
                    const totalRecs = record.records.length;
                    const pct = totalRecs > 0 ? Math.round((presentCount / totalRecs) * 100) : 0;
                    const formattedDate = record.date ? record.date.split('-').reverse().join('/') : '';

                    return (
                      <div
                        key={record.id}
                        className="bg-slate-950 border border-slate-800 hover:border-amber-500/50 rounded-xl p-4 flex items-center justify-between gap-4 transition group shadow-md"
                      >
                        <div className="space-y-1">
                          <p className="text-sm font-black text-white group-hover:text-amber-400 transition">
                            {record.sessionName}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 flex items-center gap-1">
                              <span>📅</span>
                              <span>{formattedDate}</span>
                            </span>
                            <span className="text-slate-400 font-medium">
                              • {presentCount}/{totalRecs} Presentes ({pct}%)
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleOpenSessionSheet(record.date, record)}
                          className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-amber-400 border border-slate-800 rounded-xl text-xs font-black flex items-center gap-1.5 transition cursor-pointer shrink-0 shadow"
                        >
                          <Edit3 size={14} />
                          <span>Ver / Editar</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* STEP 3: HOJA DE TOMA DE LISTA DENTRO DEL DÍA Y TALLER SELECCIONADO   */}
      {/* ==================================================================== */}
      {step === 'sheet' && (
        <div className="space-y-6">
          {/* Header & Back Buttons */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setStep('day_selection')}
                className="px-3.5 py-1.5 bg-slate-950 hover:bg-slate-800 text-amber-400 font-extrabold text-xs rounded-xl border border-slate-800 inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <ArrowLeft size={16} />
                <span>← Volver a Días de {selectedCat.name}</span>
              </button>

              <button
                onClick={() => setStep('workshops')}
                className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white font-bold text-xs rounded-xl border border-slate-800 transition cursor-pointer"
              >
                Resumen de Talleres
              </button>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-t border-slate-800 pt-4">
              <div>
                <div className="flex items-center gap-2">
                  <CalendarCheck className="text-amber-500" size={24} />
                  <h1 className="text-xl font-black text-white">
                    Tomando Lista de Asistencia
                  </h1>
                  <span className="text-xs bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-0.5 rounded-full font-bold">
                    {selectedCat.name}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Fecha seleccionada: <strong className="text-amber-400 font-mono">{sessionDate}</strong> • Marca el estado de asistencia de cada alumno del taller.
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="bg-slate-950 px-3.5 py-2 rounded-xl border border-slate-800 text-center">
                  <span className="text-[10px] text-slate-400 font-bold block">PROMEDIO</span>
                  <span className="text-base font-black text-amber-400">{avgAttendance}%</span>
                </div>
                <div className="bg-slate-950 px-3.5 py-2 rounded-xl border border-slate-800 text-center">
                  <span className="text-[10px] text-slate-400 font-bold block">ALUMNOS</span>
                  <span className="text-base font-black text-white">{categoryStudents.length}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Attendance Form Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Session Attendance Form */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-5">
              <form onSubmit={handleSaveSession} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-400 mb-1">Nombre / Título de la Sesión:</label>
                    <input
                      type="text"
                      required
                      value={sessionName}
                      onChange={(e) => setSessionName(e.target.value)}
                      disabled={!canEdit}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-400 mb-1">Fecha de Sesión:</label>
                    <input
                      type="date"
                      required
                      value={sessionDate}
                      onChange={(e) => setSessionDate(e.target.value)}
                      disabled={!canEdit}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500 font-medium"
                    />
                  </div>
                </div>

                {/* Students List */}
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                      MARCAR ESTADO POR JUGADOR ({categoryStudents.length})
                    </span>
                  </div>

                  <div className="divide-y divide-slate-800/80 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
                    {categoryStudents.map((student) => {
                      const currentStatus = statusMap[student.id] || 'present';
                      return (
                        <div
                          key={student.id}
                          className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-900/40 transition"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={student.avatar}
                              alt={student.name}
                              className="w-8 h-8 rounded-full object-cover border border-amber-500/30"
                            />
                            <div>
                              <p className="font-bold text-xs text-white">{student.name}</p>
                              <span className="text-[10px] text-slate-400">
                                {student.position} • {student.attendancePct}% Asistencia previa
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 overflow-x-auto">
                            <button
                              type="button"
                              disabled={!canEdit}
                              onClick={() => handleStatusChange(student.id, 'present')}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1 transition cursor-pointer ${
                                currentStatus === 'present'
                                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                              }`}
                            >
                              <CheckCircle2 size={12} />
                              <span>Presente</span>
                            </button>

                            <button
                              type="button"
                              disabled={!canEdit}
                              onClick={() => handleStatusChange(student.id, 'absent')}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1 transition cursor-pointer ${
                                currentStatus === 'absent'
                                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20'
                                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                              }`}
                            >
                              <XCircle size={12} />
                              <span>Ausente</span>
                            </button>

                            <button
                              type="button"
                              disabled={!canEdit}
                              onClick={() => handleStatusChange(student.id, 'tardy')}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1 transition cursor-pointer ${
                                currentStatus === 'tardy'
                                  ? 'bg-amber-600 text-white shadow-md shadow-amber-600/20'
                                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                              }`}
                            >
                              <Clock size={12} />
                              <span>Tardanza</span>
                            </button>

                            <button
                              type="button"
                              disabled={!canEdit}
                              onClick={() => handleStatusChange(student.id, 'excused')}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1 transition cursor-pointer ${
                                currentStatus === 'excused'
                                  ? 'bg-slate-700 text-white shadow-md'
                                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                              }`}
                            >
                              <HelpCircle size={12} />
                              <span>Justificado</span>
                            </button>

                            {canEdit && onDeleteStudent && (
                              <button
                                type="button"
                                onClick={() => setDeletingStudent(student)}
                                className="p-1.5 bg-slate-900 hover:bg-rose-950/80 text-slate-400 hover:text-rose-400 border border-slate-800 hover:border-rose-900/60 rounded-lg transition cursor-pointer ml-1"
                                title="Eliminar alumno"
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {canEdit && (
                  <div className="pt-3 flex justify-end">
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-2 transition cursor-pointer"
                    >
                      <Save size={16} />
                      <span>Guardar Registro de Asistencia</span>
                    </button>
                  </div>
                )}
              </form>
            </div>

            {/* Sidebar Alerts */}
            <div className="space-y-6">
              {/* At-Risk Students */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4">
                <h3 className="text-xs font-extrabold text-rose-400 uppercase tracking-wider flex items-center gap-2">
                  <ShieldAlert size={16} />
                  <span>Alumnos en Riesgo (&lt;70% Asistencia)</span>
                </h3>

                {atRiskStudents.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">
                    ¡Excelente! No hay alumnos en nivel crítico de inasistencias en este taller.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {atRiskStudents.map((student) => (
                      <div
                        key={student.id}
                        className="p-3 bg-rose-950/40 border border-rose-800/50 rounded-xl flex items-center justify-between"
                      >
                        <div>
                          <p className="font-bold text-xs text-white">{student.name}</p>
                          <p className="text-[10px] text-rose-300 font-bold">
                            {student.attendancePct}% Asistencia Actual
                          </p>
                        </div>

                        <a
                          href={`https://wa.me/${student.guardianPhone.replace(/\+/g, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold flex items-center gap-1 transition"
                          title="Alertar Apoderado vía WhatsApp"
                        >
                          <MessageCircle size={12} />
                          <span>Alertar</span>
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Honor Roll */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4">
                <h3 className="text-xs font-extrabold text-amber-400 uppercase tracking-wider flex items-center gap-2">
                  <Award size={16} />
                  <span>Cuadro de Honor de Asistencia</span>
                </h3>

                <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1 custom-scrollbar">
                  {perfectStudents.map((student) => (
                    <div
                      key={student.id}
                      className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        <img
                          src={student.avatar}
                          alt={student.name}
                          className="w-7 h-7 rounded-full object-cover"
                        />
                        <span className="text-xs font-bold text-white">{student.name}</span>
                      </div>
                      <span className="text-xs font-black text-amber-400">{student.attendancePct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* WORKSHOP / CATEGORY CREATION AND EDIT MODAL */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveWorkshopSubmit}
            className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Layers className="text-amber-500" size={22} />
                <h3 className="text-lg font-black text-white">
                  {editingCategory.id ? 'Editar Taller / Categoría' : 'Crear Nuevo Taller'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCategoryModal(false)}
                className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-xl transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-extrabold mb-1">Nombre del Taller:</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Taller de Tiro & Técnica Sub-15"
                  value={editingCategory.name || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-extrabold mb-1.5">
                  Días de la Semana en que se Dicta:
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {weekDaysOptions.map((day) => {
                    const isSelected = selectedDays.includes(day);
                    return (
                      <button
                        type="button"
                        key={day}
                        onClick={() => handleToggleDay(day)}
                        className={`px-3 py-1.5 rounded-lg font-extrabold text-[11px] transition cursor-pointer border ${
                          isSelected
                            ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20'
                            : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-extrabold mb-1">Horario de Clase / Taller:</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: 16:00 - 18:00 hrs"
                    value={editingCategory.scheduleTime || ''}
                    onChange={(e) =>
                      setEditingCategory({ ...editingCategory, scheduleTime: e.target.value })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-extrabold mb-1">Ubicación / Cancha:</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Gimnasio Principal - Cancha A"
                    value={editingCategory.location || ''}
                    onChange={(e) => setEditingCategory({ ...editingCategory, location: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-extrabold mb-1">
                  Sesiones Programadas del Programa:
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  required
                  value={editingCategory.scheduledSessionsCount || 12}
                  onChange={(e) =>
                    setEditingCategory({
                      ...editingCategory,
                      scheduledSessionsCount: parseInt(e.target.value) || 12,
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500 text-xs"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowCategoryModal(false)}
                className="px-4 py-2.5 bg-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-extrabold cursor-pointer transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black shadow-lg shadow-amber-500/20 cursor-pointer transition"
              >
                {editingCategory.id ? 'Guardar Cambios' : 'Crear Taller'}
              </button>
            </div>
          </form>
        </div>
      )}
      {/* CONFIRMATION MODAL FOR DELETING WORKSHOP */}
      <ConfirmModal
        isOpen={!!deletingWorkshop}
        title="Eliminar Taller"
        message={`¿Estás seguro de que deseas eliminar el taller "${deletingWorkshop?.name}"?`}
        confirmText="Eliminar Taller"
        onConfirm={() => {
          if (deletingWorkshop && onDeleteCategory) {
            onDeleteCategory(deletingWorkshop.id);
            onShowToast(`Taller "${deletingWorkshop.name}" eliminado`, 'info');
            setDeletingWorkshop(null);
          }
        }}
        onClose={() => setDeletingWorkshop(null)}
      />

      {/* CONFIRMATION MODAL FOR DELETING STUDENT */}
      <ConfirmModal
        isOpen={!!deletingStudent}
        title="Eliminar Alumno"
        message={`¿Estás seguro de que deseas eliminar a ${deletingStudent?.name} del taller y de la nómina?`}
        confirmText="Eliminar Alumno"
        onConfirm={() => {
          if (deletingStudent && onDeleteStudent) {
            onDeleteStudent(deletingStudent.id);
            onShowToast(`Alumno ${deletingStudent.name} eliminado correctamente`, 'info');
            setDeletingStudent(null);
          }
        }}
        onClose={() => setDeletingStudent(null)}
      />
    </div>
  );
};
