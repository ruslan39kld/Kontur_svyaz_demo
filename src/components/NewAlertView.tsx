import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  MapPin,
  MessageSquare,
  Play,
  Plus,
  Repeat,
  Send,
  Trash2,
  UserMinus,
  Users,
} from 'lucide-react';
import {
  EMPLOYEE_STATUS_META,
  SIGNAL_META,
  formatDateTime,
  isExcludedStatus,
  resolveVariables,
} from '../data/demoData';
import {
  AlertTemplate,
  Group,
  NavSection,
  ScheduleItem,
  SentAlert,
  SignalType,
} from '../types';

interface NewAlertViewProps {
  templates: AlertTemplate[];
  groups: Group[];
  schedules: ScheduleItem[];
  preselectedTemplateId: string | null;
  isScenarioRunning: boolean;
  onClearPreselectedTemplate: () => void;
  onSendAlert: (payload: {
    templateId?: string;
    title: string;
    signalType: SignalType;
    groupId: string;
    rawText: string;
    location: string;
    buttons: string[];
  }) => SentAlert;
  onAddSchedule: (item: Omit<ScheduleItem, 'id'>) => void;
  onToggleSchedule: (scheduleId: string) => void;
  onDeleteSchedule: (scheduleId: string) => void;
  onRunArrivalScenario: (groupId?: string) => void;
  onRunScheduleOnce: (scheduleId: string) => void;
  onNavigate: (section: NavSection) => void;
}

const SIGNAL_OPTIONS: SignalType[] = ['red', 'yellow', 'blue', 'green'];
const VARIABLE_TOKENS = ['{время}', '{дата}', '{место}'] as const;
const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'] as const;

type DispatchMode = 'immediate' | 'schedule';

function formatScheduleDays(days: string[]): string {
  const workdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт'];
  if (days.length === 7) return 'Ежедневно';
  if (days.length === 5 && workdays.every((d) => days.includes(d))) return 'Пн–Пт';
  return days.join(', ');
}

