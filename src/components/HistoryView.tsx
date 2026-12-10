import { Fragment, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  MessageSquare,
  Search,
  Send,
  UserMinus,
} from 'lucide-react';
import { SIGNAL_META, formatDateTime } from '../data/demoData';
import { NavSection, SentAlert, SignalType } from '../types';

interface HistoryViewProps {
  alerts: SentAlert[];
  onNavigate: (section: NavSection) => void;
}

export function HistoryView({ alerts, onNavigate }: HistoryViewProps) {
  const [expandedAlertId, setExpandedAlertId] = useState<string | null>(null);
  const [signalFilter, setSignalFilter] = useState<'all' | SignalType>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'manual' | 'schedule'>('all');
  const [search, setSearch] = useState('');

  const filteredAlerts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return alerts.filter((a) => {
      if (signalFilter !== 'all' && a.signalType !== signalFilter) return false;
      if (sourceFilter !== 'all' && a.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.groupName.toLowerCase().includes(q) ||
        a.resolvedText.toLowerCase().includes(q)
      );
    });
  }, [alerts, signalFilter, sourceFilter, search]);

  const totalRecipients = alerts.reduce((acc, a) => acc + a.recipients.length, 0);
  const totalResponses = alerts.reduce((acc, a) => acc + a.responses.length, 0);
  const avgResponsePct =
    totalRecipients > 0 ? Math.round((totalResponses / totalRecipients) * 100) : 0;
  const scheduledCount = alerts.filter((a) => a.source === 'schedule').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            История оповещений
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Полный журнал отправленных рассылок, статистика откликов и список исключённых сотрудников
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('new-alert')}
          className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0"
        >
          <Send className="h-4 w-4" />
          Новое оповещение
        </button>
      </div>

      {/* Compact History Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Всего отправлено рассылок</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {alerts.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            Вручную: {alerts.length - scheduledCount} · Автоотправка: {scheduledCount}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Средний уровень откликов</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-sky-700 tabular-nums">
            {avgResponsePct}%
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {totalResponses} из {totalRecipients} получателей ответили
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Активные сейчас</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {alerts.filter((a) => a.isActive).length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Обновляются при ответах в Демо-мессенджере
          </p>
        </div>
      </div>

      {/* Sent Alerts History Log */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-100 p-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Лог отправленных оповещений ({filteredAlerts.length})
            </h2>
            <p className="text-xs text-slate-500">
              Нажмите на любую строку, чтобы посмотреть детали откликов и список исключённых сотрудников
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Фильтр по способу отправки"
              value={sourceFilter}
              onChange={(e) =>
                setSourceFilter(e.target.value as 'all' | 'manual' | 'schedule')
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-sky-500 focus:outline-none"
            >
              <option value="all">Все источники</option>
              <option value="manual">Обычная отправка</option>
              <option value="schedule">Автоотправка</option>
            </select>

            <select
              aria-label="Фильтр по типу сигнала"
              value={signalFilter}
              onChange={(e) => setSignalFilter(e.target.value as 'all' | SignalType)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-sky-500 focus:outline-none"
            >
              <option value="all">Все типы сигналов</option>
              <option value="red">🔴 Красная тревога</option>
              <option value="yellow">🟡 Жёлтая тревога</option>
              <option value="blue">🔵 Информация</option>
              <option value="green">✅ Отбой</option>
            </select>

            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск по истории..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 focus:bg-white focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                <th className="px-6 py-3">Время</th>
                <th className="px-4 py-3">Шаблон / Тип</th>
                <th className="px-4 py-3">Группа</th>
                <th className="px-4 py-3 text-right">Исключены</th>
                <th className="px-4 py-3 text-right">Ответили</th>
                <th className="px-6 py-3 text-right">Детали</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAlerts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-xs text-slate-500">
                    Записи не найдены.
                  </td>
                </tr>
              ) : (
                filteredAlerts.map((alert) => {
                  const sig = SIGNAL_META[alert.signalType];
                  const isExpanded = expandedAlertId === alert.id;
                  const pct =
                    alert.recipients.length > 0
                      ? Math.round((alert.responses.length / alert.recipients.length) * 100)
                      : 0;

                  return (
                    <Fragment key={alert.id}>
                      <tr
                        onClick={() =>
                          setExpandedAlertId(isExpanded ? null : alert.id)
                        }
                        className="cursor-pointer transition-colors hover:bg-slate-50/80"
                      >
                        <td className="px-6 py-3.5 font-mono text-xs text-slate-500 whitespace-nowrap tabular-nums">
                          <div className="flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                            {formatDateTime(alert.sentAt)}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-slate-900">{alert.title}</div>
                          <div className="text-xs text-slate-500">
                            {sig.emoji} {sig.label}
                            {alert.source === 'schedule' ? ' · Автоотправка' : ''}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">
                          {alert.groupName}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-xs text-amber-800 whitespace-nowrap tabular-nums">
                          {alert.excluded.length}
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2.5">
                            <div className="hidden sm:block h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-sky-600"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                              {alert.responses.length}/{alert.recipients.length} ({pct}%)
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-3.5 text-right whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600">
                            {isExpanded ? (
                              <>
                                Скрыть <ChevronUp className="h-3.5 w-3.5" />
                              </>
                            ) : (
                              <>
                                Подробнее <ChevronDown className="h-3.5 w-3.5" />
                              </>
                            )}
                          </span>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr className="bg-slate-50/70">
                          <td colSpan={6} className="px-6 py-4">
                            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                              <div>
                                <p className="text-xs font-semibold text-slate-700 mb-1.5">
                                  Отправленный текст
                                </p>
                                <p className="text-xs leading-relaxed text-slate-600">
                                  {alert.resolvedText}
                                </p>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onNavigate('messenger');
                                  }}
                                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:text-sky-700"
                                >
                                  <MessageSquare className="h-3.5 w-3.5" />
                                  Открыть в Демо-мессенджере
                                </button>
                              </div>

                              <div>
                                <p className="text-xs font-semibold text-slate-700 mb-1.5">
                                  Ответы сотрудников ({alert.responses.length})
                                </p>
                                {alert.responses.length > 0 ? (
                                  <ul className="space-y-1 text-xs text-slate-600 max-h-36 overflow-y-auto custom-scrollbar">
                                    {alert.responses.map((r) => (
                                      <li
                                        key={r.id}
                                        className="flex items-center justify-between gap-2"
                                      >
                                        <span className="truncate font-medium text-slate-800">
                                          {r.employeeName}
                                        </span>
                                        <span className="text-sky-700 shrink-0">
                                          {r.buttonLabel}
                                        </span>
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  <p className="text-xs text-slate-500">
                                    Ответов пока не поступало.
                                  </p>
                                )}
                              </div>

                              <div>
                                <p className="text-xs font-semibold text-amber-900 mb-1.5 flex items-center gap-1">
                                  <UserMinus className="h-3.5 w-3.5 text-amber-700" />
                                  Исключены из рассылки ({alert.excluded.length})
                                </p>
                                {alert.excluded.length > 0 ? (
                                  <ul className="space-y-1 text-xs text-slate-600">
                                    {alert.excluded.map((ex) => (
                                      <li
                                        key={ex.employeeId}
                                        className="flex items-center justify-between gap-2"
                                      >
                                        <span className="truncate">{ex.employeeName}</span>
                                        <span className="font-medium text-amber-800 shrink-0">
                                          {ex.reason === 'vacation' ? 'Отпуск' : 'Больничный'}
                                        </span>
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  <p className="text-xs text-slate-500">
                                    Исключённых сотрудников не было.
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
