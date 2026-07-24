import React, { useState } from 'react';
import { StudentProfile, UserRole, AttendanceRecord, WorkoutSubmission, GameRecord, PlayerGameStat, Category } from '../../types';
import { AttendanceModule } from '../attendance/AttendanceModule';
import { ConfirmModal } from '../ui/ConfirmModal';
import {
  Users,
  CalendarCheck,
  Search,
  Plus,
  Phone,
  MessageCircle,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Award,
  BookOpen,
  Layers,
  Edit,
  Save,
  Link,
  UserCheck,
  ShieldAlert,
  ChevronRight,
  X,
  Dumbbell,
  Target,
  FileText,
  Trash2,
  Trophy,
  Swords,
  TrendingUp,
  Activity,
} from 'lucide-react';

interface RosterModuleProps {
  students: StudentProfile[];
  allStudents?: StudentProfile[];
  currentRole: UserRole;
  attendanceRecords: AttendanceRecord[];
  workoutSubmissions: WorkoutSubmission[];
  games?: GameRecord[];
  activeCategory?: Category;
  teamCategories?: Category[];
  activeTeamName?: string;
  onSaveStudent: (student: StudentProfile) => void;
  onDeleteStudent: (studentId: string) => void;
  onLinkAccount: (studentId: string, linkedUserId: string) => void;
  onGoToAttendance: () => void;
  onSaveAttendance?: (record: AttendanceRecord) => void;
  onSaveCategory?: (category: Category) => void;
  onDeleteCategory?: (categoryId: string) => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const RosterModule: React.FC<RosterModuleProps> = ({
  students,
  allStudents = [],
  currentRole,
  attendanceRecords,
  workoutSubmissions,
  games = [],
  activeCategory,
  teamCategories = [],
  activeTeamName = 'Equipo Principal',
  onSaveStudent,
  onDeleteStudent,
  onLinkAccount,
  onGoToAttendance,
  onSaveAttendance,
  onSaveCategory,
  onDeleteCategory,
  onShowToast,
}) => {
  const [mainViewMode, setMainViewMode] = useState<'roster' | 'attendance'>('roster');
  const [searchTerm, setSearchTerm] = useState('');
  const [posFilter, setPosFilter] = useState<string>('all');
  const [selectedStudent, setSelectedStudent] = useState<StudentProfile | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<StudentProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'profile' | 'attendance' | 'workouts' | 'stats'>('profile');

  // Edit development profile state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [strengthsText, setStrengthsText] = useState('');
  const [improvementsText, setImprovementsText] = useState('');
  const [objectivesText, setObjectivesText] = useState('');
  const [coachNotesText, setCoachNotesText] = useState('');
  const [editTallerIds, setEditTallerIds] = useState<string[]>([]);

  // Link account modal state
  const [linkingStudent, setLinkingStudent] = useState<StudentProfile | null>(null);
  const [selectedAccountUser, setSelectedAccountUser] = useState<string>('');

  // New Student modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStudent, setNewStudent] = useState<Partial<StudentProfile>>({
    name: '',
    age: 13,
    height: '1.75 m',
    position: 'PG',
    guardianName: '',
    guardianPhone: '+569',
    guardianRelationship: 'Padre',
  });

  const canEdit = currentRole === 'head_coach' || currentRole === 'assistant_coach';

  // Filter students
  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.position.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPos = posFilter === 'all' || s.position === posFilter;
    return matchesSearch && matchesPos;
  });

  // Open Drawer & Init Edit state
  const handleOpenDrawer = (student: StudentProfile) => {
    setSelectedStudent(student);
    setActiveTab('profile');
    setIsEditingProfile(false);
    setStrengthsText(student.strengths.join('\n'));
    setImprovementsText(student.improvementPoints.join('\n'));
    setObjectivesText(student.monthlyObjectives.join('\n'));
    setCoachNotesText(student.coachNotes || '');
    const currentIds =
      student.tallerIds && student.tallerIds.length > 0
        ? student.tallerIds
        : student.talleresAsignados && student.talleresAsignados.length > 0
        ? student.talleresAsignados
        : [student.categoryId];
    setEditTallerIds(currentIds);
  };

  const handleSaveDevelopmentProfile = () => {
    if (!selectedStudent) return;
    const primaryCat = teamCategories.find((c) => c.id === editTallerIds[0]);
    const updated: StudentProfile = {
      ...selectedStudent,
      tallerIds: editTallerIds,
      talleresAsignados: editTallerIds,
      taller: primaryCat ? primaryCat.name : selectedStudent.taller,
      categoryId: editTallerIds[0] || selectedStudent.categoryId,
      strengths: strengthsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      improvementPoints: improvementsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      monthlyObjectives: objectivesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      coachNotes: coachNotesText,
    };
    onSaveStudent(updated);
    setSelectedStudent(updated);
    setIsEditingProfile(false);
    onShowToast('Ficha de desarrollo y talleres actualizados', 'success');
  };

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudent.name) return;

    const created: StudentProfile = {
      id: 'stu-' + Date.now(),
      teamId: students[0]?.teamId || 'team-panteras',
      categoryId: students[0]?.categoryId || 'cat-sub13',
      name: newStudent.name,
      age: Number(newStudent.age) || 13,
      height: newStudent.height || '1.75 m',
      position: (newStudent.position as any) || 'PG',
      avatar: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200`,
      attendancePct: 100,
      completedWorkouts: 0,
      shootingPct: 0,
      streakDays: 0,
      accountStatus: 'pending',
      guardianName: newStudent.guardianName || 'Apoderado',
      guardianPhone: newStudent.guardianPhone || '+56900000000',
      guardianRelationship: (newStudent.guardianRelationship as any) || 'Padre',
      strengths: ['Actitud positiva', 'Proactividad'],
      improvementPoints: ['Adaptación táctica'],
      monthlyObjectives: ['Asistencia regular'],
      coachNotes: 'Nuevo alumno registrado en plataforma.',
    };

    onSaveStudent(created);
    setShowAddModal(false);
    onShowToast(`Alumno ${created.name} creado exitosamente`, 'success');
  };

  const handleConfirmLink = () => {
    if (!linkingStudent || !selectedAccountUser) return;
    onLinkAccount(linkingStudent.id, selectedAccountUser);
    onShowToast(`Cuenta vinculada a @${selectedAccountUser}`, 'success');
    setLinkingStudent(null);
    if (selectedStudent?.id === linkingStudent.id) {
      setSelectedStudent({
        ...selectedStudent,
        accountStatus: 'linked',
        linkedUserId: selectedAccountUser,
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Module Sub-Nav Tabs: Roster vs Attendance */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-2 rounded-2xl shadow-lg">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setMainViewMode('roster')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-extrabold text-xs transition cursor-pointer ${
              mainViewMode === 'roster'
                ? 'bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Users size={16} />
            <span>Nómina y Roster ({students.length})</span>
          </button>

          <button
            onClick={() => setMainViewMode('attendance')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-extrabold text-xs transition cursor-pointer ${
              mainViewMode === 'attendance'
                ? 'bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <CalendarCheck size={16} />
            <span>Control de Asistencia y Toma de Lista</span>
          </button>
        </div>
      </div>

      {mainViewMode === 'attendance' ? (
        activeCategory ? (
          <AttendanceModule
            students={students}
            allStudents={allStudents}
            attendanceRecords={attendanceRecords}
            activeCategory={activeCategory}
            teamCategories={teamCategories}
            activeTeamName={activeTeamName}
            currentRole={currentRole}
            onSaveAttendance={(record) => {
              if (onSaveAttendance) onSaveAttendance(record);
            }}
            onShowToast={onShowToast}
            onSaveCategory={onSaveCategory}
            onDeleteCategory={onDeleteCategory}
            onDeleteStudent={onDeleteStudent}
          />
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
            Cargando talleres y asistencia...
          </div>
        )
      ) : (
        <>
          {/* Top Header Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <Users className="text-amber-500" size={24} />
            <h1 className="text-xl font-extrabold text-white tracking-tight">Roster de Alumnos</h1>
            <span className="text-xs bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-full font-bold">
              {students.length} Alumnos
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Gestión estilo Notion con perfiles de desarrollo, asistencias y vinculación de usuarios.
          </p>
        </div>

        {canEdit && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-amber-600/20 transition cursor-pointer"
          >
            <Plus size={16} />
            <span>Añadir Alumno</span>
          </button>
        )}
      </div>

      {/* Filters & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por nombre o posición..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {['all', 'PG', 'SG', 'SF', 'PF', 'C'].map((pos) => (
            <button
              key={pos}
              onClick={() => setPosFilter(pos)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                posFilter === pos
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {pos === 'all' ? 'Todas' : pos}
            </button>
          ))}
        </div>
      </div>

      {/* Student Roster Notion-style Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 font-extrabold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="p-4">Alumno</th>
                <th className="p-4">Posición</th>
                <th className="p-4">Edad / Estatura</th>
                <th className="p-4 text-center">% Asistencia</th>
                <th className="p-4 text-center">Workouts</th>
                <th className="p-4">Estado Cuenta</th>
                <th className="p-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-200">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500">
                    No se encontraron alumnos con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((s) => (
                  <tr
                    key={s.id}
                    className="hover:bg-slate-800/40 transition cursor-pointer"
                    onClick={() => handleOpenDrawer(s)}
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={s.avatar}
                          alt={s.name}
                          className="w-9 h-9 rounded-full object-cover border border-amber-500/30"
                        />
                        <div>
                          <p className="font-bold text-white text-sm">{s.name}</p>
                          <p className="text-[10px] text-slate-400">Apoderado: {s.guardianName}</p>
                        </div>
                      </div>
                    </td>

                    <td className="p-4">
                      <span className="px-2 py-0.5 bg-slate-800 text-amber-400 font-black rounded border border-slate-700">
                        {s.position}
                      </span>
                    </td>

                    <td className="p-4 font-medium text-slate-300">
                      {s.age} años • {s.height}
                    </td>

                    <td className="p-4 text-center">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-950 border border-slate-800">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            s.attendancePct >= 85
                              ? 'bg-emerald-500'
                              : s.attendancePct >= 70
                              ? 'bg-amber-500'
                              : 'bg-rose-500 animate-pulse'
                          }`}
                        />
                        <span
                          className={
                            s.attendancePct >= 85
                              ? 'text-emerald-400'
                              : s.attendancePct >= 70
                              ? 'text-amber-400'
                              : 'text-rose-400 font-extrabold'
                          }
                        >
                          {s.attendancePct}%
                        </span>
                      </div>
                    </td>

                    <td className="p-4 text-center">
                      <span className="font-extrabold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                        {s.completedWorkouts} completados
                      </span>
                    </td>

                    <td className="p-4">
                      {s.accountStatus === 'linked' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 font-bold text-[11px]">
                          <UserCheck size={12} />
                          <span>Vinculado</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-800/60 font-bold text-[11px]">
                          <ShieldAlert size={12} />
                          <span>Sin Cuenta</span>
                        </span>
                      )}
                    </td>

                    <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenDrawer(s)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-[11px] font-bold transition flex items-center gap-1 cursor-pointer"
                        >
                          <span>Ficha</span>
                          <ChevronRight size={12} />
                        </button>

                        {canEdit && s.accountStatus === 'pending' && (
                          <button
                            onClick={() => {
                              setLinkingStudent(s);
                              setSelectedAccountUser(`usr-${s.name.toLowerCase().replace(/\s+/g, '')}`);
                            }}
                            className="px-2.5 py-1 bg-amber-600/20 hover:bg-amber-600 text-amber-300 hover:text-white rounded-lg text-[11px] font-bold border border-amber-500/30 transition flex items-center gap-1 cursor-pointer"
                          >
                            <Link size={12} />
                            <span>Vincular</span>
                          </button>
                        )}

                        {canEdit && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeletingStudent(s);
                            }}
                            className="p-1.5 bg-slate-950 hover:bg-rose-950/80 text-slate-400 hover:text-rose-400 border border-slate-800 hover:border-rose-900/60 rounded-lg transition cursor-pointer"
                            title="Eliminar alumno del taller"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* STUDENT DETAIL DRAWER / NOTION-STYLE MODAL */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex justify-end animate-in fade-in duration-200">
          <div className="w-full max-w-2xl bg-slate-900 border-l border-slate-800 h-full overflow-y-auto flex flex-col shadow-2xl">
            {/* Drawer Header */}
            <div className="p-6 bg-slate-950 border-b border-slate-800 flex items-start justify-between gap-4 sticky top-0 z-10">
              <div className="flex items-center gap-4">
                <img
                  src={selectedStudent.avatar}
                  alt={selectedStudent.name}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-500 shadow-xl"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-extrabold text-white">{selectedStudent.name}</h2>
                    <span className="px-2 py-0.5 bg-amber-600 text-white font-black text-xs rounded">
                      {selectedStudent.position}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {selectedStudent.age} Años • Estatura: {selectedStudent.height}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    {selectedStudent.accountStatus === 'linked' ? (
                      <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-bold flex items-center gap-1">
                        <UserCheck size={10} />
                        <span>Cuenta Vinculada</span>
                      </span>
                    ) : (
                      <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded font-bold flex items-center gap-1">
                        <ShieldAlert size={10} />
                        <span>Pendiente de Vinculación</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {canEdit && (
                  <button
                    onClick={() => setDeletingStudent(selectedStudent)}
                    className="px-2.5 py-1.5 bg-rose-950/60 hover:bg-rose-900 text-rose-400 border border-rose-800/80 rounded-xl transition text-xs font-bold flex items-center gap-1 cursor-pointer"
                    title="Eliminar alumno"
                  >
                    <Trash2 size={14} />
                    <span className="hidden sm:inline">Eliminar</span>
                  </button>
                )}
                <button
                  onClick={() => setSelectedStudent(null)}
                  className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-xl transition cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Guardian Contact Info Card */}
            <div className="p-4 bg-slate-950/60 border-b border-slate-800/80 mx-6 mt-4 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  CONTACTO APODERADO ({selectedStudent.guardianRelationship})
                </span>
                <p className="text-sm font-bold text-slate-200">{selectedStudent.guardianName}</p>
                <p className="text-xs text-slate-400">{selectedStudent.guardianPhone}</p>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={`https://wa.me/${selectedStudent.guardianPhone.replace(/\+/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition flex items-center gap-1 text-xs font-bold"
                  title="Enviar WhatsApp al Apoderado"
                >
                  <MessageCircle size={14} />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={`tel:${selectedStudent.guardianPhone}`}
                  className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition flex items-center gap-1 text-xs font-bold"
                  title="Llamar al Apoderado"
                >
                  <Phone size={14} />
                </a>
              </div>
            </div>

            {/* Tabs Bar */}
            <div className="flex items-center gap-2 px-6 border-b border-slate-800 mt-4 overflow-x-auto custom-scrollbar">
              <button
                onClick={() => setActiveTab('profile')}
                className={`py-2.5 px-3 text-xs font-bold border-b-2 transition whitespace-nowrap ${
                  activeTab === 'profile'
                    ? 'border-amber-500 text-amber-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                1. Perfil Desarrollo
              </button>
              <button
                onClick={() => setActiveTab('attendance')}
                className={`py-2.5 px-3 text-xs font-bold border-b-2 transition whitespace-nowrap ${
                  activeTab === 'attendance'
                    ? 'border-amber-500 text-amber-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                2. Asistencia ({selectedStudent.attendancePct}%)
              </button>
              <button
                onClick={() => setActiveTab('workouts')}
                className={`py-2.5 px-3 text-xs font-bold border-b-2 transition whitespace-nowrap ${
                  activeTab === 'workouts'
                    ? 'border-amber-500 text-amber-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                3. Workouts ({selectedStudent.completedWorkouts})
              </button>
              <button
                onClick={() => setActiveTab('stats')}
                className={`py-2.5 px-3 text-xs font-bold border-b-2 transition whitespace-nowrap ${
                  activeTab === 'stats'
                    ? 'border-amber-500 text-amber-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                4. Estadísticas
              </button>
            </div>

            {/* Tab Content Body */}
            <div className="p-6 flex-1 space-y-6">
              {/* TAB 1: PERFIL DE DESARROLLO PERSONAL */}
              {activeTab === 'profile' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
                      INFORMACIÓN DE DESARROLLO TÉCNICO
                    </span>
                    {canEdit && (
                      <button
                        onClick={() => {
                          if (isEditingProfile) {
                            handleSaveDevelopmentProfile();
                          } else {
                            setIsEditingProfile(true);
                          }
                        }}
                        className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        {isEditingProfile ? <Save size={14} /> : <Edit size={14} />}
                        <span>{isEditingProfile ? 'Guardar Cambios' : 'Editar Ficha'}</span>
                      </button>
                    )}
                  </div>

                  {/* Talleres y Categorías Asignadas */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-amber-400 font-extrabold text-xs">
                        <Layers size={16} />
                        <span>Talleres y Categorías Asignadas</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-medium">
                        {isEditingProfile
                          ? 'Selecciona los talleres para este alumno'
                          : 'Asignaciones activas'}
                      </span>
                    </div>

                    {isEditingProfile ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                        {teamCategories.map((cat) => {
                          const isChecked = editTallerIds.includes(cat.id);
                          return (
                            <label
                              key={cat.id}
                              className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition cursor-pointer ${
                                isChecked
                                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-300 shadow-sm'
                                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setEditTallerIds([...editTallerIds, cat.id]);
                                  } else {
                                    if (editTallerIds.length > 1) {
                                      setEditTallerIds(editTallerIds.filter((id) => id !== cat.id));
                                    } else {
                                      onShowToast('El alumno debe pertenecer al menos a 1 taller', 'info');
                                    }
                                  }
                                }}
                                className="accent-amber-500 w-4 h-4 rounded cursor-pointer"
                              />
                              <div>
                                <p className="text-xs font-bold leading-tight">{cat.name}</p>
                                {cat.scheduleTime && (
                                  <p className="text-[10px] text-slate-400 mt-0.5">{cat.scheduleTime}</p>
                                )}
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2 mt-1">
                        {(
                          selectedStudent.tallerIds ||
                          selectedStudent.talleresAsignados || [selectedStudent.categoryId]
                        ).map((tid) => {
                          const cat = teamCategories.find((c) => c.id === tid);
                          const name = cat ? cat.name : tid;
                          return (
                            <span
                              key={tid}
                              className="px-3 py-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-xl font-extrabold text-xs flex items-center gap-2 shadow-sm"
                            >
                              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                              <span>{name}</span>
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Fortalezas Principales */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <div className="flex items-center gap-2 mb-2 text-emerald-400 font-bold text-xs">
                      <CheckCircle2 size={16} />
                      <span>Fortalezas Principales</span>
                    </div>
                    {isEditingProfile ? (
                      <textarea
                        rows={3}
                        value={strengthsText}
                        onChange={(e) => setStrengthsText(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none"
                      />
                    ) : (
                      <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                        {selectedStudent.strengths.map((st, i) => (
                          <li key={i}>{st}</li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Puntos a Mejorar */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <div className="flex items-center gap-2 mb-2 text-amber-400 font-bold text-xs">
                      <Target size={16} />
                      <span>Puntos a Mejorar</span>
                    </div>
                    {isEditingProfile ? (
                      <textarea
                        rows={3}
                        value={improvementsText}
                        onChange={(e) => setImprovementsText(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none"
                      />
                    ) : (
                      <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                        {selectedStudent.improvementPoints.map((imp, i) => (
                          <li key={i}>{imp}</li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Objetivos Técnicos del Mes */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <div className="flex items-center gap-2 mb-2 text-blue-400 font-bold text-xs">
                      <Award size={16} />
                      <span>Objetivos Técnicos del Mes</span>
                    </div>
                    {isEditingProfile ? (
                      <textarea
                        rows={3}
                        value={objectivesText}
                        onChange={(e) => setObjectivesText(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none"
                      />
                    ) : (
                      <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                        {selectedStudent.monthlyObjectives.map((obj, i) => (
                          <li key={i}>{obj}</li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Bitácora / Notas Confidenciales del Coach */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <div className="flex items-center gap-2 mb-2 text-rose-400 font-bold text-xs">
                      <FileText size={16} />
                      <span>Bitácora / Notas Confidenciales del Coach</span>
                    </div>
                    {isEditingProfile ? (
                      <textarea
                        rows={3}
                        value={coachNotesText}
                        onChange={(e) => setCoachNotesText(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none"
                      />
                    ) : (
                      <p className="text-xs text-slate-300 italic">
                        {selectedStudent.coachNotes || 'Sin notas registradas.'}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: HISTORIAL DE ASISTENCIA */}
              {activeTab === 'attendance' && (
                <div className="space-y-4">
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-slate-400 font-bold">Porcentaje Global de Asistencia</span>
                      <p className="text-2xl font-black text-amber-400">{selectedStudent.attendancePct}%</p>
                    </div>
                    <button
                      onClick={onGoToAttendance}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg transition"
                    >
                      Ir a Control de Asistencia
                    </button>
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider block">
                      ÚLTIMAS SESIONES REGISTRADAS
                    </span>
                    {attendanceRecords.length === 0 ? (
                      <p className="text-xs text-slate-500 py-4 text-center">No hay sesiones de asistencia cargadas.</p>
                    ) : (
                      attendanceRecords.map((att) => {
                        const rec = att.records.find((r) => r.studentId === selectedStudent.id);
                        return (
                          <div
                            key={att.id}
                            className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between"
                          >
                            <div>
                              <p className="font-bold text-xs text-white">{att.sessionName}</p>
                              <p className="text-[10px] text-slate-500">{att.date}</p>
                            </div>

                            <div>
                              {rec ? (
                                <span
                                  className={`px-2.5 py-1 rounded text-[11px] font-bold ${
                                    rec.status === 'present'
                                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                                      : rec.status === 'tardy'
                                      ? 'bg-amber-950 text-amber-400 border border-amber-800'
                                      : rec.status === 'excused'
                                      ? 'bg-slate-800 text-slate-300'
                                      : 'bg-rose-950 text-rose-400 border border-rose-800'
                                  }`}
                                >
                                  {rec.status === 'present'
                                    ? 'Presente'
                                    : rec.status === 'tardy'
                                    ? 'Tardanza'
                                    : rec.status === 'excused'
                                    ? 'Justificado'
                                    : 'Ausente'}
                                </span>
                              ) : (
                                <span className="text-xs text-slate-500">Sin registro</span>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: MÉTRICAS & WORKOUTS */}
              {activeTab === 'workouts' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 font-bold block">WORKOUTS COMPLETADOS</span>
                      <p className="text-xl font-black text-amber-400">{selectedStudent.completedWorkouts}</p>
                    </div>
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 font-bold block">RACHA DE DÍAS (STREAK)</span>
                      <p className="text-xl font-black text-emerald-400">{selectedStudent.streakDays} Días</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider block">
                      HISTORIAL DE RUTINAS INDIVIDUALES
                    </span>
                    {workoutSubmissions.filter((ws) => ws.studentId === selectedStudent.id).length === 0 ? (
                      <p className="text-xs text-slate-500 py-4 text-center">
                        Este alumno aún no ha registrado entrenamientos individuales.
                      </p>
                    ) : (
                      workoutSubmissions
                        .filter((ws) => ws.studentId === selectedStudent.id)
                        .map((ws) => (
                          <div key={ws.id} className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-xs text-white">{ws.workoutTitle}</span>
                              <span className="text-[10px] text-slate-400">{ws.date}</span>
                            </div>
                            <p className="text-xs text-slate-300 mt-1">{ws.notes}</p>
                            {ws.shotsAttempted ? (
                              <p className="text-[11px] text-amber-400 font-bold mt-1">
                                Anotados: {ws.shotsMade} / {ws.shotsAttempted} (
                                {Math.round((ws.shotsMade! / ws.shotsAttempted!) * 100)}%)
                              </p>
                            ) : null}
                          </div>
                        ))
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: ESTADÍSTICAS EN PARTIDOS */}
              {activeTab === 'stats' && (
                <div className="space-y-5">
                  {(() => {
                    const studentGames = (games || [])
                      .map((g) => {
                        const stat = (g.playerStats || []).find(
                          (ps) =>
                            ps.studentId === selectedStudent.id ||
                            ps.studentName.toLowerCase().trim() === selectedStudent.name.toLowerCase().trim()
                        );
                        return stat ? { game: g, stat } : null;
                      })
                      .filter(Boolean) as { game: GameRecord; stat: PlayerGameStat }[];

                    if (studentGames.length === 0) {
                      return (
                        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-8 text-center space-y-2">
                          <Swords size={32} className="text-slate-600 mx-auto" />
                          <p className="text-sm font-extrabold text-white">Sin planillajes de partidos aún</p>
                          <p className="text-xs text-slate-500 max-w-sm mx-auto">
                            Este alumno aún no tiene estadísticas registradas en los box scores de partidos.
                          </p>
                        </div>
                      );
                    }

                    const totalGames = studentGames.length;
                    const totalPts = studentGames.reduce((acc, sg) => acc + (sg.stat.points || 0), 0);
                    const totalReb = studentGames.reduce((acc, sg) => acc + (sg.stat.rebounds || 0), 0);
                    const totalAst = studentGames.reduce((acc, sg) => acc + (sg.stat.assists || 0), 0);
                    const totalStl = studentGames.reduce((acc, sg) => acc + (sg.stat.steals || 0), 0);
                    const totalTov = studentGames.reduce((acc, sg) => acc + (sg.stat.turnovers || 0), 0);
                    const totalMin = studentGames.reduce((acc, sg) => acc + (sg.stat.minutesPlayed || 0), 0);

                    const ppg = (totalPts / totalGames).toFixed(1);
                    const rpg = (totalReb / totalGames).toFixed(1);
                    const apg = (totalAst / totalGames).toFixed(1);
                    const spg = (totalStl / totalGames).toFixed(1);
                    const mpg = Math.round(totalMin / totalGames);

                    return (
                      <div className="space-y-5">
                        {/* Summary Metrics */}
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                          <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 text-center">
                            <span className="text-[10px] text-slate-500 font-extrabold uppercase block">PTS / PJ</span>
                            <span className="text-xl font-black text-amber-400 font-mono">{ppg}</span>
                            <span className="text-[10px] text-slate-400 block font-mono">{totalPts} Totales</span>
                          </div>
                          <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 text-center">
                            <span className="text-[10px] text-slate-500 font-extrabold uppercase block">REB / PJ</span>
                            <span className="text-xl font-black text-slate-200 font-mono">{rpg}</span>
                            <span className="text-[10px] text-slate-400 block font-mono">{totalReb} Totales</span>
                          </div>
                          <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 text-center">
                            <span className="text-[10px] text-slate-500 font-extrabold uppercase block">AST / PJ</span>
                            <span className="text-xl font-black text-slate-200 font-mono">{apg}</span>
                            <span className="text-[10px] text-slate-400 block font-mono">{totalAst} Totales</span>
                          </div>
                          <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 text-center">
                            <span className="text-[10px] text-slate-500 font-extrabold uppercase block">ROB / PJ</span>
                            <span className="text-xl font-black text-emerald-400 font-mono">{spg}</span>
                            <span className="text-[10px] text-slate-400 block font-mono">{totalStl} Robos</span>
                          </div>
                          <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 text-center col-span-2 sm:col-span-1">
                            <span className="text-[10px] text-slate-500 font-extrabold uppercase block">MIN / PJ</span>
                            <span className="text-xl font-black text-sky-400 font-mono">{mpg}'</span>
                            <span className="text-[10px] text-slate-400 block font-mono">{totalGames} Partidos</span>
                          </div>
                        </div>

                        {/* Recent Match Log Cards */}
                        <div className="space-y-3">
                          <h4 className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                            <Trophy size={14} className="text-amber-500" />
                            <span>Planillajes de Partidos ({totalGames})</span>
                          </h4>

                          <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1 custom-scrollbar">
                            {studentGames.map(({ game, stat }) => {
                              const isWin =
                                game.rivalScore !== undefined && game.myTeamScore !== undefined
                                  ? game.myTeamScore > game.rivalScore
                                  : null;

                              return (
                                <div
                                  key={game.id}
                                  className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 space-y-2"
                                >
                                  <div className="flex items-center justify-between text-xs">
                                    <div className="flex items-center gap-2">
                                      <span className="font-black text-white">{game.rivalTeamName}</span>
                                      <span className="text-[10px] text-slate-400 font-mono">{game.matchDate}</span>
                                    </div>

                                    {isWin !== null && (
                                      <span
                                        className={`px-2 py-0.5 rounded text-[10px] font-black uppercase border ${
                                          isWin
                                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                        }`}
                                      >
                                        {isWin ? 'Victoria' : 'Derrota'} ({game.myTeamScore} - {game.rivalScore})
                                      </span>
                                    )}
                                  </div>

                                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 pt-1 text-center bg-slate-900/80 p-2 rounded-xl border border-slate-800/60 font-mono text-[11px]">
                                    <div>
                                      <span className="text-[9px] text-slate-500 block uppercase font-sans font-bold">PTS</span>
                                      <span className="font-extrabold text-amber-400">{stat.points || 0}</span>
                                    </div>
                                    <div>
                                      <span className="text-[9px] text-slate-500 block uppercase font-sans font-bold">REB</span>
                                      <span className="font-extrabold text-slate-200">{stat.rebounds || 0}</span>
                                    </div>
                                    <div>
                                      <span className="text-[9px] text-slate-500 block uppercase font-sans font-bold">AST</span>
                                      <span className="font-extrabold text-slate-200">{stat.assists || 0}</span>
                                    </div>
                                    <div>
                                      <span className="text-[9px] text-slate-500 block uppercase font-sans font-bold">ROB</span>
                                      <span className="font-extrabold text-emerald-400">{stat.steals || 0}</span>
                                    </div>
                                    <div>
                                      <span className="text-[9px] text-slate-500 block uppercase font-sans font-bold">PER</span>
                                      <span className="font-extrabold text-rose-400">{stat.turnovers || 0}</span>
                                    </div>
                                    <div>
                                      <span className="text-[9px] text-slate-500 block uppercase font-sans font-bold">2PT</span>
                                      <span className="text-slate-300">{stat.fg2Made || 0}/{stat.fg2Attempted || 0}</span>
                                    </div>
                                    <div>
                                      <span className="text-[9px] text-slate-500 block uppercase font-sans font-bold">3PT</span>
                                      <span className="text-slate-300">{stat.fg3Made || 0}/{stat.fg3Attempted || 0}</span>
                                    </div>
                                    <div>
                                      <span className="text-[9px] text-slate-500 block uppercase font-sans font-bold">MIN</span>
                                      <span className="font-extrabold text-sky-400">{stat.minutesPlayed || 0}'</span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ACCOUNT LINK MODAL */}
      {linkingStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
              <Link className="text-amber-500" size={20} />
              <span>Vincular Cuenta de Alumno</span>
            </h3>
            <p className="text-xs text-slate-300">
              Asocia la ficha de <strong>{linkingStudent.name}</strong> a un usuario registrado en la app para sincronizar sus entrenamientos y lecturas.
            </p>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400">ID de Usuario Registrado:</label>
              <input
                type="text"
                value={selectedAccountUser}
                onChange={(e) => setSelectedAccountUser(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setLinkingStudent(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmLink}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-amber-600/20 cursor-pointer"
              >
                Confirmar Vinculación
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD STUDENT MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateStudent}
            className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
              <Plus className="text-amber-500" size={20} />
              <span>Registrar Nuevo Alumno</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Nombre Completo del Jugador:</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Facundo Campazzo"
                  value={newStudent.name}
                  onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Edad:</label>
                  <input
                    type="number"
                    value={newStudent.age}
                    onChange={(e) => setNewStudent({ ...newStudent, age: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Estatura:</label>
                  <input
                    type="text"
                    placeholder="1.78 m"
                    value={newStudent.height}
                    onChange={(e) => setNewStudent({ ...newStudent, height: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Posición:</label>
                  <select
                    value={newStudent.position}
                    onChange={(e) => setNewStudent({ ...newStudent, position: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="PG">PG (Base)</option>
                    <option value="SG">SG (Escolta)</option>
                    <option value="SF">SF (Alero)</option>
                    <option value="PF">PF (Ala-Pívot)</option>
                    <option value="C">C (Pívot)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Nombre del Apoderado:</label>
                <input
                  type="text"
                  placeholder="Ej: Carlos Campazzo"
                  value={newStudent.guardianName}
                  onChange={(e) => setNewStudent({ ...newStudent, guardianName: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Teléfono WhatsApp Apoderado:</label>
                <input
                  type="text"
                  placeholder="+56912345678"
                  value={newStudent.guardianPhone}
                  onChange={(e) => setNewStudent({ ...newStudent, guardianPhone: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-amber-600/20 cursor-pointer"
              >
                Guardar Alumno
              </button>
            </div>
          </form>
        </div>
      )}
      {/* CONFIRMATION MODAL FOR DELETING STUDENT */}
      <ConfirmModal
        isOpen={!!deletingStudent}
        title="Eliminar Alumno"
        message={`¿Estás seguro de que deseas eliminar a ${deletingStudent?.name} de la nómina de alumnos?`}
        confirmText="Eliminar Alumno"
        onConfirm={() => {
          if (deletingStudent) {
            onDeleteStudent(deletingStudent.id);
            if (selectedStudent?.id === deletingStudent.id) {
              setSelectedStudent(null);
            }
            onShowToast(`Alumno ${deletingStudent.name} eliminado correctamente`, 'info');
            setDeletingStudent(null);
          }
        }}
        onClose={() => setDeletingStudent(null)}
      />
        </>
      )}
    </div>
  );
};
