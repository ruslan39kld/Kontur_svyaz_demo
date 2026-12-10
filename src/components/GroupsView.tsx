import { useMemo, useState } from 'react';
import { MapPin, Search, UserMinus, Users } from 'lucide-react';
import { EMPLOYEE_STATUS_META, isExcludedStatus } from '../data/demoData';
import { EmployeeStatus, Group } from '../types';

interface GroupsViewProps {
  groups: Group[];
  onUpdateEmployeeStatus: (groupId: string, employeeId: string, status: EmployeeStatus) => void;
}

const ALL_STATUSES: EmployeeStatus[] = ['working', 'business_trip', 'vacation', 'sick'];

export function GroupsView({ groups, onUpdateEmployeeStatus }: GroupsViewProps) {
  const [selectedGroupId, setSelectedGroupId] = useState<string>(groups[0]?.id || '');
  const [statusFilter, setStatusFilter] = useState<'all' | EmployeeStatus>('all');
  const [search, setSearch] = useState('');

  const selectedGroup = groups.find((g) => g.id === selectedGroupId) || groups[0];

  const filteredEmployees = useMemo(() => {
    if (!selectedGroup) return [];
    const q = search.trim().toLowerCase();
    return selectedGroup.employees.filter((emp) => {
      if (statusFilter !== 'all' && emp.status !== statusFilter) return false;
      if (!q) return true;
      return (
        emp.name.toLowerCase().includes(q) ||
        emp.position.toLowerCase().includes(q) ||
        emp.phone.toLowerCase().includes(q)
      );
    });
  }, [selectedGroup, statusFilter, search]);

  const activeCount = selectedGroup
    ? selectedGroup.employees.filter((e) => !isExcludedStatus(e.status)).length
    : 0;
  const excludedCount = selectedGroup
    ? selectedGroup.employees.length - activeCount
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Группы и сотрудники
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Управляйте составом подразделений. Измените статус любого сотрудника, чтобы проверить автоисключение при рассылке.
        </p>
      </div>

      {/* Group Selector Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {groups.map((grp) => {
          const isSelected = selectedGroup?.id === grp.id;
          const active = grp.employees.filter((e) => !isExcludedStatus(e.status)).length;
          const excluded = grp.employees.length - active;
          return (
            <button
              key={grp.id}
              type="button"
              onClick={() => {
                setSelectedGroupId(grp.id);
                setStatusFilter('all');
                setSearch('');
              }}
              className={`rounded-xl border p-4 text-left transition-all ${
                isSelected
                  ? 'border-sky-500 bg-sky-50/50 ring-2 ring-sky-100'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <Users
                  className={`h-4 w-4 ${isSelected ? 'text-sky-600' : 'text-slate-400'}`}
                />
                <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
                  {grp.employees.length} чел.
                </span>
              </div>
              <p className="mt-2.5 text-sm font-bold text-slate-900 leading-snug">
                {grp.name}
              </p>
              <p className="mt-1 text-xs text-slate-500 line-clamp-1">{grp.location}</p>
              <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-600 tabular-nums">
                <span className="font-medium text-emerald-700">В рассылке: {active}</span>
                <span aria-hidden="true">·</span>
                <span className="text-amber-800">Исключено: {excluded}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Group Employee Table */}
      {selectedGroup && (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          {/* Group Header & Filters */}
          <div className="border-b border-slate-100 p-5 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{selectedGroup.name}</h2>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {selectedGroup.location}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedGroup.description}</span>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs tabular-nums shrink-0">
                <div>
                  <span className="text-slate-500">Получат рассылку: </span>
                  <strong className="text-emerald-700 font-semibold">{activeCount}</strong>
                </div>
                <div className="inline-flex items-center gap-1 text-amber-800">
                  <UserMinus className="h-3.5 w-3.5" />
                  <span>Исключены: </span>
                  <strong className="font-semibold">{excludedCount}</strong>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setStatusFilter('all')}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    statusFilter === 'all'
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Все ({selectedGroup.employees.length})
                </button>
                {ALL_STATUSES.map((st) => {
                  const cnt = selectedGroup.employees.filter((e) => e.status === st).length;
                  const active = statusFilter === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'border-sky-600 bg-sky-600 text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {EMPLOYEE_STATUS_META[st].label} ({cnt})
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full sm:w-60">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ФИО или должность..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 focus:bg-white focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
                />
              </div>
            </div>
          </div>

          {/* Employee Rows */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                  <th className="px-6 py-3">Сотрудник</th>
                  <th className="px-4 py-3">Должность</th>
                  <th className="px-4 py-3">Контакт (демо)</th>
                  <th className="px-4 py-3">Участие в рассылке</th>
                  <th className="px-6 py-3 text-right">Текущий статус</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEmployees.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-xs text-slate-500">
                      Нет сотрудников по заданному фильтру.
                    </td>
                  </tr>
                ) : (
                  filteredEmployees.map((emp) => {
                    const meta = EMPLOYEE_STATUS_META[emp.status];
                    return (
                      <tr
                        key={emp.id}
                        className="transition-colors hover:bg-slate-50/80"
                      >
                        <td className="px-6 py-3.5 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700 shrink-0">
                              {emp.initials}
                            </div>
                            <span className="font-semibold text-slate-900">{emp.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                          {emp.position}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-500 whitespace-nowrap tabular-nums">
                          {emp.phone}
                        </td>
                        <td className="px-4 py-3.5 text-xs whitespace-nowrap">
                          {meta.excluded ? (
                            <span className="font-medium text-amber-800">
                              Автоисключён ({meta.label.toLowerCase()})
                            </span>
                          ) : (
                            <span className="font-medium text-emerald-700">
                              Получает оповещения
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-3.5 text-right whitespace-nowrap">
                          <select
                            aria-label={`Статус сотрудника ${emp.name}`}
                            value={emp.status}
                            onChange={(e) =>
                              onUpdateEmployeeStatus(
                                selectedGroup.id,
                                emp.id,
                                e.target.value as EmployeeStatus
                              )
                            }
                            className={`rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100 ${meta.bgClass} ${meta.textClass}`}
                          >
                            {ALL_STATUSES.map((st) => (
                              <option
                                key={st}
                                value={st}
                                className="bg-white text-slate-900"
                              >
                                {EMPLOYEE_STATUS_META[st].label}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