export function NewAlertView({
  templates,
  groups,
  schedules,
  preselectedTemplateId,
  isScenarioRunning,
  onClearPreselectedTemplate,
  onSendAlert,
  onAddSchedule,
  onToggleSchedule,
  onDeleteSchedule,
  onRunArrivalScenario,
  onRunScheduleOnce,
  onNavigate,
}: NewAlertViewProps) {
  const defaultTemplate = templates[0];
  const [dispatchMode, setDispatchMode] = useState<DispatchMode>('immediate');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    preselectedTemplateId || defaultTemplate?.id || ''
  );
  const [title, setTitle] = useState<string>(defaultTemplate?.title || 'Экстренное оповещение');
  const [signalType, setSignalType] = useState<SignalType>(defaultTemplate?.signalType || 'red');
  const [groupId, setGroupId] = useState<string>(groups[0]?.id || '');
  const [location, setLocation] = useState<string>(
    defaultTemplate?.defaultLocation || groups[0]?.location || 'Корпус А'
  );
  const [rawText, setRawText] = useState<string>(defaultTemplate?.text || '');
  const [buttons, setButtons] = useState<string[]>(
    defaultTemplate?.defaultButtons || ['Подтверждаю', 'Нужна помощь']
  );
  const [newButtonText, setNewButtonText] = useState<string>('');

  // Auto-dispatch schedule controls inside form
  const [scheduleType, setScheduleType] = useState<'recurring' | 'once'>('recurring');
  const [scheduleDays, setScheduleDays] = useState<string[]>(['Пн', 'Вт', 'Ср', 'Чт', 'Пт']);
  const [scheduleDate, setScheduleDate] = useState<string>(() => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return tomorrow.toISOString().slice(0, 10);
  });
  const [scheduleTime, setScheduleTime] = useState<string>('08:30');

  const [lastSentLog, setLastSentLog] = useState<SentAlert | null>(null);
  const [lastCreatedScheduleTitle, setLastCreatedScheduleTitle] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const groupMap = useMemo(() => {
    const m = new Map<string, Group>();
    groups.forEach((g) => m.set(g.id, g));
    return m;
  }, [groups]);

  const templateMap = useMemo(() => {
    const m = new Map<string, AlertTemplate>();
    templates.forEach((t) => m.set(t.id, t));
    return m;
  }, [templates]);

  const applyTemplate = (tplId: string) => {
    setSelectedTemplateId(tplId);
    if (!tplId) return;
    const tpl = templates.find((t) => t.id === tplId);
    if (!tpl) return;
    setTitle(tpl.title);
    setSignalType(tpl.signalType);
    setRawText(tpl.text);
    setButtons([...tpl.defaultButtons]);
    if (tpl.defaultLocation) {
      setLocation(tpl.defaultLocation);
    }
    setFormError(null);
  };

  useEffect(() => {
    if (preselectedTemplateId) {
      applyTemplate(preselectedTemplateId);
      onClearPreselectedTemplate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preselectedTemplateId]);

  const selectedGroup = groups.find((g) => g.id === groupId) || groups[0];
  const activeRecipients = selectedGroup
    ? selectedGroup.employees.filter((e) => !isExcludedStatus(e.status))
    : [];
  const excludedEmployees = selectedGroup
    ? selectedGroup.employees.filter((e) => isExcludedStatus(e.status))
    : [];

  const handleGroupChange = (nextGroupId: string) => {
    setGroupId(nextGroupId);
    const nextGrp = groups.find((g) => g.id === nextGroupId);
    if (nextGrp) {
      setLocation(nextGrp.location);
    }
  };

  const insertVariable = (token: string) => {
    setRawText((prev) =>
      prev.endsWith(' ') || prev.length === 0 ? `${prev}${token}` : `${prev} ${token}`
    );
  };

  const toggleDay = (day: string) => {
    setScheduleDays((prev) => {
      if (prev.includes(day)) {
        return prev.length > 1 ? prev.filter((d) => d !== day) : prev;
      }
      return WEEKDAYS.filter((w) => prev.includes(w) || w === day);
    });
  };

  const handleAddButton = () => {
    const trimmed = newButtonText.trim();
    if (!trimmed) return;
    if (buttons.includes(trimmed)) {
      setNewButtonText('');
      return;
    }
    setButtons((prev) => [...prev, trimmed]);
    setNewButtonText('');
  };

  const handleUpdateButton = (index: number, value: string) => {
    setButtons((prev) => prev.map((b, i) => (i === index ? value : b)));
  };

  const handleRemoveButton = (index: number) => {
    setButtons((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedButtons = buttons.map((b) => b.trim()).filter(Boolean);
    if (!title.trim()) {
      setFormError('Укажите название оповещения.');
      return;
    }
    if (!rawText.trim()) {
      setFormError('Введите текст сообщения.');
      return;
    }
    if (!selectedGroup) {
      setFormError('Выберите группу получателей.');
      return;
    }
    if (cleanedButtons.length === 0) {
      setFormError('Добавьте хотя бы одну кнопку-ответ.');
      return;
    }

    setFormError(null);

    if (dispatchMode === 'immediate') {
      const sent = onSendAlert({
        templateId: selectedTemplateId || undefined,
        title: title.trim(),
        signalType,
        groupId: selectedGroup.id,
        rawText: rawText.trim(),
        location: location.trim() || selectedGroup.location,
        buttons: cleanedButtons,
      });
      setLastCreatedScheduleTitle(null);
      setLastSentLog(sent);
    } else {
      const formattedDate = scheduleDate
        ? scheduleDate.split('-').reverse().join('.')
        : 'завтра';
      const scheduleLabel =
        scheduleType === 'recurring'
          ? `${formatScheduleDays(scheduleDays)} ${scheduleTime}`
          : `Разово · ${formattedDate} ${scheduleTime}`;

      onAddSchedule({
        title: title.trim(),
        templateId: selectedTemplateId || templates[0]?.id || '',
        groupId: selectedGroup.id,
        type: scheduleType,
        scheduleLabel,
        time: scheduleTime,
        enabled: true,
        signalType,
        rawText: rawText.trim(),
        location: location.trim() || selectedGroup.location,
        buttons: cleanedButtons,
      });
      setLastSentLog(null);
      setLastCreatedScheduleTitle(`${title.trim()} (${scheduleLabel})`);
    }
  };

  const previewText = resolveVariables(rawText, location, Date.now());

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Новое оповещение
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Отправляйте сообщения немедленно или настраивайте автоматическую рассылку по расписанию
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setDispatchMode('immediate');
              setFormError(null);
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              dispatchMode === 'immediate'
                ? 'bg-sky-600 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Send className="h-3.5 w-3.5" />
            Просто отправка
          </button>
          <button
            type="button"
            onClick={() => {
              setDispatchMode('schedule');
              setFormError(null);
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              dispatchMode === 'schedule'
                ? 'bg-sky-600 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CalendarClock className="h-3.5 w-3.5" />
            Настройка автоотправки
          </button>
        </div>
      </div>

      {/* Post-schedule confirmation */}
      {lastCreatedScheduleTitle && (
        <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-slate-800">
            <CheckCircle2 className="h-4 w-4 text-sky-600 shrink-0" />
            <span>
              Правило автоотправки сохранено: <strong>{lastCreatedScheduleTitle}</strong>. Вы можете протестировать его в списке расписаний ниже.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setLastCreatedScheduleTitle(null)}
            className="text-xs font-semibold text-sky-700 hover:text-sky-900"
          >
            Скрыть
          </button>
        </div>
      )}

      {/* Post-send delivery & exclusion log */}
      {lastSentLog && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 mt-0.5 shrink-0" />
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Оповещение отправлено в Демо-мессенджер (без внешней отправки)
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  «{lastSentLog.title}» · Группа: <strong>{lastSentLog.groupName}</strong> · Получателей:{' '}
                  <strong className="tabular-nums">{lastSentLog.recipients.length}</strong> из{' '}
                  <strong className="tabular-nums">{lastSentLog.totalInGroup}</strong>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('messenger')}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0"
            >
              <MessageSquare className="h-4 w-4" />
              Открыть Демо-мессенджер
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 border-t border-emerald-200/70 pt-4 md:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-slate-700 mb-1.5">
                Лог доставки · Получили рассылку ({lastSentLog.recipients.length})
              </p>
              <ul className="space-y-1 text-xs text-slate-600">
                {lastSentLog.recipients.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-2">
                    <span className="truncate">{r.name}</span>
                    <span className="text-[11px] text-slate-500 shrink-0">
                      {EMPLOYEE_STATUS_META[r.status].label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold text-amber-900 mb-1.5 flex items-center gap-1.5">
                <UserMinus className="h-3.5 w-3.5 text-amber-700" />
                Автоматически исключены из рассылки ({lastSentLog.excluded.length})
              </p>
              {lastSentLog.excluded.length > 0 ? (
                <ul className="space-y-1 text-xs text-slate-700">
                  {lastSentLog.excluded.map((ex) => (
                    <li key={ex.employeeId} className="flex items-center justify-between gap-2">
                      <span className="truncate">{ex.employeeName}</span>
                      <span className="font-medium text-amber-800 shrink-0">
                        {ex.reason === 'vacation' ? 'Отпуск' : 'Больничный'}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500">
                  В этой группе нет сотрудников в отпуске или на больничном.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Composer Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form Column */}
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white p-6 space-y-6 lg:col-span-7"
        >
          {/* Auto-dispatch schedule configuration block (shown when schedule mode is active) */}
          {dispatchMode === 'schedule' && (
            <div className="rounded-xl border border-sky-200 bg-sky-50/50 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-sky-900">
                  <CalendarClock className="h-4 w-4 text-sky-600" />
                  Параметры расписания автоотправки
                </span>
                <div className="inline-flex rounded-lg border border-sky-200 bg-white p-0.5">
                  <button
                    type="button"
                    onClick={() => setScheduleType('recurring')}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      scheduleType === 'recurring'
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Циклическое
                  </button>
                  <button
                    type="button"
                    onClick={() => setScheduleType('once')}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      scheduleType === 'once'
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Разовое
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 items-end">
                {scheduleType === 'recurring' ? (
                  <div className="sm:col-span-8">
                    <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Дни недели
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {WEEKDAYS.map((day) => {
                        const active = scheduleDays.includes(day);
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => toggleDay(day)}
                            className={`h-8 w-9 rounded-lg border text-xs font-semibold transition-colors ${
                              active
                                ? 'border-sky-600 bg-sky-600 text-white'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="sm:col-span-8">
                    <label
                      htmlFor="schedule-date"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Дата отправки
                    </label>
                    <input
                      id="schedule-date"
                      type="date"
                      value={scheduleDate}
                      onChange={(e) => setScheduleDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                )}

                <div className="sm:col-span-4">
                  <label
                    htmlFor="schedule-time"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Время отправки
                  </label>
                  <input
                    id="schedule-time"
                    type="time"
                    value={scheduleTime}
                    onChange={(e) => setScheduleTime(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Template + Title */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tpl-select"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Шаблон оповещения
              </label>
              <select
                id="tpl-select"
                value={selectedTemplateId}
                onChange={(e) => applyTemplate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
              >
                <option value="">Без шаблона (вручную)</option>
                {templates.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {SIGNAL_META[tpl.signalType].emoji} {tpl.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="alert-title"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Заголовок оповещения
              </label>
              <input
                id="alert-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Например: Пожарная тревога"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
              />
            </div>
          </div>

          {/* Signal Type */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-2">
              Тип сигнала
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SIGNAL_OPTIONS.map((sig) => {
                const meta = SIGNAL_META[sig];
                const isSelected = signalType === sig;
                return (
                  <button
                    key={sig}
                    type="button"
                    onClick={() => setSignalType(sig)}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-xs font-semibold transition-all whitespace-nowrap ${
                      isSelected
                        ? `${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder} ring-2 ${meta.ringClass}`
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span aria-hidden="true">{meta.emoji}</span>
                    <span>{meta.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Group & Location */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="group-select"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Группа получателей
              </label>
              <select
                id="group-select"
                value={groupId}
                onChange={(e) => handleGroupChange(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
              >
                {groups.map((grp) => (
                  <option key={grp.id} value={grp.id}>
                    {grp.name} ({grp.employees.length} чел.)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="alert-location"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Значение переменной {'{место}'}
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  id="alert-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Корпус А, главный вход"
                  className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
                />
              </div>
            </div>
          </div>

          {/* Message text & variables */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label htmlFor="alert-text" className="text-xs font-semibold text-slate-700">
                Текст сообщения
              </label>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-slate-400">Вставить переменную:</span>
                {VARIABLE_TOKENS.map((token) => (
                  <button
                    key={token}
                    type="button"
                    onClick={() => insertVariable(token)}
                    className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-medium text-sky-700 transition-colors hover:bg-sky-50 hover:border-sky-200"
                  >
                    {token}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              id="alert-text"
              rows={4}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Введите текст оповещения. Переменные {время}, {дата}, {место} подставятся автоматически."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm leading-relaxed text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
            />
          </div>

          {/* Customizable response buttons */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-2">
              Настраиваемые кнопки-ответы ({buttons.length})
            </span>
            <div className="space-y-2">
              {buttons.map((btn, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={btn}
                    onChange={(e) => handleUpdateButton(index, e.target.value)}
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveButton(index)}
                    aria-label="Удалить кнопку"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <input
                type="text"
                value={newButtonText}
                onChange={(e) => setNewButtonText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddButton();
                  }
                }}
                placeholder="Добавить новую кнопку-ответ..."
                className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:bg-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
              />
              <button
                type="button"
                onClick={handleAddButton}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                Добавить
              </button>
            </div>
          </div>

          {formError && (
            <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {formError}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <p className="text-xs text-slate-500">
              {dispatchMode === 'immediate'
                ? 'Реальная отправка отключена · Сообщение появится в «Демо-мессенджере»'
                : 'Правило добавится в список расписаний ниже и будет доступно для тестового запуска'}
            </p>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0"
            >
              {dispatchMode === 'immediate' ? (
                <>
                  <Send className="h-4 w-4" />
                  Отправить
                </>
              ) : (
                <>
                  <CalendarClock className="h-4 w-4" />
                  Сохранить автоотправку
                </>
              )}
            </button>
          </div>
        </form>

        {/* Live Preview & Recipient Filter Column */}
        <div className="space-y-6 lg:col-span-5">
          {/* Live Message Preview */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Предпросмотр сообщения</h2>
              <span className="rounded bg-orange-500 px-2 py-0.5 text-[10px] font-bold tracking-wide text-white">
                ДЕМО
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Так сообщение увидят сотрудники после подстановки переменных
            </p>

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className={`font-semibold ${SIGNAL_META[signalType].badgeText}`}>
                  {SIGNAL_META[signalType].emoji} {SIGNAL_META[signalType].label}
                </span>
                <span className="font-mono text-slate-400 tabular-nums">
                  {dispatchMode === 'schedule'
                    ? scheduleTime
                    : new Date().toLocaleTimeString('ru-RU', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                </span>
              </div>
              <p className="mt-1.5 text-sm font-bold text-slate-900">
                {title || 'Заголовок оповещения'}
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                {previewText || 'Введите текст оповещения...'}
              </p>
              {buttons.filter((b) => b.trim()).length > 0 && (
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {buttons
                    .filter((b) => b.trim())
                    .map((btn, idx) => (
                      <span
                        key={idx}
                        className="inline-block rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-xs font-semibold text-sky-700"
                      >
                        {btn}
                      </span>
                    ))}
                </div>
              )}
            </div>
          </div>

          {/* Recipient Exclusion Check */}
          {selectedGroup && (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Users className="h-4 w-4 text-sky-600" />
                  Фильтр получателей
                </h2>
                <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
                  {activeRecipients.length} из {selectedGroup.employees.length}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Сотрудники в отпуске и на больничном исключаются автоматически.
              </p>

              <div className="mt-4 space-y-3">
                <div>
                  <p className="text-xs font-semibold text-emerald-700 mb-1.5">
                    Получат оповещение ({activeRecipients.length})
                  </p>
                  <div className="max-h-40 overflow-y-auto custom-scrollbar divide-y divide-slate-100 rounded-lg border border-slate-100 px-3">
                    {activeRecipients.map((emp) => (
                      <div
                        key={emp.id}
                        className="flex items-center justify-between py-2 text-xs gap-2"
                      >
                        <span className="text-slate-800 truncate">{emp.name}</span>
                        <span className="text-[11px] text-slate-500 shrink-0">
                          {EMPLOYEE_STATUS_META[emp.status].label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-amber-800 mb-1.5">
                    Будут исключены ({excludedEmployees.length})
                  </p>
                  {excludedEmployees.length > 0 ? (
                    <div className="divide-y divide-amber-100 rounded-lg border border-amber-200/80 bg-amber-50/50 px-3">
                      {excludedEmployees.map((emp) => (
                        <div
                          key={emp.id}
                          className="flex items-center justify-between py-2 text-xs gap-2"
                        >
                          <span className="text-slate-800 truncate">{emp.name}</span>
                          <span className="font-medium text-amber-800 shrink-0">
                            {EMPLOYEE_STATUS_META[emp.status].label}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">
                      Нет исключённых сотрудников в выбранной группе.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Configured Auto-Dispatch Schedules Section */}
      <section className="space-y-4 border-t border-slate-200 pt-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Расписания автоотправки ({schedules.length})
            </h2>
            <p className="text-xs text-slate-500">
              Разовые и циклические правила (Пн–Пт). Для добавления нового выберите режим «Настройка автоотправки» выше.
            </p>
          </div>
          {dispatchMode !== 'schedule' && (
            <button
              type="button"
              onClick={() => {
                setDispatchMode('schedule');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-semibold text-sky-800 transition-colors hover:bg-sky-100 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              Настроить новое расписание
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {schedules.map((sched) => {
            const grp = groupMap.get(sched.groupId);
            const tpl = templateMap.get(sched.templateId);
            const isFeatured = Boolean(sched.isArrivalScenario);

            return (
              <div
                key={sched.id}
                className={`flex flex-col justify-between rounded-xl border p-5 ${
                  isFeatured
                    ? 'border-sky-300 bg-sky-50/40'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-sky-700">
                      {sched.type === 'recurring' ? (
                        <Repeat className="h-4 w-4 shrink-0" />
                      ) : (
                        <CalendarClock className="h-4 w-4 shrink-0" />
                      )}
                      <span className="font-mono tabular-nums">{sched.scheduleLabel}</span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleSchedule(sched.id)}
                        className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          sched.enabled
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 bg-slate-100 text-slate-500'
                        }`}
                      >
                        {sched.enabled ? 'Включено' : 'Пауза'}
                      </button>
                      {!isFeatured && (
                        <button
                          type="button"
                          onClick={() => onDeleteSchedule(sched.id)}
                          aria-label={`Удалить расписание ${sched.title}`}
                          className="rounded-md p-1 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <h3 className="mt-3 text-sm font-bold text-slate-900 leading-snug">
                    {sched.title}
                  </h3>

                  <div className="mt-2 space-y-1 text-xs text-slate-600">
                    <p>
                      <span className="text-slate-400">Группа:</span>{' '}
                      <strong className="font-medium text-slate-800">
                        {grp?.name || 'Все сотрудники'}
                      </strong>
                    </p>
                    <p>
                      <span className="text-slate-400">Шаблон:</span>{' '}
                      {tpl?.title || 'Пользовательский'}
                    </p>
                    {sched.lastRunAt && (
                      <p className="font-mono text-[11px] text-slate-400 tabular-nums">
                        Последний запуск: {formatDateTime(sched.lastRunAt)}
                      </p>
                    )}
                  </div>

                  {isFeatured && (
                    <p className="mt-3 text-xs leading-relaxed text-slate-600">
                      Оповещение уйдёт в Демо-мессенджер, сотрудники автоматически ответят «На рабочем месте» / «Отсутствую», а через несколько секунд придёт сводка руководителю.
                    </p>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-slate-200/70">
                  {isFeatured ? (
                    <button
                      type="button"
                      disabled={isScenarioRunning}
                      onClick={() => onRunArrivalScenario(sched.groupId)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-sky-700 disabled:opacity-60"
                    >
                      <Play className="h-4 w-4" />
                      {isScenarioRunning ? 'Сценарий выполняется...' : 'Запустить сценарий'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onRunScheduleOnce(sched.id)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      <Play className="h-3.5 w-3.5 text-sky-600" />
                      Тестовый запуск в Демо-мессенджер
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
