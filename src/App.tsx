import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FileText,
  History,
  Info,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Radio,
  Send,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { AboutProjectModal } from './components/AboutProjectModal';
import { DashboardView } from './components/DashboardView';
import { DemoInfoModal } from './components/DemoInfoModal';
import { DemoMessengerView } from './components/DemoMessengerView';
import { GroupsView } from './components/GroupsView';
import { HistoryView } from './components/HistoryView';
import { LandingView } from './components/LandingView';
import { NewAlertView } from './components/NewAlertView';
import { TemplatesView } from './components/TemplatesView';
import {
  STORAGE_KEY,
  formatTime,
  isExcludedStatus,
  loadAppState,
  resetAppState,
  resolveVariables,
} from './data/demoData';
import {
  AppState,
  EmployeeStatus,
  ManagerSummaryData,
  MessengerMessage,
  NavSection,
  ScheduleItem,
  SentAlert,
  SignalType,
} from './types';

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
  highlighted?: boolean;
}[] = [
  { id: 'dashboard', label: 'Дашборд', icon: LayoutDashboard },
  { id: 'new-alert', label: 'Новое оповещение', icon: Send },
  { id: 'templates', label: 'Шаблоны', icon: FileText },
  { id: 'groups', label: 'Группы', icon: Users },
  { id: 'history', label: 'История', icon: History },
  { id: 'messenger', label: 'Демо-мессенджер', icon: MessageSquare, highlighted: true },
];

