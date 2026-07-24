import {
  UserRole,
  Team,
  Category,
  StudentProfile,
  GlossaryItem,
  AttendanceRecord,
  Play,
  Drill,
  PracticeWeek,
  ScoutingReport,
  WorkoutRoutine,
  WorkoutSubmission,
  BlogArticle,
  Announcement,
  ActivityLog,
  GameRecord,
} from '../types';
import {
  INITIAL_TEAMS,
  INITIAL_STUDENTS,
  INITIAL_GLOSSARY,
  INITIAL_ATTENDANCE,
  INITIAL_DRILLS,
  INITIAL_PLAYS,
  INITIAL_PRACTICE_WEEKS,
  INITIAL_SCOUTING_REPORTS,
  INITIAL_WORKOUT_ROUTINES,
  INITIAL_WORKOUT_SUBMISSIONS,
  INITIAL_BLOGS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_LOGS,
  INITIAL_GAMES,
} from '../data/seedData';

const STORAGE_KEY = 'coachhub_data_v2';

interface AppState {
  currentRole: UserRole;
  activeTeamId: string;
  activeCategoryId: string;
  activeStudentId: string;
  teams: Team[];
  students: StudentProfile[];
  glossary: GlossaryItem[];
  attendance: AttendanceRecord[];
  drills: Drill[];
  plays: Play[];
  practiceWeeks: PracticeWeek[];
  scoutingReports: ScoutingReport[];
  workoutRoutines: WorkoutRoutine[];
  workoutSubmissions: WorkoutSubmission[];
  blogs: BlogArticle[];
  announcements: Announcement[];
  activityLogs: ActivityLog[];
  games: GameRecord[];
}

type Listener = () => void;

class Store {
  private state: AppState;
  private listeners: Set<Listener> = new Set();

