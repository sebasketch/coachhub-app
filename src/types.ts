export type UserRole = 'head_coach' | 'assistant_coach' | 'player';

export interface Team {
  id: string;
  name: string; // e.g., "Panteras", "Toros"
  code: string;
  categories: Category[];
}

export interface Category {
  id: string;
  name: string; // e.g., "Sub-13", "Sub-15", "Taller de Tiro Verano"
  scheduledSessionsCount: number; // e.g., 12
  scheduleDays?: string[]; // e.g. ['Lunes', 'Miércoles', 'Viernes']
  scheduleTime?: string; // e.g. '16:00 - 18:00 hrs'
  location?: string; // e.g. 'Gimnasio Principal - Cancha A'
}

export interface StudentProfile {
  id: string;
  teamId: string;
  categoryId: string;
  taller?: string; // e.g., "Sub-13 Competitivo", "Taller de Tiro Verano"
  tallerIds?: string[]; // Array of assigned category/workshop IDs
  talleresAsignados?: string[]; // Array of assigned category/workshop IDs
  name: string;
  age: number;
  dob?: string;
  height: string; // e.g. "1.78 m"
  position: 'PG' | 'SG' | 'SF' | 'PF' | 'C';
  avatar: string;
  attendancePct: number; // calculated 0-100%
  completedWorkouts: number;
  shootingPct: number;
  streakDays: number;
  accountStatus: 'linked' | 'pending';
  linkedUserId?: string; // linked user account id
  guardianName: string;
  guardianPhone: string; // e.g. "+56912345678"
  guardianRelationship: 'Padre' | 'Madre' | 'Tutor';
  strengths: string[];
  improvementPoints: string[];
  monthlyObjectives: string[];
  coachNotes: string;
}

export interface GlossaryItem {
  id: string;
  term: string;
  definition: string;
  categoryType: 'técnico' | 'lingo';
  tallerDestino: string[]; // e.g., ['cat-sub13', 'cat-taller-tiro'] or ['all']
  exampleUrl?: string;
  tags?: string[];
  author?: string;
  createdAt?: string;
}

export interface AttendanceRecord {
  id: string;
  teamId: string;
  categoryId: string;
  date: string; // YYYY-MM-DD
  sessionName: string;
  records: {
    studentId: string;
    status: 'present' | 'absent' | 'tardy' | 'excused';
    note?: string;
  }[];
}

export type PlayCategory = 'Ataque' | 'Defensa' | 'Transición' | 'ABP (Saques)';

export type DrawingTool =
  | 'select'
  | 'move_line'
  | 'pass_line'
  | 'dribble_line'
  | 'screen_line'
  | 'player_offense'
  | 'player_defense'
  | 'ball'
  | 'text';

export interface Point2D {
  x: number;
  y: number;
}

export interface PlayerToken {
  id: string;
  label: string;
  type: 'offense' | 'defense' | 'ball';
  x: number;
  y: number;
  color?: string;
}

export interface DrawingPath {
  id: string;
  type: 'move' | 'pass' | 'dribble' | 'screen';
  points: Point2D[];
  color?: string;
  startTokenId?: string;
  endTokenId?: string;
  label?: string;
  stepIndex?: number;
}

export interface TextAnnotation {
  id: string;
  text: string;
  x: number;
  y: number;
  color?: string;
}

export interface PlayFrame {
  id: string;
  stepNumber: number;
  title: string;
  description: string;
  tokens: PlayerToken[];
  paths: DrawingPath[];
  annotations: TextAnnotation[];
}

export interface Play {
  id: string;
  title: string;
  category: PlayCategory;
  tags: string[];
  courtType: 'half' | 'full' | 'key';
  description: string;
  notes: string;
  frames: PlayFrame[];
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  author: string;
  viewsCount: number;
}

export type DrillCategory = 'Calentamiento' | 'Juegos Reducidos' | 'Técnica' | string;

export type DrillMaterial =
  | 'Balón de Tennis'
  | '2 Balones'
  | 'Luces'
  | 'Conos'
  | 'Banda de Resistencia'
  | 'Silla'
  | 'Palo';

export type DrillEnfoque =
  | 'Lanzamiento'
  | 'Finalización'
  | 'Dribbling'
  | 'Defensa'
  | 'Atleticismo'
  | 'Pase';

export interface Drill {
  id: string;
  title: string;
  category: DrillCategory;
  materials?: string[];
  enfoques?: DrillEnfoque[];
  durationMinutes: number;
  minPlayers: number;
  tags: string[];
  description: string;
  objectives: string[];
  videoUrl?: string; // YouTube embed or watch link
  youtubeId?: string;
  imageUrl?: string; // Web image cover link
  intensity?: 'Baja' | 'Media' | 'Alta';
  createdBy: string;
}

export interface CanvasDrillItem {
  id: string;
  drillId?: string;
  title: string;
  durationMinutes: number;
  category: DrillCategory;
  materials?: string[];
  enfoques?: DrillEnfoque[];
  notes?: string;
  thumbnailUrl?: string;
  imageUrl?: string;
  videoUrl?: string;
  intensity?: 'Baja' | 'Media' | 'Alta';
}

export interface DrillBlock {
  id: string;
  title: string;
  durationMinutes: number;
  category: DrillCategory;
  description: string;
  objective: string;
  intensity?: 'Baja' | 'Media' | 'Alta';
  drillId?: string;
  linkedPlayId?: string;
  notes?: string;
  drills?: CanvasDrillItem[];
}

