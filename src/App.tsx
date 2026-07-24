import React, { useState, useEffect } from 'react';
import { store } from './services/store';
import { NavTab, Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Toast, ToastMessage } from './components/ui/Toast';
import { ConfirmModal } from './components/ui/ConfirmModal';

import { RosterModule } from './components/roster/RosterModule';
import { AttendanceModule } from './components/attendance/AttendanceModule';
import { PlaybookModule } from './components/playbook/PlaybookModule';
import { DrillBankModule } from './components/drills/DrillBankModule';
import { PracticeModule } from './components/practice/PracticeModule';
import { ScoutingModule } from './components/scouting/ScoutingModule';
import { WorkoutsModule } from './components/workouts/WorkoutsModule';
import { BulletinModule } from './components/bulletin/BulletinModule';
import { StudentHomeModule } from './components/student/StudentHomeModule';
import { CoachHomeModule } from './components/coach/CoachHomeModule';
import { GamesModule } from './components/games/GamesModule';
import { GlossaryModule } from './components/glossary/GlossaryModule';

export default function App() {
  const [state, setState] = useState(store.getState());
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [showResetModal, setShowResetModal] = useState(false);

  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      setState(store.getState());
    });
    return unsubscribe;
  }, []);

  // Ensure player role cannot stay on coach-only tabs (roster, practice)
  useEffect(() => {
    const isCoach = state.currentRole === 'head_coach' || state.currentRole === 'assistant_coach';
    if (!isCoach && (activeTab === 'practice' || activeTab === 'roster')) {
      setActiveTab('home');
    }
    if (activeTab === 'attendance') {
      setActiveTab('roster');
    }
  }, [state.currentRole, activeTab]);

  const activeTeam = store.getActiveTeam();
  const activeCategory = store.getActiveCategory();
  const activeStudent = store.getActiveStudent();
  const scopedStudents = store.getScopedStudents();

  const showToast = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({
      id: 'toast-' + Date.now(),
      type,
      text,
    });
  };

  const [scoutingTarget, setScoutingTarget] = useState<{ rivalName?: string; categoryName?: string } | null>(null);
  const [practiceTarget, setPracticeTarget] = useState<{ weekId?: string; dayId?: string } | null>(null);

  const handleGoToScouting = (rivalName?: string, categoryName?: string) => {
    setScoutingTarget({ rivalName, categoryName });
    setActiveTab('scouting');
  };

  const handleGoToPractice = (weekId?: string, dayId?: string) => {
    if (weekId) {
      setPracticeTarget({ weekId, dayId });
    } else {
      setPracticeTarget(null);
    }
    setActiveTab('practice');
  };

  const handleOpenPlayById = (playId: string) => {
    setActiveTab('playbook');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-black">
      {/* Toast Notification Container */}
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Top Bar Header */}
      <Header
        currentRole={state.currentRole}
        teams={state.teams}
        activeTeam={activeTeam}
        activeCategory={activeCategory}
        activeStudent={activeStudent}
        students={scopedStudents}
        onRoleChange={(role) => {
          store.setRole(role);
          showToast(`Modo cambiado a: ${role.replace('_', ' ').toUpperCase()}`, 'info');
        }}
        onTeamChange={(teamId) => {
          store.setActiveTeam(teamId);
          showToast('Equipo activo actualizado', 'info');
        }}
        onCategoryChange={(categoryId) => {
          store.setActiveCategory(categoryId);
          showToast('Categoría activa actualizada', 'info');
        }}
        onStudentChange={(studentId) => {
          store.setActiveStudent(studentId);
        }}
        onResetData={() => {
          setShowResetModal(true);
        }}
        onToggleMobileNav={() => setMobileNavOpen(!mobileNavOpen)}
      />

      {/* Main App Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex items-start">
        {/* Sidebar Navigation */}
        <Sidebar
          activeTab={activeTab}
          onTabChange={(tab) => setActiveTab(tab)}
          currentRole={state.currentRole}
          mobileOpen={mobileNavOpen}
          onCloseMobile={() => setMobileNavOpen(false)}
        />

        {/* Main Content View Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          {/* MODULE 0: Homepage (Coach vs Student) */}
          {activeTab === 'home' && (
            state.currentRole === 'player' ? (
              <StudentHomeModule
                student={activeStudent}
                students={scopedStudents}
                attendanceRecords={store.getAttendanceRecords()}
                workoutSubmissions={store.getWorkoutSubmissions()}
                categories={activeTeam.categories}
                activeTeam={activeTeam}
                currentRole={state.currentRole}
                games={store.getGames()}
                announcements={store.getAnnouncements()}
                onGoToWorkouts={() => setActiveTab('workouts')}
                onGoToAttendance={() => setActiveTab('attendance')}
                onGoToGames={() => setActiveTab('games')}
                onGoToBulletin={() => setActiveTab('bulletin')}
                onGoToScouting={handleGoToScouting}
              />
            ) : (
              <CoachHomeModule
                categories={activeTeam.categories}
                activeTeam={activeTeam}
                students={scopedStudents}
                attendanceRecords={store.getAttendanceRecords()}
                practiceWeeks={store.getPracticeWeeks()}
                onGoToAttendance={() => setActiveTab('roster')}
                onGoToWorkouts={() => setActiveTab('workouts')}
                onGoToRoster={() => setActiveTab('roster')}
                onGoToPractice={handleGoToPractice}
                onDeletePracticeWeek={(weekId) => store.deletePracticeWeek(weekId)}
              />
            )
          )}

          {/* MODULE: Partidos y Estadísticas */}
          {activeTab === 'games' && (
            <GamesModule
              games={store.getGames()}
              scoutingReports={store.getScoutingReports()}
              students={scopedStudents}
              activeTeam={activeTeam}
              activeCategory={activeCategory}
              currentRole={state.currentRole}
              onSaveGame={(game) => store.saveGame(game)}
              onDeleteGame={(gameId) => store.deleteGame(gameId)}
              onShowToast={showToast}
            />
          )}

          {/* MODULE 1: Roster & Attendance Management */}
          {activeTab === 'roster' && (
            <RosterModule
              students={scopedStudents}
              allStudents={store.getAllStudents()}
              currentRole={state.currentRole}
              attendanceRecords={store.getAttendanceRecords()}
              workoutSubmissions={store.getWorkoutSubmissions()}
              games={store.getGames()}
              activeCategory={activeCategory}
              teamCategories={activeTeam.categories}
              activeTeamName={activeTeam.name}
              onSaveStudent={(student) => store.saveStudent(student)}
              onDeleteStudent={(studentId) => store.deleteStudent(studentId)}
              onLinkAccount={(studentId, linkedUserId) => store.linkStudentAccount(studentId, linkedUserId)}
              onGoToAttendance={() => setActiveTab('roster')}
              onSaveAttendance={(record) => store.saveAttendanceSession(record)}
              onSaveCategory={(cat) => store.saveCategory(activeTeam.id, cat)}
              onDeleteCategory={(catId) => store.deleteCategory(activeTeam.id, catId)}
              onShowToast={showToast}
            />
          )}

          {/* MODULE 2: Attendance Tracker */}
          {activeTab === 'attendance' && (
            <AttendanceModule
              students={scopedStudents}
              allStudents={store.getAllStudents()}
              attendanceRecords={store.getAttendanceRecords()}
              activeCategory={activeCategory}
              teamCategories={activeTeam.categories}
              activeTeamName={activeTeam.name}
              currentRole={state.currentRole}
              onSaveAttendance={(record) => store.saveAttendanceSession(record)}
              onShowToast={showToast}
              onSelectCategory={(catId) => store.setActiveCategory(catId)}
              onSaveCategory={(cat) => store.saveCategory(activeTeam.id, cat)}
              onDeleteCategory={(catId) => store.deleteCategory(activeTeam.id, catId)}
              onDeleteStudent={(sId) => store.deleteStudent(sId)}
            />
          )}

          {/* MODULE 3: Playbook Digital Canvas (Centro Táctico Integrado) */}
          {activeTab === 'playbook' && (
            <PlaybookModule
              plays={store.getPlays()}
              glossaryItems={store.getGlossary()}
              categories={activeTeam.categories}
              activeStudent={activeStudent}
              currentRole={state.currentRole}
              onSavePlay={(play) => store.savePlay(play)}
              onTogglePublish={(playId) => store.togglePublishPlay(playId)}
              onDeletePlay={(playId) => store.deletePlay(playId)}
              onIncrementViews={(playId) => store.incrementPlayViews(playId)}
              onSaveGlossaryItem={(item) => store.saveGlossaryItem(item)}
              onDeleteGlossaryItem={(itemId) => store.deleteGlossaryItem(itemId)}
              onShowToast={showToast}
            />
          )}

          {/* MODULE 4: Drill Bank */}
          {activeTab === 'drills' && (
            <DrillBankModule
              drills={store.getDrills()}
              currentRole={state.currentRole}
              onSaveDrill={(drill) => store.saveDrill(drill)}
              onDeleteDrill={(drillId) => store.deleteDrill(drillId)}
              onShowToast={showToast}
            />
          )}

          {/* MODULE 5: Practice Planner */}
          {activeTab === 'practice' && (
            <PracticeModule
              practiceWeeks={store.getPracticeWeeks()}
              plays={store.getPlays()}
              currentRole={state.currentRole}
              drills={store.getDrills()}
              categories={activeTeam.categories}
              activeTeamId={activeTeam.id}
              initialWeekId={practiceTarget?.weekId}
              initialDayId={practiceTarget?.dayId}
              onSaveWeek={(week) => store.savePracticeWeek(week)}
              onDuplicateWeek={(weekId) => store.duplicatePracticeWeek(weekId)}
              onDeleteWeek={(weekId) => store.deletePracticeWeek(weekId)}
              onOpenPlayById={handleOpenPlayById}
            />
          )}

          {/* MODULE 6: Scouting DB */}
          {activeTab === 'scouting' && (
            <ScoutingModule
              scoutingReports={store.getScoutingReports()}
              plays={store.getPlays()}
              games={store.getGames()}
              currentRole={state.currentRole}
              initialTargetRival={scoutingTarget?.rivalName}
              initialTargetCategory={scoutingTarget?.categoryName}
              onSaveReport={(report) => store.saveScoutingReport(report)}
              onTogglePublish={(reportId) => store.togglePublishScouting(reportId)}
              onDeleteReport={(reportId) => store.deleteScoutingReport(reportId)}
              onLogView={(reportId) => store.logScoutingView(reportId)}
              onOpenPlayById={handleOpenPlayById}
            />
          )}

          {/* MODULE 7: Workouts & Leaderboard */}
          {activeTab === 'workouts' && (
            <WorkoutsModule
              students={scopedStudents}
              routines={store.getWorkoutRoutines()}
              submissions={store.getWorkoutSubmissions()}
              currentRole={state.currentRole}
              activeStudent={activeStudent}
              onSubmitWorkout={(sub) => store.submitWorkout(sub)}
              onSaveRoutine={(routine) => store.saveWorkoutRoutine(routine)}
              onShowToast={showToast}
            />
          )}

          {/* MODULE 8: Bulletin (Blogs & Announcements) */}
          {activeTab === 'bulletin' && (
            <BulletinModule
              blogs={store.getBlogs()}
              announcements={store.getAnnouncements()}
              activeCategory={activeCategory}
              categories={activeTeam.categories}
              currentRole={state.currentRole}
              onSaveBlog={(blog) => store.saveBlog(blog)}
              onSaveAnnouncement={(announcement) => store.saveAnnouncement(announcement)}
              onDeleteAnnouncement={(announcementId) => store.deleteAnnouncement(announcementId)}
              onShowToast={showToast}
            />
          )}
        </main>
      </div>

      {/* RESET DATA CONFIRMATION MODAL */}
      <ConfirmModal
        isOpen={showResetModal}
        title="Restablecer Datos"
        message="¿Deseas restablecer todos los datos de prueba a su estado original? Esto repondrá la nómina de alumnos, ejercicios y registros."
        confirmText="Restablecer Datos"
        variant="warning"
        onConfirm={() => {
          store.resetToDefault();
          showToast('Datos de prueba reestablecidos', 'info');
          setShowResetModal(false);
        }}
        onClose={() => setShowResetModal(false)}
      />
    </div>
  );
}
