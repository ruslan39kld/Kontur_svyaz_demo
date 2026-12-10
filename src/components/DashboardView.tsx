import {
  ArrowRight,
  BellRing,
  Briefcase,
  CheckCircle2,
  MessageSquare,
  Play,
  Send,
  Stethoscope,
  Sun,
  UserCheck,
  Users,
} from 'lucide-react';
import { EMPLOYEE_STATUS_META, SIGNAL_META, formatDateTime } from '../data/demoData';
import { Group, NavSection, SentAlert } from '../types';

interface DashboardViewProps {
  groups: Group[];
  alerts: SentAlert[];
  onNavigate: (section: NavSection) => void;
  onRunArrivalScenario: () => void;
  isScenarioRunning: boolean;
}

export function DashboardView({
  groups,
  alerts,
  onNavigate,
  onRunArrivalScenario,
  isScenarioRunning,
}: DashboardViewProps) {
  const allEmployees = groups.flatMap((g) => g.employees);
  const totalEmployees = allEmployees.length;
  const workingCount = allEmployees.filter((e) => e.status === 'working').length;
  const vacationCount = allEmployees.filter((e) => e.status === 'vacation').length;
  const sickCount = allEmployees.filter((e) => e.status === 'sick').length;
  const tripCount = allEmployees.filter((e) => e.status === 'business_trip').length;
  const excludedTotal = vacationCount + sickCount;

  const activeAlerts = alerts.filter((a) => a.isActive);
  const latestAlert = alerts[0] ?? null;

  const latestResponseRate =
    latestAlert && latestAlert.recipients.length > 0
      ? Math.round((latestAlert.responses.length / latestAlert.recipients.length) * 100)
      : 0;

  const buttonBreakdown = latestAlert
    ? latestAlert.buttons.map((label) => ({
        label,
        count: latestAlert.responses.filter((r) => r.buttonLabel === label).length,
      }))
    : [];

  return (
    <div className="space-y-6">
      {/* Page heading & quick actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Оперативная сводка
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Статус персонала, активные рассылки и статистика откликов в реальном времени
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onRunArrivalScenario}
            disabled={isScenarioRunning}
            className="inline-flex items-center gap-2 rounded-lg border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-semibold text-sky-800 transition-colors hover:bg-sky-100 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <Play className="h-4 w-4" />
            {isScenarioRunning ? 'Сценарий выполняется...' : 'Тест: Прибытие 07:30'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('new-alert')}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0"
          >
            <Send className="h-4 w-4" />
            Новое оповещение
          </button>
        </div>
      </div>

      {/* Primary KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Активные оповещения</span>
            <BellRing className="h-4 w-4 text-sky-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
              {activeAlerts.length}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              из {alerts.length} всего
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Отклики обновляются мгновенно
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              {EMPLOYEE_STATUS_META.working.label}
            </span>
            <UserCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
              {workingCount}
            </span>
            <span className="text-xs text-emerald-700 font-medium tabular-nums">
              {totalEmployees > 0 ? Math.round((workingCount / totalEmployees) * 100) : 0}%
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">Участвуют в рассылках</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">В командировке</span>
            <Briefcase className="h-4 w-4 text-sky-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
              {tripCount}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              {totalEmployees > 0 ? Math.round((tripCount / totalEmployees) * 100) : 0}%
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">Получают важные сигналы</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">В отпуске</span>
            <Sun className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
              {vacationCount}
            </span>
            <span className="text-xs text-amber-700 font-medium">исключены</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">Автоисключение из рассылок</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">На больничном</span>
            <Stethoscope className="h-4 w-4 text-rose-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
              {sickCount}
            </span>
            <span className="text-xs text-rose-700 font-medium">исключены</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">Автоисключение из рассылок</p>
        </div>
      </div>

      {/* Main 2-column content grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Latest Alert Response Statistics */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Статистика ответов по последнему оповещению
                </p>
                {latestAlert ? (
                  <h2 className="mt-1 text-lg font-bold text-slate-900">
                    {SIGNAL_META[latestAlert.signalType].emoji} {latestAlert.title}
                  </h2>
                ) : (
                  <h2 className="mt-1 text-lg font-bold text-slate-900">
                    Оповещений пока нет
                  </h2>
                )}
              </div>
              {latestAlert && (
                <button
                  type="button"
                  onClick={() => onNavigate('messenger')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-sky-600" />
                  Ответить в Демо-мессенджере
                </button>
              )}
            </div>

            {latestAlert ? (
              <>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>{latestAlert.groupName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {formatDateTime(latestAlert.sentAt)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{SIGNAL_META[latestAlert.signalType].label}</span>
                </div>

                {/* Progress bar */}
                <div className="mt-5">
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-medium text-slate-700">
                      Подтверждено откликов
                    </span>
                    <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {latestAlert.responses.length} из {latestAlert.recipients.length} ({latestResponseRate}%)
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-sky-600 transition-all duration-300"
                      style={{ width: `${latestResponseRate}%` }}
                    />
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-500 tabular-nums">
                    <span>
                      Ожидают ответа:{' '}
                      <strong className="text-slate-800">
                        {Math.max(0, latestAlert.recipients.length - latestAlert.responses.length)}
                      </strong>
                    </span>
                    <span>
                      Исключены (отпуск/больничный):{' '}
                      <strong className="text-slate-800">{latestAlert.excluded.length}</strong>
                    </span>
                    <span>
                      Всего в группе:{' '}
                      <strong className="text-slate-800">{latestAlert.totalInGroup}</strong>
                    </span>
                  </div>
                </div>

                {/* Breakdown by response button */}
                <div className="mt-6 border-t border-slate-100 pt-5">
                  <p className="text-xs font-semibold text-slate-700">
                    Распределение по кнопкам-ответам
                  </p>
                  <div className="mt-3 space-y-3">
                    {buttonBreakdown.map((item) => {
                      const pct =
                        latestAlert.recipients.length > 0
                          ? Math.round((item.count / latestAlert.recipients.length) * 100)
                          : 0;
                      return (
                        <div key={item.label}>
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-700 truncate pr-4">
                              {item.label}
                            </span>
                            <span className="font-mono font-semibold text-slate-900 tabular-nums shrink-0">
                              {item.count} ({pct}%)
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-sky-500 transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <div className="mt-6 rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                Отправьте первое оповещение, чтобы увидеть статистику откликов.
              </div>
            )}
          </div>

          {latestAlert && latestAlert.responses.length > 0 && (
            <div className="mt-6 border-t border-slate-100 pt-4">
              <p className="text-xs font-medium text-slate-500 mb-2">
                Последние отклики сотрудников
              </p>
              <div className="divide-y divide-slate-100">
                {latestAlert.responses.slice(-3).reverse().map((resp) => (
                  <div
                    key={resp.id}
                    className="flex items-center justify-between py-2 text-xs gap-3"
                  >
                    <div className="min-w-0">
                      <span className="font-medium text-slate-800">{resp.employeeName}</span>
                      <span className="mx-1.5 text-slate-300">·</span>
                      <span className="text-slate-500">{resp.buttonLabel}</span>
                    </div>
                    <span className="font-mono text-slate-400 tabular-nums shrink-0">
                      {new Date(resp.respondedAt).toLocaleTimeString('ru-RU', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right column: Personnel composition by group */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">Охват подразделений</p>
                <h2 className="mt-1 text-lg font-bold text-slate-900">
                  Группы оповещения ({groups.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('groups')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:text-sky-700 whitespace-nowrap shrink-0"
              >
                Все группы
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-5 divide-y divide-slate-100">
              {groups.map((group) => {
                const activeCount = group.employees.filter(
                  (e) => e.status === 'working' || e.status === 'business_trip'
                ).length;
                const exclCount = group.employees.length - activeCount;
                const ratio = Math.round((activeCount / group.employees.length) * 100);

                return (
                  <div key={group.id} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {group.name}
                        </p>
                        <p className="text-xs text-slate-500 truncate">{group.location}</p>
                      </div>
                      <div className="text-right shrink-0 tabular-nums">
                        <span className="text-sm font-bold text-slate-900">
                          {activeCount}
                        </span>
                        <span className="text-xs text-slate-400">
                          /{group.employees.length}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${ratio}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-slate-500 tabular-nums shrink-0">
                        {exclCount > 0 ? `исключено ${exclCount}` : 'все активны'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 rounded-lg bg-slate-50 p-4 border border-slate-100">
            <div className="flex items-start gap-3">
              <Users className="h-4 w-4 text-sky-600 mt-0.5 shrink-0" />
              <div className="text-xs text-slate-600 leading-relaxed">
                Всего в справочнике <strong className="text-slate-900 tabular-nums">{totalEmployees}</strong> сотрудников.{' '}
                <strong className="text-slate-900 tabular-nums">{excludedTotal}</strong> сейчас в отпуске или на больничном и автоматически исключаются при рассылке.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Broadcasts Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Последние рассылки</h2>
            <p className="text-xs text-slate-500">
              Краткий журнал последних оповещений и статусов сбора ответов
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:text-sky-700 whitespace-nowrap shrink-0"
          >
            Вся история
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                <th className="px-6 py-3">Время</th>
                <th className="px-4 py-3">Оповещение</th>
                <th className="px-4 py-3">Группа</th>
                <th className="px-4 py-3 text-right">Ответили</th>
                <th className="px-6 py-3 text-right">Статус</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {alerts.slice(0, 5).map((alert) => {
                const sig = SIGNAL_META[alert.signalType];
                const pct =
                  alert.recipients.length > 0
                    ? Math.round((alert.responses.length / alert.recipients.length) * 100)
                    : 0;
                return (
                  <tr
                    key={alert.id}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="px-6 py-3.5 font-mono text-xs text-slate-500 whitespace-nowrap tabular-nums">
                      {formatDateTime(alert.sentAt)}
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
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                      {alert.responses.length}/{alert.recipients.length} ({pct}%)
                    </td>
                    <td className="px-6 py-3.5 text-right whitespace-nowrap">
                      {alert.isActive ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700">
                          Активно
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          Завершено
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
