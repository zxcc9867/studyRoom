import {
  StrictMode,
  lazy,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type MouseEvent,
} from "react";
import { createRoot } from "react-dom/client";
import GoalAchievementBadges from "./GoalAchievementBadges";
import { getStudyDateKey } from "../../../packages/core/src/index.mjs";
import StudyRestartCoach from "./StudyRestartCoach";
import AppNotice from "./AppNotice";
import RecoverableSection from "./RecoverableSection";
import SessionReflectionModal from "./SessionReflectionModal";
import { LearningStartPoint, LearningResults, LearningContinuityStatus } from "./LearningContinuityView";
import { useLearningContinuity, learningErrorMessage } from "./useLearningContinuity";
import { completeLearningSession, saveLearningReflection, prepareLearningTodo, updateLearningBookmark, normalizeLearningReflection, validateLearningResourceUrl, type LearningBookmark, type LearningResult } from "./learningContinuity.mjs";
import { createTechFeedClient, feedTodoDraft } from "./techFeed.mjs";
import type { FeedArticle } from "./techFeedTypes";
import TimeZonePicker from "./TimeZonePicker";
import SettingsLayout from "./SettingsLayout";
import AppearanceSettings from "./AppearanceSettings";
import ScenicStudyView from "./ScenicStudyView";
import { getAppearanceController } from "./appearance.mjs";
import { getAtmosphereController } from "./atmosphere.mjs";
import { seedStudySessionScenery, useStudySessionScenery } from "./useStudySessionScenery";
import AtmosphereBackground from "./AtmosphereBackground";
import AppDeviceSettings, { AppInstallGuidance } from "./AppDeviceSettings";
import {
  Bell,
  Rss,
  Camera,
  CameraOff,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Chrome,
  ArrowDown,
  ArrowUp,
  GripVertical,
  KeyRound,
  ListChecks,
  LogOut,
  Mail,
  Pencil,
  Pause,
  Pin,
  Play,
  Plus,
  Repeat2,
  RefreshCw,
  Save,
  Clock3,
  Square,
  Trash2,
  X,
  Send,
  Target,
  TreePine,
  UserRound,
} from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import EmbeddedAuthGate from "./EmbeddedAuthGate";
import DesktopAuthGate, { useDesktopAuth } from "./DesktopAuthGate";
import { beginDesktopWrite, hasDesktopWrites, bindDesktopStudy, desktopRequest, getDesktopStudyActivity, isDesktopStudyApp, type DesktopQuitEvent } from "./desktopBridge.mjs";
import { isEmbeddedStudyApp, postEmbeddedMessage } from "./embeddedAuth.mjs";
import { bindDeviceStudyCheck, createDeviceStudyTracker, type DeviceStudyState } from "./deviceStudyActivity.mjs";
import { createStudyDeviceSync, getSharedCameraView, type SharedStudySnapshot, type StudyDeviceSync } from "./studyDeviceSync.mjs";

import { EMAIL_OTP_LENGTH, extractEmailOtpCandidate, isValidEmailOtp, sanitizeEmailOtp } from "./authCode.mjs";
import { SUCCESS_MESSAGE_AUTO_DISMISS_MS, shouldAutoDismissMessage } from "./appMessage.mjs";
import {
  DEFAULT_WEEKDAY_REMINDER_TIME,
  WEEKEND_REMINDER_TIME,
  formatAttendanceGoalHours,
  getAttendanceRuleLabel,
  getAttendanceStartLabel,
  getDailyAttendanceGoalSeconds,
  getEffectiveReminderTime,
} from "./attendancePolicy.mjs";
import {
  MAX_AUTH_RETRY_COOLDOWN_MS,
  OTP_RETRY_COOLDOWN_MS,
  formatRetryWait,
  getAuthRetryCooldownMs,
  isEmailSendRateLimitError,
  isRateLimitError,
} from "./authLimits.mjs";
import {
  GOOGLE_PROVIDER,
  buildIdentityPayload,
  getAuthCodeFromUrl,
  getAuthErrorFromUrl,
  getAuthRedirectTo,
  getImplicitOAuthSessionFromUrl,
  isAuthCallbackUrl,
  type IdentityPayload,
} from "./authProviders.mjs";
import {
  isAuthInitializationTimeoutError,
  runAuthInitializationWithTimeout,
} from "./authInitialization.mjs";
import {
  canStartStudySessionWithCamera,
  createPresenceState,
  getCameraSupport,
  getCurrentExcludedSeconds,
  getPresenceStatusLabel,
  markPresenceWarningSent,
  updatePresenceState,
  type PresenceState,
  type PresenceStatus,
} from "./cameraPresence.mjs";
import {
  createCameraFrameRecoveryState,
  updateCameraFrameRecoveryState,
  type CameraFrameRecoveryState,
} from "./cameraFrameRecovery.mjs";
import { getCameraDiagnostic, type CameraDiagnostic } from "./cameraDiagnostics.mjs";
import { requestNativeCameraPermission, openNativeAppSettings } from "./nativeCameraPermission.mjs";
import {
  isCameraStartTimeoutError,
  requestCameraStreamWithTimeout,
} from "./cameraStart.mjs";
import {
  cameraMonitoringIntentKey,
  createCameraMonitoringIntent,
  parseCameraMonitoringIntent,
  shouldRestoreCameraMonitoring,
} from "./cameraResume.mjs";
import { recordCameraPresenceEvent, sendCameraPresenceWarning } from "./cameraWarning.mjs";
import { createUpperBodyPresenceDetector, type UpperBodyPresenceDetector } from "./bodyPresenceDetection.mjs";
import {
  cameraHealthMessage,
  getCameraFrameHealth,
  getCameraStreamHealth,
  type CameraHealth,
} from "./cameraVideoHealth.mjs";
import {
  getDashboardSectionFromHash,
  type DashboardSection,
} from "./dashboardRoute.mjs";
import {
  loadDashboardData,
  runBoundedRequest,
  loadNotificationDeliveryData,
  loadReflectionData,
  loadLearningReflectionForReview,
} from "./dashboardData";
import {
  findMatchingNextActionTodo,
  getDailyHabitState,
  getLatestNextAction,
  getStudyStartAction,
  getTenMinuteCheckpointState,
  getTenMinuteCheckpointStorageKey,
  normalizeHabitText,
  persistTenMinuteCheckpointAcknowledged,
  readTenMinuteCheckpointAcknowledged,
} from "./dailyHabit.mjs";
import TenMinuteCheckpoint from "./TenMinuteCheckpoint";
import BreakReturnPlan from "./BreakReturnPlan";
import { allocateCompletedStudySecondsByDate, getWeeklyHabitRhythm } from "./weeklyHabit.mjs";
import TodayDomainTabs, { type TodayDomain } from "./TodayDomainTabs";
import DashboardNavigation from "./DashboardNavigation";
import { captureTeamInvite, clearTeamInvite, getTeamInviteStorage } from "./teamStudyInvite.mjs";
import { canConnectPersonalSession } from "./teamStudyPresentation.mjs";
import WeeklyHabitRhythmPanel from "./WeeklyHabitRhythmPanel";
import { getPendingReflectionSessions } from "./reflectionInbox.mjs";
import ReflectionInbox from "./ReflectionInboxCard";
import {
  buildDailyPlannerSegments,
  plannerAngleToTime,
  type DailyPlannerSegment,
} from "./dailyPlanner.mjs";
import {
  buildPlanCopyRows,
  getAdjacentPlannerDate,
  getPlannerDateLabel,
  normalizePlanCopyTargetDates,
} from "./plannerDate.mjs";
import {
  DEFAULT_TODAY_SECTION_ORDER,
  DEFAULT_TODAY_TASK_VIEW,
  moveTodaySection,
  normalizeTodaySectionOrder,
  normalizeTodayTaskView,
  type TodaySectionId,
  type TodayTaskView,
} from "./dashboardLayout.mjs";
import { shouldShowStudyReminderPopup } from "./reminderPopup.mjs";
import { shouldResumeStartAfterRecoveryUnlock } from "./recoveryStartResume.mjs";
import {
  classifyRecoveryReason,
  getRecoveryTriggerLabel,
  paginateRecoveryHistory,
  summarizeRecoveryRequests,
} from "./recoverySummary.mjs";
import {
  createSessionLeaseDeadlineMs,
  getExtendedSessionLeaseDeadlineMs,
  getLeaseAwareActiveNowMs,
  getSessionLeaseRemainingSeconds,
  getSessionLeaseStorageKey,
  getStoredSessionLeaseDeadlineMs,
  isSessionLeaseExpired,
} from "./sessionLease.mjs";
import {
  getActiveStudySecondsForDate,
  getActiveStudySecondsInWindow,
  getActiveStudySecondsForMonth,
  getStudyMonthKey,
} from "./studyTimeSummary.mjs";
import {
  fetchStudyPeriodSummary,
  getMonthDateRange,
  type StudyPeriodSummary,
} from "./studyPeriodSummary.mjs";
import {
  STUDY_SESSION_ACTIVITY_HEARTBEAT_MS,
  getStudySessionActivityExcludedSeconds,
  getStudySessionActivityStorageKey,
  parseStudySessionActivityMs,
  shouldEndStudySessionForInactivity,
} from "./sessionActivity.mjs";
import {
  clearStudyBreakReturnDeadline,
  createStudyBreakReturnDeadlineMs,
  extendStudyBreakReturnDeadlineMs,
  getCurrentStudyBreakSeconds,
  getStudyBreakReturnStorageKey,
  getTotalStudyBreakSeconds,
  isStudySessionPaused,
  persistStudyBreakReturnDeadlineMs,
  readStudyBreakReturnDeadlineMs,
} from "./sessionBreak.mjs";
import { isStaleActiveSessionEndError } from "./sessionEnd.mjs";
import { requestEndStudySessionOnExit, shouldEndStudySessionForPageEvent } from "./sessionExit.mjs";
import {
  getEndSessionCompletionCandidates,
  getIncompleteTodayTodos,
  getSessionLinkedTodos,
  normalizeSessionTodoDraft,
  shouldDisableSessionTodoStart,
  shouldRequestSessionTodoSelection,
  summarizeSessionTodos,
} from "./sessionTodoLinks.mjs";
import {
  calculateGoalProgress,
  formatDdayLabel,
  getActiveStudyGoal,
  getGoalLinkedTodos,
  sortStudyGoals,
} from "./studyGoals.mjs";
import { AccessibleDialog } from "./AccessibleDialog";
import StudyPeriodRecapDialog from "./StudyPeriodRecapDialog";
import { getStudyPeriodRecaps, type StudyPeriodRecap, type StudyRecapMode } from "./studyReports.mjs";
import ActualStudyPanel from "./ActualStudyPanel";
import { ActualStudyConfirmation, CurrentTodoChoice } from "./ActualStudyDialogs";
import { actualStudyErrorMessage, createActualStudyFlow, reconcileCameraCounter, resolveCurrentTodo, type ActualInput, type ActualIntent, type ActualResult, type ActualTracking } from "./actualStudy.mjs";
import "./actualStudy.css";
import type { SessionReflectionDraft } from "./SessionReflectionModal";
import { isSupabaseConfigured, supabase, supabaseAnonKey, supabaseUrl } from "./supabase";
import {
  getSlackNotificationStatus,
  isValidSlackChannelId,
  isValidSlackUserId,
  normalizeSlackChannelId,
  normalizeSlackUserId,
  saveSlackNotificationTarget,
  sendSlackTestAlarm,
  type SlackNotificationStatus,
} from "./slackNotifications.mjs";
import {
  buildNotificationDiagnostics,
  normalizeNotificationDeliveries,
  type NormalizedNotificationDelivery,
} from "./notificationDiagnostics.mjs";
import {
  DEFAULT_TODO_HISTORY_PAGE_SIZE,
  calculateTodoHistoryStats,
  getCompletedTodoHistory,
  paginateTodoHistory,
} from "./todoHistory.mjs";
import {
  buildRecurringTodoDates,
  filterNewTodoDates,
  formatTodoRepeatLabel,
  getDefaultRepeatEndDate,
  getForeverRepeatEndDate,
  getTodoSaveFocusDate,
  getWeekdayFromDateKey,
  isWeeklyTodo,
  normalizeTodoRepeatWeekdays,
  todoWeekdayOptions,
} from "./todoRecurrence.mjs";
import {
  formatTodoScheduleLabel,
  formatTodoWithSchedule,
  normalizeTodoSchedule,
} from "./todoSchedule.mjs";
import { getSuggestedSessionTodoSchedule } from "./sessionTodoSchedule.mjs";
import { isTimeInputPickerKey, openTimeInputPicker } from "./timeInputPicker.mjs";
import { getWebPushStatus, registerWebPushTarget, showLocalTestNotification, type WebPushStatus } from "./webPush";
import "./styles.css";
import "./improvements.css";
import "./sessionTodoModal.css";
import "./dashboardRedesign.css";
import "./appTheme.css";
import "./atmosphere.css";

const resendCooldownKey = "study-room-auth-resend-available-at";
const emailOtpLength = EMAIL_OTP_LENGTH;
const googleAuthEnabled = import.meta.env.VITE_GOOGLE_AUTH_ENABLED === "true";
const GOOGLE_HANDOFF_GUARD_MS = 3000;
const cameraRequiredWarningCooldownMs = 10 * 60 * 1000;
const expiredSessionRetryDelaysMs = [20_000, 40_000] as const;
const expiredSessionStatusLabel = "세션 만료 · 저장 확인 중";
const StudyForestSection = lazy(() => import("./StudyForestSection"));
const StudyReportSection = lazy(() => import("./StudyReportSection"));
const TechFeed = lazy(() => import("./TechFeedSection"));
const TeamStudy = lazy(() => import("./TeamStudySection"));
const PublicTagSettings = lazy(() => import("./PublicTagSettings"));
const AdaptiveReminderCard = lazy(() => import("./AdaptiveReminderCard"));
type TodoRepeatMode = "single" | "weekly";
type CameraSetupPrompt = {
  mode: "start" | "resume" | "break-resume";
  todoIds?: string[];
  focusId?: string;
  useSuggestion?: boolean;
  directStartStillValid?: () => boolean;
};
type CameraDiagnosticReason = CameraHealth["reason"] | "permission-denied" | "unknown-error" | null;
type SessionLeaseState = {
  sessionId: string;
  deadlineMs: number;
};
type ExpiredSessionAttempt = SessionLeaseState & {
  userId: string;
  attempts: number;
  retryAtMs: number;
  inFlight: boolean;
  acknowledged: boolean;
};

type Profile = {
  user_id: string;
  email: string | null;
  time_zone: string;
  reminder_time: string;
  email_reminders_enabled: boolean;
  adaptive_reminders_enabled?: boolean;
  adaptive_reminder_last_adjusted_at?: string | null;
  today_task_view?: string | null;
  today_section_order?: unknown;
};

type AttendanceDay = {
  local_date: string;
  status: "pending" | "present" | "missed";
  reminder_at: string;
  deadline_at: string;
};

type StudyStartSource = "primary" | "picker" | "reminder" | "scenic";
type PendingStudyRecap = { userId: string; date: string; timeZone: string; revision: number; source: StudyStartSource; recaps: StudyPeriodRecap[] };

type StudySession = {
  id: string;
  local_date: string;
  started_at: string;
  ended_at: string | null;
  duration_seconds: number;
  status: "active" | "completed" | "cancelled";
  lease_expires_at: string | null;
  lease_warning_sent_at: string | null;
  paused_at: string | null;
  paused_seconds: number;
};

type FocusSnapshot = {
  revision: number;
  desired_focus: boolean;
  device_connected: boolean;
  opted_in: boolean;
  permission_granted: boolean;
  applied_revision: number | null;
  applied_focus: boolean | null;
  last_ack_at: string | null;
  last_error: string | null;
};

function focusStatusLabel(snapshot: FocusSnapshot | null) {
  if (!snapshot?.device_connected) return "미연결";
  if (!snapshot.opted_in || !snapshot.permission_granted) return "권한 확인 필요";
  if (snapshot.applied_revision !== snapshot.revision) {
    return "적용 확인 중";
  }
  if (snapshot.last_error || snapshot.applied_focus !== snapshot.desired_focus) return "적용 확인 실패";
  return snapshot.applied_focus ? "켜짐" : "꺼짐";
}

type StudyTodo = {
  id: string;
  user_id: string;
  local_date: string;
  title: string;
  is_completed: boolean;
  position: number;
  start_time: string | null;
  end_time: string | null;
  goal_id: string | null;
  repeat_group_id: string | null;
  repeat_mode: TodoRepeatMode;
  repeat_weekdays: number[] | null;
  repeat_until: string | null;
  repeat_forever: boolean;
  created_at: string;
};

type StudySessionTodoLink = {
  id: string;
  user_id: string;
  session_id: string;
  todo_id: string;
  linked_at: string;
  completed_during_session: boolean;
};

type StudyGoal = {
  id: string;
  user_id: string;
  title: string;
  target_date: string;
  target_study_seconds: number;
  status: "active" | "completed" | "archived";
  created_at: string;
  updated_at: string;
};

type StudyRecoveryRequest = {
  id: string;
  local_date: string;
  covered_start_date: string;
  covered_end_date: string;
  covered_missed_days: number;
  trigger_type: "missed_attendance" | "camera_absence_repeat";
  status: "pending" | "submitted";
  reason: string | null;
  makeup_todo_title: string | null;
  pledge_todo_title: string | null;
  created_at: string;
};

type StudySessionReflection = {
  id: string;
  session_id: string;
  focus_score: number | null;
  energy_score: number | null;
  interruption_reason: SessionReflectionDraft["interruptionReason"] | null;
  note: string | null;
  next_action: string | null;
  created_at: string;
};

type NotificationDeliveryRow = {
  channel: string;
  status: "sent" | "failed";
  error_message: string | null;
  created_at: string | null;
};

const todaySectionLabels: Record<TodaySectionId, string> = {
  topbar: "타이머/목표",
  attendance: "출석 캘린더",
  focus: "카메라 감시",
  tasks: "오늘 할 일",
};

function addMinutesToTime(time: string, minutesToAdd: number) {
  const [hour = "0", minute = "0"] = time.slice(0, 5).split(":");
  const totalMinutes = ((Number(hour) * 60 + Number(minute) + minutesToAdd) % 1440 + 1440) % 1440;
  return `${String(Math.floor(totalMinutes / 60)).padStart(2, "0")}:${String(totalMinutes % 60).padStart(2, "0")}`;
}

function getPlannerClickAngle(event: MouseEvent<SVGSVGElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const x = event.clientX - centerX;
  const y = event.clientY - centerY;
  return (Math.atan2(y, x) * 180) / Math.PI + 90 + 360;
}

function getPlannerPoint(angle: number, radius: number, center = 180) {
  const radians = ((angle - 90) * Math.PI) / 180;
  return {
    x: center + radius * Math.cos(radians),
    y: center + radius * Math.sin(radians),
  };
}

function getPlannerArcPath(startAngle: number, endAngle: number, innerRadius = 72, outerRadius = 168) {
  const normalizedEndAngle = endAngle <= startAngle ? endAngle + 360 : endAngle;
  const sweep = normalizedEndAngle - startAngle;
  const largeArcFlag = sweep > 180 ? 1 : 0;
  const startOuter = getPlannerPoint(startAngle, outerRadius);
  const endOuter = getPlannerPoint(normalizedEndAngle, outerRadius);
  const startInner = getPlannerPoint(startAngle, innerRadius);
  const endInner = getPlannerPoint(normalizedEndAngle, innerRadius);

  return [
    `M ${startOuter.x} ${startOuter.y}`,
    `A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${endOuter.x} ${endOuter.y}`,
    `L ${endInner.x} ${endInner.y}`,
    `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${startInner.x} ${startInner.y}`,
    "Z",
  ].join(" ");
}

function getPlannerLabelPoint(startAngle: number, endAngle: number) {
  const normalizedEndAngle = endAngle <= startAngle ? endAngle + 360 : endAngle;
  return getPlannerPoint(startAngle + (normalizedEndAngle - startAngle) / 2, 120);
}

function App() {
  if (!isSupabaseConfigured) {
    return <SetupRequired />;
  }

  return <><DashboardApp /><AtmosphereBackground /></>;
}

function SetupRequired() {
  return (
    <main className="login-shell">
      <section className="login-panel">
        <p className="eyebrow">연결 설정</p>
        <h1>Supabase 설정이 필요합니다</h1>
        <p className="login-copy">
          로컬 Vite 서버는 열려 있습니다. 앱을 사용하려면 <code>apps/web/.env.local</code>에 Supabase 값을
          넣어야 합니다.
        </p>
        <pre className="env-box">{`VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-publishable-or-anon-key
VITE_WEB_PUSH_VAPID_PUBLIC_KEY=your-vapid-public-key`}</pre>
        <p className="message">현재 주소는 http://127.0.0.1:5177 입니다.</p>
      </section>
    </main>
  );
}

function DashboardApp() {
  const desktopAuth = useDesktopAuth();
  const [teamInviteToken, setTeamInviteToken] = useState(() => captureTeamInvite({ hash: window.location.hash, storage: getTeamInviteStorage(), replaceHash: hash => window.history.replaceState(null, "", window.location.pathname + window.location.search + hash) }));
  const teamInviteReturnRef = useRef(Boolean(teamInviteToken && isAuthCallbackUrl(window.location.href)));
  const [session, setSession] = useState<Session | null>(null);
  const [sessionInitialized, setSessionInitialized] = useState(false);
  const [authInitializationError, setAuthInitializationError] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [desktopProviderStartedAt, setDesktopProviderStartedAt] = useState<number | null>(null);
  const googleOpeningRef = useRef(false);
  const [resendAvailableAt, setResendAvailableAt] = useState(0);
  const [nowMs, setNowMs] = useState(Date.now());
  const [profile, setProfile] = useState<Profile | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState("");
  const [dashboardLoadedUserId, setDashboardLoadedUserId] = useState<string | null>(null);
  const dashboardAttemptRef = useRef(0);
  const dashboardAbortRef = useRef<AbortController | null>(null);
  const currentUserIdRef = useRef(session?.user.id);
  currentUserIdRef.current = session?.user.id;
  const dashboardReady = Boolean(session?.user.id && dashboardLoadedUserId === session.user.id);
  const [feedPlanArticle, setFeedPlanArticle] = useState<FeedArticle | null>(null);
  const [feedPlanError, setFeedPlanError] = useState("");
  const [feedLinkedTodo, setFeedLinkedTodo] = useState<{userId:string;articleId:string;todoId:string}|null>(null);
  const feedTodoSaving = useRef(false);
  const [attendanceDays, setAttendanceDays] = useState<AttendanceDay[]>([]);
  const [studySessions, setStudySessions] = useState<StudySession[]>([]);
  const [focusSnapshot, setFocusSnapshot] = useState<FocusSnapshot | null>(null);
  const [focusStatusError, setFocusStatusError] = useState("");
  const [focusStatusRechecking, setFocusStatusRechecking] = useState(false);
  const [studyTodos, setStudyTodos] = useState<StudyTodo[]>([]);
  const [studySessionTodoLinks, setStudySessionTodoLinks] = useState<StudySessionTodoLink[]>([]);
  const [studyGoals, setStudyGoals] = useState<StudyGoal[]>([]);
  const [studyRecoveryRequests, setStudyRecoveryRequests] = useState<StudyRecoveryRequest[]>([]);
  const [studySessionReflections, setStudySessionReflections] = useState<StudySessionReflection[]>([]);
  const [latestStudySessionReflection, setLatestStudySessionReflection] = useState<StudySessionReflection | null>(null);
  const [reflectionHistoryLoaded, setReflectionHistoryLoaded] = useState(false);
  const [reflectionInboxSessionId, setReflectionInboxSessionId] = useState<string | null>(null);
  const [reflectionInboxBusy, setReflectionInboxBusy] = useState(false);
  const [tenMinuteCheckpointAcknowledged, setTenMinuteCheckpointAcknowledged] = useState(false);
  const [breakReturnDeadlineMs, setBreakReturnDeadlineMs] = useState<number | null>(null);
  const [studyPeriodSummaries, setStudyPeriodSummaries] = useState<{
    key: string;
    today: StudyPeriodSummary;
    month: StudyPeriodSummary;
  } | null>(null);
  const [recoveryModalRequest, setRecoveryModalRequest] = useState<StudyRecoveryRequest | null>(null);
  const [recoveryReason, setRecoveryReason] = useState("");
  const [makeupTodoTitle, setMakeupTodoTitle] = useState("");
  const [pledgeTodoTitle, setPledgeTodoTitle] = useState("");
  const [recoverySubmitBusy, setRecoverySubmitBusy] = useState(false);
  const [recoverySubmitError, setRecoverySubmitError] = useState("");
  const recoverySubmissionRef = useRef<AbortController | null>(null);
  const sessionStartRequestRef = useRef<AbortController | null>(null);
  const [resumeStartAfterRecoveryUnlock, setResumeStartAfterRecoveryUnlock] = useState<"default" | "without-suggestion" | null>(null);
  const [reminderTime, setReminderTime] = useState(DEFAULT_WEEKDAY_REMINDER_TIME);
  const [emailRemindersEnabled, setEmailRemindersEnabled] = useState(true);
  const [adaptiveRemindersEnabled, setAdaptiveRemindersEnabled] = useState(false);
  const [alarmEditing, setAlarmEditing] = useState(false);
  const [selectedTodoDate, setSelectedTodoDate] = useState(() => getPlainDateKey(new Date()));
  const [selectedAttendanceDate, setSelectedAttendanceDate] = useState<string | null>(null);
  const [selectedAttendanceMonth, setSelectedAttendanceMonth] = useState<string | null>(null);
  const [todoDraft, setTodoDraft] = useState("");
  const [editingTodoId, setEditingTodoId] = useState<string | null>(null);
  const [todoRepeatMode, setTodoRepeatMode] = useState<TodoRepeatMode>("single");
  const [todoRepeatEndDate, setTodoRepeatEndDate] = useState(() =>
    getDefaultRepeatEndDate(getPlainDateKey(new Date())),
  );
  const [todoRepeatForever, setTodoRepeatForever] = useState(false);
  const [todoRepeatWeekdays, setTodoRepeatWeekdays] = useState<number[]>(() => [
    getWeekdayFromDateKey(getPlainDateKey(new Date())),
  ]);
  const [todoTimeEnabled, setTodoTimeEnabled] = useState(false);
  const [todoStartTime, setTodoStartTime] = useState("09:00");
  const [todoEndTime, setTodoEndTime] = useState("10:00");
  const [todoGoalId, setTodoGoalId] = useState("");
  const [todoModalOpen, setTodoModalOpen] = useState(false);
  const [todayTaskView, setTodayTaskView] = useState<TodayTaskView>(DEFAULT_TODAY_TASK_VIEW);
  const [savedTodayTaskView, setSavedTodayTaskView] = useState<TodayTaskView>(DEFAULT_TODAY_TASK_VIEW);
  const [todaySectionOrder, setTodaySectionOrder] = useState<TodaySectionId[]>(() => [
    ...DEFAULT_TODAY_SECTION_ORDER,
  ]);
  const [draftTodaySectionOrder, setDraftTodaySectionOrder] = useState<TodaySectionId[]>(() => [
    ...DEFAULT_TODAY_SECTION_ORDER,
  ]);
  const [sectionOrderEditing, setSectionOrderEditing] = useState(false);
  const [loginSettingsOpen, setLoginSettingsOpen] = useState(false);
  const [draggingSectionId, setDraggingSectionId] = useState<TodaySectionId | null>(null);
  const [selectedPlannerTodoId, setSelectedPlannerTodoId] = useState<string | null>(null);
  const [planCopyModalOpen, setPlanCopyModalOpen] = useState(false);
  const [planCopyMonth, setPlanCopyMonth] = useState(() => getMonthKey(new Date()));
  const [planCopyTargetDates, setPlanCopyTargetDates] = useState<string[]>([]);
  const [planCopyBusy, setPlanCopyBusy] = useState(false);
  const [sessionTodoModalOpen, setSessionTodoModalOpen] = useState(false);
  const [sessionTodoStartRequest, setSessionTodoStartRequest] = useState<{ cameraReadyOverride: boolean; action: "start" | "resume" | "switch" } | null>(null);
  const [selectedSessionTodoIds, setSelectedSessionTodoIds] = useState<string[]>([]);
  const [sessionTodoDraft, setSessionTodoDraft] = useState("");
  const [sessionTodoTimeEnabled, setSessionTodoTimeEnabled] = useState(false);
  const [currentSessionTodoId, setCurrentSessionTodoId] = useState<string | null>(null);
  const [actualTracking, setActualTracking] = useState<ActualTracking | null>(null);
  const actualTrackingRef = useRef<ActualTracking | null>(null);
  const [actualIntent, setActualIntent] = useState<ActualIntent | null>(null);
  const actualIntentRef = useRef<ActualIntent | null>(null);
  const [actualNotice, setActualNotice] = useState("");
  const [actualError, setActualError] = useState("");
  const actualStateRevisionRef = useRef(0);
  const actualReturnFocusRef = useRef<HTMLElement | null>(null);
  const cameraCounterSessionRef = useRef<string | null>(null);
  const [sessionTodoStartTime, setSessionTodoStartTime] = useState("09:00");
  const [sessionTodoEndTime, setSessionTodoEndTime] = useState("10:00");
  const [sessionTodoAddBusy, setSessionTodoAddBusy] = useState(false);
  const [sessionTodoTimeEdit, setSessionTodoTimeEdit] = useState<{ todoId: string; startTime: string; endTime: string; error: string; recovery?: "unknown" | "retry" } | null>(null);
  const sessionTodoTimeSaveRef = useRef<AbortController | null>(null);
  const sessionTodoTimeRecoveryRef = useRef(new Map<string, { startTime: string; endTime: string; recovery: "unknown" | "retry" }>());
  const [sessionTodoTimeChecking, setSessionTodoTimeChecking] = useState(false);
  const sessionTodoTimeReturnFocusRef = useRef<HTMLButtonElement | null>(null);
  const [endSessionCompletionModalOpen, setEndSessionCompletionModalOpen] = useState(false);
  const [learningSelectedId, setLearningSelectedId] = useState<string | null>(null);
  const [learningPrepare, setLearningPrepare] = useState<LearningBookmark | null>(null);
  const [learningEdit, setLearningEdit] = useState<LearningResult | null>(null);
  const [learningCompletionId, setLearningCompletionId] = useState<string | null>(null);
  const [learningCompletedReviewId, setLearningCompletedReviewId] = useState<string | null>(null);
  const [learningCompletionFollowup, setLearningCompletionFollowup] = useState(false);
  const [learningReviewed, setLearningReviewed] = useState<LearningResult | null>(null);
  const [learningBookmarkEdit, setLearningBookmarkEdit] = useState<LearningBookmark | null>(null);
  const [learningError, setLearningError] = useState("");
  const [reflectionLearningMode, setReflectionLearningMode] = useState(false);
  const [learningReloadRevision, setLearningReloadRevision] = useState(0);
  const learningStartIntentRef = useRef<{ userId: string; todoId: string } | null>(null);
  const learningDraftTargetRef = useRef<string | null>(null);
  learningDraftTargetRef.current = learningEdit?.sessionId ?? learningBookmarkEdit?.sessionId ?? (endSessionCompletionModalOpen ? learningCompletionId : reflectionInboxSessionId);
  const [selectedEndSessionCompletionTodoIds, setSelectedEndSessionCompletionTodoIds] = useState<string[]>([]);
  const [sessionReflectionDraft, setSessionReflectionDraft] = useState<SessionReflectionDraft>({
    focusScore: 3,
    energyScore: 3,
    interruptionReason: "none",
    note: "",
    nextAction: "",
  });
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [goalTitle, setGoalTitle] = useState("");
  const [goalTargetDate, setGoalTargetDate] = useState(() => addDaysToDateKey(getPlainDateKey(new Date()), 30));
  const [goalLinkedTodoIds, setGoalLinkedTodoIds] = useState<string[]>([]);
  const [goalBusy, setGoalBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [sessionLeaseExtending, setSessionLeaseExtending] = useState(false);
  const sessionLeaseExtensionInFlightRef = useRef<{ userId: string; sessionId: string; controller: AbortController } | null>(null);
  const sessionLeaseContextRef = useRef<{ userId: string | undefined; sessionId: string | null }>({ userId: undefined, sessionId: null });
  const [todoBusy, setTodoBusy] = useState(false);
  const [webPushStatus, setWebPushStatus] = useState<WebPushStatus | null>(null);
  const [slackStatus, setSlackStatus] = useState<SlackNotificationStatus | null>(null);
  const [notificationDeliveries, setNotificationDeliveries] = useState<NormalizedNotificationDelivery[]>([]);
  const [slackChannelId, setSlackChannelId] = useState("");
  const [slackUserId, setSlackUserId] = useState("");
  const [reminderPopup, setReminderPopup] = useState<{ dateKey: string; reminderTime: string } | null>(null);
  const [activeSection, setActiveSection] = useState<DashboardSection>(() =>
    getDashboardSectionFromHash(window.location.hash),
  );
  const [todayDomain, setTodayDomain] = useState<TodayDomain>("focus");
  useEffect(() => {
    if (activeSection === "today" && todayDomain === "focus") return;
    setSectionOrderEditing(false);
    setDraggingSectionId(null);
  }, [activeSection, todayDomain]);
  const [scenicOpen, setScenicOpen] = useState(false);
  const scenicOpenRef = useRef(scenicOpen);
  scenicOpenRef.current = scenicOpen;
  const [studyRecap, setStudyRecap] = useState<PendingStudyRecap | null>(null);
  const studyRecapSeen = useRef(new Map<string, Partial<Record<StudyRecapMode, string>>>());
  const scenicStartIntentRef = useRef<{ userId: string; revision: number } | null>(null);
  const scenicRouteRef = useRef({ section: activeSection, domain: todayDomain, revision: 0 });
  if (scenicRouteRef.current.section !== activeSection || scenicRouteRef.current.domain !== todayDomain) {
    scenicRouteRef.current = { section: activeSection, domain: todayDomain, revision: scenicRouteRef.current.revision + 1 };
    scenicStartIntentRef.current = null;
  }
  useEffect(() => { scenicStartIntentRef.current = null; setScenicOpen(false); }, [session?.user.id]);
  useEffect(() => { if (!session || activeSection !== "today" || todayDomain !== "focus") setScenicOpen(false); }, [session?.user.id, activeSection, todayDomain]);
  const [selectedCalendarMonth, setCalendarMonth] = useState<string | null>(null);
  const [todoHistoryPage, setTodoHistoryPage] = useState(1);
  const [recoveryHistoryPage, setRecoveryHistoryPage] = useState(1);
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [studyClientId] = useState(() => crypto.randomUUID());
  const [sharedStudySnapshot, setSharedStudySnapshot] = useState<SharedStudySnapshot | null>(null);
  const [sharedStudyError, setSharedStudyError] = useState("");
  const studyDeviceSyncRef = useRef<StudyDeviceSync | null>(null);
  const sharedStudySnapshotRef = useRef<SharedStudySnapshot | null>(null);
  const [cameraStatus, setCameraStatus] = useState<PresenceStatus>("idle");
  const [nativeCameraPermissionDenied, setNativeCameraPermissionDenied] = useState(false);
  const [cameraMessage, setCameraMessage] = useState("");
  const [cameraDiagnosticReason, setCameraDiagnosticReason] = useState<CameraDiagnosticReason>(null);
  const [presenceState, setPresenceState] = useState<PresenceState>(() => createPresenceState(Date.now()));
  const [absenceWarningPopup, setAbsenceWarningPopup] = useState<{
    absenceSeconds: number;
    slackSent: boolean;
    slackMissing: boolean;
  } | null>(null);
  const [cameraSetupPrompt, setCameraSetupPrompt] = useState<CameraSetupPrompt | null>(null);
  const [sessionLease, setSessionLease] = useState<SessionLeaseState | null>(null);
  const authInitializationAttemptRef = useRef(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraFrameCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const presenceDetectorRef = useRef<UpperBodyPresenceDetector | null>(null);
  const presenceStateRef = useRef<PresenceState>(createPresenceState(Date.now()));
  const carriedCameraExcludedSecondsRef = useRef(0);
  const cameraSessionIdRef = useRef<string | null>(null);
  const cameraSessionStartingRef = useRef(false);
  const cameraStartAttemptRef = useRef(0);
  const cameraAutoRestoreAttemptedRef = useRef(false);
  const cameraRecoveryInFlightRef = useRef(false);
  const cameraRecoveryContextRef = useRef<{ userId: string | null; sessionId: string | null; enabled: boolean; paused: boolean; deadlineMs: number | null }>({ userId: null, sessionId: null, enabled: false, paused: false, deadlineMs: null });
  const cameraFrameRecoveryStateRef = useRef<CameraFrameRecoveryState>(createCameraFrameRecoveryState());
  const lastCameraRequiredWarningAtRef = useRef(0);
  const warningInFlightRef = useRef(false);
  const expiredSessionAttemptRef = useRef<ExpiredSessionAttempt | null>(null);
  const sessionActivityAutoEndInFlightRef = useRef(false);
  const endSessionInFlightRef = useRef<string | null>(null);
  const sessionTodoSuggestionRef = useRef<string | null>(null);
  const recoveryAutoEndInFlightRef = useRef(false);
  const recoveryModalDismissedIdsRef = useRef<Set<string>>(new Set());
  const deviceStudyTrackerRef = useRef<ReturnType<typeof createDeviceStudyTracker> | null>(null);
  if (!deviceStudyTrackerRef.current) deviceStudyTrackerRef.current = createDeviceStudyTracker({
    getItem: (key: string) => window.localStorage.getItem(key),
    setItem: (key: string, value: string) => window.localStorage.setItem(key, value),
    removeItem: (key: string) => window.localStorage.removeItem(key),
  });
  const readDeviceStudyRef = useRef<() => DeviceStudyState>(() => ({ userId: null, ready: false, session: null, cameraActive: false, operationPending: false }));

  async function initializeSession() {
    const attemptId = authInitializationAttemptRef.current + 1;
    authInitializationAttemptRef.current = attemptId;
    setSessionInitialized(false);
    setAuthInitializationError("");

    try {
      if (desktopAuth) {
        setSession(desktopAuth.session);
        return;
      }
      if (isAuthCallbackUrl(window.location.href)) {
        await runAuthInitializationWithTimeout(() => finishOAuthCallback());
        return;
      }

      const { data, error } = await runAuthInitializationWithTimeout(
        () => supabase.auth.getSession(),
      );
      if (error) throw error;
      if (authInitializationAttemptRef.current === attemptId) {
        setSession(data.session);
      }
    } catch (error) {
      if (authInitializationAttemptRef.current !== attemptId) return;
      setBusy(false);
      setAuthInitializationError(
        isAuthInitializationTimeoutError(error)
          ? "인증 서버 응답이 늦어 저장된 로그인을 확인하지 못했습니다. 잠시 후 다시 확인하거나 로그인해 주세요."
          : "저장된 로그인 정보를 확인하지 못했습니다. 잠시 후 다시 확인하거나 로그인해 주세요.",
      );
    } finally {
      if (authInitializationAttemptRef.current === attemptId) {
        setSessionInitialized(true);
      }
    }
  }

  useEffect(() => {
    void initializeSession();
    if (desktopAuth) return () => { authInitializationAttemptRef.current += 1; };
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession) {
        setAuthInitializationError("");
        setSessionInitialized(true);
      }
    });
    return () => {
      authInitializationAttemptRef.current += 1;
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (desktopAuth) setSession(desktopAuth.session);
  }, [desktopAuth?.session]);

  useEffect(() => {
    const timerId = window.setInterval(() => setNowMs(Date.now()), 1000);
    const currentTime = Date.now();
    const storedResendAt = Number(window.localStorage.getItem(resendCooldownKey) ?? 0);
    if (storedResendAt > currentTime) {
      updateResendAvailableAt(Math.min(storedResendAt, currentTime + MAX_AUTH_RETRY_COOLDOWN_MS));
    } else {
      window.localStorage.removeItem(resendCooldownKey);
    }
    return () => window.clearInterval(timerId);
  }, []);

  useEffect(() => {
    if (!shouldAutoDismissMessage(message)) return;

    const timeoutId = window.setTimeout(() => setMessage(""), SUCCESS_MESSAGE_AUTO_DISMISS_MS);
    return () => window.clearTimeout(timeoutId);
  }, [message]);

  useEffect(() => {
    if (sessionTodoModalOpen && !sessionTodoTimeEdit && !todoBusy && !busy && !sessionTodoAddBusy) {
      sessionTodoTimeReturnFocusRef.current?.focus();
      sessionTodoTimeReturnFocusRef.current = null;
    }
  }, [sessionTodoModalOpen, sessionTodoTimeEdit, todoBusy, busy, sessionTodoAddBusy]);

  useEffect(() => () => {
    sessionTodoTimeSaveRef.current?.abort();
    sessionTodoTimeSaveRef.current = null;
  }, []);

  useEffect(() => {
    setDesktopProviderStartedAt(null);
    setFeedPlanArticle(null);
    setLearningSelectedId(null);
    setLearningPrepare(null);
    setLearningEdit(null);
    setLearningCompletionId(null);
    setLearningCompletedReviewId(null);
    setLearningCompletionFollowup(false);
    setLearningReviewed(null);
    setLearningBookmarkEdit(null);
    setLearningError("");
    setEndSessionCompletionModalOpen(false);
    setReflectionInboxSessionId(null);
    setReflectionInboxBusy(false);
    learningStartIntentRef.current = null;
    endSessionInFlightRef.current = null;
    setFeedLinkedTodo(null);
    actualStateRevisionRef.current += 1;
    actualIntentRef.current = null;
    actualTrackingRef.current = null;
    cameraCounterSessionRef.current = null;
    carriedCameraExcludedSecondsRef.current = 0;
    setActualIntent(null);
    setActualTracking(null);
    setSessionTodoModalOpen(false);
    setSessionTodoTimeEdit(null);
    sessionTodoTimeSaveRef.current?.abort();
    sessionTodoTimeSaveRef.current = null;
    sessionTodoTimeRecoveryRef.current.clear();
    setSessionTodoTimeChecking(false);
    sessionTodoTimeReturnFocusRef.current = null;
    setTodoBusy(false);
    setTodoModalOpen(false);
    setDashboardLoadedUserId(null);
    setDashboardError("");
    setDashboardLoading(false);
    setBusy(false);
    setRecoveryModalRequest(null);
    setStudyRecoveryRequests([]);
    setStudySessions([]);
    setFocusSnapshot(null);
    setFocusStatusError("");
    setFocusStatusRechecking(false);
    setStudyTodos([]);
    setStudySessionTodoLinks([]);
    setStudyGoals([]);
    setAttendanceDays([]);
    setSelectedAttendanceDate(null);
    setSelectedAttendanceMonth(null);
    setProfile(null);
    setLatestStudySessionReflection(null);
    setStudyPeriodSummaries(null);
    setResumeStartAfterRecoveryUnlock(null);
    if (session?.user.id) {
      void syncSignedInUser(session);
      void loadDashboard(session.user.id);
      void refreshWebPushStatus();
      void refreshSlackStatus(session.user.id);
    }
    return () => {
      dashboardAttemptRef.current += 1;
      dashboardAbortRef.current?.abort();
      recoverySubmissionRef.current?.abort();
      sessionStartRequestRef.current?.abort();
      sessionStartRequestRef.current = null;
    };
  }, [session?.user.id]);

  useEffect(() => {
    const syncRoute = () => {
      const invitation = captureTeamInvite({ hash: window.location.hash, storage: getTeamInviteStorage(), replaceHash: hash => window.history.replaceState(null, "", window.location.pathname + window.location.search + hash) });
      setTeamInviteToken(invitation);
      setActiveSection(getDashboardSectionFromHash(window.location.hash));
    };
    syncRoute();
    window.addEventListener("hashchange", syncRoute);

    return () => window.removeEventListener("hashchange", syncRoute);
  }, []);

  useEffect(() => {
    if (!sessionInitialized || !session?.user.id || !teamInviteToken || !teamInviteReturnRef.current) return;
    teamInviteReturnRef.current = false;
    window.location.hash = "together";
    setActiveSection("together");
  }, [sessionInitialized, session?.user.id, teamInviteToken]);

  useEffect(() => {
    if (!session?.user.id || activeSection !== "me") {
      setReflectionHistoryLoaded(false);
      return;
    }
    let cancelled = false;
    setReflectionHistoryLoaded(false);
    void loadReflectionData(supabase, session.user.id)
      .then((rows) => {
        if (cancelled) return;
        setStudySessionReflections(rows as StudySessionReflection[]);
        setReflectionHistoryLoaded(true);
      })
      .catch((error) => {
        if (!cancelled) {
          setReflectionHistoryLoaded(false);
          setMessage(formatError(error));
        }
      });
    return () => { cancelled = true; };
  }, [activeSection, session?.user.id]);

  useEffect(() => {
    if (!session?.user.id || activeSection !== "settings") return;
    let cancelled = false;
    void loadNotificationDeliveryData(supabase, session.user.id)
      .then((rows) => {
        if (!cancelled) setNotificationDeliveries(normalizeNotificationDeliveries(rows as NotificationDeliveryRow[]));
      })
      .catch((error) => {
        if (!cancelled) setMessage(formatError(error));
      });
    return () => { cancelled = true; };
  }, [activeSection, session?.user.id]);

  const timeZone = profile?.time_zone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  const currentStudyDateKey = getStudyDateKey(new Date(nowMs), timeZone);
  const showingAttendanceRecord = activeSection === "today" && todayDomain === "record";
  const calendarMonth = showingAttendanceRecord
    ? selectedAttendanceMonth ?? currentStudyDateKey.slice(0, 7)
    : selectedCalendarMonth ?? getStudyMonthKey(new Date(nowMs), timeZone);
  const activeSession = studySessions.find((item) => item.status === "active") ?? null;
  const visibleStudyRecap = studyRecap && studyRecap.userId === session?.user.id && studyRecap.timeZone === timeZone && !activeSession &&
    studyRecap.date === currentStudyDateKey && studyRecap.revision === scenicRouteRef.current.revision ? studyRecap : null;
  useEffect(() => {
    if (studyRecap && !visibleStudyRecap) setStudyRecap(null);
  }, [studyRecap, visibleStudyRecap]);
  const sessionScenery = useStudySessionScenery(session?.user.id, activeSession?.id, scenicOpen);
  sessionLeaseContextRef.current = { userId: session?.user.id, sessionId: activeSession?.id ?? null };
  useEffect(() => {
    const userId = session?.user.id;
    const sessionId = activeSession?.id ?? null;
    return () => {
      const request = sessionLeaseExtensionInFlightRef.current;
      if (!request || request.userId !== userId || request.sessionId !== sessionId) return;
      request.controller.abort();
      sessionLeaseExtensionInFlightRef.current = null;
      setSessionLeaseExtending(false);
      setBusy(false);
    };
  }, [session?.user.id, activeSession?.id]);
  const activeSessionPaused = isStudySessionPaused(activeSession);
  const sharedCameraView = getSharedCameraView(sharedStudySnapshot, studyClientId, nowMs);

  readDeviceStudyRef.current = () => ({
    userId: session?.user.id ?? null,
    ready: dashboardReady && !dashboardLoading && !dashboardError && currentUserIdRef.current === session?.user.id,
    session: activeSession ? { id: activeSession.id, paused: activeSessionPaused } : null,
    cameraActive: cameraEnabled || Boolean(cameraStreamRef.current?.getTracks().some(track => track.readyState === "live")),
    operationPending: busy || cameraStatus === "starting" || cameraSessionStartingRef.current || cameraRecoveryInFlightRef.current
      || Boolean(sessionStartRequestRef.current || actualIntentRef.current),
  });
  useEffect(() => bindDeviceStudyCheck(window, () => readDeviceStudyRef.current(), deviceStudyTrackerRef.current!), []);
  const desktopSettingsWritesRef = useRef(0);
  const [, setDesktopSettingsWriteRevision] = useState(0);
  function desktopSettingsPending(pending: boolean) {
    if (!desktopAuth) return;
    desktopSettingsWritesRef.current = Math.max(0, desktopSettingsWritesRef.current + (pending ? 1 : -1));
    setDesktopSettingsWriteRevision(value => value + 1);
  }
  async function withDesktopSettingsWrite(work: () => Promise<void>) {
    desktopSettingsPending(true);
    try { await work(); }
    finally { desktopSettingsPending(false); }
  }
  function beginDesktopSectionWrite() {
    const releaseDocument=beginDesktopWrite(window);
    desktopSettingsPending(true);
    let released=false;
    return () => { if (!released) { released=true; releaseDocument(); desktopSettingsPending(false); } };
  }
  const readDesktopStudyRef = useRef<() => DeviceStudyState>(() => readDeviceStudyRef.current());
  readDesktopStudyRef.current = () => ({
    ...readDeviceStudyRef.current(),
    operationPending: hasDesktopWrites(window) || desktopSettingsWritesRef.current > 0 || busy || todoBusy || goalBusy || recoverySubmitBusy || planCopyBusy || sessionTodoAddBusy || reflectionInboxBusy
      || Boolean(sessionTodoTimeSaveRef.current) || cameraStatus === "starting" || cameraRecoveryInFlightRef.current
      || (cameraSessionStartingRef.current && !(!activeSession && cameraEnabled && cameraStatus === "watching"))
      || Boolean(sessionStartRequestRef.current || actualIntentRef.current || endSessionInFlightRef.current),
  });
  const desktopQuitRef = useRef<DesktopQuitEvent | null>(null);
  const desktopQuitOpenedRef = useRef(false);
  const desktopQuitHandlerRef = useRef<(event: DesktopQuitEvent) => void>(() => {});
  desktopQuitHandlerRef.current = event => {
    const state = readDesktopStudyRef.current();
    if (state.userId !== event.userId || (state.session?.id ?? null) !== event.sessionId) return;
    if (desktopQuitRef.current?.requestId !== event.requestId) desktopQuitOpenedRef.current = false;
    desktopQuitRef.current = event;
    if (!state.ready || state.operationPending) return;
    if (desktopQuitOpenedRef.current) return;
    // Native persists local participation across pause/reload. An observed timer
    // alone never authorizes completion, including while unrelated writes settle.
    if (event.localEngagement && activeSession) {
      desktopQuitOpenedRef.current = true;
      openEndSessionCompletionModal();
    } else if (state.cameraActive) {
      desktopQuitOpenedRef.current = true;
      closeSessionTodoSelection();
      stopCameraMonitoring({ recordEvent: false });
      cameraSessionStartingRef.current = false;
      setCameraSetupPrompt(null);
    }
  };
  useEffect(() => {
    if (!desktopAuth?.session?.user.id) return;
    return bindDesktopStudy(window, () => readDesktopStudyRef.current(), deviceStudyTrackerRef.current!, event => desktopQuitHandlerRef.current(event));
  }, [desktopAuth?.session?.user.id]);
  useEffect(() => {
    if (!desktopAuth?.session?.user.id) return;
    const state = readDesktopStudyRef.current();
    if (desktopQuitRef.current) desktopQuitHandlerRef.current(desktopQuitRef.current);
    void desktopRequest(window, "studyState", { ...state, activity: getDesktopStudyActivity(state, deviceStudyTrackerRef.current!) }).catch(() => {});
  });
  useEffect(() => {
    const deviceState = readDeviceStudyRef.current();
    if (session?.user.id && deviceState.ready && !deviceState.cameraActive && !deviceState.operationPending) {
      deviceStudyTrackerRef.current?.observe(session.user.id, deviceState.session);
    }
  }, [session?.user.id, dashboardReady, dashboardLoading, dashboardError, activeSession?.id, activeSessionPaused, cameraEnabled, cameraStatus, busy]);

  useEffect(() => {
    if (!session?.user.id || !dashboardReady) return;
    postEmbeddedMessage(window, { type: "STUDY_WEB_STUDY_STATE_CHANGED" });
  }, [session?.user.id, dashboardReady, activeSession?.id, activeSession?.paused_at, activeSession?.lease_expires_at]);

  async function refreshFocusStatus(userId: string) {
    const { data, error } = await supabase.rpc("get_study_focus_snapshot");
    if (currentUserIdRef.current !== userId) return;
    if (error) {
      setFocusStatusError("휴대폰 적용 상태를 확인하지 못했습니다.");
    } else {
      setFocusSnapshot(data as FocusSnapshot | null);
      setFocusStatusError("");
    }
  }

  useEffect(() => {
    const userId = session?.user.id;
    if (!userId) return;
    void refreshFocusStatus(userId);
    const interval = window.setInterval(() => {
      if (!document.hidden) void refreshFocusStatus(userId);
    }, 15_000);
    return () => window.clearInterval(interval);
  }, [session?.user.id]);

  useEffect(() => {
    const userId = session?.user.id;
    if (!userId || !dashboardReady || !focusSnapshot?.device_connected) return;
    void supabase.functions.invoke("focus-sync", { body: {} })
      .then(({ error }) => {
        if (error) throw error;
        return refreshFocusStatus(userId);
      })
      .catch(() => setFocusStatusError("휴대폰에 상태 변경 신호를 보내지 못했습니다. 앱을 열어 다시 확인해 주세요."));
  }, [session?.user.id, dashboardReady, focusSnapshot?.device_connected, activeSession?.id, activeSession?.paused_at, activeSession?.lease_expires_at]);
  useEffect(() => {
    if (cameraCounterSessionRef.current !== (activeSession?.id ?? null)) {
      cameraCounterSessionRef.current = activeSession?.id ?? null;
      carriedCameraExcludedSecondsRef.current = 0;
      actualTrackingRef.current = null;
      setActualTracking(null);
    }
  }, [activeSession?.id]);
  const pendingRecoveryRequests = useMemo(
    () => studyRecoveryRequests.filter((item) => item.status === "pending").sort(compareRecoveryRequests),
    [studyRecoveryRequests],
  );
  const cameraSupport = useMemo(() => getCameraSupport(window), []);
  const cameraDiagnostic: CameraDiagnostic = useMemo(
    () =>
      getCameraDiagnostic({
        activeSession: Boolean(activeSession),
        cameraEnabled,
        cameraStatus,
        supportReason: cameraSupport.reason,
        healthReason: cameraDiagnosticReason,
        absenceSeconds: presenceState.absenceSeconds,
        timerPaused: presenceState.timerPaused,
        embeddedAndroid: isEmbeddedStudyApp(window),
      }),
    [
      activeSession,
      cameraDiagnosticReason,
      cameraEnabled,
      cameraStatus,
      cameraSupport.reason,
      presenceState.absenceSeconds,
      presenceState.timerPaused,
    ],
  );
  const activeCameraExcludedSeconds = activeSession
    ? sharedCameraView.isOwner
      ? carriedCameraExcludedSecondsRef.current + getCurrentExcludedSeconds(presenceState)
      : sharedCameraView.excludedSeconds
    : 0;
  const activeSessionStartedAtMs = activeSession ? new Date(activeSession.started_at).getTime() : null;
  const serverLeaseDeadlineMs = Date.parse(activeSession?.lease_expires_at ?? "");
  const activeSessionLeaseDeadlineMs =
    activeSession && activeSessionStartedAtMs !== null && Number.isFinite(activeSessionStartedAtMs)
      ? Number.isFinite(serverLeaseDeadlineMs) && serverLeaseDeadlineMs >= activeSessionStartedAtMs
        ? serverLeaseDeadlineMs
        : sessionLease?.sessionId === activeSession.id ? sessionLease.deadlineMs : createSessionLeaseDeadlineMs(activeSessionStartedAtMs)
      : null;
  const sessionLeaseExpired = activeSessionLeaseDeadlineMs !== null
    && isSessionLeaseExpired({ deadlineMs: activeSessionLeaseDeadlineMs, nowMs: sharedCameraView.clockMs });
  const expiredAttempt = expiredSessionAttemptRef.current;
  if (expiredAttempt && (expiredAttempt.userId !== session?.user.id || expiredAttempt.sessionId !== activeSession?.id
    || expiredAttempt.deadlineMs !== activeSessionLeaseDeadlineMs)) expiredSessionAttemptRef.current = null;
  const activeSessionClockNowMs =
    activeSessionLeaseDeadlineMs !== null
      ? getLeaseAwareActiveNowMs({ deadlineMs: activeSessionLeaseDeadlineMs, nowMs: sharedCameraView.clockMs })
      : sharedCameraView.clockMs;
  cameraRecoveryContextRef.current = { userId: session?.user.id ?? null, sessionId: activeSession?.id ?? null, enabled: cameraEnabled, paused: activeSessionPaused || Boolean(activeSession?.ended_at), deadlineMs: activeSessionLeaseDeadlineMs };
  const activeBreakSeconds = activeSession
    ? getTotalStudyBreakSeconds({
        pausedSeconds: activeSession.paused_seconds,
        pausedAt: activeSession.paused_at,
        nowMs: activeSessionClockNowMs,
      })
    : 0;
  const currentBreakSeconds = activeSessionPaused && activeSession
    ? getCurrentStudyBreakSeconds({ pausedAt: activeSession.paused_at, nowMs: sharedCameraView.clockMs })
    : 0;
  const breakReturnStorageKey = getStudyBreakReturnStorageKey({
    userId: session?.user.id,
    sessionId: activeSession?.id,
  });
  useEffect(() => {
    if (!breakReturnStorageKey) {
      setBreakReturnDeadlineMs(null);
      return;
    }

    if (!activeSessionPaused) {
      clearStudyBreakReturnDeadline(window.localStorage, breakReturnStorageKey);
      setBreakReturnDeadlineMs(null);
      return;
    }

    setBreakReturnDeadlineMs(
      readStudyBreakReturnDeadlineMs(window.localStorage, breakReturnStorageKey),
    );
  }, [activeSessionPaused, breakReturnStorageKey]);
  const activeExcludedSeconds = activeCameraExcludedSeconds + activeBreakSeconds;
  const currentSessionSeconds = activeSessionStartedAtMs === null ? 0 : getActiveStudySecondsInWindow({
    startedAtMs: activeSessionStartedAtMs, nowMs: activeSessionClockNowMs,
    windowStartMs: activeSessionStartedAtMs, windowEndMs: activeSessionClockNowMs,
    excludedSeconds: activeExcludedSeconds,
  });
  const todayDateKey = activeSession?.local_date ?? currentStudyDateKey;
  const calendarDateKey = getLocalDateKey(new Date(nowMs), timeZone);
  const continuity = useLearningContinuity(supabase, session?.user.id ?? null, todayDateKey, dashboardReady, beginDesktopSectionWrite);
  useEffect(() => { if (learningReloadRevision) continuity.refresh(); }, [learningReloadRevision, continuity.refresh]);
  const learningChoices = studyTodos.filter(todo => !todo.is_completed && todo.local_date <= calendarDateKey && (todo.local_date === calendarDateKey || continuity.data?.bookmarks.some(bookmark => bookmark.todoId === todo.id)));
  const learningChoiceId = learningSelectedId !== null ? learningSelectedId : continuity.data?.bookmarks.find(bookmark => learningChoices.some(todo => todo.id === bookmark.todoId))?.todoId ?? "";
  const learningBookmark = continuity.data?.bookmarks.find(bookmark => bookmark.todoId === learningChoiceId) ?? null;
  const studySummaryKey = JSON.stringify([session?.user.id, todayDateKey, calendarMonth, timeZone]);
  const tenMinuteCheckpointStorageKey = getTenMinuteCheckpointStorageKey({
    userId: session?.user.id,
    sessionId: activeSession?.id,
    dateKey: todayDateKey,
  });
  useEffect(() => {
    setTenMinuteCheckpointAcknowledged(
      readTenMinuteCheckpointAcknowledged(
        window.localStorage,
        tenMinuteCheckpointStorageKey,
      ),
    );
  }, [tenMinuteCheckpointStorageKey]);
  const completedSessionVersion = useMemo(
    () => studySessions
      .filter((item) => item.status === "completed")
      .map((item) => `${item.id}:${item.duration_seconds}`)
      .join("|"),
    [studySessions],
  );
  const blockingRecoveryRequests = pendingRecoveryRequests;
  const recoveryBlocksStartRef = useRef(false);
  recoveryBlocksStartRef.current = blockingRecoveryRequests.length > 0;
  const autoOpenRecoveryRequests = useMemo(() => blockingRecoveryRequests, [blockingRecoveryRequests]);
  const recoveryModalRemainingCount = recoveryModalRequest
    ? pendingRecoveryRequests.filter((request) => request.id !== recoveryModalRequest.id).length
    : 0;

  useEffect(() => {
    if (!session?.user.id) {
      setStudyPeriodSummaries(null);
      return undefined;
    }

    let cancelled = false;
    const monthRange = getMonthDateRange(calendarMonth);

    void Promise.all([
      fetchStudyPeriodSummary(supabase, todayDateKey, todayDateKey),
      fetchStudyPeriodSummary(supabase, monthRange.startDate, monthRange.endDate),
    ]).then(([today, month]) => {
      if (!cancelled) setStudyPeriodSummaries({ key: studySummaryKey, today, month });
    }).catch((error) => {
      if (!cancelled) setMessage(`\uacf5\ubd80 \uc2dc\uac04 \uc9d1\uacc4\ub97c \ubd88\ub7ec\uc624\uc9c0 \ubabb\ud588\uc2b5\ub2c8\ub2e4: ${formatError(error)}`);
    });

    return () => {
      cancelled = true;
    };
  }, [calendarMonth, completedSessionVersion, session?.user.id, todayDateKey, studySummaryKey]);

  useEffect(() => {
    if (!session?.user.id || recoveryModalRequest || visibleStudyRecap || autoOpenRecoveryRequests.length === 0) {
      return;
    }

    const nextRequest = autoOpenRecoveryRequests.find(
      (request) => !recoveryModalDismissedIdsRef.current.has(request.id),
    );
    if (nextRequest) {
      openRecoveryRoutineModal(nextRequest, { auto: true });
    }
  }, [session?.user.id, autoOpenRecoveryRequests, recoveryModalRequest?.id, visibleStudyRecap]);

  useEffect(() => {
    if (!session?.user.id || !activeSession || sessionLeaseExpired || blockingRecoveryRequests.length === 0 || busy) {
      return;
    }

    if (recoveryAutoEndInFlightRef.current) {
      return;
    }

    recoveryAutoEndInFlightRef.current = true;
    const nextRequest = blockingRecoveryRequests[0];
    openRecoveryRoutineModal(nextRequest, { auto: true });
    void endTimer({
      successMessage: "회복 루틴이 필요해 진행 중인 세션을 자동 종료했습니다. 회복 루틴을 제출한 뒤 다시 시작하세요.",
    }).finally(() => {
      recoveryAutoEndInFlightRef.current = false;
    });
  }, [activeSession?.id, blockingRecoveryRequests, busy, session?.user.id, sessionLeaseExpired]);

  useEffect(() => {
    if (
      !shouldResumeStartAfterRecoveryUnlock({
        resumeRequested: Boolean(resumeStartAfterRecoveryUnlock),
        blockingRecoveryCount: blockingRecoveryRequests.length,
        recoveryModalOpen: Boolean(recoveryModalRequest),
        activeSession: Boolean(activeSession),
        busy: busy || !dashboardReady,
      })
    ) {
      return;
    }

    setResumeStartAfterRecoveryUnlock(null);
    const intent = learningStartIntentRef.current;
    const useSuggestion = resumeStartAfterRecoveryUnlock !== "without-suggestion";
    const focusId = useSuggestion && intent && intent.userId === session?.user.id ? intent.todoId : undefined;
    void startTimer(false, focusId ? [focusId] : undefined, undefined, focusId, { useSuggestion });
  }, [
    activeSession?.id,
    blockingRecoveryRequests.length,
    busy,
    recoveryModalRequest?.id,
    dashboardReady,
    resumeStartAfterRecoveryUnlock,
  ]);

  const todayCompletedSeconds = (studyPeriodSummaries?.key === studySummaryKey ? studyPeriodSummaries.today.completedSeconds : null)
    ?? studySessions
      .filter((item) => item.local_date === todayDateKey && item.status === "completed")
      .reduce((sum, item) => sum + item.duration_seconds, 0);
  const activeTodaySeconds = activeSession
    ? getActiveStudySecondsForDate({
        startedAtMs: activeSessionStartedAtMs,
        nowMs: activeSessionClockNowMs,
      dateKey: todayDateKey,
      timeZone,
      excludedSeconds: activeExcludedSeconds,
      localDate: activeSession.local_date,
      })
    : 0;
  const todaySeconds = todayCompletedSeconds + activeTodaySeconds;
  const tenMinuteCheckpoint = getTenMinuteCheckpointState({
    completedTodaySeconds: todayCompletedSeconds,
    activeTodaySeconds,
    hasActiveSession: Boolean(activeSession),
    activeSessionPaused,
    acknowledged: tenMinuteCheckpointAcknowledged,
  });
  const monthCompletedSeconds = (studyPeriodSummaries?.key === studySummaryKey ? studyPeriodSummaries.month.completedSeconds : null)
    ?? studySessions
      .filter((item) => item.local_date.startsWith(calendarMonth) && item.status === "completed")
      .reduce((sum, item) => sum + item.duration_seconds, 0);
  const activeMonthSeconds = activeSession
    ? getActiveStudySecondsForMonth({
        startedAtMs: activeSessionStartedAtMs,
        nowMs: activeSessionClockNowMs,
      monthKey: calendarMonth,
      timeZone,
      excludedSeconds: activeExcludedSeconds,
      localDate: activeSession.local_date,
      })
    : 0;
  const monthSeconds = monthCompletedSeconds + activeMonthSeconds;
  const sessionLeaseRemainingSeconds =
    activeSessionLeaseDeadlineMs !== null
      ? getSessionLeaseRemainingSeconds({ deadlineMs: activeSessionLeaseDeadlineMs, nowMs: sharedCameraView.clockMs })
      : 0;
  const todayGoalSeconds = getDailyAttendanceGoalSeconds(todayDateKey);
  const todayGoalLabel = formatAttendanceGoalHours(todayGoalSeconds);
  const effectiveReminderTime = getEffectiveReminderTime(todayDateKey, profile?.reminder_time ?? reminderTime);
  const todayAttendanceRuleLabel = getAttendanceRuleLabel(todayDateKey, profile?.reminder_time ?? reminderTime);
  const todayProgress = Math.min(100, Math.round((todaySeconds / todayGoalSeconds) * 100));
  const todayTodos = useMemo(
    () => studyTodos.filter((todo) => todo.local_date === todayDateKey || todo.local_date === calendarDateKey),
    [studyTodos, todayDateKey, calendarDateKey],
  );
  const selectedPlannerTodos = useMemo(
    () => studyTodos.filter((todo) => todo.local_date === selectedTodoDate),
    [studyTodos, selectedTodoDate],
  );
  const plannerDateLabel = getPlannerDateLabel(selectedTodoDate, calendarDateKey);
  const dailyPlanner = useMemo(
    () => buildDailyPlannerSegments(selectedPlannerTodos, selectedTodoDate),
    [selectedPlannerTodos, selectedTodoDate],
  );
  const selectedPlannerSegment = useMemo(
    () =>
      dailyPlanner.segments.find((segment) => segment.id === selectedPlannerTodoId) ??
      dailyPlanner.segments[0] ??
      null,
    [dailyPlanner.segments, selectedPlannerTodoId],
  );
  const renderedTodaySectionOrder = sectionOrderEditing ? draftTodaySectionOrder : todaySectionOrder;
  const incompleteTodayTodos = useMemo(
    () => [...new Set([todayDateKey, calendarDateKey])].flatMap(dateKey => getIncompleteTodayTodos(studyTodos, dateKey)),
    [studyTodos, todayDateKey, calendarDateKey],
  );
  const completedTodayTodoCount = useMemo(
    () => todayTodos.filter((todo) => todo.is_completed).length,
    [todayTodos],
  );
  const dailyHabitState = useMemo(
    () =>
      getDailyHabitState({
        studySeconds: todaySeconds,
        goalSeconds: todayGoalSeconds,
        completedTodoCount: completedTodayTodoCount,
      }),
    [completedTodayTodoCount, todayGoalSeconds, todaySeconds],
  );
  const weeklyHabitTodayMinute = Math.floor(todaySeconds / 60);
  const weeklyHabitRhythm = useMemo(
    () => getWeeklyHabitRhythm({
      todayDateKey,
      timeZone,
      sessions: studySessions,
      todos: studyTodos,
      todayStudySeconds: weeklyHabitTodayMinute * 60,
    }),
    [studySessions, studyTodos, timeZone, todayDateKey, weeklyHabitTodayMinute],
  );
  const pendingReflectionSessions = useMemo(
    () => reflectionHistoryLoaded
      ? getPendingReflectionSessions({
          todayDateKey,
          sessions: studySessions,
          reflections: studySessionReflections,
        })
      : [],
    [reflectionHistoryLoaded, studySessionReflections, studySessions, todayDateKey],
  );
  const reflectionInboxSession = useMemo(
    () => pendingReflectionSessions.find((item) => item.id === reflectionInboxSessionId) ?? null,
    [pendingReflectionSessions, reflectionInboxSessionId],
  );
  const latestNextAction = useMemo(
    () => getLatestNextAction(latestStudySessionReflection),
    [latestStudySessionReflection],
  );
  const studyStartAction = getStudyStartAction({
    latestNextAction,
    primaryActionLabel: weeklyHabitRhythm.primaryActionLabel,
    fallbackTodoTitle: incompleteTodayTodos[0]?.title,
  });
  function requestScenicStudyEntry() {
    const userId = session?.user.id;
    const route = scenicRouteRef.current;
    if (userId && route.section === "today" && route.domain === "focus") {
      scenicStartIntentRef.current = { userId, revision: route.revision };
    }
  }

  function requestAdaptiveStudyStart() {
    requestStudyStartWithRecap("primary");
  }

  function continueStudyStart(source: StudyStartSource) {
    if (source === "reminder") {
      void startTimer();
      return;
    }
    requestScenicStudyEntry();
    if (source === "picker" || source === "scenic") {
      learningStartIntentRef.current = null;
      if (source === "picker") openSessionTodoSelection(false);
      else {
        sessionTodoSuggestionRef.current = null;
        void startTimer(false, undefined, undefined, undefined, { useSuggestion: false, directDesktopCamera: true });
      }
      return;
    }
    if (continuity.supported) {
      if (learningBookmark && learningBookmark.localDate < calendarDateKey) { setLearningError(""); setLearningPrepare(learningBookmark); return; }
      const choice = learningChoices.find(todo => todo.id === learningChoiceId && todo.local_date === calendarDateKey);
      if (choice && session) learningStartIntentRef.current = { userId: session.user.id, todoId: choice.id };
      else learningStartIntentRef.current = null;
      void startTimer(false, choice ? [choice.id] : undefined, undefined, choice?.id, { directDesktopCamera: true });
      return;
    }
    void startTimer(false, undefined, studyStartAction.suggestedTodoTitle, undefined, { directDesktopCamera: true });
  }

  function requestStudyStartWithRecap(source: StudyStartSource) {
    const userId = session?.user.id;
    if (visibleStudyRecap || busy || activeSession || !userId || currentUserIdRef.current !== userId
      || (isDesktopStudyApp(window) && cameraSessionStartingRef.current)) return;
    if (!dashboardReady) {
      if (source !== "picker") continueStudyStart(source);
      return;
    }
    if (!dashboardLoading && !dashboardError) {
      const storageKey = `study-room:period-recap:${userId}`;
      const seen = { ...studyRecapSeen.current.get(userId) };
      try {
        const stored = JSON.parse(window.localStorage.getItem(storageKey) ?? "null");
        for (const mode of ["week", "month"] as const) {
          if (typeof stored?.[mode] === "string") seen[mode] = stored[mode];
        }
      } catch { /* The recap remains optional when storage is unavailable. */ }
      const clickAt = Date.now();
      let recaps: StudyPeriodRecap[] = [];
      try {
        recaps = getStudyPeriodRecaps({ nowMs: clickAt, timeZone, sessions: studySessions, attendanceDays, todos: studyTodos, seen });
      } catch { /* An unavailable summary must not block the existing study-start flow. */ }
      if (recaps.length) {
        for (const recap of recaps) seen[recap.mode] = recap.periodStart;
        studyRecapSeen.current.set(userId, seen);
        try { window.localStorage.setItem(storageKey, JSON.stringify(seen)); } catch { /* In-memory fallback. */ }
        setNowMs(clickAt);
        setStudyRecap({ userId, date: getStudyDateKey(new Date(clickAt), timeZone), timeZone, revision: scenicRouteRef.current.revision, source, recaps });
        return;
      }
    }
    continueStudyStart(source);
  }
  const activeSessionTodos = useMemo(
    () =>
      getSessionLinkedTodos({
        activeSessionId: activeSession?.id,
        links: studySessionTodoLinks,
        todos: actualTracking && actualTracking.session_id === activeSession?.id
          ? [...actualTracking.todos, ...studyTodos.filter(todo => !actualTracking.todos.some(linked => linked.id === todo.id))]
          : studyTodos,
      }),
    [activeSession?.id, studySessionTodoLinks, studyTodos, actualTracking],
  );
  const endSessionCompletionCandidates = useMemo(
    () => getEndSessionCompletionCandidates({ activeSessionTodos, todayTodos }),
    [activeSessionTodos, todayTodos],
  );
  const selectedDateTodos = selectedPlannerTodos;
  const editingTodo = useMemo(
    () => studyTodos.find((todo) => todo.id === editingTodoId) ?? null,
    [studyTodos, editingTodoId],
  );
  const reminderTodos = useMemo(
    () => (reminderPopup ? studyTodos.filter((todo) => todo.local_date === reminderPopup.dateKey) : []),
    [studyTodos, reminderPopup?.dateKey],
  );
  const selectedPlannerTodoStats = useMemo(() => calculateTodoStats(selectedPlannerTodos), [selectedPlannerTodos]);
  const visibleTodoModalItems = useMemo(() => selectedDateTodos, [selectedDateTodos]);
  const selectedTodoStats = useMemo(() => calculateTodoStats(visibleTodoModalItems), [visibleTodoModalItems]);
  const todoCountsByDate = useMemo(() => {
    const counts = new Map<string, number>();
    studyTodos.forEach((todo) => counts.set(todo.local_date, (counts.get(todo.local_date) ?? 0) + 1));
    return counts;
  }, [studyTodos]);
  const completedTodoHistory = useMemo(() => getCompletedTodoHistory(studyTodos), [studyTodos]);
  const todoHistoryStats = useMemo(
    () => calculateTodoHistoryStats(studyTodos, calendarMonth),
    [studyTodos, calendarMonth],
  );
  const recoveryWeeklySummary = useMemo(
    () => summarizeRecoveryRequests(studyRecoveryRequests, todayDateKey),
    [studyRecoveryRequests, todayDateKey],
  );
  const sortedRecoveryRequests = useMemo(
    () => [...studyRecoveryRequests].sort((left, right) => {
      const dateOrder = right.local_date.localeCompare(left.local_date);
      if (dateOrder !== 0) return dateOrder;
      return right.created_at.localeCompare(left.created_at);
    }),
    [studyRecoveryRequests],
  );
  const recoveryHistoryPageData = useMemo(
    () => paginateRecoveryHistory(sortedRecoveryRequests, recoveryHistoryPage),
    [sortedRecoveryRequests, recoveryHistoryPage],
  );
  const sortedGoals = useMemo(() => sortStudyGoals(studyGoals), [studyGoals]);
  const goalTitleById = useMemo(
    () => new Map(studyGoals.map((goal) => [goal.id, goal.title])),
    [studyGoals],
  );
  const activeGoal = useMemo(() => getActiveStudyGoal(sortedGoals), [sortedGoals]);
  const activeGoalTodos = useMemo(
    () => (activeGoal ? getGoalLinkedTodos(activeGoal.id, studyTodos) : []),
    [activeGoal?.id, studyTodos],
  );
  const activeGoalProgress = activeGoal
    ? calculateGoalProgress({
        goal: { ...activeGoal, target_study_seconds: 0 },
        linkedTodos: activeGoalTodos,
        studiedSeconds: 0,
      })
    : null;
  const todoHistoryPageData = useMemo(
    () => paginateTodoHistory(completedTodoHistory, todoHistoryPage, DEFAULT_TODO_HISTORY_PAGE_SIZE),
    [completedTodoHistory, todoHistoryPage],
  );
  const streak = useMemo(() => calculateStreak(attendanceDays), [attendanceDays]);
  const notificationDiagnostics = useMemo(
    () =>
      buildNotificationDiagnostics({
        webPushStatus,
        slackStatus,
        deliveries: notificationDeliveries,
      }),
    [webPushStatus, slackStatus, notificationDeliveries],
  );


  useEffect(() => {
    if (todoHistoryPage !== todoHistoryPageData.currentPage) {
      setTodoHistoryPage(todoHistoryPageData.currentPage);
    }
  }, [todoHistoryPage, todoHistoryPageData.currentPage]);

  useEffect(() => {
    if (!session?.user.id || !activeSession || activeSessionStartedAtMs === null || !Number.isFinite(activeSessionStartedAtMs)) {
      setSessionLease(null);
      return;
    }

    const storageKey = getSessionLeaseStorageKey({
      userId: session.user.id,
      sessionId: activeSession.id,
    });
    const serverDeadlineMs = activeSession.lease_expires_at ? Date.parse(activeSession.lease_expires_at) : Number.NaN;
    const deadlineMs = Number.isFinite(serverDeadlineMs) && serverDeadlineMs >= activeSessionStartedAtMs
      ? Math.floor(serverDeadlineMs)
      : getStoredSessionLeaseDeadlineMs({
          rawValue: window.localStorage.getItem(storageKey),
          startedAtMs: activeSessionStartedAtMs,
        });

    window.localStorage.setItem(storageKey, String(deadlineMs));
    setSessionLease((current) =>
      current?.sessionId === activeSession.id && current.deadlineMs === deadlineMs
        ? current
        : { sessionId: activeSession.id, deadlineMs },
    );
  }, [activeSession?.id, activeSession?.started_at, activeSession?.lease_expires_at, activeSessionStartedAtMs, session?.user.id]);
  useEffect(() => {
    const owner = session?.user.id;
    if (!owner || !dashboardReady) return;
    const sync = createStudyDeviceSync({
      client: supabase, userId: owner, clientId: studyClientId, host: window,
      request: (run, signal) => runBoundedRequest(run, { signal }),
      canRefresh: () => currentUserIdRef.current === owner && !actualIntentRef.current && !sessionStartRequestRef.current,
      readRevision: () => actualStateRevisionRef.current,
      onSnapshot: snapshot => {
        if (currentUserIdRef.current !== owner) return;
        sharedStudySnapshotRef.current = snapshot;
        setSharedStudySnapshot(snapshot);
        setSharedStudyError("");
        if (actualIntentRef.current || sessionStartRequestRef.current) return;
        if (snapshot.tracking) {
          if (snapshot.active_session) hydrateActualTracking(snapshot.tracking as ActualTracking);
          setStudyTodos(current => sortTodos([...snapshot.tracking!.todos, ...current.filter(todo => !snapshot.tracking!.todos.some((linked: ActualTracking['todos'][number]) => linked.id === todo.id))]));
        }
        setStudySessions(current => [
          ...(snapshot.session ? [snapshot.session as StudySession] : []),
          ...current.filter(item => item.id !== snapshot.session?.id && (item.status !== "active" || item.id === snapshot.active_session?.id)),
        ]);
      },
      onError: () => { if (currentUserIdRef.current === owner) setSharedStudyError("공부 상태 연결을 확인하지 못했어요. 마지막 확인 상태를 표시합니다."); },
    });
    studyDeviceSyncRef.current = sync;
    sync.start();
    return () => {
      sync.dispose();
      if (studyDeviceSyncRef.current === sync) studyDeviceSyncRef.current = null;
      sharedStudySnapshotRef.current = null;
      setSharedStudySnapshot(null);
    };
  }, [session?.user.id, dashboardReady, studyClientId]);

  useEffect(() => {
    if (!activeSession || activeSessionPaused || !sharedStudySnapshot?.camera || !cameraEnabled) return;
    if (sharedStudySnapshot.camera.session_id === activeSession.id && sharedStudySnapshot.camera.owner_client_id !== studyClientId) {
      stopCameraMonitoring({ preserveExcludedSeconds: true });
      forgetCameraMonitoringIntent();
      setCameraSetupPrompt(null);
    }
  }, [activeSession?.id, activeSessionPaused, sharedStudySnapshot?.camera?.generation, sharedStudySnapshot?.camera?.owner_client_id, cameraEnabled]);

  useEffect(() => {
    if (!activeSession || activeSessionPaused || !sharedCameraView.isOwner || !session?.user.id) return;
    const publish = () => { if (document.visibilityState === "visible") void publishCameraState(); };
    publish();
    const interval = window.setInterval(publish, 10000);
    return () => window.clearInterval(interval);
  }, [activeSession?.id, activeSessionPaused, sharedCameraView.isOwner, sharedCameraView.generation, cameraEnabled, cameraStatus]);


  useEffect(() => {
    if (!activeSession || !session?.user.id || !sessionLeaseExpired || activeSessionLeaseDeadlineMs === null
      || !sharedCameraView.isOwner || busy || actualTrackingRef.current?.session_id !== activeSession.id
      || actualIntentRef.current || sessionLeaseExtensionInFlightRef.current) return;

    const work = expiredSessionAttemptRef.current ??= {
      userId: session.user.id, sessionId: activeSession.id, deadlineMs: activeSessionLeaseDeadlineMs,
      attempts: 0, retryAtMs: 0, inFlight: false, acknowledged: false,
    };
    if (work.inFlight || work.acknowledged || work.attempts > expiredSessionRetryDelaysMs.length || Date.now() < work.retryAtMs) return;

    work.attempts++;
    work.inFlight = true;
    const isCurrent = () => expiredSessionAttemptRef.current === work && currentUserIdRef.current === work.userId;
    void (async () => {
      try {
        // The retry delay exceeds the snapshot request timeout, so a shared
        // read on a retry cannot predate the preceding uncertain write response.
        const snapshot = await studyDeviceSyncRef.current?.refresh();
        if (!isCurrent() || !snapshot || snapshot !== sharedStudySnapshotRef.current) return;
        const row = snapshot.active_session;
        if (!row || row.id !== work.sessionId || row.status !== "active" || row.ended_at || !getSharedCameraView(snapshot, studyClientId).isOwner
          || readDeviceStudyRef.current().operationPending || sessionLeaseExtensionInFlightRef.current) return;
        const deadlineMs = Date.parse(row.lease_expires_at ?? "");
        if (deadlineMs !== work.deadlineMs || !(Date.parse(snapshot.server_now) >= deadlineMs)) return;
        work.acknowledged = await endTimer({
          expiredLease: true,
          excludedSeconds: getActiveCameraExcludedSeconds(),
          successMessage: "세션 유지 시간이 만료되어 자동 종료되었습니다.",
        });
      } finally {
        work.retryAtMs = Date.now() + (expiredSessionRetryDelaysMs[work.attempts - 1] ?? 0);
        work.inFlight = false;
      }
    })();
  }, [
    activeSession?.id,
    activeSessionLeaseDeadlineMs,
    sessionLeaseExpired,
    busy,
    nowMs,
    session?.user.id,
    activeSession?.paused_at,
    sharedCameraView.isOwner,
  ]);

  useEffect(() => {
    if (!session?.user.id || !activeSession || sessionLeaseExpired || activeSessionPaused || !sharedCameraView.canPublish) {
      sessionActivityAutoEndInFlightRef.current = false;
      return;
    }

    if (busy) {
      return;
    }

    const lastActivityMs = getStoredStudySessionActivityMs(activeSession.id);
    if (!shouldEndStudySessionForInactivity({ lastActivityMs, nowMs })) {
      return;
    }

    if (sessionActivityAutoEndInFlightRef.current) {
      return;
    }

    sessionActivityAutoEndInFlightRef.current = true;
    const excludedSeconds =
      getActiveCameraExcludedSeconds() +
      getStudySessionActivityExcludedSeconds({ lastActivityMs, nowMs });

    void endTimer({
      excludedSeconds,
      successMessage: "\uBE0C\uB77C\uC6B0\uC800\uAC00 \uB2EB\uD600 \uC788\uB358 \uC2DC\uAC04\uC740 \uACF5\uBD80 \uC2DC\uAC04\uC5D0\uC11C \uC81C\uC678\uD558\uACE0 \uC138\uC158\uC744 \uC885\uB8CC\uD588\uC2B5\uB2C8\uB2E4.",
    }).finally(() => {
      sessionActivityAutoEndInFlightRef.current = false;
    });
  }, [activeSession?.id, activeSession?.paused_at, busy, nowMs, session?.user.id, sessionLeaseExpired, sharedCameraView.canPublish]);

  useEffect(() => {
    if (!session?.user.id || !activeSession || !sharedCameraView.isOwner) {
      sessionActivityAutoEndInFlightRef.current = false;
      return;
    }

    if (sessionActivityAutoEndInFlightRef.current) {
      return;
    }

    if (getStoredStudySessionActivityMs(activeSession.id) === null) {
      persistStudySessionActivity(activeSession.id);
    }

    const persistCurrentActivity = () => {
      const currentNowMs = Date.now();
      const lastActivityMs = getStoredStudySessionActivityMs(activeSession.id);
      if (shouldEndStudySessionForInactivity({ lastActivityMs, nowMs: currentNowMs })) {
        return;
      }

      persistStudySessionActivity(activeSession.id, currentNowMs);
    };

    const persistVisibleActivity = () => {
      if (document.visibilityState === "visible") {
        persistStudySessionActivity(activeSession.id);
      }
    };

    const intervalId = window.setInterval(persistCurrentActivity, STUDY_SESSION_ACTIVITY_HEARTBEAT_MS);
    window.addEventListener("pagehide", persistCurrentActivity);
    window.addEventListener("beforeunload", persistCurrentActivity);
    document.addEventListener("visibilitychange", persistVisibleActivity);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("pagehide", persistCurrentActivity);
      window.removeEventListener("beforeunload", persistCurrentActivity);
      document.removeEventListener("visibilitychange", persistVisibleActivity);
    };
  }, [activeSession?.id, session?.user.id, sharedCameraView.isOwner]);

  const studyStartDialogOpen = Boolean(visibleStudyRecap || cameraSetupPrompt || learningPrepare || recoveryModalRequest || sessionTodoStartRequest || actualIntent);
  useEffect(() => {
    if (!session?.user.id || !profile || studyStartDialogOpen || busy) return;

    const configuredReminderTime = getEffectiveReminderTime(todayDateKey, profile.reminder_time ?? reminderTime);
    const popupKey = `study-room-reminder-popup:${session.user.id}:${todayDateKey}:${configuredReminderTime}`;
    const hasPopupRecord = Boolean(window.localStorage.getItem(popupKey));
    const shouldShowPopup = shouldShowStudyReminderPopup({
      nowMs,
      reminderTime: configuredReminderTime,
      todayDateKey,
      attendanceDays,
      activeSession,
      hasPopupRecord,
      timeZone,
    });

    if (!shouldShowPopup) return;

    window.localStorage.setItem(popupKey, new Date(nowMs).toISOString());
    setReminderPopup({ dateKey: todayDateKey, reminderTime: configuredReminderTime });
  }, [activeSession, attendanceDays, profile, reminderTime, nowMs, session?.user.id, timeZone, todayDateKey, studyStartDialogOpen, busy]);
  const attendanceCalendarDays = useMemo(
    () => buildAttendanceCalendar(calendarMonth, attendanceDays),
    [attendanceDays, calendarMonth],
  );
  const planCopyCalendarDays = useMemo(
    () => buildAttendanceCalendar(planCopyMonth, attendanceDays),
    [attendanceDays, planCopyMonth],
  );
  const attendanceRecordDate = !showingAttendanceRecord ? null
    : selectedAttendanceDate?.startsWith(calendarMonth) ? selectedAttendanceDate
    : currentStudyDateKey.startsWith(calendarMonth) ? currentStudyDateKey : null;
  const attendanceRecordDay = attendanceDays.find(day => day.local_date === attendanceRecordDate);
  const attendanceStartLabel = useMemo(
    () => getAttendanceStartLabel(attendanceRecordDay, studySessions, nowMs),
    [attendanceRecordDay, studySessions, nowMs],
  );
  const attendanceRecordCompletedSeconds = useMemo(
    () => attendanceRecordDate ? allocateCompletedStudySecondsByDate({ sessions: studySessions, dateKeys: [attendanceRecordDate], timeZone })[attendanceRecordDate] : 0,
    [attendanceRecordDate, studySessions, timeZone],
  );
  const attendanceRecordSeconds = attendanceRecordCompletedSeconds + (activeSession && attendanceRecordDate === activeSession.local_date
      ? getActiveStudySecondsForDate({ startedAtMs: activeSessionStartedAtMs, nowMs: activeSessionClockNowMs,
          dateKey: attendanceRecordDate, timeZone, excludedSeconds: activeExcludedSeconds, localDate: activeSession.local_date })
      : 0);
  const attendanceRecordGoal = attendanceRecordDate ? getDailyAttendanceGoalSeconds(attendanceRecordDate) : 0;
  const attendanceRecordGoalStatus = attendanceRecordSeconds >= attendanceRecordGoal ? "달성"
    : attendanceRecordDate && attendanceRecordDate < currentStudyDateKey && attendanceRecordDate !== activeSession?.local_date ? "미달" : "진행 중";
  const resendSeconds = Math.max(0, Math.ceil((resendAvailableAt - nowMs) / 1000));

  useEffect(() => {
    const activeSessionId = activeSession?.id;
    const accessToken = session?.access_token;
    const userId = session?.user.id;
    if (!activeSessionId || activeSessionPaused || !accessToken || !isSupabaseConfigured) {
      return;
    }

    let exitRequestSent = false;
    const sendExitRequest = (eventType: string) => {
      if (!shouldEndStudySessionForPageEvent({ type: eventType, visibilityState: document.visibilityState })) {
        return;
      }

      if (exitRequestSent) {
        return;
      }

      exitRequestSent = requestEndStudySessionOnExit({
        supabaseUrl,
        anonKey: supabaseAnonKey,
        accessToken,
        sessionId: activeSessionId,
        excludedSeconds: getActiveCameraExcludedSeconds(),
        fetch: window.fetch.bind(window),
      });
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && exitRequestSent && userId) {
        void loadDashboard(userId);
      }
    };

    const handlePageHide = () => sendExitRequest("pagehide");
    const handleBeforeUnload = () => sendExitRequest("beforeunload");
    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("beforeunload", handleBeforeUnload);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [activeSession?.id, activeSession?.paused_at, session?.access_token, session?.user.id]);

  useEffect(() => {
    if (
      !activeSession
      && (cameraEnabled || cameraStatus === "starting")
      && !cameraSessionStartingRef.current
    ) {
      stopCameraMonitoring({ recordEvent: true });
    }
    if (!activeSession) {
      cameraAutoRestoreAttemptedRef.current = false;
    }
  }, [activeSession?.id, cameraEnabled, cameraStatus]);

  useEffect(() => {
    // A newly observed remote pause closes video; an existing pause may be in explicit resume preparation.
    if (activeSessionPaused) {
      if (cameraEnabled) stopCameraMonitoring({ preserveExcludedSeconds: true });
      cameraAutoRestoreAttemptedRef.current = false;
    }
  }, [activeSession?.id, activeSession?.paused_at]);

  useEffect(() => {
    if (!activeSession || activeSessionPaused || !session?.user.id || cameraEnabled || cameraStatus === "starting") {
      return;
    }
    if (!sharedStudySnapshot || (sharedStudySnapshot.camera && !sharedCameraView.isOwner)) return;

    if (cameraAutoRestoreAttemptedRef.current) {
      return;
    }

    const intent = parseCameraMonitoringIntent(
      window.localStorage.getItem(cameraMonitoringIntentKey(session.user.id)),
    );
    if (
      shouldRestoreCameraMonitoring({
        intent,
        userId: session.user.id,
        activeSessionId: activeSession.id,
        nowMs: Date.now(),
      })
    ) {
      cameraAutoRestoreAttemptedRef.current = true;
      setCameraMessage("새로고침 전 카메라 감시를 다시 연결하고 있습니다.");
      void startCameraMonitoring(isDesktopStudyApp(window) ? { automatic: true } : undefined).then((restored) => {
        if (!restored) {
          if (!isDesktopStudyApp(window)) cameraAutoRestoreAttemptedRef.current = false;
          setCameraSetupPrompt({ mode: "resume" });
        }
      });
    }
  }, [activeSession?.id, activeSession?.paused_at, session?.user.id, cameraEnabled, cameraStatus, sharedCameraView.isOwner, sharedCameraView.fresh, sharedStudySnapshot?.server_now]);

  useEffect(() => {
    if (!activeSession || activeSessionPaused || !sharedCameraView.canPublish || cameraEnabled || cameraStatus === "starting" || cameraAutoRestoreAttemptedRef.current) {
      return;
    }

    setCameraSetupPrompt({ mode: "resume" });
    setCameraMessage("공부 세션 중에는 카메라 감시가 필요합니다.");
    void sendCameraRequiredWarning();
  }, [activeSession?.id, activeSession?.paused_at, cameraEnabled, cameraStatus, session?.access_token, sharedCameraView.canPublish]);

  useEffect(() => {
    if (!cameraEnabled || !activeSession || activeSessionPaused || !session || !sharedCameraView.isOwner) {
      return;
    }

    let cancelled = false;
    const checkPresence = async () => {
      if (cancelled || document.visibilityState !== "visible" || cameraRecoveryInFlightRef.current || !videoRef.current) {
        return;
      }

      const streamHealth = getCameraStreamHealth(cameraStreamRef.current);
      if (!streamHealth.ok) {
        setCameraDiagnosticReason(streamHealth.reason);
        await handleCameraFrameHealthIssue(streamHealth.reason);
        return;
      }
      if (!presenceDetectorRef.current) return;

      const video = videoRef.current;
      const frameHealth = getCameraFrameHealth({
        readyState: video.readyState,
        videoWidth: video.videoWidth,
        videoHeight: video.videoHeight,
        pixels: readCameraFramePixels(video),
      });
      if (!frameHealth.ok) {
        setCameraDiagnosticReason(frameHealth.reason);
        await handleCameraFrameHealthIssue(frameHealth.reason);
        return;
      }

      try {
        cameraFrameRecoveryStateRef.current = createCameraFrameRecoveryState();
        const presenceDetected = presenceDetectorRef.current.detect(video, performance.now());
        setCameraDiagnosticReason("visible-frame");
        const nextState = updatePresenceState(presenceStateRef.current, {
          presenceDetected,
          nowMs: Date.now(),
        });
        presenceStateRef.current = nextState;
        setPresenceState(nextState);
        void publishCameraState(presenceDetected ? "watching" : "absent");
        setCameraStatus(nextState.timerPaused ? "warning" : "watching");
        setCameraMessage(
          presenceDetected
            ? "카메라 감시 중"
            : "상반신이 보이지 않습니다. 머리와 양어깨가 카메라에 나오도록 화면을 조정하세요.",
        );

        if (nextState.warningDue && !warningInFlightRef.current) {
          await sendAbsenceWarning(nextState);
        }
      } catch (error) {
        setCameraStatus("error");
        setCameraMessage(formatNotificationError(error));
      }
    };

    const intervalId = window.setInterval(() => {
      void checkPresence();
    }, 5000);
    void checkPresence();
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") void checkPresence();
      else {
        preserveCurrentCameraExcludedSeconds();
        resetPresenceState();
        if (cameraRecoveryInFlightRef.current) {
          cameraStartAttemptRef.current += 1;
          cameraRecoveryInFlightRef.current = false;
          cleanupCameraResources();
        }
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("focus", checkPresence);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("focus", checkPresence);
    };
  }, [cameraEnabled, activeSession?.id, activeSession?.paused_at, session?.access_token, sharedCameraView.isOwner, sharedCameraView.generation]);

  useEffect(() => {
    return () => {
      cameraStartAttemptRef.current += 1;
      cameraRecoveryContextRef.current.enabled = false;
      cameraRecoveryInFlightRef.current = false;
      cleanupCameraResources();
    };
  }, []);

  async function requestCode() {
    const nextEmail = email.trim();
    if (!nextEmail) {
      setMessage("이메일을 입력하세요.");
      return;
    }
    if (resendSeconds > 0) {
      setMessage(`${formatRetryWait(resendAvailableAt - nowMs)} 후에 다시 코드를 요청할 수 있습니다.`);
      return;
    }

    setDesktopProviderStartedAt(null);
    setBusy(true);
    const { error } = isDesktopStudyApp(window)
      ? await desktopRequest(window, "sendCode", { email: nextEmail }).then(() => ({ error: null }), error => ({ error }))
      : await supabase.auth.signInWithOtp({
      email: nextEmail,
      options: { shouldCreateUser: true },
    });
    setBusy(false);

    if (error) {
      if (isRateLimitError(error.message)) {
        updateResendAvailableAt(Date.now() + getAuthRetryCooldownMs(error.message));
      }
      setMessage(formatAuthError(error.message));
      return;
    }

    setCodeSent(true);
    updateResendAvailableAt(Date.now() + OTP_RETRY_COOLDOWN_MS);
    setMessage(`이메일로 받은 ${emailOtpLength}자리 코드를 입력하세요.`);
  }

  function updateResendAvailableAt(value: number) {
    setResendAvailableAt(value);
    window.localStorage.setItem(resendCooldownKey, String(value));
  }

  async function finishOAuthCallback() {
    const providerError = getAuthErrorFromUrl(window.location.href);
    const code = getAuthCodeFromUrl(window.location.href);
    const implicitSession = getImplicitOAuthSessionFromUrl(window.location.href);

    window.history.replaceState({}, document.title, window.location.origin + "/");

    if (providerError) {
      setMessage(formatAuthError(providerError));
      return;
    }

    if (implicitSession) {
      setBusy(true);
      const { data, error } = await supabase.auth.setSession(implicitSession);
      setBusy(false);

      if (error) {
        setMessage(formatAuthError(error.message));
        return;
      }

      setCodeSent(false);
      setOtp("");
      setSession(data.session);
      setMessage("로그인되었습니다.");
      return;
    }

    if (!code) {
      return;
    }

    setBusy(true);
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    setBusy(false);

    if (error) {
      setMessage(formatAuthError(error.message));
      return;
    }

    setCodeSent(false);
    setOtp("");
    setSession(data.session);
    setMessage("로그인되었습니다.");
  }

  async function signInWithGoogle() {
    if (busy || googleOpeningRef.current || (desktopProviderStartedAt !== null && Date.now() - desktopProviderStartedAt < GOOGLE_HANDOFF_GUARD_MS)) return;
    if (!googleAuthEnabled) {
      setMessage(
        "Google 로그인을 사용하려면 Supabase Auth에서 Google Provider를 켜고 Client ID/Secret을 등록한 뒤 VITE_GOOGLE_AUTH_ENABLED=true로 바꿔야 합니다.",
      );
      return;
    }

    googleOpeningRef.current = true;
    setDesktopProviderStartedAt(null);
    setBusy(true);
    try {
      if (isDesktopStudyApp(window)) {
        await desktopRequest(window, "signInProvider", { provider: GOOGLE_PROVIDER });
        setMessage("");
        setDesktopProviderStartedAt(Date.now());
      } else {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: GOOGLE_PROVIDER,
          options: { redirectTo: getAuthRedirectTo(window.location.origin) },
        });
        if (error) throw error;
      }
    } catch (error) {
      setMessage(formatAuthError(error instanceof Error ? error.message : "AUTH_FAILED"));
    } finally {
      googleOpeningRef.current = false;
      setBusy(false);
    }
  }

  async function syncSignedInUser(nextSession: Session) {
    const identity = buildIdentityPayload(nextSession.user) as IdentityPayload;
    const profilePayload: {
      user_id: string;
      email: string | null;
      display_name?: string | null;
    } = {
      user_id: identity.user_id,
      email: identity.email,
    };

    if (identity.display_name) {
      profilePayload.display_name = identity.display_name;
    }

    const [{ error: profileError }, { error: identityError }] = await Promise.all([
      supabase.from("profiles").upsert(profilePayload),
      supabase.from("user_identities").upsert(
        {
          ...identity,
          last_sign_in_at: new Date().toISOString(),
        },
        { onConflict: "user_id,provider" },
      ),
    ]);

    if (profileError) {
      setMessage(profileError.message);
      return;
    }

    if (identityError) {
      setMessage(identityError.message);
    }
  }

  async function verifyCode() {
    const nextEmail = email.trim();
    const token = sanitizeEmailOtp(otp);
    if (!nextEmail || !isValidEmailOtp(token)) {
      setMessage(`이메일과 ${emailOtpLength}자리 숫자 코드를 확인하세요.`);
      return;
    }

    setBusy(true);
    const { error } = isDesktopStudyApp(window)
      ? await desktopRequest(window, "verifyCode", { email: nextEmail, code: token }).then(() => ({ error: null }), error => ({ error }))
      : await supabase.auth.verifyOtp({
      email: nextEmail,
      token,
      type: "email",
    });
    setBusy(false);

    if (error) {
      setMessage(formatAuthError(error.message));
      return;
    }

    setMessage("로그인되었습니다.");
  }

  function pasteOtpFromText(text: string) {
    const pastedOtp = extractEmailOtpCandidate(text);

    if (!pastedOtp) {
      return false;
    }

    setOtp(pastedOtp);
    setMessage(
      pastedOtp.length === emailOtpLength
        ? `${emailOtpLength}자리 인증코드를 붙여넣었습니다.`
        : `인증코드 ${pastedOtp.length}자리를 붙여넣었습니다.`,
    );
    return true;
  }

  function handleLoginPaste(event: ClipboardEvent<HTMLElement>) {
    if (!codeSent) {
      return;
    }

    const target = event.target;
    const isTextInput = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
    const isOtpInput = target instanceof HTMLInputElement && target.autocomplete === "one-time-code";

    if (isTextInput && !isOtpInput) {
      return;
    }

    if (pasteOtpFromText(event.clipboardData.getData("text"))) {
      event.preventDefault();
    }
  }

  async function loadDashboard(userId: string) {
    if (sessionStartRequestRef.current || actualIntentRef.current) return;
    dashboardAbortRef.current?.abort();
    const controller = new AbortController();
    dashboardAbortRef.current = controller;
    const attempt = ++dashboardAttemptRef.current;
    const isCurrent = () => attempt === dashboardAttemptRef.current && currentUserIdRef.current === userId;
    setDashboardLoading(true);
    setDashboardError("");
    try {
      const {
        profileData,
        attendanceData,
        sessionData,
        todoData,
        sessionTodoLinkData,
        goalData,
        recoveryData,
        latestReflectionData,
      } = await loadDashboardData(supabase, userId, { signal: controller.signal });
      if (!isCurrent()) return;
      setDashboardLoadedUserId(userId);

      if (profileData) {
        const typedProfile = profileData as Profile;
        const normalizedTaskView = normalizeTodayTaskView(typedProfile.today_task_view);
        const normalizedSectionOrder = normalizeTodaySectionOrder(typedProfile.today_section_order);
        setProfile(typedProfile);
        setReminderTime(typedProfile.reminder_time.slice(0, 5));
        setEmailRemindersEnabled(typedProfile.email_reminders_enabled ?? true);
        setAdaptiveRemindersEnabled(typedProfile.adaptive_reminders_enabled ?? false);
        setTodayTaskView(normalizedTaskView);
        setSavedTodayTaskView(normalizedTaskView);
        setTodaySectionOrder(normalizedSectionOrder);
        setDraftTodaySectionOrder(normalizedSectionOrder);
      } else {
        setAdaptiveRemindersEnabled(false);
        setTodayTaskView(DEFAULT_TODAY_TASK_VIEW);
        setSavedTodayTaskView(DEFAULT_TODAY_TASK_VIEW);
        setTodaySectionOrder([...DEFAULT_TODAY_SECTION_ORDER]);
        setDraftTodaySectionOrder([...DEFAULT_TODAY_SECTION_ORDER]);
      }

      setAttendanceDays(attendanceData as AttendanceDay[]);
      setStudySessions(sessionData as StudySession[]);
      setStudyTodos(todoData as StudyTodo[]);
      setStudySessionTodoLinks(sessionTodoLinkData as StudySessionTodoLink[]);
      setStudyGoals(sortStudyGoals(goalData as StudyGoal[]));
      setStudyRecoveryRequests(recoveryData as StudyRecoveryRequest[]);
      // A timed-out submission may have committed on the server; reconcile on retry.
      setRecoveryModalRequest((current) => current
        ? (recoveryData as StudyRecoveryRequest[]).find((request) => request.id === current.id && request.status === "pending") ?? null
        : null);
      setLatestStudySessionReflection(latestReflectionData as StudySessionReflection | null);
      setLearningReloadRevision(value => value + 1);
    } catch (error) {
      if (isCurrent() && !controller.signal.aborted) {
        setDashboardError(`학습 정보를 불러오지 못했습니다: ${formatError(error)}`);
      }
    } finally {
      if (isCurrent()) setDashboardLoading(false);
    }
  }
  function showPlannerDate(dateKey: string) {
    setSelectedTodoDate(dateKey);
    setCalendarMonth(dateKey.slice(0, 7));
    setSelectedPlannerTodoId(null);
  }

  function selectTodoDate(dateKey: string) {
    showPlannerDate(dateKey);
    resetTodoDraftForDate(dateKey);
    setTodoModalOpen(true);
  }

  function resetTodoDraftForDate(dateKey: string) {
    setFeedPlanArticle(null);
    setEditingTodoId(null);
    setTodoDraft("");
    setTodoRepeatMode("single");
    setTodoRepeatEndDate(getDefaultRepeatEndDate(dateKey));
    setTodoRepeatForever(false);
    setTodoRepeatWeekdays([getWeekdayFromDateKey(dateKey)]);
    setTodoTimeEnabled(false);
    setTodoStartTime("09:00");
    setTodoEndTime("10:00");
    setTodoGoalId(activeGoal?.id ?? "");
  }

  function openFeedPlan(article: FeedArticle) {
    showPlannerDate(calendarDateKey);
    resetTodoDraftForDate(calendarDateKey);
    setTodoGoalId("");
    setFeedPlanArticle(article);
    setFeedPlanError("");
    setTodoDraft(feedTodoDraft(article, calendarDateKey).title);
    setTodoModalOpen(true);
  }

  function openWeeklyReviewActionPlan(action: string) {
    const normalizedAction = normalizeHabitText(action);
    if (!normalizedAction) return;

    showPlannerDate(calendarDateKey);
    resetTodoDraftForDate(calendarDateKey);
    setTodoDraft(normalizedAction);
    setTodoModalOpen(true);
  }

  function openWeeklyReviewPlannedTodo(todoId: string) {
    const plannedTodo = studyTodos.find((todo) => todo.id === todoId && !todo.is_completed);
    if (!plannedTodo) {
      setMessage("이 계획을 찾지 못했어요. 대시보드를 새로고침한 뒤 다시 시도해 주세요.");
      return;
    }

    startTodoEditing(plannedTodo);
  }

  function closeTodoModal() {
    if (feedTodoSaving.current) return;
    setTodoModalOpen(false);
    setEditingTodoId(null);
    setFeedPlanArticle(null);
  }

  function openPlannerTodoCreate(startTime: string) {
    const normalizedStartTime = startTime.slice(0, 5);
    const targetDate = selectedTodoDate;
    showPlannerDate(targetDate);
    resetTodoDraftForDate(targetDate);
    setTodoTimeEnabled(true);
    setTodoStartTime(normalizedStartTime);
    setTodoEndTime(addMinutesToTime(normalizedStartTime, 60));
    setTodoModalOpen(true);
  }

  function openPlannerTodoFromClick(event: MouseEvent<SVGSVGElement>) {
    openPlannerTodoCreate(plannerAngleToTime(getPlannerClickAngle(event)));
  }

  function openPlanCopyModal() {
    setPlanCopyMonth(selectedTodoDate.slice(0, 7));
    setPlanCopyTargetDates([]);
    setPlanCopyModalOpen(true);
  }

  function closePlanCopyModal() {
    setPlanCopyModalOpen(false);
    setPlanCopyTargetDates([]);
  }

  function togglePlanCopyTargetDate(dateKey: string) {
    if (dateKey === selectedTodoDate) return;
    setPlanCopyTargetDates((current) =>
      current.includes(dateKey)
        ? current.filter((item) => item !== dateKey)
        : [...current, dateKey].sort(),
    );
  }

  async function copySelectedPlannerDateToTargets() {
    if (!session?.user.id) return;

    const targetDates = normalizePlanCopyTargetDates({
      sourceDate: selectedTodoDate,
      selectedDates: planCopyTargetDates,
    });

    if (selectedPlannerTodos.length === 0) {
      setMessage("\uBCF5\uC0AC\uD560 \uD560 \uC77C\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.");
      return;
    }

    if (targetDates.length === 0) {
      setMessage("\uACC4\uD68D\uC744 \uC801\uC6A9\uD560 \uB0A0\uC9DC\uB97C \uC120\uD0DD\uD558\uC138\uC694.");
      return;
    }

    const rows = buildPlanCopyRows({
      sourceTodos: selectedPlannerTodos,
      targetDates,
      existingTodos: studyTodos,
      userId: session.user.id,
    });

    if (rows.length === 0) {
      setMessage("\uC120\uD0DD\uD55C \uB0A0\uC9DC\uC5D0 \uC774\uBBF8 \uAC19\uC740 \uACC4\uD68D\uC774 \uC788\uC2B5\uB2C8\uB2E4.");
      closePlanCopyModal();
      return;
    }

    setPlanCopyBusy(true);
    const { data, error } = await supabase.from("study_todos").insert(rows).select("*");
    setPlanCopyBusy(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    if (data?.length) {
      setStudyTodos((current) => sortTodos([...(data as StudyTodo[]), ...current]));
    }

    closePlanCopyModal();
    setMessage(String(rows.length) + "\uAC1C \uD560 \uC77C\uC744 " + String(targetDates.length) + "\uAC1C \uB0A0\uC9DC\uC5D0 \uC801\uC6A9\uD588\uC2B5\uB2C8\uB2E4.");
  }

  function getTodaySectionSortOrder(sectionId: TodaySectionId) {
    const sectionIndex = renderedTodaySectionOrder.indexOf(sectionId);
    return (sectionIndex >= 0 ? sectionIndex + 1 : 1) * 10;
  }

  function moveDraftTodaySection(sectionId: TodaySectionId, direction: "up" | "down") {
    setDraftTodaySectionOrder((current) => moveTodaySection(current, sectionId, direction));
  }

  function dropDraftTodaySection(targetSectionId: TodaySectionId) {
    if (!draggingSectionId || draggingSectionId === targetSectionId) {
      setDraggingSectionId(null);
      return;
    }

    setDraftTodaySectionOrder((current) => {
      const normalized = normalizeTodaySectionOrder(current).filter((sectionId) => sectionId !== draggingSectionId);
      const targetIndex = normalized.indexOf(targetSectionId);
      if (targetIndex < 0) {
        return normalizeTodaySectionOrder(current);
      }
      const next = [...normalized];
      next.splice(targetIndex, 0, draggingSectionId);
      return normalizeTodaySectionOrder(next);
    });
    setDraggingSectionId(null);
  }

  async function saveTodayTaskViewPreference() {
    if (!session?.user.id) return;

    setBusy(true);
    const { error } = await supabase.from("profiles").upsert({
      user_id: session.user.id,
      email: session.user.email ?? profile?.email ?? null,
      reminder_time: profile?.reminder_time ?? reminderTime,
      time_zone: profile?.time_zone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
      email_reminders_enabled: profile?.email_reminders_enabled ?? emailRemindersEnabled,
      today_task_view: todayTaskView,
    });
    setBusy(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setSavedTodayTaskView(todayTaskView);
    setProfile((current) => ({
      user_id: session.user.id,
      email: session.user.email ?? current?.email ?? null,
      time_zone: current?.time_zone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
      reminder_time: current?.reminder_time ?? reminderTime,
      email_reminders_enabled: current?.email_reminders_enabled ?? emailRemindersEnabled,
      today_task_view: todayTaskView,
      today_section_order: current?.today_section_order ?? todaySectionOrder,
    }));
    setMessage("오늘 할 일 보기를 고정했습니다.");
  }


  async function saveTodaySectionOrderPreference() {
    if (!session?.user.id) return;

    const normalizedOrder = normalizeTodaySectionOrder(draftTodaySectionOrder);
    setBusy(true);
    const { error } = await supabase.from("profiles").upsert({
      user_id: session.user.id,
      email: session.user.email ?? profile?.email ?? null,
      reminder_time: profile?.reminder_time ?? reminderTime,
      time_zone: profile?.time_zone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
      email_reminders_enabled: profile?.email_reminders_enabled ?? emailRemindersEnabled,
      today_section_order: normalizedOrder,
    });
    setBusy(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setTodaySectionOrder(normalizedOrder);
    setDraftTodaySectionOrder(normalizedOrder);
    setSectionOrderEditing(false);
    setProfile((current) => ({
      user_id: session.user.id,
      email: session.user.email ?? current?.email ?? null,
      time_zone: current?.time_zone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
      reminder_time: current?.reminder_time ?? reminderTime,
      email_reminders_enabled: current?.email_reminders_enabled ?? emailRemindersEnabled,
      today_task_view: current?.today_task_view ?? savedTodayTaskView,
      today_section_order: normalizedOrder,
    }));
    setMessage("오늘 화면 순서를 저장했습니다.");
  }

  function cancelTodaySectionOrderEditing() {
    setDraftTodaySectionOrder(todaySectionOrder);
    setDraggingSectionId(null);
    setSectionOrderEditing(false);
  }

  function startTodoEditing(todo: StudyTodo) {
    setFeedPlanArticle(null);
    setSelectedTodoDate(todo.local_date);
    setCalendarMonth(todo.local_date.slice(0, 7));
    setEditingTodoId(todo.id);
    setTodoDraft(todo.title);

    const hasTime = Boolean(todo.start_time && todo.end_time);
    setTodoTimeEnabled(hasTime);
    setTodoStartTime(todo.start_time?.slice(0, 5) ?? "09:00");
    setTodoEndTime(todo.end_time?.slice(0, 5) ?? "10:00");
    setTodoGoalId(todo.goal_id ?? "");

    if (isWeeklyTodo(todo)) {
      setTodoRepeatMode("weekly");
      setTodoRepeatForever(Boolean(todo.repeat_forever));
      setTodoRepeatEndDate(todo.repeat_until ?? getForeverRepeatEndDate(todo.local_date));
      setTodoRepeatWeekdays(normalizeTodoRepeatWeekdays(todo.repeat_weekdays));
    } else {
      setTodoRepeatMode("single");
      setTodoRepeatForever(false);
      setTodoRepeatEndDate(getDefaultRepeatEndDate(todo.local_date));
      setTodoRepeatWeekdays([getWeekdayFromDateKey(todo.local_date)]);
    }

    setTodoModalOpen(true);
  }

  function toggleTodoRepeatWeekday(weekday: number) {
    setTodoRepeatWeekdays((current) => {
      if (current.includes(weekday)) {
        return current.filter((item) => item !== weekday);
      }
      return [...current, weekday].sort((left, right) => left - right);
    });
  }

  async function applyTodoScheduleFromModal(todo: StudyTodo) {
    if (!session?.user.id) return;

    if (!todoTimeEnabled) {
      setMessage("\uC2DC\uAC04 \uC124\uC815\uC744 \uCF04 \uB4A4 \uAE30\uC874 \uD560 \uC77C\uC5D0 \uC801\uC6A9\uD558\uC138\uC694.");
      return;
    }

    const schedule = normalizeTodoSchedule({
      enabled: true,
      startTime: todoStartTime,
      endTime: todoEndTime,
    });
    if (!schedule.ok) {
      setMessage(schedule.message);
      return;
    }

    const targetDates = filterNewTodoDates({
      dates: [selectedTodoDate],
      title: todo.title,
      existingTodos: studyTodos,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
    });

    if (targetDates.length === 0) {
      setMessage("\uC774\uBBF8 \uAC19\uC740 \uB0A0\uC9DC\uC640 \uC2DC\uAC04\uC5D0 \uB4F1\uB85D\uB41C \uD560 \uC77C\uC785\uB2C8\uB2E4.");
      return;
    }

    const rows = buildTodoInsertRows({
      targetDates,
      title: todo.title,
      userId: session.user.id,
      schedule,
      repeatGroupId: null,
      repeatMode: "single",
      repeatWeekdays: [],
      repeatUntil: null,
      repeatForever: false,
      goalId: (todo.goal_id ?? todoGoalId) || null,
    });

    setTodoBusy(true);
    const { data, error } = await supabase.from("study_todos").insert(rows).select("*");
    setTodoBusy(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    if (data?.length) {
      setStudyTodos((current) => sortTodos([...(data as StudyTodo[]), ...current]));
    }

    setEditingTodoId(null);
    setTodoDraft(todo.title);
    setTodoTimeEnabled(true);
    setMessage("\uC120\uD0DD\uD55C \uD560 \uC77C\uC744 \uC0C8 \uC2DC\uAC04\uB300\uB85C \uC2A4\uCF00\uC904\uC5D0 \uB4F1\uB85D\uD588\uC2B5\uB2C8\uB2E4.");
  }

  function toggleSessionTodoSelection(todoId: string) {
    setCurrentSessionTodoId(null);
    setSelectedSessionTodoIds((current) =>
      current.includes(todoId)
        ? current.filter((item) => item !== todoId)
        : [...current, todoId],
    );
  }

  function openSessionTodoSelection(cameraReadyOverride: boolean, action: "start" | "resume" | "switch" = "start", useSuggestion = true) {
    const suggestedTodoTitle = normalizeHabitText(sessionTodoSuggestionRef.current);
    const matchingTodo = !useSuggestion ? undefined : continuity.supported ? incompleteTodayTodos.find(todo => todo.id === learningChoiceId) : findMatchingNextActionTodo({ nextAction: suggestedTodoTitle, todos: incompleteTodayTodos });
    const suggestedSchedule = getSuggestedSessionTodoSchedule();
    setSessionTodoStartRequest({ cameraReadyOverride, action });
    setSelectedSessionTodoIds(matchingTodo ? [matchingTodo.id] : []);
    setCurrentSessionTodoId(matchingTodo?.id ?? null);
    setSessionTodoTimeEnabled(false);
    setSessionTodoDraft("");
    setSessionTodoStartTime(suggestedSchedule.startTime);
    setSessionTodoEndTime(suggestedSchedule.endTime);
    setSessionTodoTimeEdit(null);
    sessionTodoSuggestionRef.current = null;
    setSessionTodoModalOpen(true);
  }

  function closeSessionTodoSelection() {
    if (busy || sessionTodoAddBusy || ((todoBusy || sessionTodoTimeSaveRef.current) && !sessionTodoTimeChecking)) return;
    scenicStartIntentRef.current = null;
    cancelSessionTodoTimeCheck();
    if (sessionTodoStartRequest?.cameraReadyOverride && !activeSession) {
      stopCameraMonitoring({ recordEvent: false });
      cameraSessionStartingRef.current = false;
    }
    setSessionTodoModalOpen(false);
    learningStartIntentRef.current = null;
    setSessionTodoStartRequest(null);
    setSelectedSessionTodoIds([]);
    setSessionTodoDraft("");
    setSessionTodoTimeEdit(null);
    setSessionTodoStartTime("09:00");
    setSessionTodoEndTime("10:00");
  }

  async function confirmSessionTodoSelection() {
    if (busy || todoBusy || sessionTodoAddBusy || sessionTodoTimeEdit || sessionTodoTimeSaveRef.current) return;
    if (selectedSessionTodoIds.length === 0) {
      setMessage("이번 세션에서 할 일을 1개 이상 선택하세요.");
      return;
    }

    const currentId = resolveCurrentTodo(selectedSessionTodoIds, currentSessionTodoId);
    if (!currentId) { setMessage("먼저 집중할 일 하나를 선택하세요."); return; }
    const request = sessionTodoStartRequest;
    setCurrentSessionTodoId(currentId);
    setSessionTodoModalOpen(false);
    setSessionTodoStartRequest(null);
    if (request?.action === "resume") {
      await prepareResume(selectedSessionTodoIds, currentId);
    } else if (request?.action === "switch" && activeSession) {
      await runActualAction({ action: "switch", sessionId: activeSession.id, todoIds: selectedSessionTodoIds, currentTodoId: currentId, excludedSeconds: getActiveCameraExcludedSeconds() });
    } else {
      await startTimer(request?.cameraReadyOverride ?? false, selectedSessionTodoIds, undefined, currentId, { directDesktopCamera: true });
    }
  }

  function editSessionTodoTime(todo: StudyTodo, button: HTMLButtonElement) {
    if (busy || todoBusy || sessionTodoAddBusy || sessionTodoTimeSaveRef.current) return;
    sessionTodoTimeReturnFocusRef.current = button;
    const pending = sessionTodoTimeRecoveryRef.current.get(todo.id);
    setSessionTodoTimeEdit({ todoId: todo.id, startTime: todo.start_time?.slice(0, 5) ?? "09:00", endTime: todo.end_time?.slice(0, 5) ?? "10:00", error: "", ...pending });
  }

  function cancelSessionTodoTimeEdit() {
    if (sessionTodoTimeSaveRef.current && !sessionTodoTimeChecking) return;
    cancelSessionTodoTimeCheck();
    if (sessionTodoTimeEdit?.recovery !== "unknown" && sessionTodoTimeEdit) sessionTodoTimeRecoveryRef.current.delete(sessionTodoTimeEdit.todoId);
    setSessionTodoTimeEdit(null);
  }

  function cancelSessionTodoTimeCheck() {
    if (!sessionTodoTimeChecking) return;
    sessionTodoTimeSaveRef.current?.abort();
    sessionTodoTimeSaveRef.current = null;
    setSessionTodoTimeChecking(false);
    setTodoBusy(false);
  }

  async function saveSessionTodoTime() {
    const userId = session?.user.id;
    const draft = sessionTodoTimeEdit;
    if (!userId || !draft || busy || todoBusy || sessionTodoAddBusy || sessionTodoTimeSaveRef.current) return;
    const schedule = normalizeTodoSchedule({ enabled: true, startTime: draft.startTime, endTime: draft.endTime });
    if (!schedule.ok) {
      setSessionTodoTimeEdit({ ...draft, error: schedule.message });
      return;
    }
    if (!schedule.startTime || !schedule.endTime) return;
    const request = new AbortController();
    const isCurrent = () => currentUserIdRef.current === userId && sessionTodoTimeSaveRef.current === request && !request.signal.aborted;
    const applySaved = (data: StudyTodo) => {
      sessionTodoTimeRecoveryRef.current.delete(draft.todoId);
      setStudyTodos((current) => sortTodos(current.map((todo) => todo.id === draft.todoId ? { ...todo, ...data } : todo)));
      setSessionTodoTimeEdit(null);
      setMessage("할 일 시간을 저장했어요.");
    };
    sessionTodoTimeSaveRef.current = request;
    setTodoBusy(true);
    setSessionTodoTimeChecking(false);
    setSessionTodoTimeEdit({ ...draft, error: "" });
    try {
      if (draft.recovery !== "unknown") {
        sessionTodoTimeRecoveryRef.current.set(draft.todoId, { startTime: schedule.startTime, endTime: schedule.endTime, recovery: "unknown" });
        try {
          const { data, error } = await runBoundedRequest((signal) => supabase.from("study_todos")
            .update({ start_time: schedule.startTime, end_time: schedule.endTime })
            .eq("id", draft.todoId).eq("user_id", userId).select("*").abortSignal(signal).single(), { signal: request.signal });
          if (!isCurrent()) return;
          if (!error && data) { applySaved(data); return; }
        } catch {
          if (!isCurrent()) return;
        }
      }
      // A missing write response does not prove failure. Read before offering another write.
      setSessionTodoTimeChecking(true);
      setSessionTodoTimeEdit({ ...draft, recovery: "unknown", error: "" });
      const { data, error } = await runBoundedRequest((signal) => supabase.from("study_todos").select("*")
        .eq("id", draft.todoId).eq("user_id", userId).abortSignal(signal).single(), { signal: request.signal });
      if (!isCurrent()) return;
      if (error || !data) throw new Error("todo time verification failed");
      if (data.start_time?.slice(0, 5) === schedule.startTime && data.end_time?.slice(0, 5) === schedule.endTime) {
        applySaved(data);
      } else {
        sessionTodoTimeRecoveryRef.current.set(draft.todoId, { startTime: schedule.startTime, endTime: schedule.endTime, recovery: "retry" });
        setStudyTodos((current) => sortTodos(current.map((todo) => todo.id === draft.todoId ? { ...todo, ...data } : todo)));
        setSessionTodoTimeEdit({ ...draft, recovery: "retry", error: "서버에 저장된 시간이 입력한 시간과 달라요. 입력은 유지했어요. 시간을 확인하고 다시 저장해 주세요." });
      }
    } catch {
      if (isCurrent()) setSessionTodoTimeEdit({ ...draft, recovery: "unknown", error: "저장 결과를 확인하지 못했어요. 입력은 유지했어요. 다시 확인을 눌러 저장 여부를 확인해 주세요." });
    } finally {
      if (sessionTodoTimeSaveRef.current === request) {
        sessionTodoTimeSaveRef.current = null;
        setSessionTodoTimeChecking(false);
        setTodoBusy(false);
      }
    }
  }

  function getNextTodoPositions(excludedTodoIds = new Set<string>()) {
    const nextPositionsByDate = new Map<string, number>();
    for (const todo of studyTodos) {
      if (excludedTodoIds.has(todo.id)) continue;
      nextPositionsByDate.set(
        todo.local_date,
        Math.max(nextPositionsByDate.get(todo.local_date) ?? 0, todo.position + 1),
      );
    }
    return nextPositionsByDate;
  }

  function buildTodoInsertRows({
    targetDates,
    title,
    userId,
    schedule,
    repeatGroupId,
    repeatMode,
    repeatWeekdays,
    repeatUntil,
    repeatForever,
    goalId,
    excludedTodoIds = new Set<string>(),
  }: {
    targetDates: string[];
    title: string;
    userId: string;
    schedule: { startTime: string | null; endTime: string | null };
    repeatGroupId: string | null;
    repeatMode: TodoRepeatMode;
    repeatWeekdays: number[];
    repeatUntil: string | null;
    repeatForever: boolean;
    goalId: string | null;
    excludedTodoIds?: Set<string>;
  }) {
    const nextPositionsByDate = getNextTodoPositions(excludedTodoIds);
    return targetDates.map((localDate) => {
      const position = nextPositionsByDate.get(localDate) ?? 0;
      nextPositionsByDate.set(localDate, position + 1);
      return {
        user_id: userId,
        local_date: localDate,
        title,
        start_time: schedule.startTime,
        end_time: schedule.endTime,
        goal_id: goalId,
        repeat_group_id: repeatGroupId,
        repeat_mode: repeatMode,
        repeat_weekdays: repeatMode === "weekly" ? repeatWeekdays : [],
        repeat_until: repeatMode === "weekly" ? repeatUntil : null,
        repeat_forever: repeatMode === "weekly" ? repeatForever : false,
        position,
      };
    });
  }

  async function addSessionTodo() {
    if (!session?.user.id) return;

    const title = normalizeSessionTodoDraft(sessionTodoDraft);
    if (!title) {
      setMessage("이번 세션에 추가할 할 일을 입력하세요.");
      return;
    }

    const schedule = normalizeTodoSchedule({
      enabled: sessionTodoTimeEnabled,
      startTime: sessionTodoStartTime,
      endTime: sessionTodoEndTime,
    });
    if (!schedule.ok) {
      setMessage(schedule.message);
      return;
    }

    const rows = buildTodoInsertRows({
      targetDates: [calendarDateKey],
      title,
      userId: session.user.id,
      schedule,
      repeatGroupId: null,
      repeatMode: "single",
      repeatWeekdays: [],
      repeatUntil: null,
      repeatForever: false,
      goalId: activeGoal?.id ?? null,
    });

    setSessionTodoAddBusy(true);
    const { data, error } = await supabase
      .from("study_todos")
      .insert(rows)
      .select("*")
      .single();
    setSessionTodoAddBusy(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    if (data) {
      const insertedTodo = data as StudyTodo;
      setCurrentSessionTodoId(null);
      setStudyTodos((current) => sortTodos([insertedTodo, ...current]));
      setSelectedSessionTodoIds((current) =>
        current.includes(insertedTodo.id) ? current : [...current, insertedTodo.id],
      );
      setSessionTodoDraft("");
      setMessage("이번 세션 할 일을 시간표에 추가했습니다.");
    }
  }

  async function saveTodo() {
    if (!session?.user.id) return;
    if (feedPlanArticle) setFeedPlanError("");

    const title = todoDraft.trim();
    if (!title) {
      setMessage("할 일을 입력하세요.");
      if (feedPlanArticle) setFeedPlanError("할 일을 입력하세요.");
      return;
    }

    const schedule = normalizeTodoSchedule({
      enabled: todoTimeEnabled,
      startTime: todoStartTime,
      endTime: todoEndTime,
    });
    if (!schedule.ok) {
      setMessage(schedule.message);
      if (feedPlanArticle) setFeedPlanError(schedule.message);
      return;
    }

    if (feedPlanArticle) {
      if (feedTodoSaving.current) return;
      const userId = session.user.id;
      feedTodoSaving.current = true;
      setTodoBusy(true);
      try {
        const result = await createTechFeedClient(supabase, userId)("add_todo", {
          article_id: feedPlanArticle.id, title, local_date: selectedTodoDate,
          start_time: schedule.startTime, end_time: schedule.endTime, goal_id: todoGoalId || null,
        });
        feedTodoSaving.current = false;
        closeTodoModal();
        setFeedLinkedTodo({userId,articleId:feedPlanArticle.id,todoId:result.todo_id});
        setMessage("공부할 일과 원문 링크를 저장했어요.");
        await loadDashboard(userId);
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "할 일을 저장하지 못했어요.");
        setFeedPlanError(error instanceof Error ? error.message : "할 일을 저장하지 못했어요.");
      } finally { feedTodoSaving.current = false; setTodoBusy(false); }
      return;
    }

    const repeatWeekdays = normalizeTodoRepeatWeekdays(todoRepeatWeekdays);
    const repeatEndDateForGeneration = todoRepeatForever
      ? getForeverRepeatEndDate(selectedTodoDate)
      : todoRepeatEndDate;
    const candidateDates =
      todoRepeatMode === "weekly"
        ? buildRecurringTodoDates({
            startDate: selectedTodoDate,
            endDate: repeatEndDateForGeneration,
            weekdays: repeatWeekdays,
          })
        : [selectedTodoDate];

    if (candidateDates.length === 0) {
      setMessage("반복할 요일과 종료일을 확인하세요.");
      return;
    }

    if (editingTodo) {
      await updateTodo(editingTodo, title, schedule, candidateDates, repeatWeekdays);
      return;
    }

    const targetDates = filterNewTodoDates({
      dates: candidateDates,
      title,
      existingTodos: studyTodos,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
    });

    if (targetDates.length === 0) {
      setMessage("이미 같은 날짜에 같은 할 일이 등록되어 있습니다.");
      return;
    }

    const repeatGroupId = todoRepeatMode === "weekly" ? crypto.randomUUID() : null;
    const rows = buildTodoInsertRows({
      targetDates,
      title,
      userId: session.user.id,
      schedule,
      repeatGroupId,
      repeatMode: todoRepeatMode,
      repeatWeekdays,
      repeatUntil: todoRepeatMode === "weekly" && !todoRepeatForever ? todoRepeatEndDate : null,
      repeatForever: todoRepeatMode === "weekly" ? todoRepeatForever : false,
      goalId: todoGoalId || null,
    });

    setTodoBusy(true);
    const { data, error } = await supabase
      .from("study_todos")
      .insert(rows)
      .select("*");
    setTodoBusy(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    if (data?.length) {
      setStudyTodos((current) => sortTodos([...(data as StudyTodo[]), ...current]));
    }
    const focusDate = getTodoSaveFocusDate({ selectedDate: selectedTodoDate, targetDates });
    setSelectedTodoDate(focusDate);
    setCalendarMonth(focusDate.slice(0, 7));
    setTodoDraft("");
    closeTodoModal();
    setMessage(
      todoRepeatMode === "weekly"
        ? `${targetDates.length}개 날짜에 반복 할 일을 저장했습니다.`
        : `${formatTodoDate(selectedTodoDate)} 할 일을 저장했습니다.`,
    );
  }

  async function updateTodo(
    todo: StudyTodo,
    title: string,
    schedule: { startTime: string | null; endTime: string | null },
    targetDates: string[],
    repeatWeekdays: number[],
  ) {
    if (!session?.user.id) return;

    setTodoBusy(true);
    try {
      if (todoRepeatMode === "single") {
        const { data, error } = await supabase
          .from("study_todos")
          .update({
            title,
            start_time: schedule.startTime,
            end_time: schedule.endTime,
            goal_id: todoGoalId || null,
            repeat_group_id: null,
            repeat_mode: "single",
            repeat_weekdays: [],
            repeat_until: null,
            repeat_forever: false,
          })
          .eq("id", todo.id)
          .select("*")
          .single();

        if (error) throw new Error(error.message);

        if (todo.repeat_group_id) {
          const { error: deleteError } = await supabase
            .from("study_todos")
            .delete()
            .eq("repeat_group_id", todo.repeat_group_id)
            .neq("id", todo.id);
          if (deleteError) throw new Error(deleteError.message);
        }

        const updatedTodo = data as StudyTodo;
        setStudyTodos((current) =>
          sortTodos(
            current
              .filter((item) => !todo.repeat_group_id || item.id === todo.id || item.repeat_group_id !== todo.repeat_group_id)
              .map((item) => (item.id === todo.id ? updatedTodo : item)),
          ),
        );
        setSelectedTodoDate(updatedTodo.local_date);
        setCalendarMonth(updatedTodo.local_date.slice(0, 7));
        setMessage(`${formatTodoDate(updatedTodo.local_date)} 할 일을 수정했습니다.`);
        closeTodoModal();
        return;
      }

      const repeatGroupId = todo.repeat_group_id ?? crypto.randomUUID();
      const targetDateSet = new Set(targetDates);
      const groupTodos = todo.repeat_group_id
        ? studyTodos.filter((item) => item.repeat_group_id === todo.repeat_group_id)
        : [todo];
      const groupTodoIds = new Set(groupTodos.map((item) => item.id));
      const updateIds = groupTodos.filter((item) => targetDateSet.has(item.local_date)).map((item) => item.id);
      const removeIds = groupTodos.filter((item) => !targetDateSet.has(item.local_date)).map((item) => item.id);
      const existingTargetDates = new Set(
        groupTodos.filter((item) => targetDateSet.has(item.local_date)).map((item) => item.local_date),
      );
      const missingDates = targetDates.filter((dateKey) => !existingTargetDates.has(dateKey));

      const updatePayload = {
        title,
        start_time: schedule.startTime,
        end_time: schedule.endTime,
        goal_id: todoGoalId || null,
        repeat_group_id: repeatGroupId,
        repeat_mode: "weekly",
        repeat_weekdays: repeatWeekdays,
        repeat_until: todoRepeatForever ? null : todoRepeatEndDate,
        repeat_forever: todoRepeatForever,
      };
      const updatedRows: StudyTodo[] = [];
      const insertedRows: StudyTodo[] = [];

      if (updateIds.length > 0) {
        const { data, error } = await supabase
          .from("study_todos")
          .update(updatePayload)
          .in("id", updateIds)
          .select("*");
        if (error) throw new Error(error.message);
        updatedRows.push(...((data ?? []) as StudyTodo[]));
      }

      if (missingDates.length > 0) {
        const rows = buildTodoInsertRows({
          targetDates: missingDates,
          title,
          userId: session.user.id,
          schedule,
          repeatGroupId,
          repeatMode: "weekly",
          repeatWeekdays,
          repeatUntil: todoRepeatForever ? null : todoRepeatEndDate,
          repeatForever: todoRepeatForever,
          goalId: todoGoalId || null,
          excludedTodoIds: groupTodoIds,
        });
        const { data, error } = await supabase.from("study_todos").insert(rows).select("*");
        if (error) throw new Error(error.message);
        insertedRows.push(...((data ?? []) as StudyTodo[]));
      }

      if (removeIds.length > 0) {
        const { error } = await supabase.from("study_todos").delete().in("id", removeIds);
        if (error) throw new Error(error.message);
      }

      const touchedIds = new Set([...updateIds, ...removeIds]);
      setStudyTodos((current) =>
        sortTodos([
          ...current.filter((item) => !touchedIds.has(item.id)),
          ...updatedRows,
          ...insertedRows,
        ]),
      );
      const focusDate = getTodoSaveFocusDate({ selectedDate: selectedTodoDate, targetDates });
      setSelectedTodoDate(focusDate);
      setCalendarMonth(focusDate.slice(0, 7));
      setMessage(`${targetDates.length}개 날짜의 반복 할 일을 수정했습니다.`);
      closeTodoModal();
    } catch (error) {
      setMessage(formatNotificationError(error));
    } finally {
      setTodoBusy(false);
    }
  }

  async function setTodosCompleted(todoIds: string[], nextCompleted: boolean) {
    const uniqueTodoIds = [...new Set(todoIds)].filter(Boolean);
    if (uniqueTodoIds.length === 0) return;

    setTodoBusy(true);
    const { data, error } = await supabase
      .from("study_todos")
      .update({ is_completed: nextCompleted })
      .in("id", uniqueTodoIds)
      .select("*");
    setTodoBusy(false);

    if (error) {
      throw new Error(error.message);
    }

    const updatedTodos = (data ?? []) as StudyTodo[];
    const updatedTodoIds = new Set(updatedTodos.map((todo) => todo.id));
    setStudyTodos((current) =>
      sortTodos([
        ...updatedTodos,
        ...current.filter((item) => !updatedTodoIds.has(item.id)),
      ]),
    );

    if (activeSession) {
      const linkedSelectedTodoIds = uniqueTodoIds.filter((todoId) =>
        studySessionTodoLinks.some((link) => link.session_id === activeSession.id && link.todo_id === todoId),
      );

      if (linkedSelectedTodoIds.length > 0) {
        const { data: linkData, error: linkError } = await supabase
          .from("study_session_todos")
          .update({ completed_during_session: nextCompleted })
          .eq("session_id", activeSession.id)
          .in("todo_id", linkedSelectedTodoIds)
          .select("*");

        if (!linkError && linkData) {
          const updatedLinks = linkData as StudySessionTodoLink[];
          const updatedIds = new Set(updatedLinks.map((link) => link.id));
          setStudySessionTodoLinks((current) => [
            ...updatedLinks,
            ...current.filter((link) => !updatedIds.has(link.id)),
          ]);
        }
      }
    }
  }

  async function toggleTodoCompletion(todo: StudyTodo) {
    if (activeSession) {
      setMessage("\uC138\uC158 \uC911\uC5D0\uB294 \uC885\uB8CC \uBC84\uD2BC\uC5D0\uC11C \uC644\uB8CC\uD560 \uC77C\uC744 \uC120\uD0DD\uD558\uC138\uC694.");
      return;
    }

    try {
      await setTodosCompleted([todo.id], !todo.is_completed);
      setMessage(todo.is_completed ? "\uD560 \uC77C\uC744 \uBBF8\uC644\uB8CC\uB85C \uB418\uB3CC\uB838\uC2B5\uB2C8\uB2E4." : "\uD560 \uC77C\uC744 \uC644\uB8CC \uCC98\uB9AC\uD588\uC2B5\uB2C8\uB2E4.");
    } catch (error) {
      setMessage(formatNotificationError(error));
    }
  }
  function openEndSessionCompletionModal() {
    if (!activeSession || (activeSessionPaused && cameraSessionStartingRef.current)) return;
    setLearningCompletionId(activeSession.id);
    setLearningCompletedReviewId(null);
    setLearningCompletionFollowup(false);
    setLearningReviewed(null);
    setSelectedEndSessionCompletionTodoIds([]);
    setSessionReflectionDraft({
      focusScore: continuity.supported ? null : 3,
      energyScore: continuity.supported ? null : 3,
      interruptionReason: continuity.supported ? null : "none",
      note: "",
      nextAction: "",
      contextTodoId: actualTrackingRef.current?.current_todo_id ?? activeSessionTodos[0]?.id ?? null,
      resourceUrl: "",
      resourcePosition: "",
    });
    setReflectionLearningMode(continuity.supported);
    setLearningError("");
    setEndSessionCompletionModalOpen(true);
  }

  function validateLearningDraft() {
    try { validateLearningResourceUrl(sessionReflectionDraft.resourceUrl); normalizeLearningReflection(sessionReflectionDraft); setLearningError(""); return true; }
    catch { setLearningError("자료 URL은 사용자 정보가 없는 올바른 HTTP 또는 HTTPS 주소만 사용할 수 있어요. 입력 길이도 확인해 주세요."); return false; }
  }

  function openLearningResult(result: LearningResult) {
    if (continuity.busy) return;
    setLearningEdit(result);
    setLearningReviewed(null);
    setLearningBookmarkEdit(null);
    setReflectionLearningMode(true);
    setLearningError("");
    setSessionReflectionDraft({ focusScore: result.focusScore, energyScore: result.energyScore, interruptionReason: result.interruptionReason, note: result.note, nextAction: result.nextAction, contextTodoId: result.todoId, resourceUrl: result.resourceUrl, resourcePosition: result.resourcePosition });
  }

  function openLearningBookmark(bookmark: LearningBookmark) {
    if (continuity.busy) return;
    setLearningBookmarkEdit(bookmark);
    setLearningReviewed(null);
    setLearningEdit(null);
    setReflectionLearningMode(true);
    setLearningError("");
    setSessionReflectionDraft({ focusScore: null, energyScore: null, interruptionReason: null, note: "", nextAction: bookmark.nextAction, contextTodoId: bookmark.todoId, resourceUrl: bookmark.resourceUrl, resourcePosition: bookmark.resourcePosition });
  }

  async function saveLearningDraft(sessionId: string) {
    if (!session?.user.id || continuity.busy || !validateLearningDraft()) return;
    const owner = session.user.id;
    const isCurrent = () => currentUserIdRef.current === owner;
    try {
      await continuity.mutate(signal => learningBookmarkEdit
        ? updateLearningBookmark(supabase, { reflectionId: learningBookmarkEdit.reflectionId, expectedUpdatedAt: learningBookmarkEdit.updatedAt, nextAction: sessionReflectionDraft.nextAction, resourceUrl: sessionReflectionDraft.resourceUrl ?? "", resourcePosition: sessionReflectionDraft.resourcePosition ?? "" }, { signal })
        : saveLearningReflection(supabase, { sessionId, reflection: normalizeLearningReflection(sessionReflectionDraft), expectedUpdatedAt: learningEdit?.updatedAt ?? null }, { signal }));
      if (!isCurrent()) return;
      setLearningEdit(null); setLearningBookmarkEdit(null); setReflectionInboxSessionId(null); setLearningError("");
      if (learningCompletionFollowup && learningCompletionId === sessionId) setEndSessionCompletionModalOpen(false);
      setMessage("회고를 저장했어요.");
      void loadDashboard(owner);
      setReflectionHistoryLoaded(false);
      void loadReflectionData(supabase, owner).then(rows => { if (isCurrent()) { setStudySessionReflections(rows as StudySessionReflection[]); setReflectionHistoryLoaded(true); } }).catch(() => {});
    } catch (error) {
      if (!isCurrent()) return;
      setLearningError(learningErrorMessage(error));
      continuity.refresh();
    }
  }

  async function recheckLearningDraft() {
    const targetId = learningDraftTargetRef.current;
    const owner = session?.user.id;
    if (!owner || !targetId || continuity.busy) return;
    try {
      const review = await continuity.review(signal => loadLearningReflectionForReview(supabase, owner, targetId, signal));
      if (currentUserIdRef.current !== owner || learningDraftTargetRef.current !== targetId) return;
      const result = review.reflection;
      setLearningReviewed(result);
      setLearningCompletedReviewId(!result && review.status === "completed" && endSessionCompletionModalOpen && !learningCompletionFollowup ? targetId : null);
      setLearningError(result ? "서버의 최신 기록을 확인했어요. 초안과 비교한 뒤 저장 기준을 직접 선택해 주세요." : review.status === "completed" ? "저장된 회고가 아직 없어요. 원래 세션은 이미 완료됐어요. 초안을 후속 회고로 저장할 수 있어요." : "저장된 회고가 아직 없어요. 현재 세션 상태를 확인한 뒤 직접 다시 저장해 주세요.");
      continuity.refresh();
      void loadDashboard(owner);
    } catch {
      if (currentUserIdRef.current === owner && learningDraftTargetRef.current === targetId) setLearningError("최신 기록 확인에 실패했어요. 초안은 그대로 보존했어요. 다시 확인해 주세요.");
    }
  }

  function acceptReviewedLearning(result: LearningResult) {
    if (learningBookmarkEdit) setLearningBookmarkEdit({ ...learningBookmarkEdit, updatedAt: result.updatedAt });
    else { setLearningEdit(result); setEndSessionCompletionModalOpen(false); setReflectionInboxSessionId(null); }
    setLearningReviewed(null);
    setLearningError("최신 기록을 확인했어요. 보존된 초안을 검토한 뒤 직접 저장해 주세요.");
  }

  async function confirmLearningPrepare() {
    if (!learningPrepare || !session?.user.id || continuity.busy) return;
    const owner = session.user.id;
    const bookmark = learningPrepare;
    try {
      const prepared = await continuity.mutate(signal => prepareLearningTodo(supabase, { todoId: bookmark.todoId, expectedLocalDate: bookmark.localDate, expectedUpdatedAt: bookmark.todoUpdatedAt }, { signal }));
      if (currentUserIdRef.current !== owner) return;
      setStudyTodos(current => current.map(todo => todo.id === prepared.todoId ? { ...todo, local_date: prepared.localDate, updated_at: prepared.updatedAt } : todo));
      setLearningPrepare(null);
      setLearningError("");
      learningStartIntentRef.current = { userId: owner, todoId: prepared.todoId };
      await startTimer(false, [prepared.todoId], undefined, prepared.todoId);
    } catch (error) {
      if (currentUserIdRef.current !== owner) return;
      setLearningError(`${learningErrorMessage(error)} 취소한 뒤 시작점을 다시 확인하고 일정 확인을 다시 열어 주세요.`);
      continuity.refresh();
    }
  }

  function closeEndSessionCompletionModal() {
    if (busy || continuity.busy) return;
    if (desktopQuitRef.current) {
      void desktopRequest(window, "cancelQuit", { requestId: desktopQuitRef.current.requestId }).catch(() => {});
      desktopQuitRef.current = null;
      desktopQuitOpenedRef.current = false;
    }
    setEndSessionCompletionModalOpen(false);
    setSelectedEndSessionCompletionTodoIds([]);
  }

  function toggleEndSessionCompletionTodo(todoId: string) {
    setSelectedEndSessionCompletionTodoIds((current) =>
      current.includes(todoId)
        ? current.filter((item) => item !== todoId)
        : [...current, todoId],
    );
  }

  async function confirmEndSessionWithCompletions() {
    if (reflectionLearningMode && learningCompletionFollowup && learningCompletionId) { await saveLearningDraft(learningCompletionId); return; }
    if (!activeSession) { if (reflectionLearningMode) setLearningError("원래 세션의 상태가 바뀌었어요. 초안을 보존했어요. 최신 기록을 다시 확인해 주세요."); return; }
    if (reflectionLearningMode && activeSession.id !== learningCompletionId) { setLearningError("현재 세션이 바뀌었어요. 초안을 보존했어요. 최신 기록을 다시 확인해 주세요."); return; }
    if (reflectionLearningMode && !validateLearningDraft()) return;

    await endTimer({
      completedTodoIds: selectedEndSessionCompletionTodoIds,
      reflection: sessionReflectionDraft,
      successMessage: "회고와 세션을 함께 저장했어요.",
    });
  }

  function openReflectionInbox(sessionId: string) {
    const targetSession = pendingReflectionSessions.find((item) => item.id === sessionId);
    if (!targetSession) {
      setMessage("이미 회고했거나 회고할 수 없는 세션이에요.");
      return;
    }

    setLearningCompletionId(null);
    setLearningReviewed(null);
    setLearningEdit(null);
    setLearningBookmarkEdit(null);

    setSessionReflectionDraft({
      focusScore: continuity.supported ? null : 3,
      energyScore: continuity.supported ? null : 3,
      interruptionReason: continuity.supported ? null : "none",
      note: "",
      nextAction: "",
      contextTodoId: studySessionTodoLinks.find(link => link.session_id === sessionId)?.todo_id ?? null,
      resourceUrl: "",
      resourcePosition: "",
    });
    setReflectionLearningMode(continuity.supported);
    setLearningError("");
    setReflectionInboxSessionId(targetSession.id);
  }

  function closeReflectionInbox() {
    if (reflectionInboxBusy || continuity.busy) return;
    setReflectionInboxSessionId(null);
  }

  async function saveReflectionInboxEntry() {
    if (!session?.user.id || !reflectionInboxSession) return;
    if (reflectionLearningMode) { await saveLearningDraft(reflectionInboxSession.id); return; }
    const isStillEligible = pendingReflectionSessions.some((item) => item.id === reflectionInboxSession.id);
    if (!isStillEligible) {
      setReflectionInboxSessionId(null);
      setMessage("이미 회고했거나 회고할 수 없는 세션이에요.");
      return;
    }

    setReflectionInboxBusy(true);
    try {
      const { data, error } = await supabase
        .from("study_session_reflections")
        .upsert({
          user_id: session.user.id,
          session_id: reflectionInboxSession.id,
          focus_score: sessionReflectionDraft.focusScore,
          energy_score: sessionReflectionDraft.energyScore,
          interruption_reason: sessionReflectionDraft.interruptionReason,
          note: sessionReflectionDraft.note.trim().slice(0, 500) || null,
          next_action: sessionReflectionDraft.nextAction.trim().slice(0, 160) || null,
          updated_at: new Date().toISOString(),
        }, { onConflict: "session_id" })
        .select("id,session_id,focus_score,energy_score,interruption_reason,note,next_action,created_at")
        .single();

      if (error) throw error;
      if (!data) throw new Error("저장된 회고를 확인하지 못했습니다.");

      const savedReflection = data as StudySessionReflection;
      setStudySessionReflections((current) => [
        savedReflection,
        ...current.filter((item) => item.session_id !== savedReflection.session_id),
      ]);
      setLatestStudySessionReflection((current) => !current
        || savedReflection.id === current.id
        || Date.parse(savedReflection.created_at) >= Date.parse(current.created_at)
        ? savedReflection : current);
      setReflectionInboxSessionId(null);
      setSessionReflectionDraft({
        focusScore: 3,
        energyScore: 3,
        interruptionReason: "none",
        note: "",
        nextAction: "",
      });
      setMessage("회고를 저장했어요. 다음 행동은 오늘의 시작 제안으로 이어집니다.");
    } catch (error) {
      setMessage(`회고를 저장하지 못했습니다: ${formatError(error)}`);
    } finally {
      setReflectionInboxBusy(false);
    }
  }

  async function deleteTodo(todo: StudyTodo) {
    if (todoBusy || !session?.user.id) return;
    const deleteRepeatGroup =
      Boolean(todo.repeat_group_id) &&
      window.confirm(
        "이 반복 일정 전체를 삭제할까요?\n확인: 모든 날짜의 반복 일정 삭제\n취소: 이 날짜의 할 일만 삭제",
      );

    setTodoBusy(true);
    try {
      const deleteQuery = supabase.from("study_todos").delete().eq("user_id", session.user.id);
      const { error } =
        deleteRepeatGroup && todo.repeat_group_id
          ? await deleteQuery.eq("repeat_group_id", todo.repeat_group_id)
          : await deleteQuery.eq("id", todo.id);

      if (error) {
        setMessage(error.message);
        return;
      }

      setStudyTodos((current) =>
        deleteRepeatGroup && todo.repeat_group_id
          ? current.filter((item) => item.repeat_group_id !== todo.repeat_group_id)
          : current.filter((item) => item.id !== todo.id),
      );
      const removedIds = new Set(studyTodos.filter((item) =>
        deleteRepeatGroup && todo.repeat_group_id
          ? item.repeat_group_id === todo.repeat_group_id
          : item.id === todo.id,
      ).map((item) => item.id));
      setSelectedSessionTodoIds((current) => current.filter((id) => !removedIds.has(id)));
      setGoalLinkedTodoIds((current) => current.filter((id) => !removedIds.has(id)));
      setStudySessionTodoLinks((current) => current.filter((link) => !removedIds.has(link.todo_id)));
      setMessage(deleteRepeatGroup ? "반복 일정 전체를 삭제했습니다." : "할 일을 삭제했습니다.");
    } catch (error) {
      setMessage(formatNotificationError(error));
    } finally {
      setTodoBusy(false);
    }
  }

  function openNewGoalModal() {
    setEditingGoalId(null);
    setGoalTitle("");
    setGoalTargetDate(addDaysToDateKey(calendarDateKey, 30));
    setGoalLinkedTodoIds([]);
    setGoalModalOpen(true);
  }

  function openGoalEditor(goal: StudyGoal) {
    setEditingGoalId(goal.id);
    setGoalTitle(goal.title);
    setGoalTargetDate(goal.target_date);
    setGoalLinkedTodoIds(studyTodos.filter((todo) => todo.goal_id === goal.id).map((todo) => todo.id));
    setGoalModalOpen(true);
  }

  function closeGoalModal() {
    setGoalModalOpen(false);
    setEditingGoalId(null);
  }

  function toggleGoalLinkedTodo(todoId: string) {
    setGoalLinkedTodoIds((current) =>
      current.includes(todoId) ? current.filter((id) => id !== todoId) : [...current, todoId],
    );
  }

  async function applyGoalTodoLinks(goalId: string, selectedTodoIds: string[]) {
    const selectedSet = new Set(selectedTodoIds);
    const currentlyLinkedIds = studyTodos.filter((todo) => todo.goal_id === goalId).map((todo) => todo.id);
    const removeIds = currentlyLinkedIds.filter((todoId) => !selectedSet.has(todoId));

    if (removeIds.length > 0) {
      const { error } = await supabase.from("study_todos").update({ goal_id: null }).in("id", removeIds);
      if (error) throw new Error(error.message);
    }

    if (selectedTodoIds.length > 0) {
      const { error } = await supabase.from("study_todos").update({ goal_id: goalId }).in("id", selectedTodoIds);
      if (error) throw new Error(error.message);
    }

    setStudyTodos((current) =>
      current.map((todo) => {
        if (selectedSet.has(todo.id)) return { ...todo, goal_id: goalId };
        if (removeIds.includes(todo.id)) return { ...todo, goal_id: null };
        return todo;
      }),
    );
  }

  async function saveGoal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session?.user.id) return;

    const title = goalTitle.trim();
    if (!title) {
      setMessage("목표 이름을 입력하세요.");
      return;
    }
    if (!goalTargetDate) {
      setMessage("목표 날짜를 선택하세요.");
      return;
    }

    setGoalBusy(true);
    try {
      const payload = {
        user_id: session.user.id,
        title,
        target_date: goalTargetDate,
        target_study_seconds: 0,
        status: studyGoals.find((goal) => goal.id === editingGoalId)?.status ?? "active",
      };
      const goalResult = editingGoalId
        ? await supabase.from("study_goals").update(payload).eq("id", editingGoalId).select("*").single()
        : await supabase.from("study_goals").insert(payload).select("*").single();

      if (goalResult.error) throw new Error(goalResult.error.message);
      const savedGoal = goalResult.data as StudyGoal;
      await applyGoalTodoLinks(savedGoal.id, goalLinkedTodoIds);
      setStudyGoals((current) =>
        sortStudyGoals(
          editingGoalId
            ? current.map((goal) => (goal.id === savedGoal.id ? savedGoal : goal))
            : [savedGoal, ...current],
        ),
      );
      closeGoalModal();
      setMessage(editingGoalId ? "목표를 수정했습니다." : "목표를 만들었습니다.");
    } catch (error) {
      setMessage(formatNotificationError(error));
    } finally {
      setGoalBusy(false);
    }
  }

  async function updateGoalStatus(goal: StudyGoal, status: StudyGoal["status"]) {
    if (goalBusy || !session?.user.id || goal.status === status) return;
    const confirmation = status === "completed"
      ? `“${goal.title}” 목표를 달성했나요? 마이페이지에 달성 배지가 추가됩니다. 연결된 할 일의 완료 상태는 바뀌지 않습니다.`
      : `“${goal.title}” 목표를 다시 진행할까요? 마이페이지의 달성 배지는 사라지며, 다시 달성하면 표시됩니다.`;
    if (!window.confirm(confirmation)) return;
    setGoalBusy(true);
    try {
      const { data, error } = await supabase.from("study_goals").update({ status })
        .eq("id", goal.id).eq("user_id", session.user.id).select("*").single();
      if (error) throw new Error(error.message);
      setStudyGoals((current) => sortStudyGoals(current.map((item) => (item.id === goal.id ? (data as StudyGoal) : item))));
      setMessage(status === "completed"
        ? "목표 달성을 축하합니다! 마이페이지에 달성 배지가 추가되었습니다."
        : "목표를 다시 진행합니다. 달성 배지는 다시 달성하면 표시됩니다.");
    } catch (error) {
      setMessage(formatNotificationError(error));
    } finally {
      setGoalBusy(false);
    }
  }

  async function deleteGoal(goal: StudyGoal) {
    if (goalBusy || !session?.user.id) return;
    if (!window.confirm(`“${goal.title}” 목표를 삭제할까요? ${goal.status === "completed" ? "마이페이지의 달성 배지도 삭제됩니다. " : ""}연결된 할 일과 공부 기록은 유지됩니다.`)) return;
    setGoalBusy(true);
    try {
      const linkedTodoIds = studyTodos.filter((todo) => todo.goal_id === goal.id).map((todo) => todo.id);
      if (linkedTodoIds.length > 0) {
        const { error: unlinkError } = await supabase.from("study_todos").update({ goal_id: null }).in("id", linkedTodoIds);
        if (unlinkError) throw new Error(unlinkError.message);
      }
      const { error } = await supabase.from("study_goals").delete().eq("id", goal.id);
      if (error) throw new Error(error.message);

      setStudyTodos((current) => current.map((todo) => (todo.goal_id === goal.id ? { ...todo, goal_id: null } : todo)));
      setStudyGoals((current) => current.filter((item) => item.id !== goal.id));
      if (editingGoalId === goal.id) closeGoalModal();
      setMessage("목표를 삭제했습니다. 연결된 할 일은 유지됩니다.");
    } catch (error) {
      setMessage(formatNotificationError(error));
    } finally {
      setGoalBusy(false);
    }
  }

  async function saveNotificationSettings() {
    if (!session?.user.id) return;

    const nextSlackChannelId = normalizeSlackChannelId(slackChannelId);
    const nextSlackUserId = normalizeSlackUserId(slackUserId);
    if (nextSlackChannelId && !isValidSlackChannelId(nextSlackChannelId)) {
      setMessage("Slack Channel ID 형식을 확인하세요. C 또는 G로 시작하는 채널 ID여야 합니다.");
      return;
    }
    if (nextSlackUserId && !isValidSlackUserId(nextSlackUserId)) {
      setMessage("Slack User ID \uD615\uC2DD\uC744 \uD655\uC778\uD558\uC138\uC694. U \uB610\uB294 W\uB85C \uC2DC\uC791\uD558\uB294 \uBA64\uBC84 ID\uC5EC\uC57C \uD569\uB2C8\uB2E4.");
      return;
    }

    setBusy(true);
    const { error } = await supabase.from("profiles").upsert({
      user_id: session.user.id,
      email: session.user.email ?? profile?.email ?? null,
      reminder_time: reminderTime,
      time_zone: timeZone,
      email_reminders_enabled: emailRemindersEnabled,
    });

    if (error) {
      setBusy(false);
      setMessage(error.message);
      return;
    }

    try {
      if (nextSlackChannelId) {
        setSlackStatus(await saveSlackNotificationTarget(session.user.id, nextSlackChannelId, nextSlackUserId));
      }
      const nextStatus = await registerWebPushTarget(session.user.id);
      setWebPushStatus(nextStatus);
      await showLocalTestNotification();
      setMessage("알림 설정을 저장했고 컴퓨터 테스트 알림을 보냈습니다.");
    } catch (error) {
      setMessage(`알림 시간은 저장했습니다. ${formatNotificationError(error)}`);
    } finally {
      setBusy(false);
      await loadDashboard(session.user.id);
      await refreshWebPushStatus();
      await refreshSlackStatus(session.user.id);
    }
  }

  function startAlarmEditing() {
    setReminderTime((profile?.reminder_time ?? reminderTime).slice(0, 5));
    setEmailRemindersEnabled(profile?.email_reminders_enabled ?? emailRemindersEnabled);
    setAlarmEditing(true);
  }

  function cancelAlarmEditing() {
    setReminderTime((profile?.reminder_time ?? DEFAULT_WEEKDAY_REMINDER_TIME).slice(0, 5));
    setEmailRemindersEnabled(profile?.email_reminders_enabled ?? true);
    setAlarmEditing(false);
  }

  async function saveAlarmSettings() {
    if (!session?.user.id) return;

    const nextReminderTime = reminderTime.slice(0, 5);
    const nextTimeZone = timeZone;

    setBusy(true);
    const { error } = await supabase.from("profiles").upsert({
      user_id: session.user.id,
      email: session.user.email ?? profile?.email ?? null,
      reminder_time: nextReminderTime,
      time_zone: nextTimeZone,
      email_reminders_enabled: emailRemindersEnabled,
      adaptive_reminders_enabled: false,
    });
    setBusy(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setProfile((current) => ({
      user_id: session.user.id,
      email: session.user.email ?? current?.email ?? null,
      time_zone: nextTimeZone,
      reminder_time: nextReminderTime,
      email_reminders_enabled: emailRemindersEnabled,
      adaptive_reminders_enabled: false,
      today_task_view: current?.today_task_view ?? savedTodayTaskView,
      today_section_order: current?.today_section_order ?? todaySectionOrder,
    }));
    setReminderTime(nextReminderTime);
    setAdaptiveRemindersEnabled(false);
    setAlarmEditing(false);
    setMessage("알람 설정을 저장했습니다.");
  }

  async function saveAdaptiveReminderSettings(enabled: boolean, recommendedTime: string) {
    if (!session?.user.id) return;
    const nextTime = enabled ? recommendedTime.slice(0, 5) : (profile?.reminder_time ?? reminderTime).slice(0, 5);
    const adjustedAt = enabled ? new Date().toISOString() : profile?.adaptive_reminder_last_adjusted_at ?? null;
    setBusy(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          adaptive_reminders_enabled: enabled,
          reminder_time: nextTime,
          adaptive_reminder_last_adjusted_at: adjustedAt,
        })
        .eq("user_id", session.user.id);
      if (error) throw error;
      setAdaptiveRemindersEnabled(enabled);
      setReminderTime(nextTime);
      setProfile((current) => current ? {
        ...current,
        reminder_time: nextTime,
        adaptive_reminders_enabled: enabled,
        adaptive_reminder_last_adjusted_at: adjustedAt,
      } : current);
      setMessage(enabled ? `적응형 알림이 추천 시간 ${nextTime}에 맞춰졌어요.` : "적응형 알림 자동 조정을 껐어요.");
    } catch (error) {
      setMessage(formatNotificationError(error));
    } finally {
      setBusy(false);
    }
  }

  async function saveSlackChannelSettings() {
    if (!session?.user.id) return;

    const nextSlackChannelId = normalizeSlackChannelId(slackChannelId);
    const nextSlackUserId = normalizeSlackUserId(slackUserId);
    if (!nextSlackChannelId) {
      setMessage("Slack Channel ID를 입력하세요.");
      return;
    }
    if (!isValidSlackChannelId(nextSlackChannelId)) {
      setMessage("Slack Channel ID 형식을 확인하세요. C 또는 G로 시작하는 채널 ID여야 합니다.");
      return;
    }
    if (nextSlackUserId && !isValidSlackUserId(nextSlackUserId)) {
      setMessage("Slack User ID \uD615\uC2DD\uC744 \uD655\uC778\uD558\uC138\uC694. U \uB610\uB294 W\uB85C \uC2DC\uC791\uD558\uB294 \uBA64\uBC84 ID\uC5EC\uC57C \uD569\uB2C8\uB2E4.");
      return;
    }

    setBusy(true);
    try {
      const nextStatus = await saveSlackNotificationTarget(session.user.id, nextSlackChannelId, nextSlackUserId);
      setSlackStatus(nextStatus);
      setSlackChannelId(nextStatus.channelId);
      setSlackUserId(nextStatus.slackUserId);
      setMessage("Slack Channel ID\uC640 User ID\uB97C \uC800\uC7A5\uD588\uC2B5\uB2C8\uB2E4. User ID\uAC00 \uC788\uC73C\uBA74 \uC138\uC158 \uC885\uB8CC 5\uBD84 \uC804 \uC54C\uB9BC\uC5D0 \uBA58\uC158\uD569\uB2C8\uB2E4.");
    } catch (error) {
      setMessage(formatNotificationError(error));
    } finally {
      setBusy(false);
      await refreshSlackStatus(session.user.id);
    }
  }

  async function sendSlackTestNotification() {
    if (!session?.user.id) return;

    if (!slackStatus?.connected) {
      setMessage("Slack Channel ID를 저장한 뒤 테스트 알림을 보낼 수 있습니다.");
      return;
    }

    setBusy(true);
    try {
      const result = await sendSlackTestAlarm(session);
      const todoMessage =
        result.todoCount > 0
          ? `오늘 할 일 ${result.todoCount}개를 포함해 Slack 테스트 알림을 보냈습니다.`
          : "Slack 테스트 알림을 보냈습니다. 오늘 할 일은 아직 없습니다.";
      setMessage(todoMessage);
      await loadDashboard(session.user.id);
    } catch (error) {
      setMessage(formatNotificationError(error));
    } finally {
      setBusy(false);
    }
  }

  function persistSessionLease(sessionId: string, deadlineMs: number) {
    if (!session?.user.id) return;

    window.localStorage.setItem(
      getSessionLeaseStorageKey({
        userId: session.user.id,
        sessionId,
      }),
      String(deadlineMs),
    );
    setSessionLease({ sessionId, deadlineMs });
  }

  function forgetSessionLease(sessionId: string) {
    if (!session?.user.id) return;

    window.localStorage.removeItem(
      getSessionLeaseStorageKey({
        userId: session.user.id,
        sessionId,
      }),
    );
    setSessionLease((current) => (current?.sessionId === sessionId ? null : current));
  }

  function getStoredStudySessionActivityMs(sessionId: string) {
    if (!session?.user.id) return null;

    return parseStudySessionActivityMs(
      window.localStorage.getItem(
        getStudySessionActivityStorageKey({
          userId: session.user.id,
          sessionId,
        }),
      ),
    );
  }

  function persistStudySessionActivity(sessionId: string, activityMs = Date.now()) {
    if (!session?.user.id) return;

    window.localStorage.setItem(
      getStudySessionActivityStorageKey({
        userId: session.user.id,
        sessionId,
      }),
      String(Math.floor(activityMs)),
    );
  }

  function forgetStudySessionActivity(sessionId: string) {
    if (!session?.user.id) return;

    window.localStorage.removeItem(
      getStudySessionActivityStorageKey({
        userId: session.user.id,
        sessionId,
      }),
    );
  }

  async function extendSessionLease() {
    if (!activeSession || !session?.user.id || !dashboardReady || busy || sessionLeaseExtensionInFlightRef.current) return;

    const userId = session.user.id;
    const sessionId = activeSession.id;
    const request = { userId, sessionId, controller: new AbortController() };
    const isCurrent = () => sessionLeaseExtensionInFlightRef.current === request
      && !request.controller.signal.aborted
      && currentUserIdRef.current === userId
      && sessionLeaseContextRef.current.userId === userId
      && sessionLeaseContextRef.current.sessionId === sessionId;

    const requestNowMs = Date.now();
    const parsedCurrentDeadlineMs = activeSession.lease_expires_at
      ? Date.parse(activeSession.lease_expires_at)
      : Number.NaN;
    const fallbackDeadlineMs = getExtendedSessionLeaseDeadlineMs({
      currentDeadlineMs: Number.isFinite(parsedCurrentDeadlineMs)
        ? parsedCurrentDeadlineMs
        : activeSessionLeaseDeadlineMs,
      nowMs: requestNowMs,
    });

    sessionLeaseExtensionInFlightRef.current = request;
    setSessionLeaseExtending(true);
    setBusy(true);
    setMessage("");
    try {
      const { data, error } = await supabase.rpc("extend_study_session_lease", {
        p_session_id: sessionId,
        p_extension_minutes: 60,
      }).abortSignal(request.controller.signal);
      if (!isCurrent()) return;
      if (error) {
        setMessage(`세션 유지 시간을 연장하지 못했어요. ${formatError(error)}`);
        return;
      }

      const updatedSession = data as StudySession | null;
      if (updatedSession && (updatedSession.id !== sessionId || updatedSession.status !== "active" || updatedSession.ended_at)) {
        setMessage("현재 세션 상태를 다시 확인해 주세요.");
        return;
      }
      const parsedDeadlineMs = updatedSession?.lease_expires_at ? Date.parse(updatedSession.lease_expires_at) : Number.NaN;
      const deadlineMs = Number.isFinite(parsedDeadlineMs)
        ? Math.floor(parsedDeadlineMs)
        : fallbackDeadlineMs;

      persistSessionLease(sessionId, deadlineMs);
      if (updatedSession) {
        setStudySessions((current) => current.map((item) => item.id === sessionId && item.status === "active"
          ? { ...item, lease_expires_at: updatedSession.lease_expires_at, lease_warning_sent_at: updatedSession.lease_warning_sent_at }
          : item));
      }
      setMessage("세션 유지 시간을 1시간 연장했습니다. 남은 시간은 현재 시각 기준 최대 2시간입니다.");
    } catch {
      if (isCurrent()) setMessage("세션 유지 시간을 연장하지 못했어요. 다시 시도해 주세요.");
    } finally {
      if (isCurrent()) {
        sessionLeaseExtensionInFlightRef.current = null;
        setSessionLeaseExtending(false);
        setBusy(false);
      }
    }
  }

  function openRecoveryRoutineModal(request: StudyRecoveryRequest, options: { auto?: boolean } = {}) {
    if (!options.auto) {
      recoveryModalDismissedIdsRef.current.delete(request.id);
    }
    setRecoverySubmitError("");
    setRecoveryModalRequest(request);
    setRecoveryReason(request.reason ?? "");
    setMakeupTodoTitle(request.makeup_todo_title ?? "");
    setPledgeTodoTitle(request.pledge_todo_title ?? "");
  }

  function closeRecoveryRoutineModal() {
    learningStartIntentRef.current = null;
    scenicStartIntentRef.current = null;
    if (recoveryModalRequest) {
      recoveryModalDismissedIdsRef.current.add(recoveryModalRequest.id);
    }
    sessionTodoSuggestionRef.current = null;
    setResumeStartAfterRecoveryUnlock(null);
    setRecoveryModalRequest(null);
  }

  async function submitRecoveryRoutine(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session?.user.id || !recoveryModalRequest || recoverySubmissionRef.current) return;

    const submittedRequest = recoveryModalRequest;
    const remainingRequests = pendingRecoveryRequests.filter((request) => request.id !== submittedRequest.id);
    const nextBlockingRequest = remainingRequests[0] ?? null;
    const userId = session.user.id;
    const controller = new AbortController();
    recoverySubmissionRef.current = controller;
    setRecoverySubmitBusy(true);
    setRecoverySubmitError("");
    // Do not let an older dashboard response restore the just-submitted pending row.
    dashboardAbortRef.current?.abort();
    dashboardAttemptRef.current += 1;
    setDashboardLoading(false);
    try {
      const { error } = await runBoundedRequest((signal) => supabase.rpc("submit_study_recovery_request", {
        p_request_id: submittedRequest.id,
        p_reason: recoveryReason,
        p_makeup_todo_title: makeupTodoTitle,
        p_pledge_todo_title: pledgeTodoTitle,
      }).abortSignal(signal), { signal: controller.signal });
      if (error) throw error;
      if (currentUserIdRef.current !== userId) return;
    } catch (error) {
      if (currentUserIdRef.current === userId && !controller.signal.aborted) {
        setRecoverySubmitError(`저장 결과를 확인하지 못했습니다. 입력 내용은 유지했습니다. 학습 정보를 다시 확인한 뒤 재시도해 주세요. ${formatError(error)}`);
      }
      return;
    } finally {
      if (recoverySubmissionRef.current === controller) {
        recoverySubmissionRef.current = null;
        setRecoverySubmitBusy(false);
      }
    }

    recoveryModalDismissedIdsRef.current.delete(submittedRequest.id);
    setStudyRecoveryRequests((requests) =>
      requests.map((request) =>
        request.id === submittedRequest.id
          ? {
              ...request,
              status: "submitted",
              reason: recoveryReason,
              makeup_todo_title: makeupTodoTitle,
              pledge_todo_title: pledgeTodoTitle,
            }
          : request,
      ),
    );
    setRecoveryModalRequest(null);
    setRecoveryReason("");
    setMakeupTodoTitle("");
    setPledgeTodoTitle("");
    if (nextBlockingRequest) {
      setMessage(
        `회복 루틴을 제출했습니다. 다음 회복 루틴이 남아 있습니다: ${formatRecoveryRequestSummary(nextBlockingRequest)}`,
      );
      openRecoveryRoutineModal(nextBlockingRequest, { auto: true });
    } else if (remainingRequests.length > 0) {
      setMessage(
        `회복 루틴을 제출했습니다. 아직 ${remainingRequests.length}건이 남아 있습니다. 다음 회복 루틴을 제출해야 공부를 다시 시작할 수 있습니다.`,
      );
    } else {
      setMessage("회복 루틴을 제출했습니다. 다시 공부를 시작할 수 있습니다.");
    }

    // Saving succeeded: background refresh must not lock study controls again.
    void loadDashboard(userId);
  }

  function acknowledgeTenMinuteCheckpoint() {
    if (tenMinuteCheckpointStorageKey) {
      persistTenMinuteCheckpointAcknowledged(
        window.localStorage,
        tenMinuteCheckpointStorageKey,
      );
    }
    setTenMinuteCheckpointAcknowledged(true);
    setMessage("10분 시작을 완성했습니다. 부담 없으면 지금 흐름을 조금 더 이어가세요.");
  }

  async function startTimer(cameraReadyOverride = false, selectedTodoIds?: string[], suggestedTodoTitle?: string, focusId?: string,
    { useSuggestion = true, directDesktopCamera = false }: { useSuggestion?: boolean; directDesktopCamera?: boolean } = {}) {
    if (!dashboardReady) {
      setDashboardError("공부 시작 전에 회복루틴과 세션 상태를 확인해야 합니다. 학습 정보를 다시 불러와 주세요.");
      return;
    }
    const normalizedSuggestedTodoTitle = normalizeHabitText(suggestedTodoTitle);
    if (normalizedSuggestedTodoTitle) {
      sessionTodoSuggestionRef.current = normalizedSuggestedTodoTitle;
    }
    if (continuity.supported && selectedTodoIds?.length === 1 && session) learningStartIntentRef.current = { userId: session.user.id, todoId: selectedTodoIds[0] };

    if (blockingRecoveryRequests.length > 0) {
      setResumeStartAfterRecoveryUnlock(useSuggestion ? "default" : "without-suggestion");
      openRecoveryRoutineModal(blockingRecoveryRequests[0]);
      setMessage("회복 루틴 필요: Slack에서 사유와 보충 계획을 제출해야 다음 공부 세션을 시작할 수 있습니다.");
      return;
    }

    const startGate = canStartStudySessionWithCamera({
      activeSession,
      cameraEnabled: cameraEnabled || cameraReadyOverride,
      cameraRequired: true,
    });

    if (!startGate.allowed) {
      if (startGate.reason === "camera-required") {
        const prompt: CameraSetupPrompt = { mode: "start", useSuggestion };
        // An explicit Windows start can go straight to the native consent dialog.
        // Automatic continuation (for example after recovery) still asks in the page.
        if (directDesktopCamera && isDesktopStudyApp(window)) {
          prompt.todoIds = selectedTodoIds;
          prompt.focusId = focusId;
          const revision = scenicRouteRef.current.revision;
          const seenSessionId = sharedStudySnapshotRef.current?.active_session?.id;
          prompt.directStartStillValid = () => {
            const state = readDeviceStudyRef.current();
            const syncedSessionId = sharedStudySnapshotRef.current?.active_session?.id;
            return scenicRouteRef.current.revision === revision && (!scenicOpen || scenicOpenRef.current)
              && state.session === null && (!syncedSessionId || syncedSessionId === seenSessionId)
              && !recoveryBlocksStartRef.current;
          };
          await confirmCameraSetupPrompt(prompt);
          return;
        }
        setCameraSetupPrompt(prompt);
        setCameraMessage("출석하려면 카메라 감시를 먼저 켜야 합니다.");
        return;
      }

      setMessage("이미 진행 중인 집중 세션이 있습니다.");
      return;
    }

    const todoSelection = shouldRequestSessionTodoSelection({
      activeSession: Boolean(activeSession),
      incompleteTodayTodos,
      selectedTodoIds,
    });

    if (todoSelection.required) {
      if (todoSelection.reason === "no-todos") {
        setMessage("이번 세션에서 할 일을 추가하거나 선택하세요.");
        openSessionTodoSelection(cameraReadyOverride, "start", useSuggestion);
        return;
      }

      openSessionTodoSelection(cameraReadyOverride, "start", useSuggestion);
      return;
    }

    const currentId = resolveCurrentTodo(selectedTodoIds ?? [], focusId ?? currentSessionTodoId);
    if (!currentId) { openSessionTodoSelection(cameraReadyOverride, "start", useSuggestion); return; }
    await runActualAction({ action: "start", todoIds: selectedTodoIds ?? [], currentTodoId: currentId, excludedSeconds: 0 });

  }

  function hydrateActualTracking(tracking: ActualTracking) {
    if (cameraCounterSessionRef.current !== tracking.session_id) {
      cameraCounterSessionRef.current = tracking.session_id;
      carriedCameraExcludedSecondsRef.current = 0;
    }
    carriedCameraExcludedSecondsRef.current = reconcileCameraCounter(
      carriedCameraExcludedSecondsRef.current, getCurrentExcludedSeconds(presenceStateRef.current), tracking.excluded_seconds,
      actualTrackingRef.current?.session_id !== tracking.session_id,
    );
    if (actualTrackingRef.current?.current_todo_id !== tracking.current_todo_id) setCurrentSessionTodoId(null);
    const received = { ...tracking, received_at_ms: Date.now() };
    actualTrackingRef.current = received;
    setActualTracking(received);
  }

  function setPendingActualIntent(intent: ActualIntent | null) {
    actualIntentRef.current = intent;
    setActualIntent(intent);
  }

  function cancelActualAction() {
    if (busy || actualIntentRef.current?.uncertain) return;
    scenicStartIntentRef.current = null;
    const action = actualIntentRef.current?.input.action;
    setPendingActualIntent(null);
    setActualNotice("");
    setActualError("");
    if (action === "start" || action === "resume") {
      stopCameraMonitoring({ recordEvent: false, preserveExcludedSeconds: action === "resume" });
      cameraSessionStartingRef.current = false;
    }
    setMessage("일정과 공부 상태를 변경하지 않았어요.");
    window.requestAnimationFrame(() => actualReturnFocusRef.current?.focus());
  }

  function applyActualResult(result: ActualResult) {
    learningStartIntentRef.current = null;
    const updated = result.session;
    if (result.preview.action === "start") resetPresenceState();
    hydrateActualTracking(result.tracking);
    setStudySessions(current => [updated, ...current.filter(item => item.id !== updated.id)]);
    setStudyTodos(current => sortTodos([...result.tracking.todos, ...current.filter(todo => !result.tracking.todos.some(linked => linked.id === todo.id))]));
    setStudySessionTodoLinks(current => [
      ...current.filter(link => link.session_id !== updated.id),
      ...result.tracking.todos.map(todo => ({ id: `actual-${updated.id}-${todo.id}`, user_id: session!.user.id, session_id: updated.id, todo_id: todo.id, linked_at: result.tracking.tracking_started_at ?? updated.started_at, completed_during_session: false })),
    ]);
    const deadline = updated.lease_expires_at ? Date.parse(updated.lease_expires_at) : Number.NaN;
    persistSessionLease(updated.id, Number.isFinite(deadline) ? deadline : createSessionLeaseDeadlineMs(Date.now()));
    persistStudySessionActivity(updated.id);
    clearBreakReturnPlan();
    if (getCameraStreamHealth(cameraStreamRef.current).ok) {
      cameraSessionIdRef.current = updated.id;
      rememberCameraMonitoringIntent(updated.id);
      if (result.preview.action !== "switch") void claimCameraOwnership(updated.id, result.preview.action === "resume");
    }
    if (result.preview.action === "start" && session?.user.id) {
      const owner = session.user.id;
      void seedStudySessionScenery(updated.id, getAtmosphereController(window).getDeviceBackground(), () => currentUserIdRef.current === owner);
      void recordCameraPresenceEvent(owner, updated.id, "camera_started", { metadata: { source: "web-camera", requiredForAttendance: true } })
        .catch(error => { if (currentUserIdRef.current === owner) setCameraMessage(formatNotificationError(error)); });
    }
    setCameraSetupPrompt(null);
    sessionTodoSuggestionRef.current = null;
    cameraSessionStartingRef.current = false;
    setCurrentSessionTodoId(result.tracking.current_todo_id);
    setNowMs(Date.now());
    setMessage(result.preview.action === "start" ? "집중 세션을 시작했습니다." : result.preview.action === "resume" ? "공부를 다시 시작했습니다." : "현재 집중할 일을 전환했습니다.");
  }

  async function runActualAction(input?: ActualInput, retryIntent?: ActualIntent): Promise<boolean> {
    const userId = session?.user.id;
    if (!userId || !dashboardReady || sessionStartRequestRef.current || (actualIntentRef.current && !retryIntent)) return false;
    if (input?.action !== "start" && !retryIntent && !actualTrackingRef.current) return false;
    const scenicIntent = scenicStartIntentRef.current;
    const controller = new AbortController();
    sessionStartRequestRef.current = controller;
    const revision = ++actualStateRevisionRef.current;
    if (!retryIntent) actualReturnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const isCurrent = () => currentUserIdRef.current === userId && revision === actualStateRevisionRef.current && !controller.signal.aborted;
    // Invalidate any snapshot taken before the session-start mutation.
    dashboardAbortRef.current?.abort();
    dashboardAttemptRef.current += 1;
    setDashboardLoading(false);
    setBusy(true);
    setActualError("");
    let committed = false;
    let intent = retryIntent;
    const flow = createActualStudyFlow({ rpc: async (name, args) => {
      const { data, error } = await runBoundedRequest(signal => supabase.rpc(name, args).abortSignal(signal), { signal: controller.signal });
      if (error) throw error;
      if (!isCurrent()) throw new DOMException("Stale account", "AbortError");
      return data;
    }});
    try {
      if (!intent && input) {
        intent = await flow.prepare(input);
        if (!isCurrent()) return false;
        if (intent.preview.changes.length > 0) {
          setActualNotice("");
          setPendingActualIntent(intent);
          return false;
        }
      }
      if (!intent) return false;
      if (getCameraStreamHealth(cameraStreamRef.current).ok && !deviceStudyTrackerRef.current?.prepare(userId)) {
        throw new Error("이 기기의 공부 상태를 저장하지 못했어요. 저장 공간과 브라우저 설정을 확인한 뒤 다시 시도해 주세요.");
      }
      const outcome = await flow.confirm(intent, intent.input.action === "start" ? 0 : getActiveCameraExcludedSeconds());
      if (!isCurrent()) return false;
      if (outcome.kind === "review") {
        setActualNotice("공부 상태나 시간이 바뀌어 새 제안을 가져왔어요. 변경 내용을 다시 확인해 주세요.");
        setPendingActualIntent(outcome.intent);
        return false;
      }
      setPendingActualIntent(null);
      applyActualResult(outcome.result);
      if ((outcome.result.preview.action === "start" || outcome.result.preview.action === "resume")
        && scenicIntent && scenicStartIntentRef.current === scenicIntent && scenicIntent.userId === userId
        && scenicRouteRef.current.revision === scenicIntent.revision
        && scenicRouteRef.current.section === "today" && scenicRouteRef.current.domain === "focus") setScenicOpen(true);
      if (scenicStartIntentRef.current === scenicIntent) scenicStartIntentRef.current = null;
      committed = true;
      return true;
    } catch (error) {
      if (!isCurrent()) return false;
      const help = actualStudyErrorMessage(error);
      setMessage(help);
      if (intent) {
        setPendingActualIntent({ ...intent });
        setActualError(help);
      } else {
        if (scenicStartIntentRef.current === scenicIntent) scenicStartIntentRef.current = null;
        if (input?.action === "start" || input?.action === "resume") stopCameraMonitoring({ recordEvent: false, preserveExcludedSeconds: input.action === "resume" });
        cameraSessionStartingRef.current = false;
      }
      return false;
    } finally {
      if (sessionStartRequestRef.current === controller) sessionStartRequestRef.current = null;
      if (isCurrent()) {
        setBusy(false);
        if (committed) void loadDashboard(userId);
        if (committed) void studyDeviceSyncRef.current?.refresh();
      }
    }
  }

  function planStudyBreakReturn(durationMinutes: number) {
    if (!activeSessionPaused) return;
    const currentNowMs = Date.now();
    const deadlineMs = createStudyBreakReturnDeadlineMs({ nowMs: currentNowMs, durationMinutes });
    if (deadlineMs === null) return;
    persistStudyBreakReturnDeadlineMs(window.localStorage, breakReturnStorageKey, deadlineMs);
    setBreakReturnDeadlineMs(deadlineMs);
    setNowMs(currentNowMs);
  }

  function extendStudyBreakReturn(durationMinutes: number) {
    if (!activeSessionPaused) return;
    const currentNowMs = Date.now();
    const deadlineMs = extendStudyBreakReturnDeadlineMs({
      deadlineMs: breakReturnDeadlineMs,
      nowMs: currentNowMs,
      durationMinutes,
    });
    if (deadlineMs === null) return;
    persistStudyBreakReturnDeadlineMs(window.localStorage, breakReturnStorageKey, deadlineMs);
    setBreakReturnDeadlineMs(deadlineMs);
    setNowMs(currentNowMs);
  }

  function clearBreakReturnPlan() {
    clearStudyBreakReturnDeadline(window.localStorage, breakReturnStorageKey);
    setBreakReturnDeadlineMs(null);
  }

  async function pauseTimer() {
    if (!activeSession || activeSessionPaused || busy || sessionStartRequestRef.current || actualIntentRef.current || !actualTrackingRef.current) return;
    const userId = session?.user.id;
    const controller = new AbortController();
    sessionStartRequestRef.current = controller;
    const revision = ++actualStateRevisionRef.current;
    const isCurrent = () => currentUserIdRef.current === userId && revision === actualStateRevisionRef.current && !controller.signal.aborted;
    dashboardAbortRef.current?.abort();
    dashboardAttemptRef.current += 1;
    setBusy(true);
    try {
      const { data, error } = await runBoundedRequest(signal => supabase.rpc("pause_actual_study_session", {
        p_session_id: activeSession.id,
        p_excluded_seconds: getActiveCameraExcludedSeconds(),
      }).abortSignal(signal), { signal: controller.signal });
      if (!isCurrent()) return;
      if (error) throw error;

      const pausedSession = data as StudySession;
      setStudySessions((current) => [
        pausedSession,
        ...current.filter((item) => item.id !== pausedSession.id),
      ]);
      if (cameraSessionIdRef.current === pausedSession.id && getCameraStreamHealth(cameraStreamRef.current).ok) {
        rememberCameraMonitoringIntent(pausedSession.id);
      }
      stopCameraMonitoring({ recordEvent: true, preserveExcludedSeconds: true, preserveIntent: true });
      cameraAutoRestoreAttemptedRef.current = false;
      setCameraSetupPrompt(null);
      persistStudySessionActivity(pausedSession.id);
      setNowMs(Date.now());
      setMessage("휴식을 시작했습니다. 공부 시간은 멈추고 세션 유지 시간은 계속 흐릅니다.");
      const { data: tracking, error: trackingError } = await runBoundedRequest(signal => supabase.rpc("get_actual_study_state", { p_session_id: pausedSession.id }).abortSignal(signal), { signal: controller.signal });
      if (!trackingError && tracking && isCurrent()) hydrateActualTracking(tracking as ActualTracking);
    } catch (error) {
      if (isCurrent()) setMessage(formatError(error));
    } finally {
      if (sessionStartRequestRef.current === controller) sessionStartRequestRef.current = null;
      if (isCurrent()) setBusy(false);
    }
  }

  function requestResumeTimer() {
    if (!activeSession || !activeSessionPaused || !actualTrackingRef.current || actualIntentRef.current || cameraSessionStartingRef.current) return;
    requestScenicStudyEntry();
    if (!actualTrackingRef.current.todos.some(todo => !todo.is_completed)) {
      openSessionTodoSelection(false, "resume");
      return;
    }
    void prepareResume();
  }

  async function prepareResume(todoIds?: string[], focusId?: string) {
    if (!activeSession || !activeSessionPaused || busy || cameraSessionStartingRef.current || sessionStartRequestRef.current || actualIntentRef.current) return;
    const snapshot = sharedStudySnapshotRef.current;
    if (snapshot?.camera && !getSharedCameraView(snapshot, studyClientId).isOwner) {
      await resumeTimer(todoIds, focusId);
      return;
    }
    const prompt: CameraSetupPrompt = { mode: "break-resume", todoIds, focusId };
    if (!isDesktopStudyApp(window)) {
      setCameraSetupPrompt(prompt);
      return;
    }
    const revision = scenicRouteRef.current.revision;
    const sessionId = activeSession.id;
    prompt.directStartStillValid = () => {
      const state = readDeviceStudyRef.current();
      const latest = sharedStudySnapshotRef.current;
      const deadline = cameraRecoveryContextRef.current.deadlineMs;
      const camera = getSharedCameraView(latest, studyClientId);
      return state.userId === session?.user.id && state.session?.id === sessionId && state.session.paused
        && scenicRouteRef.current.revision === revision && (!scenicOpen || scenicOpenRef.current)
        && actualTrackingRef.current?.session_id === sessionId && !actualIntentRef.current
        && !endSessionInFlightRef.current && !sessionStartRequestRef.current
        && deadline !== null && camera.clockMs < deadline && (!latest?.camera || camera.isOwner)
        && (!snapshot?.camera || latest?.camera?.generation === snapshot.camera.generation)
        // Immediately after a local pause, the previous snapshot may still say "active".
        && (latest === snapshot || (latest?.active_session?.id === sessionId
          && latest.active_session.paused_at === activeSession.paused_at));
    };
    await confirmCameraSetupPrompt(prompt);
  }

  async function resumeTimer(selectedIds?: string[], selectedFocus?: string) {
    if (!activeSession || !activeSessionPaused || !actualTrackingRef.current) return false;
    const linkedIds = actualTrackingRef.current.todos.filter(todo => !todo.is_completed).map(todo => todo.id);
    // Only the empty-incomplete recovery path may add a newly selected today todo.
    const ids = linkedIds.length ? linkedIds : selectedIds ?? [];
    const currentId = resolveCurrentTodo(ids, selectedFocus ?? currentSessionTodoId ?? actualTrackingRef.current.current_todo_id);
    if (!currentId) { setMessage("재개할 현재 할 일을 먼저 선택해 주세요."); return false; }
    return runActualAction({ action: "resume", sessionId: activeSession.id, todoIds: ids, currentTodoId: currentId, excludedSeconds: getActiveCameraExcludedSeconds() });
  }

  async function endTimer(options: {
    expiredLease?: boolean;
    excludedSeconds?: number;
    successMessage?: string;
    completedTodoIds?: string[];
    reflection?: SessionReflectionDraft;
  } = {}): Promise<boolean> {
    if (!activeSession || !actualTrackingRef.current || actualIntentRef.current) return false;
    if (options.expiredLease && actualTrackingRef.current.session_id !== activeSession.id) return false;

    const endingSession = activeSession;
    const owner = session?.user.id;
    const ownsRequest = () => Boolean(owner && currentUserIdRef.current === owner && endSessionInFlightRef.current === endingSession.id);
    const isCurrent = () => ownsRequest() && (!sessionLeaseContextRef.current.sessionId || sessionLeaseContextRef.current.sessionId === endingSession.id);
    if (endSessionInFlightRef.current === endingSession.id) {
      return false;
    }

    const sessionTodoSummary = summarizeSessionTodos(activeSessionTodos);
    const excludedSeconds = Math.max(
      0,
      Math.floor(options.excludedSeconds ?? getActiveCameraExcludedSeconds()),
    );

    endSessionInFlightRef.current = endingSession.id;
    setBusy(true);
    try {
      const endRequest = () => supabase.rpc("end_study_session", {
        p_session_id: endingSession.id,
        p_excluded_seconds: excludedSeconds,
      });
      const { error } = options.reflection && reflectionLearningMode
        ? await continuity.mutate(signal => completeLearningSession(supabase, { sessionId: endingSession.id, excludedSeconds, completedTodoIds: options.completedTodoIds ?? [], reflection: normalizeLearningReflection(options.reflection!) }, { signal })).then(() => ({ error: null }))
        : options.reflection
        ? await supabase.rpc("complete_study_session", {
            p_session_id: endingSession.id,
            p_excluded_seconds: excludedSeconds,
            p_completed_todo_ids: options.completedTodoIds ?? [],
            p_focus_score: options.reflection.focusScore,
            p_energy_score: options.reflection.energyScore,
            p_interruption_reason: options.reflection.interruptionReason,
            p_note: options.reflection.note,
            p_next_action: options.reflection.nextAction,
          })
        : options.expiredLease
        ? await runBoundedRequest(signal => endRequest().abortSignal(signal))
        : await endRequest();

      if (!isCurrent()) {
        if (ownsRequest() && options.reflection) setLearningError("현재 세션이 바뀌었어요. 이전 세션 초안을 보존했어요. 최신 기록을 다시 확인해 주세요.");
        return false;
      }

      if (error) {
        if (isStaleActiveSessionEndError(error)) {
          forgetCameraMonitoringIntent();
          forgetSessionLease(endingSession.id);
          clearBreakReturnPlan();
          forgetStudySessionActivity(endingSession.id);
          setEndSessionCompletionModalOpen(false);
          setSelectedEndSessionCompletionTodoIds([]);
          setMessage("\uC774\uBBF8 \uC885\uB8CC\uB41C \uC138\uC158 \uC0C1\uD0DC\uB97C \uC0C8\uB85C\uACE0\uCE68\uD588\uC2B5\uB2C8\uB2E4.");
          if (session?.user.id) {
            await loadDashboard(session.user.id);
          }
          return true;
        }

        if (!options.expiredLease) setMessage(error.message);
        return false;
      }

      if (session?.user.id) {
        forgetCameraMonitoringIntent();
        forgetSessionLease(endingSession.id);
        clearBreakReturnPlan();
        forgetStudySessionActivity(endingSession.id);
        setMessage(options.successMessage ?? sessionTodoSummary.message);
        if (options.reflection) {
          setEndSessionCompletionModalOpen(false);
          setSelectedEndSessionCompletionTodoIds([]);
          setSessionReflectionDraft({
            focusScore: 3, energyScore: 3, interruptionReason: "none", note: "", nextAction: "",
          });
        }
        await loadDashboard(session.user.id);
      }
      return true;
    } catch (error) {
      if (!options.expiredLease && isCurrent()) {
        setLearningError(learningErrorMessage(error));
        continuity.refresh();
        if (owner) void loadDashboard(owner);
      }
      return false;
    } finally {
      if (ownsRequest()) { endSessionInFlightRef.current = null; setBusy(false); }
    }
  }

  function cleanupCameraResources() {
    cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
    cameraStreamRef.current = null;
    presenceDetectorRef.current?.close();
    presenceDetectorRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }

  function getActiveCameraExcludedSeconds() {
    const view = getSharedCameraView(sharedStudySnapshotRef.current, studyClientId);
    if (!view.isOwner && sharedStudySnapshotRef.current?.active_session?.id === activeSession?.id) return view.excludedSeconds;
    return carriedCameraExcludedSecondsRef.current + getCurrentExcludedSeconds(presenceStateRef.current);
  }

  async function claimCameraOwnership(sessionId: string, takeover = false, isCurrent = () => true) {
    const sync = studyDeviceSyncRef.current;
    if (!sync || !session?.user.id) return false;
    const current = () => isCurrent() && currentUserIdRef.current === session.user.id;
    try {
      const result = await sync.claim(sessionId, { takeover, deviceType: isEmbeddedStudyApp(window) ? "android" : "browser" });
      if (!current()) return false;
      if (!result?.accepted || result.camera?.owner_client_id !== studyClientId) {
        setCameraMessage("다른 기기에서 감시 중입니다. 이 기기에서 이어서 공부를 선택해 주세요.");
        return false;
      }
      carriedCameraExcludedSecondsRef.current = Math.max(carriedCameraExcludedSecondsRef.current, result.tracking?.excluded_seconds ?? 0);
      return true;
    } catch {
      if (!current()) return false;
      setSharedStudyError("카메라 감시 기기 연결을 확인하지 못했어요. 상태를 다시 확인해 주세요.");
      return false;
    }
  }

  async function publishCameraState(status?: "watching" | "absent" | "off" | "error") {
    const sync = studyDeviceSyncRef.current;
    const snapshot = sync?.read();
    const camera = snapshot?.camera;
    if (!sync || !camera || camera.owner_client_id !== studyClientId || camera.session_id !== activeSession?.id || activeSessionPaused) return null;
    const currentStatus = status ?? (!cameraEnabled ? "off" : cameraStatus === "error" || !getCameraStreamHealth(cameraStreamRef.current).ok ? "error" : presenceStateRef.current.absenceSeconds > 0 ? "absent" : "watching");
    try {
      return await sync.report(camera.session_id, camera.generation, { status: currentStatus, excludedSeconds: carriedCameraExcludedSecondsRef.current + getCurrentExcludedSeconds(presenceStateRef.current) });
    } catch { return null; }
  }

  function preserveCurrentCameraExcludedSeconds() {
    carriedCameraExcludedSecondsRef.current = getActiveCameraExcludedSeconds();
  }

  function resetPresenceState(now = Date.now()) {
    const nextState = createPresenceState(now);
    presenceStateRef.current = nextState;
    setPresenceState(nextState);
  }

  function markCameraHealthIssue(reason: string) {
    preserveCurrentCameraExcludedSeconds();
    resetPresenceState();
    setCameraStatus(reason === "no-current-frame" || reason === "no-video-size" ? "starting" : "error");
    setCameraMessage(cameraHealthMessage(reason));
  }

  async function handleCameraFrameHealthIssue(reason: string) {
    if (cameraRecoveryInFlightRef.current || document.visibilityState !== "visible") return;
    const recovery = updateCameraFrameRecoveryState(cameraFrameRecoveryStateRef.current, {
      reason,
      nowMs: Date.now(),
    });
    cameraFrameRecoveryStateRef.current = recovery.state;

    if (recovery.action === "restart") {
      if (cameraRecoveryInFlightRef.current) {
        return;
      }
      cameraRecoveryInFlightRef.current = true;
      cameraAutoRestoreAttemptedRef.current = true;
      setCameraStatus("starting");
      setCameraMessage("카메라 영상이 멈춰 다시 연결하고 있습니다.");
      const pending = restartCameraMonitoring();
      const recoveryAttempt = cameraStartAttemptRef.current;
      try {
        const restored = await pending;
        if (!restored && cameraStartAttemptRef.current === recoveryAttempt
          && cameraRecoveryContextRef.current.enabled && document.visibilityState === "visible") {
          cleanupCameraResources();
          setCameraEnabled(false);
          setCameraStatus("error");
          setCameraSetupPrompt({ mode: "resume" });
        }
      } finally {
        if (cameraStartAttemptRef.current === recoveryAttempt) cameraRecoveryInFlightRef.current = false;
      }
      return;
    }

    if (recovery.action === "fail") {
      preserveCurrentCameraExcludedSeconds();
      cleanupCameraResources();
      cameraFrameRecoveryStateRef.current = createCameraFrameRecoveryState();
      setCameraEnabled(false);
      setCameraStatus("error");
      setCameraMessage("카메라 영상을 불러오지 못했습니다. 카메라 감시를 다시 켜주세요.");
      resetPresenceState();
      return;
    }

    markCameraHealthIssue(reason);
  }

  function readCameraFramePixels(video: HTMLVideoElement) {
    const canvas = cameraFrameCanvasRef.current ?? document.createElement("canvas");
    cameraFrameCanvasRef.current = canvas;
    canvas.width = 32;
    canvas.height = 24;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) {
      return null;
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    return context.getImageData(0, 0, canvas.width, canvas.height).data;
  }

  function rememberCameraMonitoringIntent(sessionId: string) {
    if (session?.user.id) deviceStudyTrackerRef.current?.mark(session.user.id, sessionId);
    if (!session?.user.id || !sessionId) return;

    window.localStorage.setItem(
      cameraMonitoringIntentKey(session.user.id),
      JSON.stringify(
        createCameraMonitoringIntent({
          userId: session.user.id,
          sessionId,
          savedAtMs: Date.now(),
        }),
      ),
    );
  }

  function forgetCameraMonitoringIntent() {
    if (!session?.user.id) return;

    window.localStorage.removeItem(cameraMonitoringIntentKey(session.user.id));
  }

  function stopCameraMonitoring({
    recordEvent = false,
    preserveExcludedSeconds = false,
    preserveIntent = false,
  }: { recordEvent?: boolean; preserveExcludedSeconds?: boolean; preserveIntent?: boolean } = {}) {
    const stoppedSessionId = cameraSessionIdRef.current;
    if (preserveExcludedSeconds) {
      preserveCurrentCameraExcludedSeconds();
    }
    cameraStartAttemptRef.current += 1;
    cameraRecoveryContextRef.current.enabled = false;
    cameraSessionStartingRef.current = false;
    cleanupCameraResources();
    cameraSessionIdRef.current = null;
    warningInFlightRef.current = false;
    cameraRecoveryInFlightRef.current = false;
    cameraFrameRecoveryStateRef.current = createCameraFrameRecoveryState();
    setCameraEnabled(false);
    setCameraStatus("idle");
    setCameraMessage("");
    setCameraDiagnosticReason(null);
    resetPresenceState();
    if (recordEvent && !preserveIntent) {
      forgetCameraMonitoringIntent();
    }

    if (recordEvent && session?.user.id && stoppedSessionId) {
      void recordCameraPresenceEvent(session.user.id, stoppedSessionId, "camera_stopped", {
        metadata: { source: "web-camera" },
      }).catch(() => undefined);
    }
  }

  async function startCameraMonitoring({
    allowWithoutSession = false,
    restart = false,
    automatic = false,
    takeover = false,
    canContinue = () => true,
  }: { allowWithoutSession?: boolean; restart?: boolean; automatic?: boolean; takeover?: boolean; canContinue?: () => boolean } = {}) {
    if (cameraEnabled && !restart) {
      return true;
    }

    if ((!activeSession && !allowWithoutSession) || !session?.user.id) {
      setCameraMessage("공부 세션을 시작한 뒤 카메라 감시를 켤 수 있습니다.");
      return false;
    }

    const support = getCameraSupport(window);
    if (!support.supported) {
      setCameraStatus("error");
      setCameraDiagnosticReason(null);
      setCameraMessage(
        support.reason === "secure-context-required"
          ? "HTTPS 또는 localhost에서만 카메라를 사용할 수 있습니다."
          : "이 브라우저에서는 카메라를 사용할 수 없습니다.",
      );
      return false;
    }

    const startAttempt = cameraStartAttemptRef.current + 1;
    cameraStartAttemptRef.current = startAttempt;
    const owner = session.user.id;
    const sessionId = activeSession?.id;
    const isCurrentAttempt = () => {
      if (cameraStartAttemptRef.current !== startAttempt || currentUserIdRef.current !== owner || !canContinue()) return false;
      if (!automatic) return true;
      const context = cameraRecoveryContextRef.current;
      const desktopReloadRestore = isDesktopStudyApp(window) && !restart && cameraAutoRestoreAttemptedRef.current;
      return document.visibilityState === "visible" && (context.enabled || desktopReloadRestore) && context.userId === owner
        && context.sessionId === sessionId && !context.paused && context.deadlineMs !== null
        && Date.now() < context.deadlineMs && !sessionStartRequestRef.current && !actualIntentRef.current
        && endSessionInFlightRef.current !== sessionId;
    };
    if (!isCurrentAttempt()) return false;
    if (!deviceStudyTrackerRef.current?.prepare(owner, false)) {
      const help = "이 기기의 공부 상태를 저장하지 못했어요. 저장 공간과 브라우저 설정을 확인한 뒤 다시 시도해 주세요.";
      setCameraStatus("error");
      setCameraDiagnosticReason(null);
      setCameraMessage(help);
      setMessage(help);
      return false;
    }
    if (restart) {
      preserveCurrentCameraExcludedSeconds();
      resetPresenceState();
    }
    setCameraStatus("starting");
    setCameraMessage("카메라 준비 중");
    setCameraDiagnosticReason(null);
    let acquiredStream: MediaStream | null = null;
    let acquiredDetector: UpperBodyPresenceDetector | null = null;
    const validateAutomaticSession = async () => {
      const { data: latest, error } = await runBoundedRequest(signal => supabase.from("study_sessions")
        .select("id,user_id,status,ended_at,paused_at,lease_expires_at")
        .eq("user_id", owner).eq("id", sessionId!).abortSignal(signal).maybeSingle());
      if (!isCurrentAttempt()) return false;
      if (error) throw error;
      if (!latest || latest.id !== sessionId || latest.user_id !== owner || latest.status !== "active"
        || latest.ended_at || latest.paused_at || !Number.isFinite(Date.parse(latest.lease_expires_at ?? ""))
        || Date.parse(latest.lease_expires_at) <= Date.now()) {
        stopCameraMonitoring({ preserveExcludedSeconds: true });
        cameraAutoRestoreAttemptedRef.current = true;
        await loadDashboard(owner);
        return false;
      }
      return true;
    };

    try {
      if (automatic && !await validateAutomaticSession()) return false;
      const permission = isDesktopStudyApp(window)
        ? automatic ? "unavailable" : await desktopRequest<{ allowed: boolean }>(window, "cameraConsent").then(result => result.allowed ? "granted" : "cancelled")
        : await requestNativeCameraPermission(window, automatic ? 5000 : 120000, { interactive: !automatic });
      if (!isCurrentAttempt()) return false;
      if (automatic && !isEmbeddedStudyApp(window)) {
        const browserPermission = await navigator.permissions?.query({ name: "camera" as PermissionName }).catch(() => null);
        if (!isCurrentAttempt()) return false;
        if (browserPermission?.state !== "granted") {
          if (isDesktopStudyApp(window)) {
            setCameraStatus("error");
            setNativeCameraPermissionDenied(browserPermission?.state === "denied");
          }
          setCameraMessage("카메라 권한을 확인할 수 없어요. 카메라 감시를 직접 다시 켜주세요.");
          return false;
        }
      }
      if (["denied", "blocked", "cancelled"].includes(permission) || (automatic && isEmbeddedStudyApp(window) && permission !== "granted")) {
        setCameraStatus("error");
        setNativeCameraPermissionDenied(permission !== "cancelled" && !(automatic && permission === "blocked"));
        setCameraDiagnosticReason(permission === "cancelled" ? null : "permission-denied");
        setCameraMessage(automatic && permission === "blocked"
          ? "자동 복구를 사용할 수 없어요. 최신 APK로 업데이트하거나 카메라 감시를 직접 다시 켜주세요."
          : permission === "cancelled"
          ? "카메라 권한 요청을 취소했어요. 준비되면 다시 눌러 주세요."
          : "카메라 권한이 없어요. 다시 요청하거나 앱 설정 → 권한 → 카메라에서 허용한 뒤 다시 눌러 주세요.");
        return false;
      }
      setNativeCameraPermissionDenied(false);
      if (restart) {
        cleanupCameraResources();
      }
      const stream = await requestCameraStreamWithTimeout(() =>
        navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 640 },
            height: { ideal: 480 },
          },
          audio: false,
        }),
      );
      acquiredStream = stream;

      if (!isCurrentAttempt()) {
        stream.getTracks().forEach((track) => track.stop());
        return false;
      }

      cameraStreamRef.current = stream;

      const detector = await createUpperBodyPresenceDetector();
      acquiredDetector = detector;
      if (!isCurrentAttempt() || (automatic && !await validateAutomaticSession())) {
        detector.close();
        stream.getTracks().forEach((track) => track.stop());
        if (cameraStreamRef.current === stream) cameraStreamRef.current = null;
        if (videoRef.current?.srcObject === stream) videoRef.current.srcObject = null;
        return false;
      }

      presenceDetectorRef.current = detector;
      acquiredDetector = null;
      acquiredStream = null;
      const disposePreparedCamera = () => {
        detector.close();
        stream.getTracks().forEach(track => track.stop());
        if (presenceDetectorRef.current === detector) presenceDetectorRef.current = null;
        if (cameraStreamRef.current === stream) cameraStreamRef.current = null;
        if (videoRef.current?.srcObject === stream) videoRef.current.srcObject = null;
      };
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      if (!isCurrentAttempt()) { disposePreparedCamera(); return false; }
      if (activeSession && !activeSessionPaused) {
        if (!getCameraStreamHealth(stream).ok || !await claimCameraOwnership(activeSession.id, takeover, isCurrentAttempt)) {
          disposePreparedCamera();
          if (isCurrentAttempt()) setCameraStatus("idle");
          return false;
        }
        if (!isCurrentAttempt()) { disposePreparedCamera(); return false; }
      }
      cameraSessionIdRef.current = activeSession?.id ?? null;
      if (activeSession?.id) {
        rememberCameraMonitoringIntent(activeSession.id);
      }
      resetPresenceState();
      if (!restart) cameraFrameRecoveryStateRef.current = createCameraFrameRecoveryState();
      setCameraEnabled(true);
      setCameraStatus("watching");
      setCameraMessage("카메라 감시 중");
      setCameraDiagnosticReason("visible-frame");
      if (activeSession) {
        await recordCameraPresenceEvent(session.user.id, activeSession.id, "camera_started", {
          metadata: { source: "web-camera" },
        });
      }
      return true;
    } catch (error) {
      acquiredStream?.getTracks().forEach((track) => track.stop());
      acquiredDetector?.close();
      if (!isCurrentAttempt()) {
        return false;
      }

      const timedOut = isCameraStartTimeoutError(error);
      cleanupCameraResources();
      setCameraEnabled(false);
      setCameraStatus("error");
      setCameraDiagnosticReason(
        error instanceof DOMException && ["NotAllowedError", "PermissionDeniedError"].includes(error.name)
          ? "permission-denied"
          : "unknown-error",
      );
      setCameraMessage(
        timedOut
          ? "카메라 연결이 지연됐어요. 연결 상태와 카메라 권한을 확인한 뒤 다시 시도해 주세요."
          : formatCameraError(error),
      );

      const denied = error instanceof DOMException && ["NotAllowedError", "PermissionDeniedError"].includes(error.name);
      setNativeCameraPermissionDenied(denied && (isEmbeddedStudyApp(window) || isDesktopStudyApp(window)));
      if (denied && activeSession) {
        await recordCameraPresenceEvent(session.user.id, activeSession.id, "camera_permission_denied", {
          metadata: { source: "web-camera" },
        }).catch(() => undefined);
      }
      return false;
    }
  }

  async function restartCameraMonitoring() {
    return await startCameraMonitoring({ restart: true, automatic: true });
  }

  async function toggleCameraMonitoring() {
    if (cameraEnabled) {
      stopCameraMonitoring({ recordEvent: true, preserveExcludedSeconds: true });
      await publishCameraState("off");
      void sendCameraRequiredWarning();
      return;
    }

    await startCameraMonitoring({ takeover: Boolean(activeSession && sharedCameraView.remote) });
  }

  function closeCameraSetupPrompt() {
    scenicStartIntentRef.current = null;
    if (cameraSetupPrompt?.directStartStillValid && cameraSessionStartingRef.current) {
      stopCameraMonitoring({ recordEvent: false, preserveIntent: true, preserveExcludedSeconds: cameraSetupPrompt.mode === "break-resume" });
    }
    if (cameraSetupPrompt?.mode === "start") {
      sessionTodoSuggestionRef.current = null;
      learningStartIntentRef.current = null;
    }
    setCameraSetupPrompt(null);
  }

  async function confirmCameraSetupPrompt(prompt = cameraSetupPrompt) {
    if (!prompt || cameraStatus === "starting" || cameraSessionStartingRef.current) return;
    const { mode: promptMode, directStartStillValid } = prompt;
    const owner = session?.user.id;
    const attempt = cameraStartAttemptRef.current;
    cameraSessionStartingRef.current = promptMode === "start" || Boolean(directStartStillValid);
    const cameraReady = await startCameraMonitoring({ allowWithoutSession: promptMode === "start", canContinue: directStartStillValid });
    if (currentUserIdRef.current !== owner || cameraStartAttemptRef.current > attempt + 1) return;
    const directStartCancelled = directStartStillValid && !directStartStillValid();
    if (directStartCancelled) stopCameraMonitoring({ recordEvent: false, preserveIntent: true, preserveExcludedSeconds: promptMode === "break-resume" });
    if (!cameraReady || directStartCancelled) {
      cameraSessionStartingRef.current = false;
      if (isDesktopStudyApp(window)) {
        const state = readDesktopStudyRef.current();
        if (state.ready && state.userId && state.session === null && !state.cameraActive
          && !sessionStartRequestRef.current && !actualIntentRef.current && !endSessionInFlightRef.current) {
          // Release only this run's cancellable camera preparation. Tracker keeps
          // unresolved commit ('pending') and unreadable storage fail-closed.
          deviceStudyTrackerRef.current?.observe(state.userId, null);
        }
      }
      if (directStartStillValid) setCameraSetupPrompt(directStartCancelled ? null : prompt);
      return;
    }

    setCameraSetupPrompt(null);
    if (promptMode === "start") {
      const intent = learningStartIntentRef.current;
      const focusId = prompt.focusId ?? (prompt.useSuggestion !== false && intent && intent.userId === session?.user.id ? intent.todoId : undefined);
      await startTimer(true, prompt.todoIds ?? (focusId ? [focusId] : undefined), undefined, focusId, { useSuggestion: prompt.useSuggestion });
    } else if (promptMode === "break-resume") {
      cameraSessionStartingRef.current = false;
      const resumed = await resumeTimer(prompt.todoIds, prompt.focusId);
      if (!resumed && !actualIntentRef.current) {
        stopCameraMonitoring({ recordEvent: true, preserveExcludedSeconds: true });
      }
    } else {
      cameraSessionStartingRef.current = false;
    }
  }

  async function sendCameraRequiredWarning() {
    if (!activeSession || !session) return;
    const camera = studyDeviceSyncRef.current?.read()?.camera;
    if (!camera || camera.owner_client_id !== studyClientId || !getSharedCameraView(studyDeviceSyncRef.current?.read() ?? null, studyClientId).canPublish) return;
    const attempt = cameraStartAttemptRef.current;
    const stillRequired = () => currentUserIdRef.current === session.user.id
      && cameraStartAttemptRef.current === attempt && !getCameraStreamHealth(cameraStreamRef.current).ok
      && studyDeviceSyncRef.current?.read()?.camera?.generation === camera.generation
      && studyDeviceSyncRef.current?.read()?.camera?.session_id === activeSession.id
      && getSharedCameraView(studyDeviceSyncRef.current?.read() ?? null, studyClientId).canPublish;
    if (!stillRequired()) return;

    const now = Date.now();
    if (now - lastCameraRequiredWarningAtRef.current < cameraRequiredWarningCooldownMs) {
      return;
    }
    try {
      const published = await publishCameraState("off");
      if (!published?.accepted || !stillRequired()) return;
      const result = await sendCameraPresenceWarning(session, {
        sessionId: activeSession.id,
        absenceSeconds: 0,
        detectedAt: new Date().toISOString(),
        eventType: "camera_required_warning",
        clientId: studyClientId,
        generation: camera.generation,
      });
      if (result.suppressed || !stillRequired()) return;
      lastCameraRequiredWarningAtRef.current = now;
      setCameraMessage(
        result.slackSent
          ? "카메라 켜기 경고를 Slack으로 보냈습니다."
          : "카메라 켜기 경고를 기록했습니다. 이 계정에는 Slack Channel ID가 저장되어 있지 않습니다.",
      );
    } catch (error) {
      setCameraMessage(formatNotificationError(error));
    }
  }

  async function sendAbsenceWarning(nextState: PresenceState) {
    if (!activeSession || !session) return;
    const camera = studyDeviceSyncRef.current?.read()?.camera;
    if (!camera || camera.owner_client_id !== studyClientId || !getSharedCameraView(studyDeviceSyncRef.current?.read() ?? null, studyClientId).canPublish) return;
    const attempt = cameraStartAttemptRef.current;
    const stillAbsent = () => currentUserIdRef.current === session.user.id
      && cameraStartAttemptRef.current === attempt && getCameraStreamHealth(cameraStreamRef.current).ok
      && presenceStateRef.current.absenceSeconds >= 300
      && studyDeviceSyncRef.current?.read()?.camera?.generation === camera.generation
      && studyDeviceSyncRef.current?.read()?.camera?.session_id === activeSession.id
      && getSharedCameraView(studyDeviceSyncRef.current?.read() ?? null, studyClientId).canPublish;
    if (!stillAbsent()) return;

    warningInFlightRef.current = true;
    let recorded = false;

    try {
      const published = await publishCameraState("absent");
      if (!published?.accepted || !stillAbsent()) return;
      const result = await sendCameraPresenceWarning(session, {
        sessionId: activeSession.id,
        absenceSeconds: nextState.absenceSeconds,
        detectedAt: new Date().toISOString(),
        clientId: studyClientId,
        generation: camera.generation,
      });
      if (result.suppressed || !stillAbsent()) return;
      recorded = true;
      setAbsenceWarningPopup({
        absenceSeconds: nextState.absenceSeconds,
        slackSent: result.slackSent,
        slackMissing: result.slackMissing,
      });
      setCameraMessage(
        result.slackSent
          ? "자리 비움 경고를 Slack으로 보냈습니다."
          : "자리 비움 이벤트를 기록했습니다. 설정에서 Slack Channel ID를 저장하면 Slack으로도 받을 수 있습니다.",
      );
    } catch (error) {
      setCameraMessage(formatNotificationError(error));
    } finally {
      if (recorded) {
        const markedState = markPresenceWarningSent(presenceStateRef.current, { nowMs: Date.now() });
        presenceStateRef.current = markedState;
        setPresenceState(markedState);
      }
      warningInFlightRef.current = false;
    }
  }

  async function refreshWebPushStatus() {
    try {
      const nextStatus = await getWebPushStatus();
      setWebPushStatus(nextStatus);
    } catch (error) {
      setMessage(formatNotificationError(error));
    }
  }

  async function refreshSlackStatus(userId: string) {
    try {
      const nextStatus = await getSlackNotificationStatus(userId);
      setSlackStatus(nextStatus);
      if (nextStatus.channelId) {
        setSlackChannelId(nextStatus.channelId);
      }
    } catch {
      setSlackStatus(null);
    }
  }

  function renderTodoList(todos: StudyTodo[], emptyText: string) {
    if (todos.length === 0) {
      return <p className="todo-empty">{emptyText}</p>;
    }

    return (
      <ul className="todo-list">
        {todos.map((todo) => (
          <li className={`todo-item ${todo.is_completed ? "todo-done" : ""}`} key={todo.id}>
            <div className="todo-main">
              <label className="todo-check-row">
                <input
                  type="checkbox"
                  checked={todo.is_completed}
                  disabled={todoBusy || Boolean(activeSession)}
                  title={activeSession ? "\uC138\uC158 \uC911\uC5D0\uB294 \uC885\uB8CC\uD560 \uB54C \uC644\uB8CC\uD560 \uC77C\uC744 \uC120\uD0DD\uD558\uC138\uC694." : undefined}
                  onChange={() => void toggleTodoCompletion(todo)}
                />
                <span className="todo-title">{todo.title}</span>
              </label>
              <div className="todo-meta-row" aria-label={`${todo.title} setting`}>
                {formatTodoScheduleLabel(todo) && (
                  <span className="todo-time-chip">{formatTodoScheduleLabel(todo)}</span>
                )}
                <span className="todo-meta-chip">{formatTodoRepeatLabel(todo)}</span>
                {todo.goal_id && goalTitleById.has(todo.goal_id) && (
                  <span className="todo-goal-chip">{goalTitleById.get(todo.goal_id)}</span>
                )}
              </div>
            </div>
            <div className="todo-actions">
              <button
                className="todo-edit"
                type="button"
                aria-label={`${todo.title} edit`}
                disabled={todoBusy}
                onClick={() => startTodoEditing(todo)}
              >
                <Pencil size={16} />
              </button>
              <button
                className="todo-delete"
                type="button"
                aria-label={`${todo.title} delete`}
                disabled={todoBusy}
                onClick={() => void deleteTodo(todo)}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    );
  }

  function renderTodoScheduleList(todos: StudyTodo[], emptyText: string) {
    if (todos.length === 0) {
      return <p className="todo-empty">{emptyText}</p>;
    }

    return (
      <ul className="todo-list todo-link-list">
        {todos.map((todo) => {
          const isEditingThisTodo = editingTodoId === todo.id;
          return (
            <li className={`todo-item ${todo.is_completed ? "todo-done" : ""} ${isEditingThisTodo ? "todo-link-selected" : ""}`} key={todo.id}>
              <div className="todo-main">
                <label className="todo-check-row">
                  <input
                    type="checkbox"
                    checked={isEditingThisTodo}
                    disabled={todoBusy}
                    title="\uC774 \uD560 \uC77C\uC744 \uD604\uC7AC \uC124\uC815\uD55C \uC2DC\uAC04\uC73C\uB85C \uC2A4\uCF00\uC904\uC5D0 \uB4F1\uB85D"
                    onChange={() => void applyTodoScheduleFromModal(todo)}
                  />
                  <span className="todo-title">{todo.title}</span>
                </label>
                <div className="todo-meta-row" aria-label={`${todo.title} setting`}>
                  {formatTodoScheduleLabel(todo) && (
                    <span className="todo-time-chip">{formatTodoScheduleLabel(todo)}</span>
                  )}
                  <span className="todo-meta-chip">{formatTodoRepeatLabel(todo)}</span>
                  {todo.goal_id && goalTitleById.has(todo.goal_id) && (
                    <span className="todo-goal-chip">{goalTitleById.get(todo.goal_id)}</span>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    );
  }

  function renderDailyPlanner() {
    const hasOverlap = dailyPlanner.segments.some((segment) => segment.overlaps);

    return (
      <div className="daily-planner">
        <div className="daily-planner-layout">
          <div className="planner-wheel-card">
            <svg
              className="planner-wheel"
              viewBox="0 0 360 360"
              role="img"
              aria-label="24시간 생활계획표"
              onClick={openPlannerTodoFromClick}
            >
              <circle className="planner-wheel-bg" cx="180" cy="180" r="168" />
              <circle className="planner-wheel-inner" cx="180" cy="180" r="72" />
              {[0, 90, 180, 270].map((angle) => {
                const outer = getPlannerPoint(angle, 171);
                const inner = getPlannerPoint(angle, 74);
                return (
                  <line
                    className="planner-hour-line"
                    key={angle}
                    x1={inner.x}
                    y1={inner.y}
                    x2={outer.x}
                    y2={outer.y}
                  />
                );
              })}
              {[
                { label: "0시", angle: 0 },
                { label: "6시", angle: 90 },
                { label: "12시", angle: 180 },
                { label: "18시", angle: 270 },
              ].map((mark) => {
                const point = getPlannerPoint(mark.angle, 150);
                return (
                  <text className="planner-hour-label" key={mark.label} x={point.x} y={point.y}>
                    {mark.label}
                  </text>
                );
              })}
              {dailyPlanner.segments.map((segment: DailyPlannerSegment<StudyTodo>) => {
                const labelPoint = getPlannerLabelPoint(segment.startAngle, segment.endAngle);
                const shortTitle = segment.title.length > 8 ? `${segment.title.slice(0, 8)}...` : segment.title;
                return (
                  <g
                    className={`planner-segment ${segment.overlaps ? "planner-segment-overlap" : ""}`}
                    key={segment.id}
                    onMouseEnter={() => setSelectedPlannerTodoId(segment.id)}
                    onFocus={() => setSelectedPlannerTodoId(segment.id)}
                  >
                    <path
                      d={getPlannerArcPath(segment.startAngle, segment.endAngle)}
                      fill={segment.color}
                      role="button"
                      tabIndex={0}
                      aria-label={`${segment.title} 편집`}
                      onClick={(event) => {
                        event.stopPropagation();
                        startTodoEditing(segment.todo);
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          startTodoEditing(segment.todo);
                        }
                      }}
                    />
                    <text className="planner-segment-label" x={labelPoint.x} y={labelPoint.y}>
                      {shortTitle}
                    </text>
                  </g>
                );
              })}
              <circle className="planner-wheel-pin" cx="180" cy="180" r="11" />
            </svg>
            <button
              className="secondary compact-action planner-quick-add"
              type="button"
              onClick={() => openPlannerTodoCreate("09:00")}
            >
              <Plus size={16} />
              일정 추가
            </button>
          </div>

          <div className="planner-detail-panel">
            {selectedPlannerSegment ? (
              <>
                <h3>{selectedPlannerSegment.title}</h3>
                <p>
                  {selectedPlannerSegment.startTime} - {selectedPlannerSegment.endTime}
                  {selectedPlannerSegment.todo.is_completed ? " · 완료" : " · 미완료"}
                </p>
                {selectedPlannerSegment.overlapDetails.length > 0 && (
                  <div className="planner-overlap-note" role="alert">
                    <strong>
                      {"\uC2DC\uAC04 \uACB9\uCE68 "}
                      {selectedPlannerSegment.overlapDetails.length}
                      {"\uAC74\uC744 \uD655\uC778\uD588\uC5B4\uC694."}
                    </strong>
                    <ul className="planner-overlap-list">
                      {selectedPlannerSegment.overlapDetails.map((overlap) => (
                        <li key={overlap.todoId + overlap.overlapStartTime}>
                          <p className="planner-overlap-schedules">
                            <b>{selectedPlannerSegment.title}</b>
                            {" "}{selectedPlannerSegment.startTime} - {selectedPlannerSegment.endTime}
                            <span aria-hidden="true">{" \u2194 "}</span>
                            <b>{overlap.title}</b>
                            {" "}{overlap.startTime} - {overlap.endTime}
                          </p>
                          <span className="planner-overlap-time">
                            {"\uACB9\uCE58\uB294 \uC2DC\uAC04 "}
                            {overlap.overlapStartTime}
                            {" - "}
                            {overlap.overlapWrapsMidnight ? "\uB2E4\uC74C \uB0A0 " : ""}
                            {overlap.overlapEndTime}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="planner-detail-actions">
                  <button
                    className="secondary compact-action"
                    type="button"
                    disabled={todoBusy || Boolean(activeSession)}
                    title={activeSession ? "\uC138\uC158 \uC911\uC5D0\uB294 \uC885\uB8CC \uBC84\uD2BC\uC5D0\uC11C \uC644\uB8CC\uD560 \uC77C\uC744 \uC120\uD0DD\uD558\uC138\uC694." : undefined}
                    onClick={() => void toggleTodoCompletion(selectedPlannerSegment.todo)}
                  >
                    <CheckCircle2 size={16} />
                    {selectedPlannerSegment.todo.is_completed ? "\uBBF8\uC644\uB8CC\uB85C \uBCC0\uACBD" : "\uC644\uB8CC \uCCB4\uD06C"}
                  </button>
                </div>
              </>
            ) : (
              <>
                <h3>시간을 정한 할 일이 없어요</h3>
                <p>원하는 시간대를 누르거나 일정 추가로 계획을 만들어 보세요.</p>
              </>
            )}
            <div className="planner-detail-list" aria-label="\uC624\uB298 \uD560\uC77C \uBAA9\uB85D">
              <p className="eyebrow">{"\uC624\uB298 \uD560\uC77C \uBAA9\uB85D"}</p>
              {selectedPlannerTodos.length === 0 ? (
                <p className="todo-empty">{"\uC120\uD0DD\uD55C \uB0A0\uC9DC\uC5D0 \uD560 \uC77C\uC774 \uC5C6\uC2B5\uB2C8\uB2E4."}</p>
              ) : (
                <ul className="todo-list planner-detail-todos">
                  {selectedPlannerTodos.map((todo) => {
                    const isSelected = selectedPlannerSegment?.todo.id === todo.id;
                    return (
                      <li className={`todo-item ${todo.is_completed ? "todo-done" : ""} ${isSelected ? "planner-detail-selected" : ""}`} key={todo.id}>
                        <div className="todo-main">
                          <strong className="todo-title">{todo.title}</strong>
                          <div className="todo-meta-row" aria-label={`${todo.title} setting`}>
                            {formatTodoScheduleLabel(todo) && (
                              <span className="todo-time-chip">{formatTodoScheduleLabel(todo)}</span>
                            )}
                            <span className="todo-meta-chip">{formatTodoRepeatLabel(todo)}</span>
                            {todo.goal_id && goalTitleById.has(todo.goal_id) && (
                              <span className="todo-goal-chip">{goalTitleById.get(todo.goal_id)}</span>
                            )}
                            <span className="todo-meta-chip">{todo.is_completed ? "\uC644\uB8CC" : "\uBBF8\uC644\uB8CC"}</span>
                          </div>
                        </div>
                        <div className="todo-actions">
                          <button
                            className="todo-edit"
                            type="button"
                            aria-label={`${todo.title} edit`}
                            disabled={todoBusy}
                            onClick={() => startTodoEditing(todo)}
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            className="todo-delete"
                            type="button"
                            aria-label={`${todo.title} delete`}
                            disabled={todoBusy}
                            onClick={() => void deleteTodo(todo)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            {hasOverlap && <p className="planner-help">점선 테두리는 서로 겹치는 일정입니다.</p>}
          </div>
        </div>

        <div className="planner-unscheduled">
          <div className="todo-header compact">
            <div>
              <h3>시간 없는 할 일</h3>
            </div>
            <button className="secondary compact-action" type="button" onClick={() => selectTodoDate(selectedTodoDate)}>
              <Plus size={16} />
              추가
            </button>
          </div>
          {renderTodoList(dailyPlanner.unscheduledTodos, "시간 없는 할 일이 없습니다.")}
        </div>
      </div>
    );
  }

  function renderTodaySectionOrderEditor() {
    if (!sectionOrderEditing) {
      return (
        <section className="section-order-toolbar today-ordered-section" style={{ order: 0 }}>
          <button
            className="secondary compact-action"
            type="button"
            onClick={() => {
              setDraftTodaySectionOrder(todaySectionOrder);
              setSectionOrderEditing(true);
            }}
          >
            <GripVertical size={16} />
            화면 순서 편집
          </button>
        </section>
      );
    }

    return (
      <section className="section-order-editor today-ordered-section" style={{ order: 0 }}>
        <div className="history-header">
          <div>
            <h2>오늘 화면 순서 편집</h2>
          </div>
          <div className="section-order-actions">
            <button className="primary compact-action" type="button" onClick={saveTodaySectionOrderPreference} disabled={busy}>
              <Save size={16} />
              순서 저장
            </button>
            <button className="secondary compact-action" type="button" onClick={cancelTodaySectionOrderEditing}>
              <X size={16} />
              취소
            </button>
          </div>
        </div>
        <div className="section-order-list" aria-label="오늘 화면 섹션 순서">
          {draftTodaySectionOrder.map((sectionId, index) => (
            <div
              className={`section-order-row ${draggingSectionId === sectionId ? "section-order-row-dragging" : ""}`}
              draggable
              key={sectionId}
              onDragStart={() => setDraggingSectionId(sectionId)}
              onDragEnd={() => setDraggingSectionId(null)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                dropDraftTodaySection(sectionId);
              }}
            >
              <span className="section-order-handle" aria-hidden="true">
                <GripVertical size={18} />
              </span>
              <strong>{todaySectionLabels[sectionId]}</strong>
              <div className="section-order-move">
                <button
                  className="secondary icon-action"
                  type="button"
                  aria-label={`${todaySectionLabels[sectionId]} 위로 이동`}
                  disabled={index === 0}
                  onClick={() => moveDraftTodaySection(sectionId, "up")}
                >
                  <ArrowUp size={16} />
                </button>
                <button
                  className="secondary icon-action"
                  type="button"
                  aria-label={`${todaySectionLabels[sectionId]} 아래로 이동`}
                  disabled={index === draftTodaySectionOrder.length - 1}
                  onClick={() => moveDraftTodaySection(sectionId, "down")}
                >
                  <ArrowDown size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  function renderSessionTodoList() {
    if (!activeSession) return null;
    return <ActualStudyPanel compact tracking={actualTracking?.session_id === activeSession.id ? actualTracking : null} paused={activeSessionPaused} nowMs={nowMs} leaseExpiresAt={activeSession.lease_expires_at} goalTitles={goalTitleById} cameraTotal={activeCameraExcludedSeconds} timeZone={timeZone} busy={busy || desktopCameraPreparing || Boolean(actualIntent)} focusId={currentSessionTodoId ?? actualTracking?.current_todo_id ?? null} onFocus={setCurrentSessionTodoId} onChoose={() => {
      if (cameraSessionStartingRef.current) return;
      if (activeSessionPaused) requestScenicStudyEntry();
      openSessionTodoSelection(false, activeSessionPaused ? "resume" : "switch");
    }}
      onSwitch={id => { void runActualAction({ action: "switch", sessionId: activeSession.id, todoIds: (actualTrackingRef.current?.todos ?? []).filter(todo => !todo.is_completed).map(todo => todo.id), currentTodoId: id, excludedSeconds: getActiveCameraExcludedSeconds() }); }} />;
  }

  function getGoalView(goal: StudyGoal) {
    const linkedTodos = getGoalLinkedTodos(goal.id, studyTodos);
    const progress = calculateGoalProgress({
      goal: { ...goal, target_study_seconds: 0 },
      linkedTodos,
      studiedSeconds: 0,
    });
    return { linkedTodos, progress };
  }

  function renderReminderTodoList(todos: StudyTodo[]) {
    if (todos.length === 0) {
      return null;
    }

    return (
      <div className="reminder-todos" aria-label="오늘 할 일 알림">
        <strong>오늘 할 일</strong>
        <ul>
          {todos.map((todo) => (
            <li className={todo.is_completed ? "todo-done" : ""} key={todo.id}>
              <span aria-hidden="true">{todo.is_completed ? "✓" : "□"}</span>
              <span>{formatTodoWithSchedule(todo)}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  function renderTodoHistory() {
    if (todoHistoryPageData.totalItems === 0) {
      return <p className="todo-empty">아직 완료한 할 일이 없습니다. 오늘 할 일을 하나 끝내면 여기에 기록됩니다.</p>;
    }

    return (
      <div className="todo-history">
        <ul className="todo-history-list">
          {todoHistoryPageData.items.map((todo) => (
            <li className="todo-history-item" key={todo.id}>
              <span className="todo-history-icon" aria-hidden="true">
                <CheckCircle2 size={18} />
              </span>
              <div>
                <strong>{todo.title}</strong>
                <span>
                  {formatTodoDate(todo.local_date)}
                  {formatTodoScheduleLabel(todo) ? ` · ${formatTodoScheduleLabel(todo)}` : ""}
                </span>
              </div>
            </li>
          ))}
        </ul>
        <div className="pagination-controls" aria-label="완료한 일 페이지 이동">
          <button
            className="secondary"
            type="button"
            disabled={!todoHistoryPageData.hasPrevious}
            onClick={() => setTodoHistoryPage((current) => current - 1)}
          >
            <ChevronLeft size={18} />
            이전
          </button>
          <strong>
            {todoHistoryPageData.currentPage} / {todoHistoryPageData.totalPages}
          </strong>
          <button
            className="secondary"
            type="button"
            disabled={!todoHistoryPageData.hasNext}
            onClick={() => setTodoHistoryPage((current) => current + 1)}
          >
            다음
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    );
  }
  function renderRecoverySummaryPanel() {
    const topCategory = recoveryWeeklySummary.topCategory;
    const summaryLabel = recoveryWeeklySummary.totalCount === 0
      ? "이번 주 회복루틴 없음"
      : `이번 주 ${recoveryWeeklySummary.totalCount}건`;

    return (
      <div className="recovery-summary-panel" aria-label="회복루틴 주간 요약">
        <div className="todo-header recovery-history-header">
          <div>
            <h3>회복루틴 요약</h3>
          </div>
          <strong>{summaryLabel}</strong>
        </div>
        <div className="recovery-summary-grid">
          <div>
            <span>결석/지각</span>
            <strong>{recoveryWeeklySummary.missedCount}건</strong>
          </div>
          <div>
            <span>자리 비움</span>
            <strong>{recoveryWeeklySummary.cameraCount}건</strong>
          </div>
          <div>
            <span>주요 원인</span>
            <strong>{topCategory?.label ?? "기록 없음"}</strong>
          </div>
        </div>
        {recoveryWeeklySummary.totalCount === 0 ? (
          <p className="todo-empty">이번 주에는 제출된 회복루틴이 없습니다. 결석이나 반복 이탈이 생기면 여기에 원인이 정리됩니다.</p>
        ) : (
          <div className="recovery-next-action">
            <span>공부 시작 전 체크</span>
            <strong>{recoveryWeeklySummary.nextAction}</strong>
          </div>
        )}
      </div>
    );
  }

  function renderRecoveryHistory() {
    if (recoveryHistoryPageData.totalItems === 0) {
      return <p className="todo-empty">아직 회복루틴 이력이 없습니다.</p>;
    }

    return (
      <div className="recovery-history">
        <ul className="recovery-history-list">
          {recoveryHistoryPageData.items.map((request) => {
            const category = classifyRecoveryReason(request);
            return (
              <li className="recovery-history-item" key={request.id}>
                <div className="recovery-history-meta">
                  <span>{formatTodoDate(request.local_date)}</span>
                  <strong>{getRecoveryTriggerLabel(request.trigger_type)}</strong>
                  <em>{category.label}</em>
                  <small data-status={request.status}>{request.status === "submitted" ? "제출 완료" : "작성 필요"}</small>
                </div>
                <div className="recovery-history-copy">
                  <p><span>사유</span>{request.reason || "아직 작성되지 않았습니다."}</p>
                  <p><span>보충</span>{request.makeup_todo_title || "보충 과제가 없습니다."}</p>
                  <p><span>약속</span>{request.pledge_todo_title || "재도전 약속이 없습니다."}</p>
                </div>
              </li>
            );
          })}
        </ul>
        {recoveryHistoryPageData.totalItems > recoveryHistoryPageData.pageSize && (
          <div className="pagination-controls" aria-label="회복루틴 이력 페이지 이동">
            <button
              className="secondary"
              type="button"
              disabled={!recoveryHistoryPageData.hasPrevious}
              onClick={() => setRecoveryHistoryPage(recoveryHistoryPageData.currentPage - 1)}
            >
              <ChevronLeft size={18} />
              이전
            </button>
            <strong>
              {recoveryHistoryPageData.currentPage} / {recoveryHistoryPageData.totalPages}
            </strong>
            <button
              className="secondary"
              type="button"
              disabled={!recoveryHistoryPageData.hasNext}
              onClick={() => setRecoveryHistoryPage(recoveryHistoryPageData.currentPage + 1)}
            >
              다음
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
    );
  }

  if (!sessionInitialized) {
    return (
      <main className="login-shell">
        <section className="login-panel" role="status" aria-live="polite">
          <h1>로그인 상태 확인 중</h1>
          <p className="login-copy">
            저장된 세션이 있는지 확인하고 있습니다. 응답이 늦으면 로그인 화면에서 다시 확인할 수
            있습니다.
          </p>
        </section>
      </main>
    );
  }

  if (!session) {
    const googleWaiting = desktopProviderStartedAt !== null && nowMs - desktopProviderStartedAt < 300000;
    const googleJustOpened = desktopProviderStartedAt !== null && nowMs - desktopProviderStartedAt < GOOGLE_HANDOFF_GUARD_MS;
    return (
      <main className="login-shell">
        <section className="login-panel" onPaste={handleLoginPaste}>
          <button type="button" className="plain login-settings-entry" onClick={() => setLoginSettingsOpen(true)}>앱 설정 안내</button>
          <p className="eyebrow">독서실</p>
          <h1>독서실에 로그인</h1>
          {teamInviteToken && <div className="auth-recovery-notice"><strong>함께 공부방 초대가 도착했어요.</strong><p>로그인하거나 가입한 뒤 팀명과 공유 범위를 확인하고 직접 참여할 수 있어요.</p><button type="button" className="secondary" onClick={() => { clearTeamInvite(getTeamInviteStorage()); setTeamInviteToken(null); }}>초대 취소</button></div>}
          <p className="login-copy">
            Google 계정 또는 이메일로 받은 8자리 코드로 계속하세요.
          </p>
          {authInitializationError && (
            <div className="auth-recovery-notice" role="alert">
              <strong>로그인 확인이 지연됐어요</strong>
              <p>{authInitializationError}</p>
              <button
                className="secondary"
                type="button"
                onClick={() => {
                  void initializeSession();
                }}
                disabled={busy}
              >
                <RefreshCw size={18} aria-hidden="true" />
                로그인 상태 다시 확인
              </button>
            </div>
          )}
          <div className="login-form">
            <button
              className={`google-login ${googleAuthEnabled ? "" : "google-login-pending"}`}
              onClick={signInWithGoogle}
              disabled={busy || googleJustOpened}
              type="button"
            >
              <Chrome size={18} />
              {!googleAuthEnabled ? "Google 로그인 설정 필요" : googleJustOpened ? "브라우저로 이동 중…" : googleWaiting ? "Google 로그인 다시 열기" : "Google로 로그인"}
            </button>
            {desktopProviderStartedAt !== null && <p className="login-provider-status" role="status" aria-live="polite">{googleWaiting
              ? "브라우저에서 Google 로그인을 완료해 주세요. 완료되면 이 앱에 연결됩니다."
              : "Google 로그인 대기 시간이 지났습니다. Google로 로그인을 다시 눌러 주세요."}</p>}
            <div className="login-divider">
              <span>또는 이메일 코드</span>
            </div>
            <label>
              이메일
              <input
                type="email"
                inputMode="email"
                autoCapitalize="none"
                spellCheck={false}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="email@example.com"
                autoComplete="email"
              />
            </label>
            {codeSent && (
              <label>
                인증 코드
                  <input
                    value={otp}
                    onChange={(event) => setOtp(sanitizeEmailOtp(event.target.value))}
                    placeholder="00224379"
                  inputMode="numeric"
                  maxLength={emailOtpLength}
                  autoComplete="one-time-code"
                />
              </label>
            )}
            <div className="button-row">
              <button className="primary" onClick={requestCode} disabled={busy || resendSeconds > 0}>
                <Mail size={18} />
                {resendSeconds > 0 ? `${resendSeconds}초 대기` : codeSent ? "코드 다시 받기" : "코드 받기"}
              </button>
              {codeSent && (
                <button className="secondary" onClick={verifyCode} disabled={busy}>
                  <KeyRound size={18} />
                  코드로 로그인
                </button>
              )}
            </div>
          </div>
          <AppNotice message={message} />
        </section>
        {loginSettingsOpen && <AccessibleDialog className="login-settings-dialog" ariaLabel="앱 설정 안내" onClose={() => setLoginSettingsOpen(false)} closeOnBackdrop>
          <div className="settings-guide-heading"><h2>앱 설정 안내</h2><button type="button" className="secondary" aria-label="앱 설정 안내 닫기" onClick={() => setLoginSettingsOpen(false)}><X size={20} aria-hidden="true" /></button></div>
          <AppInstallGuidance />
        </AccessibleDialog>}
      </main>
    );
  }

  const sectionRecovery = {
    reloadBlocked: !dashboardReady || dashboardLoading || Boolean(activeSession) || busy || todoBusy || goalBusy || recoverySubmitBusy || planCopyBusy || sessionTodoAddBusy || reflectionInboxBusy || Boolean(actualIntent),
    onReturn: () => {
      setTodayDomain("focus");
      window.location.hash = "today";
    },
  };

  const isDesktopIdle = isDesktopStudyApp(window) && !activeSession;
  const desktopCameraPreparing = (isDesktopIdle && cameraStatus === "starting")
    || (isDesktopStudyApp(window) && activeSessionPaused && cameraSessionStartingRef.current);
  const desktopCameraStartLabel = isDesktopIdle
    ? desktopCameraPreparing ? "카메라 준비 중…" : !cameraEnabled ? "카메라 켜고 시작" : null
    : null;
  const focusActionDisabled = busy || !dashboardReady || desktopCameraPreparing || Boolean(actualIntent) || Boolean(activeSession && actualTracking?.session_id !== activeSession.id);
  const focusEndDisabled = busy || desktopCameraPreparing || !activeSession || Boolean(actualIntent) || actualTracking?.session_id !== activeSession?.id;
  const continueFromBookmark = continuity.supported && learningBookmark;
  const idleFocusActionLabel = continueFromBookmark && (continueFromBookmark.localDate < calendarDateKey || !desktopCameraStartLabel)
      ? "이 지점부터 시작" : desktopCameraStartLabel ?? studyStartAction.label;
  const focusActionLabel = !dashboardReady ? (dashboardLoading ? "학습 정보 확인 중…" : "학습 정보 확인 필요")
    : !activeSession && blockingRecoveryRequests.length > 0 ? "회복루틴 작성 후 시작"
    : desktopCameraPreparing ? "카메라 준비 중…"
    : !activeSession ? idleFocusActionLabel : activeSessionPaused ? "공부 계속하기" : "잠시 쉬기";
  const focusAction = !activeSession ? requestAdaptiveStudyStart : activeSessionPaused ? requestResumeTimer : () => { void pauseTimer(); };

  return (
    <main className="dashboard-shell dashboard-redesign">
      <DashboardNavigation activeSection={activeSection} onNavigate={cancelTodaySectionOrderEditing} />

      <section className={activeSection === "feed" ? "workspace feed-workspace" : "workspace"}>
        {(dashboardLoading || dashboardError) && (
          <section className="recovery-blocker" role={dashboardError ? "alert" : "status"} style={{ order: -1 }}>
            <div>
              <h3>{dashboardError ? "학습 정보를 확인하지 못했어요" : "학습 정보를 불러오고 있어요"}</h3>
              <p>{dashboardError || "회복루틴, 공부 기록과 세션 상태를 확인하고 있습니다."}</p>
              {dashboardError && <p>저장된 기록을 삭제하지 않았습니다. 마지막으로 확인한 기록은 유지됩니다. 잠시 후 다시 확인해 주세요.</p>}
            </div>
            {dashboardError && <button className="secondary" type="button" disabled={dashboardLoading} onClick={() => void loadDashboard(session.user.id)}>
              학습 정보 다시 확인
            </button>}
          </section>
        )}
        {activeSection === "feed" && (
          <RecoverableSection {...sectionRecovery} title="기술 피드" fallback={<p role="status">기술 피드를 불러오고 있어요…</p>}>
            <TechFeed key={session.user.id} supabase={supabase} userId={session.user.id} timeZone={timeZone} onPlan={openFeedPlan} linkedTodo={feedLinkedTodo} onPendingWrite={desktopAuth ? beginDesktopSectionWrite : undefined} />
          </RecoverableSection>
        )}
        {(activeSection === "today" || activeSection === "together") && <div className="study-navigation">
          <nav className="study-mode-tabs" aria-label="공부 방식">
            <a href="#today" aria-current={activeSection === "today" ? "page" : undefined} onClick={() => setTodayDomain("focus")}>내 공부</a>
            <a href="#together" aria-current={activeSection === "together" ? "page" : undefined}>팀 공부</a>
          </nav>
        </div>}
        {activeSection === "together" && (
          <RecoverableSection {...sectionRecovery} title="팀 공부" fallback={<p role="status">함께 공부방을 불러오고 있어요…</p>}>
            <TeamStudy key={session.user.id} supabase={supabase} userId={session.user.id} registered={!session.user.is_anonymous} inviteToken={teamInviteToken} onClearInvite={() => setTeamInviteToken(null)} onPendingWrite={desktopAuth ? beginDesktopSectionWrite : undefined}
              personal={{ ready: dashboardReady, busy: busy || desktopCameraPreparing || Boolean(actualIntent) || Boolean(activeSession && actualTracking?.session_id !== activeSession.id), sessionId: activeSession?.id ?? null, paused: activeSessionPaused, canConnect: canConnectPersonalSession(activeSession, actualTracking, nowMs), seconds: currentSessionSeconds, startLabel: studyStartAction.label }}
              onStart={requestAdaptiveStudyStart} onResume={requestResumeTimer} onPause={() => void pauseTimer()} onEnd={() => void openEndSessionCompletionModal()} />
          </RecoverableSection>
        )}
        {activeSection === "today" && (
          <>
            <div className="dashboard-page-heading"><p>{todayDateKey} 공부일 · 새벽 4시 기준 갱신{activeSession && todayDateKey !== getStudyDateKey(new Date(nowMs), timeZone) ? " · 시작한 공부일로 계속 기록 중" : ""}</p><h1>오늘의 공부</h1><span className="dashboard-attendance">{dashboardReady ? activeSession || attendanceDays.find(day => day.local_date === todayDateKey)?.status === "present" ? "출석 완료" : "시작 준비" : "기록 확인 중"}</span></div>
            <TodayDomainTabs activeDomain={todayDomain} onChange={setTodayDomain} />
            {sectionOrderEditing && renderTodaySectionOrderEditor()}
          </>
        )}

        {activeSection === "today" && todayDomain === "focus" && (
          <div className="focus-overview today-ordered-section" style={{ order: getTodaySectionSortOrder("topbar") }}>
          <section className="topbar focus-card daily-visual" aria-label="집중 공부">
            <div className="topbar-head">
              {activeSession && <p className="focus-session-status" role="status">{sessionLeaseExpired ? expiredSessionStatusLabel : activeSessionPaused ? "휴식 중" : presenceState.timerPaused || sharedCameraView.status === "auto_paused" ? "자리 비움" : "공부 중"}</p>}
              {activeSession ? renderSessionTodoList() : <div className="focus-ready"><p className="eyebrow">{continuity.supported && learningBookmark ? "이어갈 공부" : "오늘, 한 걸음부터"}</p><h2>{blockingRecoveryRequests.length > 0 ? "회복하고 다시 시작해요" : continuity.supported && learningBookmark ? learningBookmark.todoTitle : "어떤 공부를 시작할까요?"}</h2>{!continuity.supported && <p>{latestNextAction ? `이어서 할 일 · ${latestNextAction}` : "할 일을 고르고 지금부터 집중해 보세요."}</p>}</div>}
            </div>
            <div className="session-clock"><span>{activeSessionPaused ? "휴식 중 · 공부시간은 멈춰 있어요" : activeSession && (presenceState.timerPaused || sharedCameraView.status === "auto_paused") ? "자리 비움 · 공부시간은 멈춰 있어요" : "이번 세션 공부시간"}</span><strong role="timer" aria-label="이번 세션 공부시간">{dashboardReady ? formatTimerClock(currentSessionSeconds) : "확인 필요"}</strong></div>
            {!activeSession && continuity.supported && <LearningStartPoint todos={learningChoices} selectedId={learningChoiceId} bookmark={learningBookmark} busy={busy || continuity.busy} onSelect={setLearningSelectedId} onEdit={openLearningBookmark} onRefresh={continuity.refresh} />}
            <LearningContinuityStatus status={continuity.status} onRetry={continuity.refresh} />
              <div className="topbar-actions" aria-label="집중 세션 조작">
                <button
                  className="primary"
                  type="button"
                  onClick={() => {
                    if (activeSession && !activeSessionPaused) setScenicOpen(true);
                    else focusAction();
                  }}
                  disabled={focusActionDisabled || continuity.busy}
                >
                  <Play size={18} />
                  {activeSession && !activeSessionPaused ? "공부 화면 열기" : focusActionLabel}
                </button>
                {activeSession && !activeSessionPaused && <button className="break-action" type="button" onClick={focusAction} disabled={focusActionDisabled}><Pause size={18} />잠시 쉬기</button>}
                {activeSession && <button
                  className="danger"
                  onClick={() => {
                    void openEndSessionCompletionModal();
                  }}
                  disabled={focusEndDisabled}
                >
                  <Square size={18} />
                  종료
                </button>}
              </div>
                  {!activeSession && continuity.supported && <button className="plain" type="button" disabled={busy || continuity.busy || !dashboardReady || desktopCameraPreparing} onClick={() => requestStudyStartWithRecap("picker")}>다른 할 일 선택</button>}
            {activeSession && <TenMinuteCheckpoint state={tenMinuteCheckpoint} paused={activeSessionPaused} busy={busy} onContinue={acknowledgeTenMinuteCheckpoint} onFinish={() => void openEndSessionCompletionModal()} />}
            </section>
            <aside className="focus-side" aria-label="오늘의 간략 계획">
            <section className="focus-goal-card" aria-label="오늘 공부 목표">
            <div className="focus-side-heading"><h2>오늘 공부</h2><button type="button" className="focus-record-link" onClick={() => setTodayDomain("record")}>기록 보기</button></div>
            <div className="study-summary" aria-label="공부 시간 요약">
              <div>
                <span>오늘 공부</span>
                <strong>{dashboardReady ? `${Math.floor(todaySeconds / 3600)}시간 ${Math.floor(todaySeconds % 3600 / 60)}분` : "확인 필요"}</strong>
              </div>
              <div>
                <span>오늘 공부 목표</span>
                <strong>{todayGoalLabel}</strong>
              </div>
            </div>
            <progress className="today-focus-progress" aria-label="오늘 공부 목표 진행도" value={todayProgress} max={100} />
            <p className="focus-goal-status" role="status">{dashboardReady ? `공부 목표 ${todaySeconds >= todayGoalSeconds ? "달성" : "진행 중"} · 출석과 별도로 집계해요.` : "공부 목표 확인 중"}</p>
            <details className="focus-goal-details"><summary>출석·공부일 기준</summary><p className="focus-attendance-rule">{todayAttendanceRuleLabel}</p></details>
            </section>
              <section className="focus-plan-card"><div className="focus-side-heading"><h2>오늘의 할 일</h2><button type="button" onClick={() => setTodayDomain("plan")}>전체 보기</button></div><p>{completedTodayTodoCount}/{todayTodos.length} 완료</p><ul>{todayTodos.slice(0, 4).map(todo => <li key={todo.id} className={todo.is_completed ? "completed" : ""}><CheckCircle2 size={18} aria-hidden="true" /><div><strong>{todo.title}</strong><small>{formatTodoScheduleLabel(todo) || "시간 미지정"}</small></div></li>)}</ul>{todayTodos.length === 0 && <p>아직 할 일이 없어요. 계획에서 추가하거나 시작할 때 바로 입력하세요.</p>}</section>
            </aside>
          </div>
        )}
        {activeSection === "today" && (
          <>
            {todayDomain === "focus" && activeSessionPaused && (
              <div className="session-break" role="status" aria-live="polite">
                <span className="session-break-icon" aria-hidden="true"><Pause size={20} /></span>
                <div>
                  <span>break time</span>
                  <strong>휴식 중 · {formatTimerClock(currentBreakSeconds)}</strong>
                  <small>공부 시간은 멈췄습니다. 세션 유지 시간은 계속 줄어듭니다.</small>
                </div>
                <BreakReturnPlan
                  deadlineMs={breakReturnDeadlineMs}
                  nowMs={nowMs}
                  timeZone={timeZone}
                  leaseDeadlineMs={activeSessionLeaseDeadlineMs}
                  disabled={busy}
                  onPlan={planStudyBreakReturn}
                  onExtend={extendStudyBreakReturn}
                  onClear={clearBreakReturnPlan}
                />
              </div>
            )}
            {todayDomain === "record" && <section className="dashboard-record-overview">
            <LearningContinuityStatus status={continuity.status} onRetry={continuity.refresh} />
            {continuity.supported && <LearningResults results={continuity.data?.results ?? []} totalLabel={formatTimerClock(todaySeconds)} sessionCount={studySessions.filter(item => item.local_date === todayDateKey && item.status === "completed").length} timeZone={timeZone} busy={continuity.busy} onEdit={openLearningResult} />}
            <div className="study-summary" aria-label="공부 시간 요약"><div><span>오늘 공부</span><strong>{dashboardReady ? formatTimerClock(todaySeconds) : "확인 필요"}</strong></div><div><span>{formatMonthLabel(calendarMonth)} 누적</span><strong>{dashboardReady ? formatTimerClock(monthSeconds) : "확인 필요"}</strong></div></div>
            <section
              className={`daily-habit-card daily-habit-${dailyHabitState.stage}`}
              aria-labelledby="daily-habit-title"
            >
              <div className="daily-habit-copy">
                <h3 id="daily-habit-title">{dailyHabitState.title}</h3>
                <p>{dailyHabitState.description}</p>
              </div>
              <ol className="daily-habit-milestones" aria-label="오늘 습관 성장 단계">
                {dailyHabitState.milestones.map((milestone) => {
                  const isCurrent = dailyHabitState.currentMilestoneId === milestone.id;
                  return (
                    <li
                      className={`${milestone.completed ? "completed" : ""} ${isCurrent ? "current" : ""}`.trim()}
                      key={milestone.id}
                      aria-current={isCurrent ? "step" : undefined}
                    >
                      <span className="daily-habit-step-icon" aria-hidden="true">
                        {milestone.id === "seed" ? (
                          <Play size={18} />
                        ) : milestone.id === "goal" ? (
                          <TreePine size={18} />
                        ) : (
                          <CheckCircle2 size={18} />
                        )}
                      </span>
                      <span>
                        <strong>{milestone.label}</strong>
                        <small>{milestone.detail}</small>
                      </span>
                    </li>
                  );
                })}
              </ol>
              {latestNextAction && !activeSession && !continuity.supported && (
                <aside className="daily-habit-next-action" aria-label="지난 세션 이어가기 안내">
                  <span className="daily-habit-next-action-cue" aria-hidden="true">
                    <ArrowUp size={18} />
                  </span>
                  <div>
                    <span>지난 세션에서 이어하기</span>
                    <strong>{latestNextAction}</strong>
                    <small>집중 화면의 시작 버튼을 누르면 오늘 할 일 선택에 바로 이어져요.</small>
                  </div>
                </aside>
              )}
            </section>
            <section className="goal-hero-card" aria-label="대표 목표">
              {activeGoal && activeGoalProgress ? (
                <>
                  <div className="goal-hero-main">
                    <span className="goal-dday">{formatDdayLabel(calendarDateKey, activeGoal.target_date)}</span>
                    <div>
                      <h3>{activeGoal.title}</h3>
                      <p>{formatGoalDate(activeGoal.target_date)}까지</p>
                    </div>
                  </div>
                  <div className="goal-hero-progress">
                    <div className="progress-track">
                      <span className="progress-fill" style={{ width: `${activeGoalProgress.percent}%` }} />
                    </div>
                    <strong>{activeGoalProgress.percent}%</strong>
                    <span>
                      {activeGoalProgress.linkedTodoCount > 0
                        ? `할 일 ${activeGoalProgress.completedTodoCount}/${activeGoalProgress.linkedTodoCount}`
                        : "연결된 할 일이 없습니다"}
                    </span>
                  </div>
                  <div className="goal-hero-actions">
                    <button className="primary compact-action" type="button" disabled={goalBusy}
                      onClick={() => void updateGoalStatus(activeGoal, "completed")}>
                      <CheckCircle2 size={16} />
                      목표 달성
                    </button>
                    <button className="secondary compact-action" type="button" onClick={() => openGoalEditor(activeGoal)}>
                      <Pencil size={16} />
                      목표 편집
                    </button>
                    <a className="secondary compact-action goal-view-link" href="#goals">
                      목표 보기
                    </a>
                  </div>
                </>
              ) : (
                <>
                  <div className="goal-hero-main">
                    <span className="goal-dday">D-day</span>
                    <div>
                      <h3>아직 목표가 없습니다</h3>
                      <p>시험일이나 프로젝트 마감일을 등록하면 남은 D-day와 연결된 할 일이 표시됩니다.</p>
                    </div>
                  </div>
                  <button className="primary" type="button" onClick={openNewGoalModal}>
                    <Plus size={18} />
                    목표 만들기
                  </button>
                </>
              )}
            </section>
            </section>}
          </>
        )}

        {activeSection === "today" && todayDomain === "focus" && blockingRecoveryRequests.length > 0 && (
          <section
            className="recovery-blocker today-ordered-section"
            style={{ order: -1 }}
            role="status"
            aria-live="polite"
          >
            <div>
              <h3>회복 루틴 필요</h3>
              <p>사유와 오늘의 보충 계획을 작성하고 다시 시작해요.</p>
            </div>
            <ul>
              {blockingRecoveryRequests.map((request) => (
                <li key={request.id}>
                  <span>{formatRecoveryCoverage(request)}</span>
                  <strong>
                    {getRecoveryRequestTitle(request)}
                  </strong>
                </li>
              ))}
            </ul>
            <div className="recovery-actions">
              <button className="secondary" type="button" onClick={() => openRecoveryRoutineModal(blockingRecoveryRequests[0])}>
                회복 루틴 작성
              </button>
            </div>
          </section>
        )}

        {activeSection === "today" && todayDomain === "focus" && blockingRecoveryRequests.length === 0 && recoveryWeeklySummary.totalCount > 0 && (
          <section
            className="recovery-precheck today-ordered-section"
            style={{ order: getTodaySectionSortOrder("topbar") + 1 }}
            role="status"
            aria-live="polite"
          >
            <div>
              <h3>공부 시작 전 체크</h3>
              <p>
                이번 주 회복루틴 {recoveryWeeklySummary.totalCount}건 중 주요 원인은 {recoveryWeeklySummary.topCategory?.label ?? "기타"}입니다.
              </p>
            </div>
            <strong>{recoveryWeeklySummary.nextAction}</strong>
          </section>
        )}
        {activeSection === "today" && (
          <details hidden={todayDomain !== "focus"} className="focus-coach today-ordered-section" style={{ order: getTodaySectionSortOrder("topbar") + 1 }}>
            <summary>시작이 막막할 때 · 10분 재시작 코치</summary>
            <StudyRestartCoach
              key={session.user.id}
              userId={session.user.id}
              supabase={supabase}
              todos={studyTodos.filter(todo => todo.local_date <= calendarDateKey)}
              onPlanAction={openWeeklyReviewActionPlan}
              onAddTodo={() => { resetTodoDraftForDate(calendarDateKey); setTodoModalOpen(true); }}
            />
          </details>
        )}
        <AppNotice
          message={message}
          style={activeSection === "today" ? { order: getTodaySectionSortOrder("topbar") + 2 } : undefined}
        />

        {activeSection === "today" && todayDomain === "record" && (
          <WeeklyHabitRhythmPanel
            rhythm={weeklyHabitRhythm}
            inactiveSession={!activeSession}
          />
        )}

        {activeSection === "today" && todayDomain === "record" && (
        <section
          id="today"
          className="history-panel today-ordered-section"
          style={{ order: getTodaySectionSortOrder("attendance") }}
        >
          <div className="history-header">
            <div>
              <h2>출석 캘린더</h2>
            </div>
            <div className="calendar-controls">
              <label>
                월 선택
                <input
                  type="month"
                  value={calendarMonth}
                  onChange={(event) => setSelectedAttendanceMonth(event.target.value || null)}
                />
              </label>
              <strong>{streak}일 연속</strong>
            </div>
          </div>
          <section className="attendance-record-summary" aria-label="선택한 날짜 학습 기록" aria-live="polite">
            {attendanceRecordDate && attendanceRecordDate <= currentStudyDateKey && dashboardReady ? (
              <>
                <h3>{formatTodoDate(attendanceRecordDate)} 학습 기록</h3>
                <dl>
                  <div><dt>출석 상태</dt><dd>{attendanceRecordDay ? attendanceLabel(attendanceRecordDay.status) : attendanceRecordDate === currentStudyDateKey ? "대기" : "확인 가능한 기록 없음"}</dd></div>
                  <div><dt>첫 시작</dt><dd>{attendanceStartLabel ?? (attendanceRecordDay?.status === "missed" ? "시작 안 함" : attendanceRecordDay?.status === "present" ? "시각 기록 없음" : "—")}</dd></div>
                  <div><dt>공부 목표</dt><dd>{attendanceRecordDay || attendanceRecordDate === currentStudyDateKey || attendanceRecordSeconds > 0
                    ? `${Math.floor(attendanceRecordSeconds / 3600)}시간 ${Math.floor(attendanceRecordSeconds % 3600 / 60)}분 / ${formatAttendanceGoalHours(attendanceRecordGoal)} · ${attendanceRecordGoalStatus}`
                    : "기록 없음"}</dd></div>
                </dl>
              </>
            ) : <p>{!dashboardReady ? "학습 기록을 확인하는 중이에요." : attendanceRecordDate ? "아직 시작하지 않은 공부일이에요." : "날짜를 선택해 학습 기록을 확인하세요."}</p>}
          </section>
          <div className="calendar-weekdays" aria-hidden="true">
            {["일", "월", "화", "수", "목", "금", "토"].map((weekday) => (
              <span key={weekday}>{weekday}</span>
            ))}
          </div>
          <div className="attendance-calendar" aria-label="월별 출석 캘린더">
            {attendanceCalendarDays.map((day) => {
              const todoCount = todoCountsByDate.get(day.dateKey) ?? 0;
              return (
                <button
                  className={`calendar-day calendar-${day.status ?? "empty"} ${
                    day.inMonth ? "" : "calendar-outside"
                  } ${attendanceRecordDate === day.dateKey ? "calendar-selected" : ""}`}
                  key={day.dateKey}
                  type="button"
                  aria-label={`${day.dateLabel}${day.status ? ` · ${attendanceLabel(day.status)}` : ""}${todoCount > 0 ? ` · 할 일 ${todoCount}개` : ""}`}
                  aria-pressed={attendanceRecordDate === day.dateKey}
                  onClick={() => { setSelectedAttendanceDate(day.dateKey); setSelectedAttendanceMonth(day.dateKey.slice(0, 7)); showPlannerDate(day.dateKey); }}
                >
                  <strong>{day.dayNumber}</strong>
                  {day.status && <small>{attendanceLabel(day.status)}</small>}
                  {todoCount > 0 && <span className="todo-badge">{todoCount}</span>}
                </button>
              );
            })}
          </div>
          <div className="calendar-legend" aria-label="출석 상태 범례">
            <span className="legend-present">출석</span>
            <span className="legend-pending">대기</span>
            <span className="legend-missed">결석</span>
          </div>
        </section>
        )}

        {todoModalOpen && (
          <AccessibleDialog
            className="todo-modal"
            ariaLabel={`${formatTodoDate(selectedTodoDate)} \uD560 \uC77C`}
            closeOnBackdrop
            onClose={closeTodoModal}
          >
              <div className="todo-header">
                <div>
                  <h3>{formatTodoDate(selectedTodoDate)} 할 일</h3>
                </div>
                <button
                  className="modal-close"
                  type="button"
                  aria-label="할 일 창 닫기"
                  onClick={closeTodoModal}
                >
                  <X size={18} />
                </button>
              </div>
              <div className="todo-modal-summary">
                <strong>{selectedTodoStats.completed}/{selectedTodoStats.total} 완료</strong>
                <div className="todo-progress-track">
                  <span className="todo-progress-fill" style={{ width: `${selectedTodoStats.percent}%` }} />
                </div>
              </div>
              {feedPlanArticle && <div className="feed-plan-date">
                <p>기술 피드의 원문 링크가 이 할 일에 함께 저장됩니다.</p>
                {feedPlanError && <p role="alert">{feedPlanError}</p>}
                <label>공부할 날짜<input type="date" value={selectedTodoDate} disabled={todoBusy} onChange={event=>{if(event.target.value)showPlannerDate(event.target.value);}} /></label>
              </div>}
              <form
                className="todo-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  void saveTodo();
                }}
              >
                <div className="todo-entry-row">
                  <input
                    value={todoDraft}
                    maxLength={feedPlanArticle ? 180 : undefined}
                    required={Boolean(feedPlanArticle)}
                    onChange={(event) => setTodoDraft(event.target.value)}
                    placeholder="예: AWS 공부"
                    disabled={todoBusy}
                    autoFocus
                  />
                  <button className="secondary" type="submit" disabled={todoBusy}>
                    {editingTodo ? <Pencil size={18} /> : <Plus size={18} />}
                    {editingTodo ? "수정 저장" : "저장"}
                  </button>
                </div>
                <div className="todo-repeat-panel" aria-label="할 일 시간 설정">
                  <div className="todo-mode-toggle" role="group" aria-label="시간 설정 방식">
                    <button
                      className={!todoTimeEnabled ? "selected" : ""}
                      type="button"
                      aria-pressed={!todoTimeEnabled}
                      onClick={() => setTodoTimeEnabled(false)}
                      disabled={todoBusy}
                    >
                      <Clock3 size={17} />
                      시간 없음
                    </button>
                    <button
                      className={todoTimeEnabled ? "selected" : ""}
                      type="button"
                      aria-pressed={todoTimeEnabled}
                      onClick={() => setTodoTimeEnabled(true)}
                      disabled={todoBusy}
                    >
                      <Clock3 size={17} />
                      시간 설정
                    </button>
                  </div>
                  {todoTimeEnabled && (
                    <div className="todo-time-details">
                      <label>
                        시작
                        <input
                          type="time"
                          aria-label="시작 시간 선택"
                          title="숫자를 직접 입력하거나 시계 아이콘으로 시작 시간 선택"
                          value={todoStartTime}
                          onChange={(event) => setTodoStartTime(event.target.value)}
                          onKeyDown={(event) => {
                            if (!isTimeInputPickerKey(event.key)) return;
                            event.preventDefault();
                            openTimeInputPicker(event.currentTarget);
                          }}
                          disabled={todoBusy}
                        />
                      </label>
                      <label>
                        종료
                        <input
                          type="time"
                          aria-label="종료 시간 선택"
                          title="숫자를 직접 입력하거나 시계 아이콘으로 종료 시간 선택"
                          value={todoEndTime}
                          onChange={(event) => setTodoEndTime(event.target.value)}
                          onKeyDown={(event) => {
                            if (!isTimeInputPickerKey(event.key)) return;
                            event.preventDefault();
                            openTimeInputPicker(event.currentTarget);
                          }}
                          disabled={todoBusy}
                        />
                      </label>
                    </div>
                  )}
                </div>
                <div className="todo-repeat-panel" aria-label="할 일 반복 설정">
                  <div className="todo-mode-toggle" role="group" aria-label="저장 방식">
                    <button
                      className={todoRepeatMode === "single" ? "selected" : ""}
                      type="button"
                      aria-pressed={todoRepeatMode === "single"}
                      onClick={() => {
                        setTodoRepeatMode("single");
                        setTodoRepeatForever(false);
                      }}
                      disabled={todoBusy}
                    >
                      <CalendarDays size={17} />
                      하루만
                    </button>
                    <button
                      className={todoRepeatMode === "weekly" ? "selected" : ""}
                      type="button"
                      aria-pressed={todoRepeatMode === "weekly"}
                      onClick={() => setTodoRepeatMode("weekly")}
                      disabled={todoBusy || Boolean(feedPlanArticle)}
                    >
                      <Repeat2 size={17} />
                      요일 반복
                    </button>
                  </div>
                  {todoRepeatMode === "weekly" && (
                    <div className="todo-repeat-details">
                      <div className="todo-mode-toggle compact" role="group" aria-label="반복 종료 방식">
                        <button
                          className={!todoRepeatForever ? "selected" : ""}
                          type="button"
                          aria-pressed={!todoRepeatForever}
                          onClick={() => setTodoRepeatForever(false)}
                          disabled={todoBusy}
                        >
                          반복 종료일
                        </button>
                        <button
                          className={todoRepeatForever ? "selected" : ""}
                          type="button"
                          aria-pressed={todoRepeatForever}
                          onClick={() => setTodoRepeatForever(true)}
                          disabled={todoBusy}
                        >
                          영구 반복
                        </button>
                      </div>
                      {todoRepeatForever ? (
                        <p className="todo-repeat-note">
                          종료일 없이 반복합니다. 앱은 앞으로 1년치 일정을 먼저 만들고, 같은 반복 그룹으로 관리합니다.
                        </p>
                      ) : (
                        <label>
                          반복 종료일
                          <input
                            type="date"
                            min={selectedTodoDate}
                            value={todoRepeatEndDate}
                            onChange={(event) => setTodoRepeatEndDate(event.target.value)}
                            disabled={todoBusy}
                          />
                        </label>
                      )}
                      <div className="weekday-picker" role="group" aria-label="반복 요일 선택">
                        {todoWeekdayOptions.map((weekday) => {
                          const selected = todoRepeatWeekdays.includes(weekday.value);
                          return (
                            <button
                              className={selected ? "selected" : ""}
                              type="button"
                              key={weekday.value}
                              aria-pressed={selected}
                              onClick={() => toggleTodoRepeatWeekday(weekday.value)}
                              disabled={todoBusy}
                            >
                              {weekday.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
                <label className="todo-goal-select">
                  목표 연결
                  <select
                    value={todoGoalId}
                    onChange={(event) => setTodoGoalId(event.target.value)}
                    disabled={todoBusy}
                  >
                    <option value="">연결 안 함</option>
                    {sortedGoals
                      .filter((goal) => goal.status === "active")
                      .map((goal) => (
                        <option value={goal.id} key={goal.id}>
                          {goal.title}
                        </option>
                      ))}
                  </select>
                </label>
              </form>
              <section className="todo-link-panel" aria-labelledby="todo-link-heading">
                <div className="todo-link-head">
                  <p className="eyebrow" id="todo-link-heading">{"\uD560\uC77C \uC5F0\uACB0"}</p>
                  <span>{"\uCCB4\uD06C\uD558\uBA74 \uC120\uD0DD\uD55C \uD560 \uC77C\uC744 \uD604\uC7AC \uC2DC\uAC04\uB300\uC5D0 \uCD94\uAC00\uD569\uB2C8\uB2E4."}</span>
                </div>
                {renderTodoScheduleList(visibleTodoModalItems, "\uC774 \uB0A0\uC9DC\uC5D0 \uC800\uC7A5\uB41C \uD560 \uC77C\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.")}
              </section>
          </AccessibleDialog>
        )}

        {planCopyModalOpen && (
          <AccessibleDialog
            className="todo-modal plan-copy-modal"
            ariaLabel={"\uC5EC\uB7EC \uB0A0\uC9DC\uC5D0 \uACC4\uD68D \uC801\uC6A9"}
            closeOnBackdrop
            onClose={closePlanCopyModal}
          >
              <div className="todo-header">
                <div>
                  <h3>{"\uC5EC\uB7EC \uB0A0\uC9DC\uC5D0 \uC801\uC6A9"}</h3>
                </div>
                <button className="modal-close" type="button" aria-label="close" onClick={closePlanCopyModal}>
                  <X size={18} />
                </button>
              </div>
              <p className="plan-copy-description">
                {formatTodoDate(selectedTodoDate)}{"\uC758 \uD560 \uC77C\uC744 \uC120\uD0DD\uD55C \uB0A0\uC9DC\uC5D0 \uBCF5\uC0AC\uD569\uB2C8\uB2E4. \uAC19\uC740 \uC81C\uBAA9\uACFC \uC2DC\uAC04\uC774 \uC774\uBBF8 \uC788\uC73C\uBA74 \uAC74\uB108\uB701\uB2C8\uB2E4."}
              </p>
              <label className="plan-copy-month">
                {"\uC6D4 \uC120\uD0DD"}
                <input
                  type="month"
                  value={planCopyMonth}
                  onChange={(event) => setPlanCopyMonth(event.target.value)}
                />
              </label>
              <div className="calendar-weekdays" aria-hidden="true">
                {["\uC77C", "\uC6D4", "\uD654", "\uC218", "\uBAA9", "\uAE08", "\uD1A0"].map((weekday) => (
                  <span key={weekday}>{weekday}</span>
                ))}
              </div>
              <div className="attendance-calendar plan-copy-calendar" aria-label="plan copy target dates">
                {planCopyCalendarDays.map((day) => {
                  const todoCount = todoCountsByDate.get(day.dateKey) ?? 0;
                  const selected = planCopyTargetDates.includes(day.dateKey);
                  const isSourceDate = day.dateKey === selectedTodoDate;
                  return (
                    <button
                      className={[
                        "calendar-day",
                        "calendar-" + (day.status ?? "empty"),
                        day.inMonth ? "" : "calendar-outside",
                        selected ? "calendar-copy-selected" : "",
                        isSourceDate ? "calendar-copy-source" : "",
                      ].filter(Boolean).join(" ")}
                      key={day.dateKey}
                      type="button"
                      aria-pressed={selected}
                      disabled={isSourceDate}
                      onClick={() => togglePlanCopyTargetDate(day.dateKey)}
                    >
                      <strong>{day.dayNumber}</strong>
                      <small>{isSourceDate ? "\uC6D0\uBCF8" : selected ? "\uC120\uD0DD" : ""}</small>
                      {todoCount > 0 && <span className="todo-badge">{todoCount}</span>}
                    </button>
                  );
                })}
              </div>
              <div className="plan-copy-summary">
                <strong>{selectedPlannerTodos.length}{"\uAC1C \uACC4\uD68D"}</strong>
                <span>{planCopyTargetDates.length}{"\uAC1C \uB0A0\uC9DC \uC120\uD0DD"}</span>
              </div>
              <div className="modal-actions">
                <button
                  className="primary"
                  type="button"
                  disabled={planCopyBusy || planCopyTargetDates.length === 0 || selectedPlannerTodos.length === 0}
                  onClick={() => void copySelectedPlannerDateToTargets()}
                >
                  <Save size={18} />
                  {"\uC801\uC6A9"}
                </button>
                <button className="secondary" type="button" disabled={planCopyBusy} onClick={closePlanCopyModal}>
                  <X size={18} />
                  {"\uCDE8\uC18C"}
                </button>
              </div>
          </AccessibleDialog>
        )}

        {endSessionCompletionModalOpen && (
          <RecoverableSection {...sectionRecovery} title="공부 회고" modal onReturn={closeEndSessionCompletionModal} fallback={<div className="modal-backdrop"><div className="todo-modal" role="status">회고 화면을 불러오는 중...</div></div>}>
            <SessionReflectionModal
              mode={learningCompletionFollowup ? "follow-up" : "completion"}
              candidates={learningCompletionFollowup ? [] : endSessionCompletionCandidates}
              learningSupported={reflectionLearningMode}
              contextCandidates={learningCompletionFollowup ? studyTodos.filter(todo => studySessionTodoLinks.some(link => link.session_id === learningCompletionId && link.todo_id === todo.id)) : activeSessionTodos}
              sessionLabel={learningCompletionFollowup ? "완료된 원래 세션" : `이번 공부 ${formatTimerClock(currentSessionSeconds)}`}
              error={learningError}
              onRecheck={() => void recheckLearningDraft()}
              latestRecord={learningReviewed ?? undefined}
              onAcceptLatest={acceptReviewedLearning}
              onContinueCompleted={learningCompletedReviewId && learningCompletedReviewId === learningCompletionId ? () => {
                if (continuity.busy || learningDraftTargetRef.current !== learningCompletedReviewId) return;
                setLearningCompletionFollowup(true);
                setLearningCompletedReviewId(null);
                setLearningError("초안을 그대로 유지했어요. 원래 완료된 세션의 회고만 저장하며 할 일 완료와 다른 세션은 변경하지 않아요.");
              } : undefined}
              selectedTodoIds={selectedEndSessionCompletionTodoIds}
              draft={sessionReflectionDraft}
              busy={busy || todoBusy || continuity.busy}
              onToggleTodo={toggleEndSessionCompletionTodo}
              onDraftChange={setSessionReflectionDraft}
              onClose={closeEndSessionCompletionModal}
              onSubmit={() => void confirmEndSessionWithCompletions()}
            />
          </RecoverableSection>
        )}

        {reflectionInboxSession && (
          <RecoverableSection {...sectionRecovery} title="공부 회고" modal onReturn={closeReflectionInbox} fallback={<div className="modal-backdrop"><div className="todo-modal" role="status">회고 화면을 불러오는 중...</div></div>}>
            <SessionReflectionModal
              mode="follow-up"
              learningSupported={reflectionLearningMode}
              contextCandidates={studyTodos.filter(todo => studySessionTodoLinks.some(link => link.session_id === reflectionInboxSession.id && link.todo_id === todo.id))}
              error={learningError}
              onRecheck={() => void recheckLearningDraft()}
              latestRecord={learningReviewed ?? undefined}
              onAcceptLatest={acceptReviewedLearning}
              sessionLabel={formatTodoDate(reflectionInboxSession.local_date)}
              candidates={[]}
              selectedTodoIds={[]}
              draft={sessionReflectionDraft}
              busy={reflectionInboxBusy || continuity.busy}
              onToggleTodo={() => undefined}
              onDraftChange={setSessionReflectionDraft}
              onClose={closeReflectionInbox}
              onSubmit={() => void saveReflectionInboxEntry()}
            />
          </RecoverableSection>
        )}

        {(learningEdit || learningBookmarkEdit) && <SessionReflectionModal
          mode={learningBookmarkEdit ? "bookmark" : "follow-up"}
          learningSupported
          sessionLabel={learningEdit?.localDate}
          contextCandidates={learningEdit ? studyTodos.filter(todo => studySessionTodoLinks.some(link => link.session_id === learningEdit.sessionId && link.todo_id === todo.id)) : []}
          candidates={[]} selectedTodoIds={[]} draft={sessionReflectionDraft} busy={continuity.busy}
          error={learningError} onRecheck={() => void recheckLearningDraft()}
          onToggleTodo={() => undefined} onDraftChange={setSessionReflectionDraft}
          onClose={() => { if (!continuity.busy) { setLearningEdit(null); setLearningBookmarkEdit(null); } }}
          onSubmit={() => void saveLearningDraft((learningEdit ?? learningBookmarkEdit)!.sessionId)}
          latestRecord={learningReviewed ?? (learningEdit ? continuity.data?.results.find(row => row.reflectionId === learningEdit.reflectionId && row.updatedAt !== learningEdit.updatedAt) : undefined)}
          onAcceptLatest={acceptReviewedLearning}
        />}
        {visibleStudyRecap && <StudyPeriodRecapDialog recaps={visibleStudyRecap.recaps} onClose={() => setStudyRecap(null)} onStart={() => {
          setStudyRecap(null);
          if (currentUserIdRef.current === visibleStudyRecap.userId && dashboardReady && !busy &&
            getStudyDateKey(new Date(), timeZone) === visibleStudyRecap.date) continueStudyStart(visibleStudyRecap.source);
        }} />}
        {learningPrepare && <AccessibleDialog className="todo-modal learning-dialog" labelledBy="learning-prepare-title" onClose={() => { if (!continuity.busy) { scenicStartIntentRef.current = null; setLearningPrepare(null); } }}>
          <h3 id="learning-prepare-title">지난 할 일 일정 확인</h3><p>{learningPrepare.todoTitle}</p><p>{learningPrepare.localDate} → {calendarDateKey}</p><p>같은 할 일의 날짜만 오늘로 옮깁니다. 기존 시간·계획·공부 기록은 보존하며, 이어서 평소 시작 확인을 진행해요.</p>
          {learningError && <p role="alert">{learningError}</p>}
          <div className="modal-actions"><button type="button" className="secondary" disabled={continuity.busy} onClick={() => { scenicStartIntentRef.current = null; setLearningPrepare(null); }}>취소</button><button type="button" className="primary" disabled={continuity.busy} onClick={() => void confirmLearningPrepare()}>{continuity.busy ? "확인하는 중" : "오늘로 옮기고 계속"}</button></div>
        </AccessibleDialog>}

        {actualIntent && <ActualStudyConfirmation intent={actualIntent} busy={busy} notice={actualNotice} error={actualError} onConfirm={() => { void runActualAction(undefined, actualIntent); }} onCancel={cancelActualAction} />}

        {sessionTodoModalOpen && (
          <AccessibleDialog
            className="todo-modal session-todo-modal"
            labelledBy="session-todo-title"
            describedBy="session-todo-intro session-todo-schedule-note"
            closeOnBackdrop
            onClose={closeSessionTodoSelection}
          >
              <div className="todo-header">
                <div>
                  <h3 id="session-todo-title">이번 세션에서 할 일<span className="session-todo-visually-hidden"> 선택</span></h3>
                </div>
                <button
                  className="modal-close"
                  type="button"
                  aria-label="세션 할 일 선택 닫기"
                  onClick={closeSessionTodoSelection}
                >
                  <X size={18} />
                </button>
              </div>
              <p className="reminder-copy" id="session-todo-intro">
                오늘 미완료 할 일 중 이번 집중 세션에서 처리할 일을 1개 이상 선택하세요.
                {isDesktopStudyApp(window) && !cameraEnabled && (!activeSession || (activeSessionPaused && (!sharedStudySnapshot?.camera || sharedCameraView.isOwner)))
                  && " 시작하거나 재개할 때 이 PC의 카메라가 켜집니다."}
              </p>
              <p className="session-todo-schedule-note" id="session-todo-schedule-note">
                새 할 일은 시간까지 입력하면 오늘의 타임 스케줄에 바로 표시됩니다. 숫자를 직접 입력하거나 시계 아이콘으로 선택하세요.
              </p>
              <form
                className="session-todo-quick-add"
                aria-busy={sessionTodoAddBusy}
                onSubmit={(event: FormEvent<HTMLFormElement>) => {
                  event.preventDefault();
                  void addSessionTodo();
                }}
              >
                <label className="session-todo-title-field">
                  새 할 일
                  <input
                    type="text"
                    value={sessionTodoDraft}
                    onChange={(event) => setSessionTodoDraft(event.target.value)}
                    placeholder="예: AWS 기출 1회 풀기"
                    disabled={busy || sessionTodoAddBusy}
                  />
                </label>
                <label className="actual-time-toggle">
                  <input type="checkbox" checked={sessionTodoTimeEnabled} onChange={event => setSessionTodoTimeEnabled(event.target.checked)} disabled={busy || sessionTodoAddBusy}/>
                  <span>시간 지정 <small>선택 사항</small></span>
                </label>
                {sessionTodoTimeEnabled && <fieldset className="session-todo-time-details">
                  <legend>새 할 일 시간 설정</legend>
                  <label>
                    시작
                    <input
                      type="time"
                      aria-label="새 할 일 시작 시간 선택"
                      title="숫자를 직접 입력하거나 시계 아이콘으로 시작 시간 선택"
                      value={sessionTodoStartTime}
                      onChange={(event) => setSessionTodoStartTime(event.target.value)}
                      onKeyDown={(event) => {
                        if (!isTimeInputPickerKey(event.key)) return;
                        event.preventDefault();
                        openTimeInputPicker(event.currentTarget);
                      }}
                      disabled={busy || sessionTodoAddBusy}
                    />
                  </label>
                  <label>
                    종료
                    <input
                      type="time"
                      aria-label="새 할 일 종료 시간 선택"
                      title="숫자를 직접 입력하거나 시계 아이콘으로 종료 시간 선택"
                      value={sessionTodoEndTime}
                      onChange={(event) => setSessionTodoEndTime(event.target.value)}
                      onKeyDown={(event) => {
                        if (!isTimeInputPickerKey(event.key)) return;
                        event.preventDefault();
                        openTimeInputPicker(event.currentTarget);
                      }}
                      disabled={busy || sessionTodoAddBusy}
                    />
                  </label>
                </fieldset>}
                <button className="secondary" type="submit" disabled={busy || sessionTodoAddBusy}>
                  <Plus size={18} />
                  추가
                </button>
              </form>
              {incompleteTodayTodos.length === 0 && (
                <p className="todo-empty session-todo-empty">
                  미리 등록한 할 일이 없습니다. 위에서 바로 추가하면 이번 세션 할 일로 선택됩니다.
                </p>
              )}
              <ul className="session-todo-choice-list" aria-label="오늘 미완료 할 일">
                {incompleteTodayTodos.map((todo) => {
                  const selected = selectedSessionTodoIds.includes(todo.id);
                  return (
                    <li key={todo.id}>
                      <label className={selected ? "selected" : ""}>
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => toggleSessionTodoSelection(todo.id)}
                          disabled={busy || sessionTodoAddBusy || todoBusy}
                        />
                        <span>{formatTodoWithSchedule(todo)}</span>
                      </label>
                      <button
                        className="todo-time-edit"
                        type="button"
                        aria-label={`${todo.title} 시간 편집`}
                        aria-expanded={sessionTodoTimeEdit?.todoId === todo.id}
                        disabled={busy || sessionTodoAddBusy || todoBusy || Boolean(sessionTodoTimeEdit && sessionTodoTimeEdit.todoId !== todo.id)}
                        onClick={(event) => editSessionTodoTime(todo, event.currentTarget)}
                      >
                        <Pencil size={18} />
                        시간 편집
                      </button>
                      <button
                        className="todo-delete"
                        type="button"
                        aria-label={`${todo.title} 삭제`}
                        disabled={busy || sessionTodoAddBusy || todoBusy || Boolean(sessionTodoTimeEdit)}
                        onClick={() => void deleteTodo(todo)}
                      >
                        <Trash2 size={18} />
                        삭제
                      </button>
                      {sessionTodoTimeEdit?.todoId === todo.id && (
                        <form className="session-todo-time-editor" aria-busy={todoBusy} onSubmit={(event) => { event.preventDefault(); void saveSessionTodoTime(); }}>
                          <fieldset className="session-todo-time-details" disabled={busy || sessionTodoAddBusy || (todoBusy && !sessionTodoTimeChecking)}>
                            <legend>{todo.title} 시간 편집</legend>
                            <label>
                              시작
                              <input type="time" required autoFocus disabled={sessionTodoTimeEdit.recovery === "unknown"} value={sessionTodoTimeEdit.startTime}
                                onChange={(event) => setSessionTodoTimeEdit({ ...sessionTodoTimeEdit, startTime: event.target.value, error: "" })}
                                onKeyDown={(event) => { if (isTimeInputPickerKey(event.key)) { event.preventDefault(); openTimeInputPicker(event.currentTarget); } }} />
                            </label>
                            <label>
                              종료
                              <input type="time" required disabled={sessionTodoTimeEdit.recovery === "unknown"} value={sessionTodoTimeEdit.endTime}
                                onChange={(event) => setSessionTodoTimeEdit({ ...sessionTodoTimeEdit, endTime: event.target.value, error: "" })}
                                onKeyDown={(event) => { if (isTimeInputPickerKey(event.key)) { event.preventDefault(); openTimeInputPicker(event.currentTarget); } }} />
                            </label>
                            {sessionTodoTimeEdit.error && <p role="alert">{sessionTodoTimeEdit.error}</p>}
                            {sessionTodoTimeChecking && <p role="status">저장 결과를 확인하고 있어요…</p>}
                            <div className="session-todo-time-actions">
                              <button type="submit" disabled={sessionTodoTimeChecking}>{sessionTodoTimeChecking ? "확인 중" : todoBusy ? "저장 중" : sessionTodoTimeEdit.recovery === "unknown" ? "다시 확인" : sessionTodoTimeEdit.recovery === "retry" ? "다시 저장" : "시간 저장"}</button>
                              <button type="button" onClick={cancelSessionTodoTimeEdit}>취소</button>
                            </div>
                          </fieldset>
                        </form>
                      )}
                    </li>
                  );
                })}
              </ul>
              <CurrentTodoChoice todos={incompleteTodayTodos} selectedIds={selectedSessionTodoIds} currentId={resolveCurrentTodo(selectedSessionTodoIds, currentSessionTodoId)} disabled={busy || sessionTodoAddBusy} onChange={setCurrentSessionTodoId}/>
              <div className="reminder-actions">
                <button
                  className="primary"
                  type="button"
                  disabled={!resolveCurrentTodo(selectedSessionTodoIds, currentSessionTodoId) || shouldDisableSessionTodoStart({
                    busy: busy || todoBusy || Boolean(sessionTodoTimeEdit),
                    addBusy: sessionTodoAddBusy,
                    selectedTodoIds: selectedSessionTodoIds,
                  })}
                  onClick={() => {
                    void confirmSessionTodoSelection();
                  }}
                >
                  <Play size={18} />
                  {sessionTodoStartRequest?.action === "resume" ? "선택한 할 일로 재개" : sessionTodoStartRequest?.action === "switch" ? "선택한 할 일로 전환" : "선택한 할 일로 시작"}
                </button>
                <button className="secondary" type="button" onClick={closeSessionTodoSelection}>
                  <X size={18} />
                  나중에
                </button>
              </div>
          </AccessibleDialog>
        )}

        {goalModalOpen && (
          <AccessibleDialog
            className="todo-modal goal-modal"
            ariaLabel={editingGoalId ? "\uBAA9\uD45C \uD3B8\uC9D1" : "\uBAA9\uD45C \uB9CC\uB4E4\uAE30"}
            closeOnBackdrop
            onClose={closeGoalModal}
          >
              <div className="todo-header">
                <div>
                  <h3>{editingGoalId ? "목표 편집" : "목표 만들기"}</h3>
                </div>
                <button className="modal-close" type="button" aria-label="목표 모달 닫기" onClick={closeGoalModal}>
                  <X size={18} />
                </button>
              </div>
              <form className="goal-form" onSubmit={saveGoal}>
                <label>
                  목표 이름
                  <input
                    value={goalTitle}
                    maxLength={80}
                    required
                    onChange={(event) => setGoalTitle(event.target.value)}
                    placeholder="예: 정보처리기사 실기 합격"
                    disabled={goalBusy}
                    autoFocus
                  />
                </label>
                <div className="goal-form-grid">
                  <label>
                    목표 날짜
                    <input
                      type="date"
                      value={goalTargetDate}
                      onChange={(event) => setGoalTargetDate(event.target.value)}
                      disabled={goalBusy}
                      required
                    />
                  </label>
                </div>
                <div className="goal-link-panel">
                  <div>
                    <strong>연결할 할 일</strong>
                  </div>
                  {studyTodos.length === 0 ? (
                    <p className="todo-empty">아직 연결할 할 일이 없습니다. 캘린더에서 할 일을 먼저 추가해도 됩니다.</p>
                  ) : (
                    <div className="goal-link-list">
                      {sortTodos(studyTodos).slice(0, 80).map((todo) => (
                        <label className="goal-link-row" key={todo.id}>
                          <input
                            type="checkbox"
                            checked={goalLinkedTodoIds.includes(todo.id)}
                            onChange={() => toggleGoalLinkedTodo(todo.id)}
                            disabled={goalBusy}
                          />
                          <span>
                            <strong>{todo.title}</strong>
                            <small>{formatTodoDate(todo.local_date)} · {formatTodoScheduleLabel(todo) || "시간 없음"}</small>
                          </span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
                {editingGoalId && (
                  <button
                    className="danger"
                    type="button"
                    disabled={goalBusy}
                    onClick={() => {
                      const goal = studyGoals.find((item) => item.id === editingGoalId);
                      if (goal) void deleteGoal(goal);
                    }}
                  >
                    <Trash2 size={18} /> 목표 삭제
                  </button>
                )}
                <div className="reminder-actions">
                  <button className="primary" type="submit" disabled={goalBusy}>
                    <CheckCircle2 size={18} />
                    저장
                  </button>
                  <button className="secondary" type="button" onClick={closeGoalModal} disabled={goalBusy}>
                    <X size={18} />
                    취소
                  </button>
                </div>
              </form>
          </AccessibleDialog>
        )}

        {reminderPopup && (
          <AccessibleDialog
            className="todo-modal reminder-modal"
            backdropClassName="reminder-backdrop"
            ariaLabel={"\uB3C5\uC11C\uC2E4 \uC785\uC7A5 \uC54C\uB9BC"}
            onClose={() => setReminderPopup(null)}
          >
              <div className="todo-header">
                <div>
                  <h3>독서실 입장 시간입니다</h3>
                </div>
                <button
                  className="modal-close"
                  type="button"
                  aria-label="알림 창 닫기"
                  onClick={() => setReminderPopup(null)}
                >
                  <X size={18} />
                </button>
              </div>
              <p className="reminder-copy">
                {reminderPopup.reminderTime} 알림이 도착했습니다. 아직 시작하지 않았다면 15분 뒤 한 번 더 알려드려요.
                현재 공부일이 끝나는 새벽 4시 전까지 공부를 시작하면 출석입니다. 오늘 {todayGoalLabel} 공부 목표는 별도로 집계합니다.
              </p>
              {renderReminderTodoList(reminderTodos)}
              <div className="reminder-actions">
                <button
                  className="primary"
                  type="button"
                  disabled={busy || !dashboardReady || Boolean(activeSession)}
                  onClick={() => {
                    setReminderPopup(null);
                    requestStudyStartWithRecap("reminder");
                  }}
                >
                  <Play size={18} />
                  입장하고 시작
                </button>
                <button className="secondary" type="button" onClick={() => setReminderPopup(null)}>
                  <Send size={18} />
                  나중에
                </button>
              </div>
          </AccessibleDialog>
        )}

        {recoveryModalRequest && (
          <AccessibleDialog
            className="todo-modal reminder-modal recovery-modal"
            backdropClassName="reminder-backdrop"
            ariaLabel={"\uD68C\uBCF5 \uB8E8\uD2F4 \uC791\uC131"}
            onClose={closeRecoveryRoutineModal}
          >
              <div className="todo-header">
                <div>
                  <h3>회복 루틴 작성</h3>
                </div>
                <button
                  className="modal-close"
                  type="button"
                  aria-label="회복 루틴 모달 닫기"
                  onClick={closeRecoveryRoutineModal}
                >
                  <X size={18} />
                </button>
              </div>
              <p className="reminder-copy">
                Slack에서 작성해도 되고, 여기에서 바로 사유와 보충 계획을 제출해도 됩니다.
              </p>
              <div className="recovery-modal-summary">
                <span>{formatRecoveryCoverage(recoveryModalRequest)}</span>
                <strong>{getRecoveryRequestTitle(recoveryModalRequest)}</strong>
                <small>
                  {isConsolidatedAttendanceRecovery(recoveryModalRequest)
                    ? "누적 결석을 한 번의 회복 루틴으로 정리합니다."
                    : "회복 루틴"}
                  {recoveryModalRemainingCount > 0 ? ` · 제출 후 다른 회복 루틴 ${recoveryModalRemainingCount}건 남음` : ""}
                </small>
              </div>
              <form className="recovery-form" onSubmit={submitRecoveryRoutine}>
                {recoverySubmitError && <div role="alert">
                  <p>{recoverySubmitError}</p>
                  <button className="secondary" type="button" disabled={dashboardLoading || recoverySubmitBusy} onClick={() => void loadDashboard(session.user.id)}>
                    학습 정보 다시 확인
                  </button>
                </div>}
                <label>
                  <span>결석/이탈 사유</span>
                  <textarea
                    name="recoveryReason"
                    value={recoveryReason}
                    maxLength={400}
                    required
                    rows={4}
                    onChange={(event) => setRecoveryReason(event.target.value)}
                    placeholder="예: 알림을 봤지만 바로 시작하지 못했습니다."
                  />
                </label>
                <label>
                  <span>오늘 보충 과제</span>
                  <input
                    name="makeupTodoTitle"
                    value={makeupTodoTitle}
                    maxLength={120}
                    required
                    onChange={(event) => setMakeupTodoTitle(event.target.value)}
                    placeholder="예: MOS 공부 1시간 보충"
                  />
                </label>
                <label>
                  <span>내일 재도전 약속</span>
                  <input
                    name="pledgeTodoTitle"
                    value={pledgeTodoTitle}
                    maxLength={120}
                    required
                    onChange={(event) => setPledgeTodoTitle(event.target.value)}
                    placeholder="예: 20:30 전에 카메라 켜고 입장"
                  />
                </label>
                <div className="reminder-actions">
                  <button className="primary" type="submit" disabled={recoverySubmitBusy}>
                    <CheckCircle2 size={18} />
                    제출하고 잠금 해제
                  </button>
                  <button className="secondary" type="button" onClick={closeRecoveryRoutineModal}>
                    <X size={18} />
                    나중에
                  </button>
                </div>
              </form>
          </AccessibleDialog>
        )}

        {cameraSetupPrompt && (
          <AccessibleDialog
            className="todo-modal reminder-modal camera-required-modal"
            backdropClassName="reminder-backdrop"
            ariaLabel={"\uCE74\uBA54\uB77C \uC778\uC99D \uD544\uC694"}
            onClose={closeCameraSetupPrompt}
          >
              <div className="todo-header">
                <div>
                  <h3>카메라 인증이 필요합니다</h3>
                </div>
                <button
                  className="modal-close"
                  type="button"
                  aria-label="카메라 인증 안내 닫기"
                  onClick={closeCameraSetupPrompt}
                >
                  <X size={18} />
                </button>
              </div>
              <p className="reminder-copy">
                {cameraSetupPrompt.mode === "start"
                  ? "출석으로 인정받으려면 카메라 감시를 켠 뒤 타이머를 시작해야 합니다."
                  : cameraSetupPrompt.mode === "break-resume"
                    ? "카메라 감시를 다시 준비한 뒤 휴식 시간을 끝내고 같은 공부 세션을 이어갑니다."
                    : "현재 공부 세션의 카메라 감시가 꺼져 있습니다. 다시 켜야 공부시간 기록 상태를 확인할 수 있습니다."}
              </p>
              <div className="reminder-actions">
                <button
                  className="primary"
                  type="button"
                  disabled={busy || cameraStatus === "starting"}
                  onClick={() => {
                    void confirmCameraSetupPrompt();
                  }}
                >
                  <Camera size={18} />
                  {cameraStatus === "starting"
                    ? "카메라 준비 중…"
                    : cameraSetupPrompt.mode === "start"
                    ? "카메라 켜고 시작"
                    : cameraSetupPrompt.mode === "break-resume"
                      ? "카메라 켜고 공부 계속하기"
                      : "카메라 켜기"}
                </button>
                {nativeCameraPermissionDenied && (
                  <button className="secondary" type="button" onClick={() => isDesktopStudyApp(window) ? void desktopRequest(window, "openCameraSettings").catch(() => {}) : openNativeAppSettings(window)}>앱 설정 열기</button>
                )}
                <button className="secondary" type="button" onClick={closeCameraSetupPrompt}>
                  <X size={18} />
                  나중에
                </button>
              </div>
              {cameraStatus === "error" && cameraMessage && <p role="alert" className="reminder-copy">{cameraMessage}</p>}
          </AccessibleDialog>
        )}

        {absenceWarningPopup && (
          <AccessibleDialog
            className="todo-modal reminder-modal camera-warning-modal"
            backdropClassName="reminder-backdrop"
            ariaLabel={"\uC790\uB9AC \uBE44\uC6C0 \uACBD\uACE0"}
            onClose={() => setAbsenceWarningPopup(null)}
          >
              <div className="todo-header">
                <div>
                  <h3>자리 비움 경고</h3>
                </div>
                <button
                  className="modal-close"
                  type="button"
                  aria-label="자리 비움 경고 닫기"
                  onClick={() => setAbsenceWarningPopup(null)}
                >
                  <X size={18} />
                </button>
              </div>
              <p className="reminder-copy">
                5분 동안 카메라에서 상반신이 감지되지 않았습니다. 다시 자리로 돌아와 공부를 이어가세요.
              </p>
              <p className="camera-warning-note">
                {absenceWarningPopup.slackSent
                  ? "Slack 경고를 보냈습니다."
                  : absenceWarningPopup.slackMissing
                    ? "이 계정에는 Slack Channel ID가 저장되어 있지 않습니다. 설정에서 Slack Channel ID를 저장하세요."
                    : "앱 안에 경고를 표시하고 있습니다."}
              </p>
              <div className="reminder-actions">
                <button className="primary" type="button" onClick={() => setAbsenceWarningPopup(null)}>
                  <CheckCircle2 size={18} />
                  확인
                </button>
              </div>
          </AccessibleDialog>
        )}

        {((activeSection === "today" && todayDomain === "focus") || activeSection === "together") && (
        <>
        {(focusSnapshot?.last_error || focusStatusError || (!activeSessionPaused && cameraMessage && cameraStatus !== "watching") || (activeSession && sessionLeaseRemainingSeconds <= 300)) && <section className="focus-status-warning" role="status" style={{ order: -1 }}>
          {(!activeSessionPaused && cameraMessage && cameraStatus !== "watching") && <p>{cameraMessage}</p>}
          {(focusSnapshot?.last_error || focusStatusError) && <p>휴대폰 집중 모드 · {focusSnapshot?.last_error || focusStatusError}</p>}
          {activeSession && sessionLeaseRemainingSeconds <= 300 && <div><p>세션 유지 시간이 {formatTimerClock(sessionLeaseRemainingSeconds)} 남았어요.</p><button type="button" className="secondary" disabled={busy} onClick={extendSessionLease}>+1시간 연장</button></div>}
        </section>}
        <details className="focus-tools today-ordered-section"
          style={{ order: getTodaySectionSortOrder("focus") }}
          aria-label="집중 세션 카메라 감시와 목표 진행률"
        >
          <summary><span><Camera size={17} aria-hidden="true" />{activeSessionPaused ? "휴식 중" : sharedCameraView.remote ? sharedCameraView.label : cameraEnabled ? "카메라 켜짐" : "카메라 꺼짐"}</span><span>휴대폰 · {focusStatusLabel(focusSnapshot)}</span>{activeSession && <span>유지 {formatTimerClock(sessionLeaseRemainingSeconds)}</span>}<span className="focus-tools-label">상태·설정 보기</span></summary>
          {sharedStudyError && <p role="status">{sharedStudyError}<button type="button" className="secondary" onClick={() => void studyDeviceSyncRef.current?.refresh()}>공부 상태 다시 확인</button></p>}
          <section className="phone-focus-status" aria-label="휴대폰 집중 모드 상태" aria-live="polite">
            <div><strong>휴대폰 집중 모드 · {focusStatusLabel(focusSnapshot)}</strong><p>{focusSnapshot?.device_connected ? "Android 앱에서 확인한 방해금지 상태예요. 지연되면 앱을 열어 동기화하세요." : "Android 앱에서 같은 계정으로 로그인하고 휴대폰 집중 모드를 연결하세요."}</p>{focusSnapshot?.last_ack_at && <small>마지막 휴대폰 확인: {new Date(focusSnapshot.last_ack_at).toLocaleString("ko-KR")}</small>}</div>
            <button type="button" className="secondary" onClick={() => void refreshFocusStatus(session.user.id)}>상태 다시 확인</button>
          </section>
          <div className="focus-control" style={{ display: activeSection === "together" ? "none" : undefined }}>
            <div className={`camera-monitor camera-monitor-${cameraStatus}${activeSessionPaused ? " camera-monitor-break" : ""}`}>
              <div className="camera-monitor-head">
                <strong>
                  {activeSessionPaused
                    ? "휴식 중 · 카메라 감시 중지"
                    : sharedCameraView.remote ? sharedCameraView.label : `카메라 감시 · ${getPresenceStatusLabel({ cameraEnabled, status: cameraStatus, absenceSeconds: presenceState.absenceSeconds })}`}
                </strong>
              </div>
              <div className="camera-monitor-body">
                <video
                  ref={element => {
                    videoRef.current = element;
                    if (element && cameraStreamRef.current && element.srcObject !== cameraStreamRef.current) {
                      element.srcObject = cameraStreamRef.current;
                      void element.play().catch(() => undefined);
                    }
                  }}
                  className={`camera-preview ${cameraEnabled ? "" : "camera-preview-idle"}`}
                  style={sharedCameraView.remote ? { display: "none" } : undefined}
                  muted
                  playsInline
                  aria-hidden={!cameraEnabled}
                />
                <button
                  className="secondary camera-toggle"
                  type="button"
                  onClick={() => {
                    void toggleCameraMonitoring();
                  }}
                  disabled={activeSessionPaused || (!cameraEnabled && cameraStatus === "starting")}
                >
                  {cameraEnabled ? <CameraOff size={18} /> : <Camera size={18} />}
                  {activeSessionPaused
                    ? "공부 재개 시 카메라 켜기"
                    : cameraEnabled
                      ? "카메라 감시 끄기"
                      : cameraStatus === "starting" ? "카메라 준비 중…" : sharedCameraView.remote ? "이 기기에서 이어서 공부" : "카메라 감시 켜기"}
                </button>
              </div>
              {!activeSessionPaused && cameraMessage && cameraStatus !== "watching" && <span className="camera-message">{cameraMessage}</span>}
              {activeSessionPaused ? (
                <div className="camera-diagnostic camera-diagnostic-warning" aria-live="polite">
                  <div className="camera-diagnostic-head">
                    <span>휴식 상태</span>
                    <strong>공부 시간이 멈춰 있습니다</strong>
                  </div>
                  <p>`공부 계속하기`를 누르면 카메라를 다시 준비한 뒤 같은 세션을 이어갑니다.</p>
                </div>
              ) : sharedCameraView.remote ? (
                <div className="camera-diagnostic camera-diagnostic-ready" aria-live="polite">
                  <div className="camera-diagnostic-head"><span>연결된 감시 상태</span><strong>{sharedCameraView.label}</strong></div>
                  <p>{sharedCameraView.fresh ? "이 기기에서는 카메라를 켜지 않아도 됩니다." : "감시 기기의 연결 상태를 확인해 주세요."}</p>
                </div>
              ) : (
                <div className={`camera-diagnostic camera-diagnostic-${cameraDiagnostic.tone}`} aria-live="polite">
                  <div className="camera-diagnostic-head">
                    <span>상태 진단</span>
                    <strong>{cameraDiagnostic.title}</strong>
                  </div>
                  <p>{cameraDiagnostic.detail}</p>
                  <ul>
                    {cameraDiagnostic.checks.map((check) => (
                      <li key={check}>{check}</li>
                    ))}
                  </ul>
                  {nativeCameraPermissionDenied && (
                    <button className="secondary" type="button" onClick={() => isDesktopStudyApp(window) ? void desktopRequest(window, "openCameraSettings").catch(() => {}) : openNativeAppSettings(window)}>앱 설정 열기</button>
                  )}
                </div>
              )}
            </div>
          </div>
          {activeSection !== "together" && activeSession && activeSessionLeaseDeadlineMs !== null && <div className="session-lease"><div><span>세션 유지 남은 시간</span><strong>{formatTimerClock(sessionLeaseRemainingSeconds)}</strong><small>누를 때마다 1시간 연장됩니다. 남은 시간은 현재 시각 기준 최대 2시간입니다.</small></div><button className="secondary" type="button" onClick={extendSessionLease} disabled={busy}><Clock3 size={18} />+1시간 연장</button></div>}
        </details>
        {activeSection === "together" && activeSession && activeSessionLeaseDeadlineMs !== null && <div className="session-lease"><div><span>세션 유지 남은 시간</span><strong>{formatTimerClock(sessionLeaseRemainingSeconds)}</strong><small>누를 때마다 1시간 연장됩니다. 남은 시간은 현재 시각 기준 최대 2시간입니다.</small></div><button className="secondary" type="button" onClick={extendSessionLease} disabled={busy}><Clock3 size={18} />+1시간 연장</button></div>}
        </>
        )}

        {activeSection === "today" && todayDomain === "plan" && (
        <section className="today-task-panel"
          style={{ order: getTodaySectionSortOrder("tasks") }}
          aria-label="오늘 할 일"
        >
          <div className="todo-header">
            <div>
              <h2>{plannerDateLabel}</h2>
            </div>
            <strong>{selectedPlannerTodoStats.percent}% {"\uB2EC\uC131"}</strong>
          </div>
          <div className="planner-date-controls" aria-label="planner date selector">
            <div className="date-shortcut-group">
              <button
                type="button"
                aria-label={"\uC774\uC804 \uB0A0\uC9DC\uB85C \uC774\uB3D9"}
                onClick={() => showPlannerDate(getAdjacentPlannerDate(selectedTodoDate, -1))}
              >
                <ChevronLeft size={16} />
                {"\uC774\uC804"}
              </button>
              <button type="button" onClick={() => showPlannerDate(calendarDateKey)}>{"\uC624\uB298"}</button>
              <button
                type="button"
                aria-label={"\uB2E4\uC74C \uB0A0\uC9DC\uB85C \uC774\uB3D9"}
                onClick={() => showPlannerDate(getAdjacentPlannerDate(selectedTodoDate, 1))}
              >
                {"\uB2E4\uC74C"}
                <ChevronRight size={16} />
              </button>
            </div>
            <input
              type="date"
              value={selectedTodoDate}
              onChange={(event) => showPlannerDate(event.target.value)}
            />
            <button
              className="secondary compact-action"
              type="button"
              onClick={openPlanCopyModal}
              disabled={selectedPlannerTodos.length === 0}
            >
              <CalendarDays size={16} />
              {"\uC5EC\uB7EC \uB0A0\uC9DC\uC5D0 \uC801\uC6A9"}
            </button>
          </div>
          <div className="task-view-switcher" aria-label="오늘 할 일 보기 방식">
            <button
              className={todayTaskView === "checklist" ? "selected" : ""}
              type="button"
              aria-pressed={todayTaskView === "checklist"}
              onClick={() => setTodayTaskView("checklist")}
            >
              <ListChecks size={16} />
              체크리스트
            </button>
            <button
              className={todayTaskView === "planner" ? "selected" : ""}
              type="button"
              aria-pressed={todayTaskView === "planner"}
              onClick={() => setTodayTaskView("planner")}
            >
              <CalendarDays size={16} />
              생활계획표
            </button>
            <button
              className="secondary compact-action"
              type="button"
              onClick={saveTodayTaskViewPreference}
              disabled={busy || todayTaskView === savedTodayTaskView}
            >
              <Pin size={16} />
              {todayTaskView === savedTodayTaskView ? "고정됨" : "고정"}
            </button>
          </div>
          <div className="todo-progress-track">
            <span className="todo-progress-fill" style={{ width: `${selectedPlannerTodoStats.percent}%` }} />
          </div>
          {todayTaskView === "planner"
            ? renderDailyPlanner()
            : renderTodoList(selectedPlannerTodos, "\uC120\uD0DD\uD55C \uB0A0\uC9DC\uC5D0 \uD560 \uC77C\uC774 \uC5C6\uC2B5\uB2C8\uB2E4. \uB0A0\uC9DC\uB97C \uACE0\uB978 \uB4A4 \uCD94\uAC00\uD558\uC138\uC694.")}
        </section>
        )}

        {activeSection === "goals" && (
        <section id="goals" className="history-panel goals-panel">
          <div className="history-header">
            <div>
              <h2>목표</h2>
            </div>
            <button className="primary compact-action" type="button" onClick={openNewGoalModal}>
              <Plus size={18} />
              새 목표
            </button>
          </div>

          {sortedGoals.length === 0 ? (
            <div className="goal-empty-state">
              <span className="goal-dday">D-day</span>
              <div>
                <h3>목표를 만들면 공부의 마감일이 보입니다</h3>
                <p>시험일, 자격증, 프로젝트 마감일을 등록하고 관련 할 일을 연결하세요.</p>
              </div>
            </div>
          ) : (
            <div className="goal-grid">
              {sortedGoals.map((goal) => {
                const view = getGoalView(goal);
                return (
                  <article className={`goal-card goal-card-${goal.status}`} key={goal.id}>
                    <div className="goal-card-head">
                      <span className="goal-dday">{formatDdayLabel(calendarDateKey, goal.target_date)}</span>
                      <div>
                        <p className="eyebrow">{goal.status === "completed" ? "달성한 목표" : goal.status === "active" ? "진행 중" : "보관한 목표"}</p>
                        <h3>{goal.title}</h3>
                        <p>{formatGoalDate(goal.target_date)}까지</p>
                      </div>
                    </div>
                    <div className="goal-hero-progress">
                      <div className="progress-track">
                        <span className="progress-fill" style={{ width: `${view.progress.percent}%` }} />
                      </div>
                      <strong>{view.progress.percent}% 완료</strong>
                      <span>
                        {view.progress.linkedTodoCount > 0
                          ? `할 일 ${view.progress.completedTodoCount}/${view.progress.linkedTodoCount}`
                          : "연결된 할 일이 없습니다"}
                      </span>
                    </div>
                    <div className="goal-stat-row">
                      <span>연결 할 일</span>
                      <strong>{view.progress.completedTodoCount}/{view.progress.linkedTodoCount}</strong>
                    </div>
                    <ul className="goal-linked-list">
                      {view.linkedTodos.slice(0, 4).map((todo) => (
                        <li className={todo.is_completed ? "todo-done" : ""} key={todo.id}>
                          <span>{todo.is_completed ? "✓" : "□"}</span>
                          {formatTodoWithSchedule(todo)}
                        </li>
                      ))}
                      {view.linkedTodos.length === 0 && <li>아직 연결된 할 일이 없습니다.</li>}
                    </ul>
                    <div className="goal-card-actions">
                      <button className="secondary compact-action" type="button" onClick={() => openGoalEditor(goal)}>
                        <Pencil size={16} />
                        편집
                      </button>
                      <button
                        className="secondary compact-action"
                        type="button"
                        disabled={goalBusy}
                        onClick={() => void updateGoalStatus(goal, goal.status === "completed" ? "active" : "completed")}
                      >
                        <CheckCircle2 size={16} />
                        {goal.status === "completed" ? "다시 진행" : "목표 달성"}
                      </button>
                      {goal.status === "completed" && (
                        <a className="secondary compact-action goal-view-link" href="#me">달성 배지 보기</a>
                      )}
                      <button
                        className="todo-delete"
                        type="button"
                        aria-label={`${goal.title} 삭제`}
                        disabled={goalBusy}
                        onClick={() => void deleteGoal(goal)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
        )}


        {activeSection === "forest" && (
          <RecoverableSection {...sectionRecovery} title="공부 숲" fallback={<div className="study-forest-3d-shell" role="status">3D 공부의 숲을 불러오는 중...</div>}>
            <StudyForestSection
              userId={session.user.id}
              todayDateKey={todayDateKey}
              attendanceDays={attendanceDays}
              sessions={studySessions}
              timeZone={timeZone}
              weeklyHabitTarget={weeklyHabitRhythm.target}
            />
          </RecoverableSection>
        )}


        {activeSection === "me" && (
        <section id="me" className="history-panel my-page-panel">
          <div className="history-header">
            <div>
              <h2>내 페이지</h2>
              <p className="section-description">학습 흐름을 확인하고, 필요한 지난 기록을 찾아보세요.</p>
            </div>
          </div>

          <div className="my-page-overview" role="group" aria-label="할 일 요약">
            <div><span>누적 완료</span><strong>{todoHistoryStats.completedTodos}<small>개</small></strong><p>전체 {todoHistoryStats.totalTodos}개 중</p></div>
            <div><span>{formatMonthLabel(calendarMonth)} 완료</span><strong>{todoHistoryStats.monthCompletedTodos}<small>개</small></strong><p>선택한 달의 완료 기록</p></div>
            <div><span>전체 완료율</span><strong>{todoHistoryStats.completionPercent}<small>%</small></strong><p>등록한 할 일 기준</p></div>
          </div>

          <details className="my-page-details my-page-account">
            <summary><h3>계정 정보</h3><span>이메일 · 로그인 · 알림 · 시간대</span></summary>
            <div className="profile-summary-grid" aria-label="나의 정보">
            <div>
              <span>이메일</span>
              <strong>{session.user.email ?? profile?.email ?? "등록 없음"}</strong>
            </div>
            <div>
              <span>로그인</span>
              <strong>{formatAuthProvider(session.user.app_metadata?.provider)}</strong>
            </div>
            <div>
              <span>알림 시간</span>
              <strong>평일 {profile?.reminder_time?.slice(0, 5) ?? reminderTime} · 주말 {WEEKEND_REMINDER_TIME}</strong>
            </div>
            <div>
              <span>타임존</span>
              <strong>{timeZone}</strong>
            </div>
            </div>
          </details>

          {reflectionHistoryLoaded && pendingReflectionSessions.length > 0 && (
            <ReflectionInbox
              items={pendingReflectionSessions}
              onOpen={openReflectionInbox}
            />
          )}

          <details className="my-page-details my-page-report">
          <summary><h3>학습 리포트</h3><span>주간·월간 공부시간과 출석</span></summary>
          <RecoverableSection {...sectionRecovery} title="학습 리포트" fallback={<div className="weekly-review-card" role="status">학습 리포트를 불러오는 중...</div>}>
            <StudyReportSection
              key={session.user.id}
              client={supabase}
              userId={session.user.id}
              profileTimeZone={profile?.user_id === session.user.id ? profile.time_zone : undefined}
              nowMs={nowMs}
              sessions={studySessions}
              todos={studyTodos}
              attendanceDays={attendanceDays}
              reflections={studySessionReflections}
              onPlanAction={openWeeklyReviewActionPlan}
              onOpenPlannedTodo={openWeeklyReviewPlannedTodo}
            />
          </RecoverableSection>
          </details>

          {recoveryWeeklySummary.totalCount > 0 && <p className="my-page-next-action"><strong>다음 공부 전에</strong> {recoveryWeeklySummary.nextAction}</p>}

          <details className="my-page-details">
            <summary className="todo-header recovery-history-header"><h3>회복루틴 이력</h3><span>{studyRecoveryRequests.length}건</span></summary>
            {renderRecoverySummaryPanel()}
            {renderRecoveryHistory()}
          </details>

          <details className="my-page-details">
            <summary className="todo-header todo-history-header"><h3>완료한 일 이력</h3><span>{todoHistoryStats.completedTodos}개 완료</span></summary>
            {renderTodoHistory()}
          </details>

          <details className="my-page-details">
            <summary><h3>목표 달성 배지</h3><span>완료한 목표 돌아보기</span></summary>
            <GoalAchievementBadges goals={studyGoals} />
          </details>
        </section>
        )}

        {activeSection === "settings" && (
        <SettingsLayout key={session.user.id}>
          <section id="settings-panel-account" data-settings-panel="account" className="settings-group" aria-labelledby="settings-account-title">
            <h2 id="settings-account-title">계정</h2>
            <dl className="settings-values"><div><dt>이메일</dt><dd>{session.user.email ?? profile?.email ?? "등록 없음"}</dd></div><div><dt>로그인 방식</dt><dd>{formatAuthProvider(session.user.app_metadata?.provider)}</dd></div></dl>
            <div className="settings-actions"><a href="#me">내 페이지</a><button type="button" className="plain" onClick={() => {
              clearTeamInvite(getTeamInviteStorage()); setTeamInviteToken(null);
              if (desktopAuth) void desktopAuth.signOut();
              else if (!postEmbeddedMessage(window, { type: "STUDY_WEB_SIGN_OUT" })) void supabase.auth.signOut();
            }}><LogOut size={18} aria-hidden="true" />로그아웃</button></div>
            <RecoverableSection {...sectionRecovery} title="공개 태그 설정" fallback={<p role="status">공개 태그 설정을 불러오고 있어요…</p>}>
              <PublicTagSettings key={session.user.id} supabase={supabase} userId={session.user.id} registered={!session.user.is_anonymous} onPendingChange={desktopAuth ? desktopSettingsPending : undefined} />
            </RecoverableSection>
          </section>
          <section id="settings-panel-study" data-settings-panel="study" className="settings-group" aria-labelledby="settings-study-title">
            <h2 id="settings-study-title">공부·화면</h2>
            <AppearanceSettings />
            <TimeZonePicker key={session.user.id} value={timeZone} onSave={async zone => {
              desktopSettingsPending(true);
              try {
                const userId = session.user.id;
                const { data: before } = await supabase.auth.getSession();
                if (before.session?.user.id !== userId) throw new Error('로그인 상태가 변경되었어요. 다시 시도해 주세요.');
                await createTechFeedClient(supabase, userId)('timezone', { time_zone: zone });
                const { data: after } = await supabase.auth.getSession();
                if (after.session?.user.id !== userId) return;
                setProfile(current => current?.user_id === userId ? { ...current, time_zone: zone } : current);
                const localToday = getLocalDateKey(new Date(), zone);
                setCalendarMonth(localToday.slice(0, 7));
                setSelectedTodoDate(localToday);
                await loadDashboard(userId);
              } finally {
                desktopSettingsPending(false);
              }
            }} />
            <div className="settings-layout-row"><div><h3>오늘 화면 구성</h3><p>오늘 화면의 섹션 순서를 바꿀 수 있습니다.</p></div><button type="button" className="secondary" onClick={() => {
              window.location.hash = "today";
              setActiveSection("today");
              setTodayDomain("focus");
              setDraftTodaySectionOrder(todaySectionOrder);
              setSectionOrderEditing(true);
            }}>화면 구성</button></div>
          </section>
          <details id="settings-panel-notifications" data-settings-panel="notifications" className="settings-group settings-notifications">
            <summary><h2>알림</h2><span>평일 {formatAlarmTime(profile?.reminder_time ?? reminderTime)} · 주말 {formatAlarmTime(WEEKEND_REMINDER_TIME)}</span></summary>
            <div className="settings-notification-content">
          <div className="settings-header">
            <div>
              <h3>알림 상태</h3>
            </div>
            <div className="notification-state-list">
              <div className={`notification-state ${notificationStatusClass(webPushStatus)}`}>
                <span>컴퓨터 알림</span>
                <strong>{notificationSummary(webPushStatus)}</strong>
              </div>
              <div className={`notification-state ${slackNotificationStatusClass(slackStatus)}`}>
                <span>Slack</span>
                <strong>{slackNotificationSummary(slackStatus)}</strong>
              </div>
            </div>
          </div>
          <div className={`alarm-summary-card ${alarmEditing ? "alarm-edit-mode" : ""}`}>
            <div className="alarm-summary-top">
              <div>
                <h3>설정된 알람</h3>
              </div>
              {!alarmEditing && (
                <button className="secondary compact-action" onClick={startAlarmEditing} disabled={busy}>
                  <Clock3 size={17} />
                  알람 편집
                </button>
              )}
            </div>

            {alarmEditing ? (
              <div className="alarm-edit-fields">
                <label>
                  평일 알림 시간
                  <input
                    type="time"
                    value={reminderTime}
                    onChange={(event) => setReminderTime(event.target.value)}
                  />
                </label>
                <label className="toggle-row alarm-toggle-row">
                  <input
                    type="checkbox"
                    checked={emailRemindersEnabled}
                    onChange={(event) => setEmailRemindersEnabled(event.target.checked)}
                  />
                  이메일 보완 알림 사용
                </label>
                <div className="alarm-edit-actions">
                  <button className="secondary compact-action" onClick={cancelAlarmEditing} disabled={busy}>
                    <X size={17} />
                    취소
                  </button>
                  <button className="primary compact-action" onClick={() => void withDesktopSettingsWrite(saveAlarmSettings)} disabled={busy}>
                    <Bell size={17} />
                    {busy ? "알람 저장 중" : "알람 저장"}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="alarm-summary-main">
                  <Clock3 size={30} />
                  <div>
                    <span>오늘 적용 알림</span>
                    <strong>{formatAlarmTime(effectiveReminderTime)}</strong>
                  </div>
                </div>
                <div className="alarm-detail-grid">
                  <div>
                    <span>평일 알림</span>
                    <strong>{formatAlarmTime(profile?.reminder_time ?? reminderTime)}</strong>
                  </div>
                  <div>
                    <span>주말 알림</span>
                    <strong>{formatAlarmTime(WEEKEND_REMINDER_TIME)}</strong>
                  </div>
                  <div>
                    <span>이메일 보완</span>
                    <strong>{emailRemindersEnabled ? "사용" : "사용 안 함"}</strong>
                  </div>
                  <div>
                    <span>컴퓨터 알림</span>
                    <strong>{notificationSummary(webPushStatus)}</strong>
                  </div>
                  <div>
                    <span>Slack</span>
                    <strong>{slackNotificationSummary(slackStatus)}</strong>
                  </div>
                </div>
              </>
            )}
          </div>

          <RecoverableSection {...sectionRecovery} title="적응형 알림" fallback={<div className="adaptive-reminder-card" role="status">적응형 알림을 계산하는 중...</div>}>
            <AdaptiveReminderCard
              sessions={studySessions}
              todayDateKey={todayDateKey}
              timeZone={timeZone}
              currentReminderTime={profile?.reminder_time ?? reminderTime}
              enabled={adaptiveRemindersEnabled}
              busy={busy}
              onApply={(enabled, recommendedTime) => void withDesktopSettingsWrite(() => saveAdaptiveReminderSettings(enabled, recommendedTime))}
            />
          </RecoverableSection>

          <div className="notification-channel-card">
            <div className="channel-card-header">
              <div>
                <h3>알림 수단</h3>
              </div>
              <span>브라우저와 Slack 발송 상태를 관리합니다.</span>
            </div>
            <label>
              Slack Channel ID
              <input
                value={slackChannelId}
                onChange={(event) => setSlackChannelId(event.target.value)}
                placeholder="예: C123ABC456"
                inputMode="text"
              />
            </label>
            <label>
              Slack User ID
              <input
                value={slackUserId}
                onChange={(event) => setSlackUserId(event.target.value)}
                placeholder={"\uC608: U123ABC456"}
                inputMode="text"
              />
              <span className="field-help">{"\uC138\uC158 \uC885\uB8CC 5\uBD84 \uC804 \uC54C\uB9BC\uC5D0 <@UserID> \uBA58\uC158\uC744 \uBD99\uC5EC Slack \uD478\uC2DC \uAC00\uB2A5\uC131\uC744 \uB192\uC785\uB2C8\uB2E4."}</span>
            </label>
            <div className="channel-actions">
              <button className="secondary wide-action" onClick={() => void withDesktopSettingsWrite(saveSlackChannelSettings)} disabled={busy}>
                <Send size={18} />
                Slack 채널 저장
              </button>
              <button className="primary wide-action" onClick={() => void withDesktopSettingsWrite(saveNotificationSettings)} disabled={busy}>
                <Bell size={18} />
                {busy ? "알림 설정 중" : "저장하고 컴퓨터 알림 켜기"}
              </button>
              <button
                className="secondary wide-action"
                onClick={() => void withDesktopSettingsWrite(sendSlackTestNotification)}
                disabled={busy || !slackStatus?.connected}
              >
                <Send size={18} />
                Slack 테스트 알림
              </button>
            </div>
          </div>

          <div className="notification-diagnostics-card">
            <div className="channel-card-header">
              <div>
                <h3>{"\uc54c\ub9bc \uc9c4\ub2e8"}</h3>
              </div>
              <span>{"\ucd5c\uadfc \ubc1c\uc1a1 \uae30\ub85d\uacfc \ud604\uc7ac \ub4f1\ub85d \uc0c1\ud0dc\ub97c \ud655\uc778\ud569\ub2c8\ub2e4."}</span>
            </div>
            <div className="diagnostic-grid">
              {notificationDiagnostics.map((item) => (
                <div key={item.id} className={`diagnostic-item diagnostic-state-${item.state}`}>
                  <span>{item.label}</span>
                  <strong>{item.summary}</strong>
                  <p>{item.detail}</p>
                </div>
              ))}
            </div>
            <p className="legacy-notification-note">
              {"Telegram \ub4f1 \ub808\uac70\uc2dc \ucc44\ub110\uc740 \uc774\uc804 \uae30\ub85d\uc73c\ub85c\ub9cc \ubcf4\uc874\ub429\ub2c8\ub2e4. \ud604\uc7ac \uc11c\ubc84 \uc54c\ub9bc\uc740 Slack Channel ID \uc800\uc7a5 \uc5ec\ubd80\ub97c \uae30\uc900\uc73c\ub85c \ubcf4\ub0c5\ub2c8\ub2e4."}
            </p>
          </div>
            </div>
          </details>
          <AppDeviceSettings key={session.user.id} phoneStatus={<div className="settings-phone-status" aria-live="polite">
            <p><strong>집중 모드 · {focusStatusLabel(focusSnapshot)}</strong></p>
            <p>{focusStatusError || (focusSnapshot?.device_connected ? "연결된 휴대폰의 서버 상태입니다. 실제 적용은 앱에서 확인하세요." : "서버에서 연결된 휴대폰을 확인하지 못했습니다.")}</p>
            <button type="button" className="secondary" disabled={focusStatusRechecking} onClick={async () => {
              if (focusStatusRechecking) return;
              const userId = session.user.id;
              setFocusStatusRechecking(true);
              try { await refreshFocusStatus(userId); }
              catch { if (currentUserIdRef.current === userId) setFocusStatusError("휴대폰 적용 상태를 확인하지 못했습니다."); }
              finally { if (currentUserIdRef.current === userId) setFocusStatusRechecking(false); }
            }}>{focusStatusRechecking ? "휴대폰 상태 확인 중" : "휴대폰 상태 다시 확인"}</button>
          </div>} />
        </SettingsLayout>
        )}

      </section>
      {scenicOpen && activeSection === "today" && todayDomain === "focus" && <ScenicStudyView
        task={!activeSession ? "오늘의 공부를 준비해요" : (actualTracking?.session_id === activeSession.id
          ? actualTracking.todos.find(todo => todo.id === actualTracking.current_todo_id)?.title : undefined) ?? "현재 할 일 확인 중"}
        clock={dashboardReady ? formatTimerClock(currentSessionSeconds) : "확인 필요"}
        dailyClock={dashboardReady ? formatTimerClock(todaySeconds) : "확인 필요"}
        dailyClockLabel={todayDateKey === currentStudyDateKey
          ? "오늘 누적 공부"
          : `${Number(todayDateKey.slice(5, 7))}월 ${Number(todayDateKey.slice(8, 10))}일 누적 공부`}
        status={sessionLeaseExpired ? expiredSessionStatusLabel : !dashboardReady ? "학습 정보 확인 필요" : activeSession && actualTracking?.session_id !== activeSession.id ? "세션 상태 확인 중" : !activeSession ? "시작 준비" : activeSessionPaused ? "휴식 중" : presenceState.timerPaused || sharedCameraView.status === "auto_paused" ? "자리 비움" : "공부 중"}
        camera={activeSessionPaused ? "휴식 중 · 카메라 감시 중지" : sharedCameraView.remote ? sharedCameraView.label : cameraEnabled && cameraStatus === "watching" && presenceState.absenceSeconds === 0 ? "카메라 감시 중" : `카메라 감시 · ${getPresenceStatusLabel({ cameraEnabled, status: cameraStatus, absenceSeconds: presenceState.absenceSeconds })}`}
        cameraStream={activeSession && cameraSessionIdRef.current === activeSession.id && cameraEnabled && !activeSessionPaused && !sharedCameraView.remote ? cameraStreamRef.current : null}
        actionLabel={!activeSession && dashboardReady && !blockingRecoveryRequests.length ? desktopCameraStartLabel ?? "공부 시작" : focusActionLabel} actionDisabled={focusActionDisabled} endDisabled={focusEndDisabled} hasSession={Boolean(activeSession)}
        leaseClock={activeSession && activeSessionLeaseDeadlineMs !== null ? formatTimerClock(sessionLeaseRemainingSeconds) : null}
        leaseBusy={sessionLeaseExtending} leaseDisabled={focusEndDisabled || !dashboardReady} onExtendLease={extendSessionLease}
        sessionId={activeSession?.id ?? null} sessionBackground={sessionScenery.theme} onSaveSessionBackground={activeSession ? sessionScenery.save : undefined} scenerySaving={sessionScenery.saving}
        notice={[dashboardError, message, actualError, sharedStudyError, focusStatusError, sessionScenery.notice, !activeSessionPaused && cameraStatus !== "watching" ? cameraMessage : ""].filter(Boolean).join(" · ")}
        onAction={activeSession ? focusAction : () => requestStudyStartWithRecap("scenic")} onEnd={openEndSessionCompletionModal} onClose={() => setScenicOpen(false)}
        onNavigate={section => { setScenicOpen(false); if (section === "today") setTodayDomain("focus"); window.location.hash = section; setActiveSection(section); }} />}
    </main>
  );
}

function attendanceLabel(status: AttendanceDay["status"]) {
  if (status === "present") return "출석";
  if (status === "missed") return "결석";
  return "대기";
}

function compareRecoveryRequests(left: StudyRecoveryRequest, right: StudyRecoveryRequest) {
  if (left.local_date !== right.local_date) {
    return left.local_date.localeCompare(right.local_date);
  }
  return left.created_at.localeCompare(right.created_at);
}

function getRecoveryRequestTitle(request: StudyRecoveryRequest) {
  if (request.trigger_type === "camera_absence_repeat") return "자리 비움 반복";
  return isConsolidatedAttendanceRecovery(request)
    ? `누적 출석 실패 ${request.covered_missed_days}일`
    : "출석 실패";
}

function isConsolidatedAttendanceRecovery(request: StudyRecoveryRequest) {
  return request.trigger_type === "missed_attendance" && request.covered_missed_days > 1;
}

function formatRecoveryCoverage(request: StudyRecoveryRequest) {
  if (!isConsolidatedAttendanceRecovery(request)) {
    return formatTodoDate(request.local_date);
  }
  return `${formatTodoDate(request.covered_start_date)} ~ ${formatTodoDate(request.covered_end_date)} · 결석 ${request.covered_missed_days}일`;
}

function formatRecoveryRequestSummary(request: StudyRecoveryRequest) {
  return `${formatTodoDate(request.local_date)} · ${getRecoveryRequestTitle(request)}`;
}

function calculateTodoStats(todos: StudyTodo[]) {
  const total = todos.length;
  const completed = todos.filter((todo) => todo.is_completed).length;
  return {
    total,
    completed,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}

function sortTodos(todos: StudyTodo[]) {
  return [...todos].sort((left, right) => {
    if (left.local_date !== right.local_date) {
      return right.local_date.localeCompare(left.local_date);
    }
    const leftStartTime = left.start_time ?? "99:99";
    const rightStartTime = right.start_time ?? "99:99";
    if (leftStartTime !== rightStartTime) {
      return leftStartTime.localeCompare(rightStartTime);
    }
    if (left.position !== right.position) {
      return left.position - right.position;
    }
    return left.created_at.localeCompare(right.created_at);
  });
}

function addDaysToDateKey(dateKey: string, days: number) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return getPlainDateKey(date);
}

function formatGoalDate(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(year, month - 1, day));
}

function formatTodoDate(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Intl.DateTimeFormat("ko-KR", {
    month: "long",
    day: "numeric",
    weekday: "short",
  }).format(new Date(year, month - 1, day));
}

function formatMonthLabel(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);
  return new Intl.DateTimeFormat("ko-KR", {
    month: "long",
  }).format(new Date(year, month - 1, 1));
}

function formatAuthProvider(provider: unknown) {
  if (provider === "google") return "Google";
  if (provider === "email") return "Email";
  if (typeof provider === "string" && provider.trim()) return provider;
  return "Email";
}

function calculateStreak(days: AttendanceDay[]) {
  let streak = 0;
  for (const day of days) {
    if (day.status !== "present") break;
    streak += 1;
  }
  return streak;
}

function formatTimerClock(seconds: number) {
  const safeSeconds = Math.max(0, seconds);
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const remainingSeconds = safeSeconds % 60;
  return [hours, minutes, remainingSeconds].map((value) => String(value).padStart(2, "0")).join(":");
}

function formatAlarmTime(value: string) {
  const [hourText = "0", minuteText = "0"] = value.slice(0, 5).split(":");
  const hour = Number(hourText);
  const minute = Number(minuteText);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) {
    return value.slice(0, 5);
  }
  const period = hour >= 12 ? "오후" : "오전";
  const displayHour = hour % 12 || 12;
  return `${period} ${String(displayHour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function getLocalDateKey(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  return `${year}-${month}-${day}`;
}

function getMonthKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function buildAttendanceCalendar(monthKey: string, days: AttendanceDay[]) {
  const byDate = new Map(days.map((day) => [day.local_date, day]));
  const [year, month] = monthKey.split("-").map(Number);
  const firstDate = new Date(year, month - 1, 1);
  const startDate = new Date(firstDate);
  startDate.setDate(firstDate.getDate() - firstDate.getDay());

  return Array.from({ length: 42 }, (_item, index) => {
    const calendarDate = new Date(startDate);
    calendarDate.setDate(startDate.getDate() + index);
    const dateKey = getPlainDateKey(calendarDate);
    const attendanceDay = byDate.get(dateKey);

    return {
      dateKey,
      dayNumber: String(calendarDate.getDate()),
      dateLabel: `${calendarDate.getFullYear()}년 ${calendarDate.getMonth() + 1}월 ${calendarDate.getDate()}일`,
      inMonth: calendarDate.getMonth() === month - 1,
      status: attendanceDay?.status,
    };
  });
}

function getPlainDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatError(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

function formatAuthError(message: string) {
  if (isEmailSendRateLimitError(message)) {
    return "로그인 이메일 발송 한도에 도달했습니다. 약 1시간 후 다시 요청하거나 Google로 로그인해 주세요. 기존 계정과 학습 기록은 유지됩니다.";
  }

  if (isRateLimitError(message)) {
    return `로그인 요청이 잠시 제한됐습니다. ${formatRetryWait(OTP_RETRY_COOLDOWN_MS)} 후 다시 시도해 주세요.`;
  }
  if (message === "AUTH_NETWORK_ERROR") return "로그인 서버에 연결하지 못했습니다. 인터넷 연결을 확인하고 다시 시도해 주세요.";
  if (message === "AUTH_TIMEOUT" || message === "DESKTOP_TIMEOUT") return "로그인 응답이 지연됐습니다. 잠시 후 다시 시도해 주세요.";
  if (message === "AUTH_BUSY") return "이전 로그인 요청을 확인하고 있습니다. 잠시 후 다시 시도해 주세요.";
  return message;
}

function formatNotificationError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  if (message.includes("permission") || message.includes("권한")) {
    return "브라우저 알림 권한이 필요합니다. 버튼을 누른 뒤 권한 팝업에서 허용을 선택하세요.";
  }
  return message;
}

function formatCameraError(error: unknown) {
  if (error instanceof DOMException) {
    if (["NotAllowedError", "PermissionDeniedError"].includes(error.name)) {
      return "카메라 권한이 차단되어 있어요. 앱 또는 브라우저 설정에서 카메라를 허용한 뒤 다시 시도해 주세요.";
    }
    if (error.name === "NotFoundError") {
      return "사용할 수 있는 카메라가 없어요. 카메라 연결을 확인한 뒤 다시 시도해 주세요.";
    }
    if (error.name === "NotReadableError") {
      return "카메라를 시작하지 못했어요. 카메라를 사용 중인 다른 앱이나 탭을 닫고 다시 시도해 주세요.";
    }
  }

  return error instanceof Error ? error.message : String(error);
}

function notificationSummary(status: WebPushStatus | null) {
  if (!status) return "확인 중";
  if (!status.supported) return "지원 안 됨";
  if (status.permission === "denied") return "브라우저에서 차단됨";
  if (status.permission !== "granted") return "권한 필요";
  if (!status.subscribed) return "등록 필요";
  return "등록됨";
}

function notificationStatusClass(status: WebPushStatus | null) {
  if (!status) return "notification-checking";
  if (!status.supported || status.permission === "denied") return "notification-blocked";
  if (status.permission !== "granted" || !status.subscribed) return "notification-needed";
  return "notification-ready";
}

function slackNotificationSummary(status: SlackNotificationStatus | null) {
  if (!status) return "확인 중";
  return status.connected ? "등록됨" : "미등록";
}

function slackNotificationStatusClass(status: SlackNotificationStatus | null) {
  if (!status) return "notification-checking";
  return status.connected ? "notification-ready" : "notification-needed";
}

getAppearanceController(window);
getAtmosphereController(window);
createRoot(document.getElementById("root")!).render(
  isDesktopStudyApp(window)
    ? <DesktopAuthGate><App /></DesktopAuthGate>
    : isEmbeddedStudyApp(window)
    ? <EmbeddedAuthGate><App /></EmbeddedAuthGate>
    : <StrictMode><App /></StrictMode>,
);