export interface PracticeDay {
  id: string;
  dayOfWeek: 'Lunes' | 'Martes' | 'Miércoles' | 'Jueves' | 'Viernes' | 'Sábado' | 'Domingo';
  dateStr: string;
  title: string;
  tags?: string[];
  blocks: DrillBlock[];
  notes?: string;
  targetDurationMinutes: number;
  attendanceCompleted?: boolean;
}

export interface PracticeWeek {
  id: string;
  teamId: string;
  categoryId: string;
  title: string;
  startDate: string;
  tags?: string[];
  isTemplate?: boolean;
  days: PracticeDay[];
}

export interface RivalPlayer {
  id: string;
  name: string;
  number: number;
  position: 'PG' | 'SG' | 'SF' | 'PF' | 'C';
  height: string;
  ppg: number;
  rpg: number;
  apg: number;
  fgPct: number;
  threePct: number;
  tendencies: string;
  isKeyThreat?: boolean;
  currentTeamName?: string;
}

export interface DepthChartSlot {
  position: 'PG' | 'SG' | 'SF' | 'PF' | 'C';
  starterId?: string;
  backupIds: string[];
}

export interface RivalCategoryReport {
  id: string;
  categoryName: string; // e.g. 'Sub-13 Competitivo', 'Sub-15 Desarrollo', 'Sub-18', 'Primera División'
  matchDate?: string;
  competition?: string;
  roster: RivalPlayer[];
  depthChart?: DepthChartSlot[];
  tacticalNotes: {
    offensiveKeys: string[];
    defensiveKeys: string[];
    weaknessesToExploit: string[];
  };
  linkedPlayIds?: string[];
}

export interface ScoutingReport {
  id: string;
  rivalTeam: string;
  logoUrl?: string;
  location?: string;
  matchDate?: string;
  competition?: string;
  isPublished: boolean;
  createdAt: string;
  categories?: RivalCategoryReport[];
  // Legacy / Direct access fields for backward compatibility
  roster?: RivalPlayer[];
  depthChart?: DepthChartSlot[];
  tacticalNotes?: {
    offensiveKeys: string[];
    defensiveKeys: string[];
    weaknessesToExploit: string[];
  };
  linkedPlayIds?: string[];
}

export interface WorkoutExercise {
  id: string;
  name: string;
  description?: string;
  targetReps?: string; // e.g. "50 Triples de Esquina"
  defaultAttempted?: number;
  defaultMade?: number;
  videoUrl?: string;
}

export interface WorkoutRoutine {
  id: string;
  title: string;
  type: 'Tiro' | 'Dribbling' | 'Pliometría' | 'Fuerza';
  description: string;
  targetMetrics: string; // e.g., "500 convertidos de 3pt"
  estimatedMinutes: number;
  tags?: string[];
  exercises?: WorkoutExercise[];
}

export interface ExerciseResult {
  exerciseId: string;
  exerciseName: string;
  shotsAttempted?: number;
  shotsMade?: number;
  repsDone?: number;
  completed?: boolean;
  notes?: string;
}

export interface WorkoutSubmission {
  id: string;
  studentId: string;
  studentName: string;
  teamId: string;
  categoryId: string;
  workoutRoutineId?: string;
  workoutTitle: string;
  workoutType: 'Tiro' | 'Dribbling' | 'Pliometría' | 'Fuerza';
  date: string;
  shotsAttempted?: number;
  shotsMade?: number;
  durationMinutes: number;
  notes: string;
  verifiedByCoach: boolean;
  exerciseResults?: ExerciseResult[];
}

export interface BlogArticle {
  id: string;
  title: string;
  category: 'Nutrición' | 'Mentalidad' | 'Preparación Física' | 'Táctica';
  summary: string;
  content: string;
  imageUrl: string;
  author: string;
  readTimeMinutes: number;
  publishedAt: string;
}

export type AnnouncementType =
  | 'Anuncio General'
  | 'Alerta Urgente'
  | 'Próximo Partido'
  | 'Evento'
  | 'Cambio de Horario'
  | 'Informativo';

export interface Announcement {
  id: string;
  teamId: string;
  categoryId: string; // primary origin category
  targetCategoryIds: string[]; // e.g., ['cat-sub13', 'cat-sub15'] or ['all']
  targetCategoryNames?: string[]; // e.g., ['Sub-13 Competitivo', 'Taller de Tiro']
  title: string;
  message: string;
  urgency: AnnouncementType;
  eventDate?: string; // YYYY-MM-DD
  eventTime?: string; // e.g., "18:30 hrs"
  eventLocation?: string; // e.g., "Gimnasio Central"
  rivalName?: string; // e.g., "Club Titanes"
  createdAt: string;
  author: string;
}

export interface ActivityLog {
  id: string;
  playerId: string;
  playerName: string;
  action: 'login' | 'view_play' | 'view_scouting' | 'attendance_taken' | 'workout_submitted';
  details: string;
  timestamp: string;
}

export interface PlayerGameStat {
  studentId: string;
  studentName: string;
  position?: string;
  points: number;
  rebounds: number;
  assists: number;
  steals: number;
  turnovers: number;
  fg2Made: number;
  fg2Attempted: number;
  fg3Made: number;
  fg3Attempted: number;
  ftMade: number;
  ftAttempted: number;
  minutesPlayed?: number;
}

export interface GameRecord {
  id: string;
  teamId: string;
  categoryId: string;
  rivalTeamId?: string;
  rivalTeamName: string;
  rivalLogoUrl?: string;
  matchDate: string;
  locationType: 'Local' | 'Visitante';
  competition: string;
  myTeamScore: number;
  rivalScore: number;
  playerStats: PlayerGameStat[];
  notes?: string;
  videoUrl?: string;
  createdAt: string;
}
