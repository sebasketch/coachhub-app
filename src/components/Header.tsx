import React from 'react';
import { UserRole, Team, Category, StudentProfile } from '../types';
import { Shield, UserCheck, RefreshCw, Menu, Layers, Award } from 'lucide-react';

interface HeaderProps {
  currentRole: UserRole;
  teams: Team[];
  activeTeam: Team;
  activeCategory: Category;
  activeStudent: StudentProfile;
  students: StudentProfile[];
  onRoleChange: (role: UserRole) => void;
  onTeamChange: (teamId: string) => void;
  onCategoryChange: (categoryId: string) => void;
  onStudentChange: (studentId: string) => void;
  onResetData: () => void;
  onToggleMobileNav: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentRole,
  teams,
  activeTeam,
  activeCategory,
  activeStudent,
  students,
  onRoleChange,
  onTeamChange,
  onCategoryChange,
  onStudentChange,
  onResetData,
  onToggleMobileNav,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-4 py-3">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Left Branding & Team/Category Selectors */}
        <div className="flex items-center justify-between w-full md:w-auto gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={onToggleMobileNav}
              className="md:hidden p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
              aria-label="Abrir menú"
            >
              <Menu size={20} />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-600 to-orange-500 flex items-center justify-center text-white shadow-lg shadow-orange-500/20 font-black text-lg">
                CH
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-lg tracking-tight text-white">CoachHub</span>
                  <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase tracking-wider">
                    Solutions
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 hidden sm:block">
                  SaaS de Gestión Deportiva
                </p>
              </div>
            </div>
          </div>

          {/* Team Selector in Topbar */}
          {currentRole === 'player' ? (
            <div className="flex items-center gap-2">
              <div className="bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1 flex items-center gap-1.5 text-xs font-bold text-white">
                <span className="text-slate-500 hidden sm:inline">Equipo:</span>
                <span className="text-amber-400 font-extrabold">{activeTeam.name}</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              {/* Team Dropdown */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl px-2 py-1 flex items-center gap-1 text-xs font-bold text-white">
                <span className="text-slate-500 hidden sm:inline">Equipo:</span>
                <select
                  value={activeTeam.id}
                  onChange={(e) => onTeamChange(e.target.value)}
                  className="bg-transparent text-amber-400 font-extrabold focus:outline-none cursor-pointer"
                >
                  {teams.map((t) => (
                    <option key={t.id} value={t.id} className="bg-slate-900 text-white">
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Right Role Switcher & Active Student Controls */}
        <div className="flex items-center justify-end w-full md:w-auto gap-2">
          {/* Active Student Switcher (When in Player Role) */}
          {currentRole === 'player' && (
            <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1">
              <span className="text-[11px] text-slate-400 hidden lg:inline font-bold">Vista Alumno:</span>
              <select
                value={activeStudent.id}
                onChange={(e) => onStudentChange(e.target.value)}
                className="bg-transparent text-xs font-bold text-amber-400 focus:outline-none cursor-pointer"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id} className="bg-slate-900 text-slate-200">
                    {s.name} ({s.position})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Role Switcher RBAC Topbar Dropdown */}
          <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center gap-1 text-xs">
            <span className="text-slate-400 font-bold hidden sm:inline px-1">Rol:</span>
            <select
              value={currentRole}
              onChange={(e) => onRoleChange(e.target.value as UserRole)}
              className="bg-slate-900 text-amber-400 border border-slate-800 rounded-lg px-2 py-1 font-extrabold focus:outline-none cursor-pointer"
            >
              <option value="head_coach">Entrenador Principal (Admin)</option>
              <option value="assistant_coach">Profesor Asistente</option>
              <option value="player">Alumno / Jugador</option>
            </select>
          </div>

          {/* Reset Demo Data Button */}
          <button
            onClick={onResetData}
            title="Restablecer datos de prueba"
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition cursor-pointer"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>
    </header>
  );
};