export default function App() {
  const [screen, setScreen] = useState<'landing' | 'demo'>('landing');
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [preselectedTemplateId, setPreselectedTemplateId] = useState<string | null>(null);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [now, setNow] = useState<number>(() => Date.now());
  const [isScenarioRunning, setIsScenarioRunning] = useState(false);
  const [scenarioStepText, setScenarioStepText] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleEnterDemo = useCallback(() => {
    setActiveSection('dashboard');
    setScreen('demo');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const stateRef = useRef<AppState>(state);
  stateRef.current = state;

  const scenarioTimersRef = useRef<number[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((text: string) => {
    setToastMessage(text);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3600);
  }, []);

  const clearScenarioTimers = useCallback(() => {
    scenarioTimersRef.current.forEach((id) => window.clearTimeout(id));
    scenarioTimersRef.current = [];
    setIsScenarioRunning(false);
    setScenarioStepText(null);
  }, []);

  // Persist app state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota restrictions
    }
  }, [state]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      scenarioTimersRef.current.forEach((id) => window.clearTimeout(id));
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Tick every 500ms while any message is within the 6-second delivery transition window
  useEffect(() => {
    const hasPendingDelivery = state.messages.some((m) => Date.now() - m.sentAt < 6500);
    if (!hasPendingDelivery) return;
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 500);
    return () => window.clearInterval(interval);
  }, [state.messages]);

  const handleNavigate = useCallback((section: NavSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
    if (section === 'messenger') {
      setState((prev) =>
        prev.unreadMessengerCount > 0 ? { ...prev, unreadMessengerCount: 0 } : prev
      );
    }
  }, []);

  const dispatchAlert = useCallback(
    (payload: {
      templateId?: string;
      title: string;
      signalType: SignalType;
      groupId: string;
      rawText: string;
      location: string;
      buttons: string[];
      source?: 'manual' | 'schedule';
      suppressUnread?: boolean;
    }): SentAlert => {
      const current = stateRef.current;
      const group = current.groups.find((g) => g.id === payload.groupId) || current.groups[0];
      const sentAt = Date.now();
      const alertId = `alert-${sentAt}-${Math.random().toString(36).slice(2, 6)}`;

      const recipients = group.employees
        .filter((e) => !isExcludedStatus(e.status))
        .map((e) => ({
          id: e.id,
          name: e.name,
          position: e.position,
          status: e.status,
        }));

      const excluded = group.employees
        .filter((e) => isExcludedStatus(e.status))
        .map((e) => ({
          employeeId: e.id,
          employeeName: e.name,
          employeePosition: e.position,
          reason: e.status as 'vacation' | 'sick',
        }));

      const resolvedText = resolveVariables(payload.rawText, payload.location, sentAt);

      const newAlert: SentAlert = {
        id: alertId,
        templateId: payload.templateId,
        title: payload.title,
        signalType: payload.signalType,
        groupId: group.id,
        groupName: group.name,
        rawText: payload.rawText,
        resolvedText,
        location: payload.location,
        buttons: payload.buttons,
        sentAt,
        totalInGroup: group.employees.length,
        recipients,
        excluded,
        responses: [],
        isActive: true,
        source: payload.source || 'manual',
      };

      const newMessage: MessengerMessage = {
        id: `msg-${sentAt}-${Math.random().toString(36).slice(2, 6)}`,
        kind: 'alert',
        sentAt,
        alertId,
      };

      setNow(sentAt);
      setState((prev) => ({
        ...prev,
        alerts: [newAlert, ...prev.alerts],
        messages: [...prev.messages, newMessage],
        templates: payload.templateId
          ? prev.templates.map((t) =>
              t.id === payload.templateId ? { ...t, usedCount: t.usedCount + 1 } : t
            )
          : prev.templates,
        unreadMessengerCount: payload.suppressUnread
          ? 0
          : prev.unreadMessengerCount + 1,
      }));

      return newAlert;
    },
    []
  );

  const handleSimulateResponse = useCallback(
    (
      alertId: string,
      buttonLabel: string,
      specificEmployeeId?: string,
      isAutoSimulated = false
    ) => {
      setState((prev) => {
        const target = prev.alerts.find((a) => a.id === alertId);
        if (!target) return prev;

        const respondedIds = new Set(target.responses.map((r) => r.employeeId));
        const pending = target.recipients.filter((r) => !respondedIds.has(r.id));
        if (pending.length === 0) return prev;

        const responder =
          (specificEmployeeId
            ? pending.find((r) => r.id === specificEmployeeId)
            : pending[0]) || pending[0];

        const responseEntry = {
          id: `resp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          employeeId: responder.id,
          employeeName: responder.name,
          employeePosition: responder.position,
          buttonLabel,
          respondedAt: Date.now(),
          isAutoSimulated,
        };

        return {
          ...prev,
          alerts: prev.alerts.map((a) =>
            a.id === alertId ? { ...a, responses: [...a.responses, responseEntry] } : a
          ),
        };
      });
    },
    []
  );

  const handleRunArrivalScenario = useCallback(
    (targetGroupId?: string) => {
      if (isScenarioRunning) return;

      const current = stateRef.current;
      const arrivalSchedule = current.schedules.find((s) => s.isArrivalScenario);
      const groupId = targetGroupId || arrivalSchedule?.groupId || current.groups[0]?.id;
      const group = current.groups.find((g) => g.id === groupId) || current.groups[0];
      const arrivalTemplate =
        current.templates.find((t) => t.id === 'tpl-arrival') || current.templates[0];

      if (!group || !arrivalTemplate) return;

      clearScenarioTimers();
      setIsScenarioRunning(true);
      setScenarioStepText('Шаг 1/3: Оповещение о прибытии отправлено сотрудникам...');
      setActiveSection('messenger');
      setMobileMenuOpen(false);

      const sentAlert = dispatchAlert({
        templateId: arrivalTemplate.id,
        title: 'Оповещение о прибытии на рабочее место (Пн–Пт 07:30)',
        signalType: 'blue',
        groupId: group.id,
        rawText: arrivalTemplate.text,
        location: group.location,
        buttons: ['На рабочем месте', 'Отсутствую'],
        source: 'schedule',
        suppressUnread: true,
      });

      // Mark lastRunAt on arrival schedule
      setState((prev) => ({
        ...prev,
        schedules: prev.schedules.map((s) =>
          s.isArrivalScenario ? { ...s, lastRunAt: sentAlert.sentAt } : s
        ),
        unreadMessengerCount: 0,
      }));

      // Plan simulated responses for all but 1–2 recipients (so manager summary shows all 3 categories!)
      const recipients = sentAlert.recipients;
      const simulatedPlan: { employeeId: string; buttonLabel: string; delayMs: number }[] = [];

      if (recipients.length >= 4) {
        const respondCount = recipients.length - 1;
        for (let i = 0; i < respondCount; i++) {
          const isAbsent = i === respondCount - 1;
          simulatedPlan.push({
            employeeId: recipients[i].id,
            buttonLabel: isAbsent ? 'Отсутствую' : 'На рабочем месте',
            delayMs: 1400 + i * 950,
          });
        }
      } else {
        recipients.forEach((r, i) => {
          simulatedPlan.push({
            employeeId: r.id,
            buttonLabel: i === recipients.length - 1 && recipients.length > 1 ? 'Отсутствую' : 'На рабочем месте',
            delayMs: 1400 + i * 1000,
          });
        });
      }

      const step2Timer = window.setTimeout(() => {
        setScenarioStepText('Шаг 2/3: Сотрудники отмечают прибытие в Демо-мессенджере...');
      }, 1100);
      scenarioTimersRef.current.push(step2Timer);

      simulatedPlan.forEach((step) => {
        const timerId = window.setTimeout(() => {
          handleSimulateResponse(sentAlert.id, step.buttonLabel, step.employeeId, true);
        }, step.delayMs);
        scenarioTimersRef.current.push(timerId);
      });

      const lastResponseDelay =
        simulatedPlan.length > 0 ? simulatedPlan[simulatedPlan.length - 1].delayMs : 2000;

      const summaryTimer = window.setTimeout(() => {
        const latestAlert = stateRef.current.alerts.find((a) => a.id === sentAlert.id);
        if (!latestAlert) {
          setIsScenarioRunning(false);
          setScenarioStepText(null);
          return;
        }

        const present: ManagerSummaryData['present'] = [];
        const absent: ManagerSummaryData['absent'] = [];
        const respondedIds = new Set<string>();

        latestAlert.responses.forEach((r) => {
          respondedIds.add(r.employeeId);
          if (r.buttonLabel === 'Отсутствую') {
            absent.push({
              name: r.employeeName,
              position: r.employeePosition,
              time: formatTime(r.respondedAt),
            });
          } else {
            present.push({
              name: r.employeeName,
              position: r.employeePosition,
              time: formatTime(r.respondedAt),
            });
          }
        });

        const noResponse = latestAlert.recipients
          .filter((r) => !respondedIds.has(r.id))
          .map((r) => ({ name: r.name, position: r.position }));

        const summarySentAt = Date.now();
        const summaryMessage: MessengerMessage = {
          id: `msg-summary-${summarySentAt}`,
          kind: 'manager_summary',
          sentAt: summarySentAt,
          summary: {
            alertId: latestAlert.id,
            alertTitle: latestAlert.title,
            groupName: latestAlert.groupName,
            totalRecipients: latestAlert.recipients.length,
            present,
            absent,
            noResponse,
            excluded: latestAlert.excluded,
          },
        };

        setNow(summarySentAt);
        setState((prev) => ({
          ...prev,
          messages: [...prev.messages, summaryMessage],
          alerts: prev.alerts.map((a) =>
            a.id === latestAlert.id ? { ...a, isActive: false } : a
          ),
        }));

        setScenarioStepText('Шаг 3/3: Сводка для руководителя доставлена в Демо-мессенджер');
        showToast('Сводка по прибытию сотрудников доставлена руководителю');

        const finishTimer = window.setTimeout(() => {
          setIsScenarioRunning(false);
          setScenarioStepText(null);
        }, 2600);
        scenarioTimersRef.current.push(finishTimer);
      }, lastResponseDelay + 1700);

      scenarioTimersRef.current.push(summaryTimer);
    },
    [clearScenarioTimers, dispatchAlert, handleSimulateResponse, isScenarioRunning, showToast]
  );

  const handleRunScheduleOnce = useCallback(
    (scheduleId: string) => {
      const current = stateRef.current;
      const sched = current.schedules.find((s) => s.id === scheduleId);
      if (!sched) return;
      const tpl = current.templates.find((t) => t.id === sched.templateId) || current.templates[0];
      const grp = current.groups.find((g) => g.id === sched.groupId) || current.groups[0];
      if (!tpl || !grp) return;

      const sent = dispatchAlert({
        templateId: tpl.id,
        title: sched.title,
        signalType: sched.signalType || tpl.signalType,
        groupId: grp.id,
        rawText: sched.rawText || tpl.text,
        location: sched.location || grp.location,
        buttons: sched.buttons && sched.buttons.length > 0 ? sched.buttons : tpl.defaultButtons,
        source: 'schedule',
        suppressUnread: true,
      });

      setState((prev) => ({
        ...prev,
        schedules: prev.schedules.map((s) =>
          s.id === scheduleId ? { ...s, lastRunAt: sent.sentAt } : s
        ),
        unreadMessengerCount: 0,
      }));
      setActiveSection('messenger');
      showToast(`Расписание «${sched.title}» отправлено в Демо-мессенджер`);
    },
    [dispatchAlert, showToast]
  );

  const handleUpdateEmployeeStatus = useCallback(
    (groupId: string, employeeId: string, status: EmployeeStatus) => {
      setState((prev) => ({
        ...prev,
        groups: prev.groups.map((g) =>
          g.id === groupId
            ? {
                ...g,
                employees: g.employees.map((e) =>
                  e.id === employeeId ? { ...e, status } : e
                ),
              }
            : g
        ),
      }));
    },
    []
  );

  const handleToggleSchedule = useCallback((scheduleId: string) => {
    setState((prev) => ({
      ...prev,
      schedules: prev.schedules.map((s) =>
        s.id === scheduleId ? { ...s, enabled: !s.enabled } : s
      ),
    }));
  }, []);

  const handleAddSchedule = useCallback(
    (item: Omit<ScheduleItem, 'id'>) => {
      const next: ScheduleItem = {
        ...item,
        id: `sched-${Date.now()}`,
      };
      setState((prev) => ({
        ...prev,
        schedules: [...prev.schedules, next],
      }));
      showToast(`Расписание «${item.title}» добавлено`);
    },
    [showToast]
  );

  const handleDeleteSchedule = useCallback(
    (scheduleId: string) => {
      setState((prev) => ({
        ...prev,
        schedules: prev.schedules.filter((s) => s.id !== scheduleId),
      }));
      showToast('Расписание удалено');
    },
    [showToast]
  );

  const handleUseTemplate = useCallback((templateId: string) => {
    setPreselectedTemplateId(templateId);
    setActiveSection('new-alert');
  }, []);

  const handleResetDemoData = useCallback(() => {
    clearScenarioTimers();
    const fresh = resetAppState();
    setState(fresh);
    setNow(Date.now());
    showToast('Демо-данные сброшены к исходному состоянию');
  }, [clearScenarioTimers, showToast]);

  const activeNavMeta = NAV_ITEMS.find((n) => n.id === activeSection);

  const renderSidebarNav = () => (
    <nav className="flex-1 space-y-1.5 px-3 py-4" aria-label="Основная навигация">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeSection === item.id;

        if (item.highlighted) {
          return (
            <div key={item.id} className="pt-3 mt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3.5 py-3 text-sm font-bold transition-all ${
                  isActive
                    ? 'bg-sky-600 text-white shadow-sm ring-2 ring-sky-200'
                    : 'bg-sky-50 text-sky-800 border border-sky-200 hover:bg-sky-600 hover:text-white hover:border-sky-600'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {state.unreadMessengerCount > 0 ? (
                  <span className="rounded-md bg-orange-500 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white tabular-nums shrink-0">
                    +{state.unreadMessengerCount}
                  </span>
                ) : (
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold shrink-0 ${
                      isActive ? 'bg-white/20 text-white' : 'bg-orange-500 text-white'
                    }`}
                  >
                    ЧАТ
                  </span>
                )}
              </button>
            </div>
          );
        }

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleNavigate(item.id)}
            className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-slate-900 text-white font-semibold'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Icon
              className={`h-4 w-4 shrink-0 ${isActive ? 'text-sky-400' : 'text-slate-400'}`}
            />
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );

  if (screen === 'landing') {
    return <LandingView onEnterDemo={handleEnterDemo} />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Vertical Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-200 bg-white z-20">
        <button
          type="button"
          onClick={() => {
            setScreen('landing');
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
          className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5 text-left transition-colors hover:bg-slate-50"
          title="Вернуться на стартовую заставку"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-600 text-white shrink-0">
            <Radio className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold tracking-tight text-slate-900 truncate">
            Контур Связи
          </span>
        </button>

        {renderSidebarNav()}

        {/* Sidebar bottom reminder */}
        <div className="border-t border-slate-100 p-4">
          <div className="rounded-lg border border-orange-200 bg-orange-50 p-3">
            <p className="text-[11px] font-bold text-orange-800">
              Витрина без внешней отправки
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-orange-900/80">
              Все рассылки локальны и отображаются в «Демо-мессенджере».
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 flex w-72 max-w-[82vw] flex-col bg-white shadow-xl">
            <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-600 text-white">
                  <Radio className="h-4 w-4" />
                </div>
                <span className="text-sm font-bold text-slate-900">Контур Связи</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Закрыть меню"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderSidebarNav()}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex flex-1 flex-col lg:pl-64 min-w-0">
        {/* Persistent Top Header with Brand + Mandatory Orange DEMO-MODE Badge */}
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Открыть меню"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap truncate">
                Контур Связи
              </span>
              <span className="inline-flex items-center rounded-md bg-orange-500 px-2.5 py-1 text-[11px] font-bold tracking-wide text-white shadow-2xs whitespace-nowrap shrink-0">
                ДЕМО-РЕЖИМ
              </span>
              {activeNavMeta && (
                <span className="hidden md:inline-block text-xs text-slate-400 whitespace-nowrap">
                  / {activeNavMeta.label}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsDemoModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Info className="h-3.5 w-3.5 text-orange-500" />
              <span className="hidden sm:inline">О демо-режиме</span>
              <span className="sm:hidden">Демо</span>
            </button>
            <button
              type="button"
              onClick={() => setIsAboutModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-900 whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-sky-600" />
              О проекте
            </button>
          </div>
        </header>

        {/* Page Viewport */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            {activeSection === 'dashboard' && (
              <DashboardView
                groups={state.groups}
                alerts={state.alerts}
                onNavigate={handleNavigate}
                onRunArrivalScenario={() => handleRunArrivalScenario()}
                isScenarioRunning={isScenarioRunning}
              />
            )}

            {activeSection === 'new-alert' && (
              <NewAlertView
                templates={state.templates}
                groups={state.groups}
                schedules={state.schedules}
                preselectedTemplateId={preselectedTemplateId}
                isScenarioRunning={isScenarioRunning}
                onClearPreselectedTemplate={() => setPreselectedTemplateId(null)}
                onSendAlert={(payload) => {
                  const sent = dispatchAlert(payload);
                  showToast('Оповещение отправлено в «Демо-мессенджер»');
                  return sent;
                }}
                onAddSchedule={handleAddSchedule}
                onToggleSchedule={handleToggleSchedule}
                onDeleteSchedule={handleDeleteSchedule}
                onRunArrivalScenario={handleRunArrivalScenario}
                onRunScheduleOnce={handleRunScheduleOnce}
                onNavigate={handleNavigate}
              />
            )}

            {activeSection === 'templates' && (
              <TemplatesView
                templates={state.templates}
                onUseTemplate={handleUseTemplate}
              />
            )}

            {activeSection === 'groups' && (
              <GroupsView
                groups={state.groups}
                onUpdateEmployeeStatus={handleUpdateEmployeeStatus}
              />
            )}

            {activeSection === 'history' && (
              <HistoryView alerts={state.alerts} onNavigate={handleNavigate} />
            )}

            {activeSection === 'messenger' && (
              <DemoMessengerView
                messages={state.messages}
                alerts={state.alerts}
                now={now}
                isScenarioRunning={isScenarioRunning}
                scenarioStepText={scenarioStepText}
                onSimulateResponse={(alertId, btn, empId) =>
                  handleSimulateResponse(alertId, btn, empId, false)
                }
                onOpenDemoModal={() => setIsDemoModalOpen(true)}
                onRunArrivalScenario={() => handleRunArrivalScenario()}
                onNavigate={handleNavigate}
              />
            )}
          </div>
        </main>
      </div>

      {/* Subtle Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-lg">
          {toastMessage}
        </div>
      )}

      {/* Demo Info Modal */}
      <DemoInfoModal
        isOpen={isDemoModalOpen}
        onClose={() => setIsDemoModalOpen(false)}
        onResetDemoData={handleResetDemoData}
      />

      {/* Screen 3: About Project Modal Overlay */}
      <AboutProjectModal
        isOpen={isAboutModalOpen}
        onClose={() => setIsAboutModalOpen(false)}
      />
    </div>
  );
}
