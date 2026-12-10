import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Check,
  CheckCheck,
  ClipboardList,
  Info,
  Play,
  Send,
  ShieldAlert,
  UserCheck,
  UserMinus,
  UserX,
  Users,
} from 'lucide-react';
import {
  SIGNAL_META,
  formatTimeWithSeconds,
  getDeliveryStatus,
} from '../data/demoData';
import {
  DeliveryStatus,
  MessengerMessage,
  NavSection,
  SentAlert,
} from '../types';

interface DemoMessengerViewProps {
  messages: MessengerMessage[];
  alerts: SentAlert[];
  now: number;
  isScenarioRunning: boolean;
  scenarioStepText: string | null;
  onSimulateResponse: (alertId: string, buttonLabel: string, specificEmployeeId?: string) => void;
  onOpenDemoModal: () => void;
  onRunArrivalScenario: () => void;
  onNavigate: (section: NavSection) => void;
}

type ChannelFilter = 'all' | 'alerts' | 'summaries';

function DeliveryIndicator({ status }: { status: DeliveryStatus }) {
  if (status === 'sent') {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
        <Check className="h-3.5 w-3.5" />
        <span>Отправлено</span>
      </span>
    );
  }
  if (status === 'delivered') {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
        <CheckCheck className="h-3.5 w-3.5" />
        <span>Доставлено</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-600">
      <CheckCheck className="h-3.5 w-3.5 text-sky-600" />
      <span>Прочитано</span>
    </span>
  );
}

