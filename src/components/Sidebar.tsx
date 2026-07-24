import React from 'react';
import { UserRole } from '../types';
import {
  Users,
  CalendarCheck,
  BookOpen,
  BookMarked,
  Layers,
  Calendar,
  FileSearch,
  Trophy,
  Newspaper,
  Sparkles,
  Home,
  BarChart2,
} from 'lucide-react';

export type NavTab =
  | 'home'
  | 'games'
  | 'roster'
  | 'attendance'
  | 'playbook'
  | 'drills'
  | 'practice'
  | 'scouting'
  | 'workouts'
  | 'bulletin';

interface SidebarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  currentRole: UserRole;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  currentRole,
  mobileOpen,
  onCloseMobile,
}) => {
  const isCoach = currentRole === 'head_coach' || currentRole === 'assistant_coach';

  const navItems = [
    {
      id: 'home' as NavTab,
      label: isCoach ? 'Inicio (Entrenador)' : 'Mi Inicio (Alumno)',
      sublabel: isCoach ? 'Clases, Checklist & Calendario' : 'Asistencias, Workouts & Ficha',
      icon: Home,
      coachOnly: false,
    },
    {
      id: 'bulletin' as NavTab,
      label: 'Anuncios & Blogs',
      sublabel: 'Comunicación con Alumnos',
      icon: Newspaper,
      coachOnly: false,
    },
    {
      id: 'workouts' as NavTab,
      label: 'Workouts & Ranking',
      sublabel: 'Rutinas & Leaderboard',
      icon: Trophy,
      coachOnly: false,
    },
    {
      id: 'games' as NavTab,
      label: 'Partidos y Estadísticas',
      sublabel: 'Box Scores, Rivales & Promedios',
      icon: BarChart2,
      coachOnly: false,
    },
    {
      id: 'roster' as NavTab,
      label: 'Roster y Asistencia',
      sublabel: 'Alumnos, Fichas & Control Asistencias',
      icon: Users,
      coachOnly: true, // Restricted for students
    },
    {
      id: 'playbook' as NavTab,
      label: 'Playbook Digital',
      sublabel: 'Centro Táctico & Glosario',
      icon: BookOpen,
      coachOnly: false,
    },
    {
      id: 'drills' as NavTab,
      label: 'Almacén de Drills',
      sublabel: 'Ejercicios con Video YouTube',
      icon: Layers,
      coachOnly: false,
    },
    {
      id: 'practice' as NavTab,
      label: 'Plan de Prácticas',
      sublabel: 'Diseñador de Sesiones & PDF',
      icon: Calendar,
      coachOnly: true, // Hidden for Student
    },
    {
      id: 'scouting' as NavTab,
      label: 'Scouting DB',
      sublabel: 'Rivales & Jugadores',
      icon: FileSearch,
      coachOnly: false,
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 md:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Main Container */}
      <aside
        className={`fixed md:sticky top-0 md:top-[61px] left-0 z-50 md:z-30 w-64 h-full md:h-[calc(100vh-61px)] bg-slate-900 border-r border-slate-800 flex flex-col justify-between transition-transform duration-300 ease-in-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-4 space-y-4 overflow-y-auto">
          {/* Mobile Header Title */}
          <div className="flex md:hidden items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Layers className="text-amber-500" size={20} />
              <span className="font-bold text-white">CoachHub Modules</span>
            </div>
            <button
              onClick={onCloseMobile}
              className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded bg-slate-800"
            >
              Cerrar
            </button>
          </div>

          {/* Current Role Indicator Box */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                Rol Activo
              </span>
              <span
                className={`w-2 h-2 rounded-full ${
                  isCoach ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500 animate-pulse'
                }`}
              />
            </div>
            <p className="text-xs font-black text-amber-400">
              {currentRole === 'head_coach'
                ? 'Entrenador Principal'
                : currentRole === 'assistant_coach'
                ? 'Profesor Asistente'
                : 'Alumno / Jugador'}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">
              {isCoach
                ? 'Acceso de gestión y edición'
                : 'Planes bloqueados para estudiantes'}
            </p>
          </div>

          {/* Navigation Items List */}
          <nav className="space-y-1">
            {navItems
              .filter((item) => !item.coachOnly || isCoach)
              .map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onTabChange(item.id);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition-all cursor-pointer ${
                      isActive
                        ? 'bg-amber-500/15 border border-amber-500/30 text-amber-400 shadow-md shadow-amber-500/5'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    <div
                      className={`p-2 rounded-lg shrink-0 ${
                        isActive ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      <Icon size={16} />
                    </div>
                    <div className="truncate">
                      <p className="text-xs font-extrabold leading-tight">{item.label}</p>
                      <p className="text-[10px] text-slate-400 font-normal truncate">
                        {item.sublabel}
                      </p>
                    </div>
                  </button>
                );
              })}
          </nav>
        </div>

        {/* Footer info box */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40">
          <div className="flex items-center gap-2 text-slate-400 text-[11px]">
            <Sparkles size={14} className="text-amber-500" />
            <span>CoachHub Solutions v3.0</span>
          </div>
        </div>
      </aside>
    </>
  );
};