  constructor() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const initialState = this.getInitialState();
        this.state = {
          ...initialState,
          ...parsed,
          teams: Array.isArray(parsed.teams) ? parsed.teams : initialState.teams,
          students: Array.isArray(parsed.students) ? parsed.students : initialState.students,
          glossary: Array.isArray(parsed.glossary) ? parsed.glossary : initialState.glossary,
          attendance: Array.isArray(parsed.attendance) ? parsed.attendance : initialState.attendance,
          drills: Array.isArray(parsed.drills) ? parsed.drills : initialState.drills,
          plays: Array.isArray(parsed.plays) ? parsed.plays : initialState.plays,
          practiceWeeks: Array.isArray(parsed.practiceWeeks) ? parsed.practiceWeeks : initialState.practiceWeeks,
          scoutingReports: Array.isArray(parsed.scoutingReports) ? parsed.scoutingReports : initialState.scoutingReports,
          workoutRoutines: Array.isArray(parsed.workoutRoutines) ? parsed.workoutRoutines : initialState.workoutRoutines,
          workoutSubmissions: Array.isArray(parsed.workoutSubmissions) ? parsed.workoutSubmissions : initialState.workoutSubmissions,
          blogs: Array.isArray(parsed.blogs) ? parsed.blogs : initialState.blogs,
          announcements: Array.isArray(parsed.announcements) ? parsed.announcements : initialState.announcements,
          activityLogs: Array.isArray(parsed.activityLogs) ? parsed.activityLogs : initialState.activityLogs,
          games: Array.isArray(parsed.games) ? parsed.games : initialState.games,
        };
      } catch (e) {
        this.state = this.getInitialState();
      }
    } else {
      this.state = this.getInitialState();
      this.saveToDisk();
    }
  }

  private getInitialState(): AppState {
    const teams = INITIAL_TEAMS;
    const activeTeamId = teams[0].id;
    const activeCategoryId = teams[0].categories[0].id;
    return {
      currentRole: 'head_coach',
      activeTeamId,
      activeCategoryId,
      activeStudentId: INITIAL_STUDENTS[0].id,
      teams,
      students: INITIAL_STUDENTS,
      glossary: INITIAL_GLOSSARY,
      attendance: INITIAL_ATTENDANCE,
      drills: INITIAL_DRILLS,
      plays: INITIAL_PLAYS,
      practiceWeeks: INITIAL_PRACTICE_WEEKS,
      scoutingReports: INITIAL_SCOUTING_REPORTS,
      workoutRoutines: INITIAL_WORKOUT_ROUTINES,
      workoutSubmissions: INITIAL_WORKOUT_SUBMISSIONS,
      blogs: INITIAL_BLOGS,
      announcements: INITIAL_ANNOUNCEMENTS,
      activityLogs: INITIAL_LOGS,
      games: INITIAL_GAMES,
    };
  }

  private saveToDisk() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    this.notify();
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  // --- GETTERS ---
  public getState(): AppState {
    return { ...this.state };
  }

  public getCurrentRole(): UserRole {
    return this.state.currentRole;
  }

  public getActiveTeam(): Team {
    const teams = this.state.teams || INITIAL_TEAMS;
    return (
      teams.find((t) => t.id === this.state.activeTeamId) ||
      teams[0] ||
      INITIAL_TEAMS[0]
    );
  }

  public getActiveCategory(): Category {
    const team = this.getActiveTeam();
    const categories = team?.categories || INITIAL_TEAMS[0].categories;
    return (
      categories.find((c) => c.id === this.state.activeCategoryId) ||
      categories[0] ||
      INITIAL_TEAMS[0].categories[0]
    );
  }

  public getActiveStudent(): StudentProfile {
    const students = this.state.students || INITIAL_STUDENTS;
    return (
      students.find((s) => s.id === this.state.activeStudentId) ||
      students[0] ||
      INITIAL_STUDENTS[0]
    );
  }

  // Get students scoped by active team & category
  public getScopedStudents(): StudentProfile[] {
    return this.state.students.filter(
      (s) =>
        s.teamId === this.state.activeTeamId &&
        s.categoryId === this.state.activeCategoryId
    );
  }

  public getAllStudents(): StudentProfile[] {
    return this.state.students;
  }

  public getGlossary(): GlossaryItem[] {
    return this.state.glossary || INITIAL_GLOSSARY;
  }

  public saveGlossaryItem(item: GlossaryItem) {
    const exists = (this.state.glossary || []).some((g) => g.id === item.id);
    if (exists) {
      this.state.glossary = (this.state.glossary || []).map((g) =>
        g.id === item.id ? item : g
      );
    } else {
      this.state.glossary = [item, ...(this.state.glossary || [])];
    }
    this.saveToDisk();
  }

  public deleteGlossaryItem(itemId: string) {
    this.state.glossary = (this.state.glossary || []).filter((g) => g.id !== itemId);
    this.saveToDisk();
  }

  public getAttendanceRecords(): AttendanceRecord[] {
    return this.state.attendance.filter(
      (a) => a.teamId === this.state.activeTeamId
    );
  }

  public getDrills(): Drill[] {
    return this.state.drills;
  }

  public getPlays(onlyPublished = false): Play[] {
    if (onlyPublished || this.state.currentRole === 'player') {
      return this.state.plays.filter((p) => p.isPublished);
    }
    return this.state.plays;
  }

  public getPracticeWeeks(): PracticeWeek[] {
    return this.state.practiceWeeks.filter(
      (w) => w.teamId === this.state.activeTeamId
    );
  }

  public getScoutingReports(): ScoutingReport[] {
    if (this.state.currentRole === 'player') {
      return this.state.scoutingReports.filter((s) => s.isPublished);
    }
    return this.state.scoutingReports;
  }

  public getWorkoutRoutines(): WorkoutRoutine[] {
    return this.state.workoutRoutines;
  }

  public getWorkoutSubmissions(): WorkoutSubmission[] {
    return this.state.workoutSubmissions.filter(
      (ws) =>
        ws.teamId === this.state.activeTeamId &&
        ws.categoryId === this.state.activeCategoryId
    );
  }

  public getBlogs(): BlogArticle[] {
    return this.state.blogs;
  }

  public getAnnouncements(): Announcement[] {
    return this.state.announcements.filter(
      (a) =>
        a.teamId === this.state.activeTeamId &&
        a.categoryId === this.state.activeCategoryId
    );
  }

  public getActivityLogs(): ActivityLog[] {
    return this.state.activityLogs;
  }

  // --- ACTIONS ---
  public setRole(role: UserRole) {
    this.state.currentRole = role;
    this.saveToDisk();
  }

  public setActiveTeam(teamId: string) {
    this.state.activeTeamId = teamId;
    const team = this.state.teams.find((t) => t.id === teamId);
    if (team && team.categories.length > 0) {
      this.state.activeCategoryId = team.categories[0].id;
    }
    this.saveToDisk();
  }

  public setActiveCategory(categoryId: string) {
    this.state.activeCategoryId = categoryId;
    this.saveToDisk();
  }

  // Category / Workshop Actions
  public saveCategory(teamId: string, category: Category) {
    this.state.teams = this.state.teams.map((t) => {
      if (t.id === teamId) {
        const exists = t.categories.some((c) => c.id === category.id);
        const updated = exists
          ? t.categories.map((c) => (c.id === category.id ? category : c))
          : [...t.categories, category];
        return { ...t, categories: updated };
      }
      return t;
    });
    this.saveToDisk();
  }

  public deleteCategory(teamId: string, categoryId: string) {
    this.state.teams = this.state.teams.map((t) => {
      if (t.id === teamId) {
        const updated = t.categories.filter((c) => c.id !== categoryId);
        return { ...t, categories: updated };
      }
      return t;
    });
    if (this.state.activeCategoryId === categoryId) {
      const activeTeam = this.getActiveTeam();
      if (activeTeam.categories.length > 0) {
        this.state.activeCategoryId = activeTeam.categories[0].id;
      }
    }
    this.saveToDisk();
  }

  public setActiveStudent(studentId: string) {
    this.state.activeStudentId = studentId;
    this.saveToDisk();
  }

  // Student Roster Actions
  public saveStudent(student: StudentProfile) {
    const exists = this.state.students.some((s) => s.id === student.id);
    if (exists) {
      this.state.students = this.state.students.map((s) =>
        s.id === student.id ? student : s
      );
    } else {
      this.state.students = [student, ...this.state.students];
    }
    this.saveToDisk();
  }

  public deleteStudent(studentId: string) {
    this.state.students = this.state.students.filter((s) => s.id !== studentId);
    if (this.state.activeStudentId === studentId) {
      const remaining = this.state.students;
      this.state.activeStudentId = remaining.length > 0 ? remaining[0].id : '';
    }
    this.saveToDisk();
  }

  public linkStudentAccount(studentId: string, linkedUserId: string) {
    this.state.students = this.state.students.map((s) => {
      if (s.id === studentId) {
        return {
          ...s,
          accountStatus: 'linked',
          linkedUserId,
        };
      }
      return s;
    });
    this.saveToDisk();
  }

  // Attendance Actions
  public saveAttendanceSession(record: AttendanceRecord) {
    const exists = this.state.attendance.some((a) => a.id === record.id);
    if (exists) {
      this.state.attendance = this.state.attendance.map((a) =>
        a.id === record.id ? record : a
      );
    } else {
      this.state.attendance = [record, ...this.state.attendance];
    }

    // Recalculate Attendance % for students in category
    this.recalculateCategoryAttendance(record.teamId, record.categoryId);
    this.saveToDisk();
  }

  private recalculateCategoryAttendance(teamId: string, categoryId: string) {
    const categorySessions = this.state.attendance.filter(
      (a) => a.teamId === teamId && a.categoryId === categoryId
    );
    if (categorySessions.length === 0) return;

    this.state.students = this.state.students.map((s) => {
      if (s.teamId === teamId && s.categoryId === categoryId) {
        let attendedCount = 0;
        let totalSessions = categorySessions.length;

        categorySessions.forEach((sess) => {
          const rec = sess.records.find((r) => r.studentId === s.id);
          if (rec) {
            if (rec.status === 'present' || rec.status === 'tardy') {
              attendedCount++;
            }
          }
        });

        const pct = Math.round((attendedCount / totalSessions) * 100);
        return { ...s, attendancePct: pct };
      }
      return s;
    });
  }

  // Drill Bank Actions
  public saveDrill(drill: Drill) {
    const exists = this.state.drills.some((d) => d.id === drill.id);
    if (exists) {
      this.state.drills = this.state.drills.map((d) => (d.id === drill.id ? drill : d));
    } else {
      this.state.drills = [drill, ...this.state.drills];
    }
    this.saveToDisk();
  }

  public deleteDrill(drillId: string) {
    this.state.drills = this.state.drills.filter((d) => d.id !== drillId);
    this.saveToDisk();
  }

  // Playbook Actions
  public savePlay(play: Play) {
    const exists = this.state.plays.some((p) => p.id === play.id);
    if (exists) {
      this.state.plays = this.state.plays.map((p) => (p.id === play.id ? play : p));
    } else {
      this.state.plays = [play, ...this.state.plays];
    }
    this.saveToDisk();
  }

  public togglePublishPlay(playId: string) {
    this.state.plays = this.state.plays.map((p) =>
      p.id === playId ? { ...p, isPublished: !p.isPublished } : p
    );
    this.saveToDisk();
  }

  public deletePlay(playId: string) {
    this.state.plays = this.state.plays.filter((p) => p.id !== playId);
    this.saveToDisk();
  }

  public incrementPlayViews(playId: string) {
    this.state.plays = this.state.plays.map((p) =>
      p.id === playId ? { ...p, viewsCount: p.viewsCount + 1 } : p
    );
    this.saveToDisk();
  }

  // Practice Plan Actions
  public savePracticeWeek(week: PracticeWeek) {
    const exists = this.state.practiceWeeks.some((w) => w.id === week.id);
    if (exists) {
      this.state.practiceWeeks = this.state.practiceWeeks.map((w) =>
        w.id === week.id ? week : w
      );
    } else {
      this.state.practiceWeeks = [week, ...this.state.practiceWeeks];
    }
    this.saveToDisk();
  }

  public duplicatePracticeWeek(weekId: string): PracticeWeek | undefined {
    const original = this.state.practiceWeeks.find((w) => w.id === weekId);
    if (!original) return undefined;

    const copy: PracticeWeek = {
      ...JSON.parse(JSON.stringify(original)),
      id: 'week-' + Date.now(),
      title: `${original.title} (Copia)`,
      startDate: new Date().toISOString().split('T')[0],
    };

    this.state.practiceWeeks = [copy, ...this.state.practiceWeeks];
    this.saveToDisk();
    return copy;
  }

  public deletePracticeWeek(weekId: string) {
    this.state.practiceWeeks = this.state.practiceWeeks.filter((w) => w.id !== weekId);
    this.saveToDisk();
  }

  // Scouting DB Actions
  public saveScoutingReport(report: ScoutingReport) {
    const exists = this.state.scoutingReports.some((s) => s.id === report.id);
    if (exists) {
      this.state.scoutingReports = this.state.scoutingReports.map((s) =>
        s.id === report.id ? report : s
      );
    } else {
      this.state.scoutingReports = [report, ...this.state.scoutingReports];
    }
    this.saveToDisk();
  }

  public togglePublishScouting(reportId: string) {
    this.state.scoutingReports = this.state.scoutingReports.map((s) =>
      s.id === reportId ? { ...s, isPublished: !s.isPublished } : s
    );
    this.saveToDisk();
  }

  public deleteScoutingReport(reportId: string) {
    this.state.scoutingReports = this.state.scoutingReports.filter((s) => s.id !== reportId);
    this.saveToDisk();
  }

  public logScoutingView(reportId: string) {
    // optional logging method
  }

  // Workout Actions
  public saveWorkoutRoutine(routine: WorkoutRoutine) {
    const exists = this.state.workoutRoutines.some((r) => r.id === routine.id);
    if (exists) {
      this.state.workoutRoutines = this.state.workoutRoutines.map((r) =>
        r.id === routine.id ? routine : r
      );
    } else {
      this.state.workoutRoutines = [routine, ...this.state.workoutRoutines];
    }
    this.saveToDisk();
  }

  public submitWorkout(submission: Omit<WorkoutSubmission, 'id'>) {
    const newSub: WorkoutSubmission = {
      ...submission,
      id: 'ws-' + Date.now(),
    };
    this.state.workoutSubmissions = [newSub, ...this.state.workoutSubmissions];

    // Update student completed workouts count & streak
    this.state.students = this.state.students.map((s) => {
      if (s.id === submission.studentId) {
        return {
          ...s,
          completedWorkouts: s.completedWorkouts + 1,
          streakDays: s.streakDays + 1,
        };
      }
      return s;
    });

    this.saveToDisk();
  }

  // Blog & Announcement Actions
  public saveBlog(blog: BlogArticle) {
    const exists = this.state.blogs.some((b) => b.id === blog.id);
    if (exists) {
      this.state.blogs = this.state.blogs.map((b) => (b.id === blog.id ? blog : b));
    } else {
      this.state.blogs = [blog, ...this.state.blogs];
    }
    this.saveToDisk();
  }

  public saveAnnouncement(announcement: Announcement) {
    const exists = this.state.announcements.some((a) => a.id === announcement.id);
    if (exists) {
      this.state.announcements = this.state.announcements.map((a) =>
        a.id === announcement.id ? announcement : a
      );
    } else {
      this.state.announcements = [announcement, ...this.state.announcements];
    }
    this.saveToDisk();
  }

  public deleteAnnouncement(announcementId: string) {
    this.state.announcements = this.state.announcements.filter(
      (a) => a.id !== announcementId
    );
    this.saveToDisk();
  }

  // Games & Game Stats Actions
  public getGames(): GameRecord[] {
    return this.state.games || [];
  }

  public saveGame(game: GameRecord) {
    const exists = (this.state.games || []).some((g) => g.id === game.id);
    if (exists) {
      this.state.games = (this.state.games || []).map((g) => (g.id === game.id ? game : g));
    } else {
      this.state.games = [game, ...(this.state.games || [])];
    }
    this.saveToDisk();
  }

  public deleteGame(gameId: string) {
    this.state.games = (this.state.games || []).filter((g) => g.id !== gameId);
    this.saveToDisk();
  }

  // Reset to default seed
  public resetToDefault() {
    this.state = this.getInitialState();
    this.saveToDisk();
  }
}

export const store = new Store();