export function DemoMessengerView({
  messages,
  alerts,
  now,
  isScenarioRunning,
  scenarioStepText,
  onSimulateResponse,
  onOpenDemoModal,
  onRunArrivalScenario,
  onNavigate,
}: DemoMessengerViewProps) {
  const [channelFilter, setChannelFilter] = useState<ChannelFilter>('all');
  const [selectedResponderByAlert, setSelectedResponderByAlert] = useState<Record<string, string>>(
    {}
  );
  const feedEndRef = useRef<HTMLDivElement | null>(null);
  const prevCountRef = useRef<number>(messages.length);

  const alertMap = useMemo(() => {
    const map = new Map<string, SentAlert>();
    alerts.forEach((a) => map.set(a.id, a));
    return map;
  }, [alerts]);

  const filteredMessages = useMemo(() => {
    return messages.filter((m) => {
      if (channelFilter === 'alerts') return m.kind === 'alert';
      if (channelFilter === 'summaries') return m.kind === 'manager_summary';
      return true;
    });
  }, [messages, channelFilter]);

  // Smooth scroll to bottom when new messages arrive
  useEffect(() => {
    if (messages.length > prevCountRef.current) {
      feedEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
    prevCountRef.current = messages.length;
  }, [messages.length]);

  return (
    <div className="flex flex-col h-[calc(100vh-8.5rem)] min-h-[580px]">
      {/* Chat Window Container */}
      <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Dark Messenger Header */}
        <div className="bg-slate-900 px-5 py-3.5 text-white">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/20 text-sky-300 ring-1 ring-sky-400/30 shrink-0">
                <Bot className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-bold tracking-tight text-white truncate">
                    Корпоративный мессенджер (витрина)
                  </h1>
                </div>
                <p className="text-xs text-slate-400 truncate">
                  Канал оповещений сотрудников и сводок руководителя · {messages.length} сообщ.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onRunArrivalScenario}
                disabled={isScenarioRunning}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sky-500 disabled:opacity-60 whitespace-nowrap"
              >
                <Play className="h-3.5 w-3.5" />
                {isScenarioRunning ? 'Сценарий идёт...' : 'Запустить «Прибытие 07:30»'}
              </button>
              <button
                type="button"
                onClick={onOpenDemoModal}
                className="inline-flex items-center gap-1.5 rounded-lg border border-orange-400/40 bg-orange-500/20 px-3 py-1.5 text-xs font-semibold text-orange-200 transition-colors hover:bg-orange-500/30 whitespace-nowrap"
              >
                <Info className="h-3.5 w-3.5" />
                Это демо
              </button>
            </div>
          </div>
        </div>

        {/* Mandatory Prominent Demo Mode Banner inside Messenger */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-orange-200 bg-orange-50 px-5 py-2.5 text-xs text-orange-950">
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="h-4 w-4 text-orange-600 shrink-0" />
            <span>ДЕМО-РЕЖИМ: сообщения не уходят в реальный мессенджер</span>
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-orange-100/80 p-0.5">
            {(
              [
                { id: 'all', label: 'Все сообщения' },
                { id: 'alerts', label: 'Оповещения' },
                { id: 'summaries', label: 'Сводки руководителя' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setChannelFilter(tab.id)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  channelFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-orange-900/75 hover:text-orange-950'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Live Scenario Banner when auto-simulation is active */}
        {isScenarioRunning && scenarioStepText && (
          <div className="flex items-center justify-between gap-3 border-b border-sky-200 bg-sky-50 px-5 py-2 text-xs text-sky-900">
            <span className="font-semibold">{scenarioStepText}</span>
            <span className="font-mono text-[11px] text-sky-700 shrink-0">
              Имитация в реальном времени
            </span>
          </div>
        )}

        {/* Messenger Feed Canvas */}
        <div className="flex-1 overflow-y-auto custom-scrollbar bg-[#EEF3F8] px-4 py-6 sm:px-6 space-y-6">
          {filteredMessages.length === 0 ? (
            <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <p className="text-sm font-semibold text-slate-900">
                В этом фильтре пока нет сообщений
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Отправьте оповещение вручную или запустите сценарий автоотправки «Прибытие 07:30».
              </p>
              <div className="mt-4 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('new-alert')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-700"
                >
                  <Send className="h-3.5 w-3.5" />
                  Новое оповещение
                </button>
              </div>
            </div>
          ) : (
            filteredMessages.map((msg) => {
              const deliveryStatus = getDeliveryStatus(msg.sentAt, now);

              if (msg.kind === 'manager_summary' && msg.summary) {
                const s = msg.summary;
                return (
                  <div key={msg.id} className="flex items-start gap-3 max-w-3xl">
                    {/* Avatar */}
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-white shrink-0 mt-0.5">
                      <ClipboardList className="h-4 w-4 text-sky-300" />
                    </div>

                    {/* Manager Summary Bubble */}
                    <div className="flex-1 rounded-2xl rounded-tl-sm border border-sky-200 bg-white p-4 sm:p-5 shadow-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">
                            Сводка для руководителя
                          </span>
                          <span className="rounded bg-orange-500 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white">
                            ДЕМО
                          </span>
                        </div>
                        <span className="font-mono text-xs text-slate-400 tabular-nums">
                          {formatTimeWithSeconds(msg.sentAt)}
                        </span>
                      </div>

                      <p className="mt-1.5 text-sm font-bold text-slate-900">
                        Итоги переклички: {s.alertTitle}
                      </p>
                      <p className="text-xs text-slate-500">
                        Группа: {s.groupName} · Получателей: {s.totalRecipients}
                      </p>

                      {/* 3-column summary breakdown */}
                      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                          <div className="flex items-center justify-between text-xs font-semibold text-emerald-800">
                            <span className="flex items-center gap-1.5">
                              <UserCheck className="h-3.5 w-3.5" />
                              На месте
                            </span>
                            <span className="font-mono tabular-nums">{s.present.length}</span>
                          </div>
                          <ul className="mt-2 space-y-1 text-xs text-slate-700">
                            {s.present.length > 0 ? (
                              s.present.map((p, idx) => (
                                <li key={idx} className="truncate">
                                  {p.name}
                                </li>
                              ))
                            ) : (
                              <li className="text-slate-400">Нет отметок</li>
                            )}
                          </ul>
                        </div>

                        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                          <div className="flex items-center justify-between text-xs font-semibold text-amber-900">
                            <span className="flex items-center gap-1.5">
                              <UserMinus className="h-3.5 w-3.5" />
                              Отсутствуют
                            </span>
                            <span className="font-mono tabular-nums">{s.absent.length}</span>
                          </div>
                          <ul className="mt-2 space-y-1 text-xs text-slate-700">
                            {s.absent.length > 0 ? (
                              s.absent.map((p, idx) => (
                                <li key={idx} className="truncate">
                                  {p.name}
                                </li>
                              ))
                            ) : (
                              <li className="text-slate-400">Никто не отметил</li>
                            )}
                          </ul>
                        </div>

                        <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3">
                          <div className="flex items-center justify-between text-xs font-semibold text-rose-800">
                            <span className="flex items-center gap-1.5">
                              <UserX className="h-3.5 w-3.5" />
                              Не ответили
                            </span>
                            <span className="font-mono tabular-nums">{s.noResponse.length}</span>
                          </div>
                          <ul className="mt-2 space-y-1 text-xs text-slate-700">
                            {s.noResponse.length > 0 ? (
                              s.noResponse.map((p, idx) => (
                                <li key={idx} className="truncate">
                                  {p.name}
                                </li>
                              ))
                            ) : (
                              <li className="text-emerald-700">Все ответили</li>
                            )}
                          </ul>
                        </div>
                      </div>

                      {s.excluded.length > 0 && (
                        <p className="mt-3 text-[11px] text-slate-500">
                          Исключены из опроса (отпуск/больничный):{' '}
                          {s.excluded
                            .map(
                              (e) =>
                                `${e.employeeName} (${
                                  e.reason === 'vacation' ? 'отпуск' : 'больничный'
                                })`
                            )
                            .join(', ')}
                        </p>
                      )}

                      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                        <span className="text-[11px] text-slate-400">
                          Доставлено в чат руководителя
                        </span>
                        <DeliveryIndicator status={deliveryStatus} />
                      </div>
                    </div>
                  </div>
                );
              }

              // Alert broadcast bubble
              const alert = msg.alertId ? alertMap.get(msg.alertId) : undefined;
              if (!alert) return null;

              const sig = SIGNAL_META[alert.signalType];
              const respondedIds = new Set(alert.responses.map((r) => r.employeeId));
              const pendingRecipients = alert.recipients.filter((r) => !respondedIds.has(r.id));
              const responsePct =
                alert.recipients.length > 0
                  ? Math.round((alert.responses.length / alert.recipients.length) * 100)
                  : 0;
              const selectedEmpId = selectedResponderByAlert[alert.id] || 'auto';

              return (
                <div key={msg.id} className="space-y-2.5">
                  <div className="flex items-start gap-3 max-w-3xl">
                    {/* System Dispatch Avatar */}
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-full shrink-0 mt-0.5 ${sig.badgeBg} ${sig.badgeText} border ${sig.badgeBorder}`}
                    >
                      <ShieldAlert className="h-4 w-4" />
                    </div>

                    {/* Message Bubble */}
                    <div className="flex-1 rounded-2xl rounded-tl-sm border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
                      {/* Top row: sender + bright DEMO tag + timestamp */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">
                            Контур Связи
                          </span>
                          <span className="rounded bg-orange-500 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white">
                            ДЕМО
                          </span>
                          <span
                            className={`text-xs font-semibold ${sig.badgeText}`}
                          >
                            {sig.emoji} {sig.label}
                          </span>
                        </div>
                        <span className="font-mono text-xs text-slate-400 tabular-nums">
                          {formatTimeWithSeconds(alert.sentAt)}
                        </span>
                      </div>

                      {/* Alert title & group */}
                      <h3 className="mt-2 text-sm font-bold text-slate-900">
                        {alert.title}
                      </h3>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                        <Users className="h-3.5 w-3.5 text-slate-400" />
                        <span>{alert.groupName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          Получателей: {alert.recipients.length}
                        </span>
                        {alert.excluded.length > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-amber-700 tabular-nums">
                              Исключено: {alert.excluded.length}
                            </span>
                          </>
                        )}
                      </div>

                      {/* Body text */}
                      <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
                        {alert.resolvedText}
                      </p>

                      {/* Interactive Response Buttons */}
                      <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                          <span className="text-[11px] font-semibold text-slate-600">
                            Нажмите кнопку для имитации ответа сотрудника:
                          </span>
                          {pendingRecipients.length > 0 ? (
                            <select
                              aria-label="Выбрать сотрудника для имитации ответа"
                              value={selectedEmpId}
                              onChange={(e) =>
                                setSelectedResponderByAlert((prev) => ({
                                  ...prev,
                                  [alert.id]: e.target.value,
                                }))
                              }
                              className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-700 focus:border-sky-500 focus:outline-none max-w-[220px]"
                            >
                              <option value="auto">
                                Авто: {pendingRecipients[0].name}
                              </option>
                              {pendingRecipients.map((r) => (
                                <option key={r.id} value={r.id}>
                                  {r.name}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className="text-[11px] font-semibold text-emerald-700">
                              Все сотрудники группы ответили
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {alert.buttons.map((btnLabel) => {
                            const count = alert.responses.filter(
                              (r) => r.buttonLabel === btnLabel
                            ).length;
                            const allDone = pendingRecipients.length === 0;
                            return (
                              <button
                                key={btnLabel}
                                type="button"
                                disabled={allDone}
                                onClick={() =>
                                  onSimulateResponse(
                                    alert.id,
                                    btnLabel,
                                    selectedEmpId === 'auto' ? undefined : selectedEmpId
                                  )
                                }
                                className="inline-flex items-center gap-2 rounded-lg border border-sky-200 bg-white px-3.5 py-2 text-xs font-semibold text-sky-800 shadow-2xs transition-all hover:border-sky-400 hover:bg-sky-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55"
                              >
                                <span>{btnLabel}</span>
                                <span className="rounded bg-sky-100 px-1.5 py-0.5 font-mono text-[11px] text-sky-900 tabular-nums">
                                  {count}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Live stats bar & delivery status */}
                      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                        <div className="flex items-center gap-2.5 text-xs text-slate-600 tabular-nums">
                          <span>
                            Ответили:{' '}
                            <strong className="text-slate-900">
                              {alert.responses.length}/{alert.recipients.length}
                            </strong>{' '}
                            ({responsePct}%)
                          </span>
                          <div className="hidden sm:block h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-sky-600 transition-all duration-300"
                              style={{ width: `${responsePct}%` }}
                            />
                          </div>
                        </div>

                        <DeliveryIndicator status={deliveryStatus} />
                      </div>
                    </div>
                  </div>

                  {/* Simulated Employee Reply Bubbles aligned right */}
                  {alert.responses.length > 0 && (
                    <div className="flex flex-col items-end space-y-1.5 pl-12">
                      {alert.responses.slice(-4).map((resp) => (
                        <div
                          key={resp.id}
                          className="flex items-end gap-2 max-w-md"
                        >
                          <div className="rounded-2xl rounded-br-sm border border-sky-200 bg-sky-600 px-3.5 py-2 text-white shadow-2xs">
                            <div className="flex items-center justify-between gap-3 text-[11px] text-sky-100">
                              <span className="font-semibold">{resp.employeeName}</span>
                              <span className="rounded bg-orange-500 px-1 py-0.2 text-[9px] font-bold text-white">
                                ДЕМО
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs font-medium text-white">
                              Ответ: «{resp.buttonLabel}»
                            </p>
                            <div className="mt-1 flex items-center justify-end gap-1.5 text-[10px] text-sky-100/90 font-mono tabular-nums">
                              <span>{formatTimeWithSeconds(resp.respondedAt)}</span>
                              <CheckCheck className="h-3 w-3" />
                            </div>
                          </div>
                          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-800 text-[10px] font-bold text-white shrink-0">
                            {resp.employeeName
                              .split(' ')
                              .slice(0, 2)
                              .map((p) => p[0])
                              .join('')}
                          </div>
                        </div>
                      ))}
                      {alert.responses.length > 4 && (
                        <p className="text-[11px] text-slate-500 pr-9 tabular-nums">
                          Показаны последние 4 отклика из {alert.responses.length}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
          <div ref={feedEndRef} />
        </div>

        {/* Messenger Bottom Info Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-5 py-3">
          <p className="text-xs text-slate-500">
            Для отправки нового оповещения в этот чат перейдите в раздел «Новое оповещение» или запустите автосценарий.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('new-alert')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Send className="h-3.5 w-3.5" />
            Создать оповещение
          </button>
        </div>
      </div>
    </div>
  );
}
