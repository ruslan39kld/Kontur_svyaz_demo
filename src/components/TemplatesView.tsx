import { useMemo, useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import { SIGNAL_META } from '../data/demoData';
import { AlertTemplate, SignalType } from '../types';
import { TemplateIcon } from './TemplateIcon';

interface TemplatesViewProps {
  templates: AlertTemplate[];
  onUseTemplate: (templateId: string) => void;
}

type SignalFilter = 'all' | SignalType;

const FILTER_OPTIONS: { id: SignalFilter; label: string }[] = [
  { id: 'all', label: 'Все шаблоны' },
  { id: 'red', label: '🔴 Красная тревога' },
  { id: 'yellow', label: '🟡 Жёлтая тревога' },
  { id: 'blue', label: '🔵 Информация' },
  { id: 'green', label: '✅ Отбой' },
];

export function TemplatesView({ templates, onUseTemplate }: TemplatesViewProps) {
  const [filter, setFilter] = useState<SignalFilter>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return templates.filter((tpl) => {
      if (filter !== 'all' && tpl.signalType !== filter) return false;
      if (!q) return true;
      return (
        tpl.title.toLowerCase().includes(q) ||
        tpl.text.toLowerCase().includes(q)
      );
    });
  }, [templates, filter, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Шаблоны оповещений
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Готовые корпоративные сценарии с переменными и аналитикой скорости отклика ({templates.length} шаблонов)
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск шаблона..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
          />
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap items-center gap-2">
        {FILTER_OPTIONS.map((opt) => {
          const isActive = filter === opt.id;
          const count =
            opt.id === 'all'
              ? templates.length
              : templates.filter((t) => t.signalType === opt.id).length;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFilter(opt.id)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'border-sky-600 bg-sky-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>{opt.label}</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  isActive ? 'text-sky-100' : 'text-slate-400'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Template Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-semibold text-slate-900">Шаблоны не найдены</p>
          <p className="mt-1 text-xs text-slate-500">
            Попробуйте сбросить фильтр или изменить поисковый запрос.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setQuery('');
            }}
            className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Показать все шаблоны
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((tpl) => {
            const sig = SIGNAL_META[tpl.signalType];
            return (
              <article
                key={tpl.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
              >
                <div>
                  {/* Icon + Signal metadata */}
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-lg border ${sig.badgeBg} ${sig.badgeText} ${sig.badgeBorder} shrink-0`}
                    >
                      <TemplateIcon name={tpl.iconName} className="h-5 w-5" />
                    </div>
                    <span className={`text-xs font-semibold ${sig.badgeText}`}>
                      {sig.emoji} {sig.label}
                    </span>
                  </div>

                  <h2 className="mt-3.5 text-base font-bold text-slate-900 leading-snug">
                    {tpl.title}
                  </h2>

                  <p className="mt-2 text-xs leading-relaxed text-slate-600 line-clamp-4">
                    {tpl.text}
                  </p>

                  {/* Default buttons list (clean unboxed metadata) */}
                  <p className="mt-3 text-[11px] text-slate-500">
                    <span className="font-semibold text-slate-700">Кнопки:</span>{' '}
                    {tpl.defaultButtons.join(' · ')}
                  </p>
                </div>

                {/* Stats & Action */}
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <div className="grid grid-cols-3 gap-2 text-left">
                    <div>
                      <p className="text-[11px] text-slate-400">Использовано</p>
                      <p className="mt-0.5 font-mono text-xs font-semibold text-slate-900 tabular-nums">
                        {tpl.usedCount} раз
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">Средний отклик</p>
                      <p className="mt-0.5 font-mono text-xs font-semibold text-slate-900 tabular-nums">
                        {tpl.avgResponseSec} сек
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">Эффективность</p>
                      <p className="mt-0.5 font-mono text-xs font-semibold text-emerald-700 tabular-nums">
                        {tpl.effectivenessPct}%
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onUseTemplate(tpl.id)}
                    className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-semibold text-sky-800 transition-colors hover:bg-sky-600 hover:text-white hover:border-sky-600"
                  >
                    Использовать шаблон
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
