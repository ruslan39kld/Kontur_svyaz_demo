import {
  ArrowRight,
  CheckCircle2,
  FileBarChart2,
  FileCheck2,
  Radio,
  UserMinus,
} from 'lucide-react';

interface LandingViewProps {
  onEnterDemo: () => void;
}

const KEY_METRICS = [
  {
    value: '30',
    unit: 'сообщений в секунду',
    caption: 'скорость рассылки',
  },
  {
    value: '8',
    unit: 'автономных процессов',
    caption: 'работа 24/7 без человека',
  },
  {
    value: '4',
    unit: 'типа сигналов',
    caption: 'от красной тревоги до отбоя',
  },
  {
    value: '2000+',
    unit: 'сообщений ежедневно',
    caption: 'автономный режим',
  },
];

const WORKFLOW_STEPS = [
  {
    step: 'Шаг 01',
    title: 'Выберите шаблон и группу',
    description:
      'Запустите готовый сценарий с подстановкой времени, даты и объекта или задайте расписание автоотправки.',
    icon: FileCheck2,
  },
  {
    step: 'Шаг 02',
    title: 'Система исключает отпускных и больных',
    description:
      'Сотрудники в отпуске и на больничном отфильтровываются автоматически — оповещение получают только актуальные адресаты.',
    icon: UserMinus,
  },
  {
    step: 'Шаг 03',
    title: 'Сотрудники отвечают одной кнопкой',
    description:
      'Подтверждение статуса прямо в мессенджере без звонков и переписки — отклик фиксируется за секунды.',
    icon: CheckCircle2,
  },
  {
    step: 'Шаг 04',
    title: 'Отчёт уходит руководителю автоматически',
    description:
      'Готовая сводка по статусам «на месте», «отсутствует» и «не ответил» доставляется руководству без ручного сбора.',
    icon: FileBarChart2,
  },
];

export function LandingView({ onEnterDemo }: LandingViewProps) {
  return (
    <div className="min-h-screen bg-[#0a1628] text-white flex flex-col relative overflow-hidden">
      {/* Subtle architectural background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 h-[520px] bg-[radial-gradient(ellipse_65%_50%_at_50%_0%,rgba(56,189,248,0.16),transparent_70%)]"
      />

      {/* Top Logo Bar (no demo elements, no About button) */}
      <header className="relative z-10 border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400 ring-1 ring-sky-400/30 shrink-0">
              <Radio className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-base font-bold tracking-tight text-white truncate">
                Контур Связи
              </div>
              <p className="text-xs text-slate-400 truncate">
                Платформа массового оповещения и контроля реагирования персонала · Демонстрационные данные
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Presentation Content */}
      <main className="relative z-10 flex-1 flex flex-col justify-center">
        <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 lg:py-16 space-y-14">
          {/* Hero Proposition */}
          <section className="mx-auto max-w-4xl text-center">
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl lg:text-[52px] leading-[1.12] [text-wrap:balance]">
              Оповестите 500 сотрудников за 30 секунд — и узнайте, кто не ответил
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Система сама проверяет текст, исключает отсутствующих, собирает подтверждения кнопкой и отправляет отчёт руководству. Подходит для экстренных тревог, ежедневных перекличек и контроля ознакомления с регламентами.
            </p>
          </section>

          {/* 4 Key Metrics in a Row */}
          <section aria-label="Ключевые показатели">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {KEY_METRICS.map((item) => (
                <div
                  key={item.caption}
                  className="rounded-2xl border border-white/10 bg-[#101f38]/90 p-6 transition-colors hover:border-sky-400/30"
                >
                  <div className="font-mono text-4xl font-bold tracking-tight text-sky-400 tabular-nums sm:text-[42px]">
                    {item.value}
                  </div>
                  <div className="mt-2.5 text-sm font-semibold text-white">
                    {item.unit}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{item.caption}</p>
                </div>
              ))}
            </div>
          </section>

          {/* How the System Works — 4 Step Cards */}
          <section aria-labelledby="how-it-works-heading" className="space-y-5">
            <div className="text-center sm:text-left">
              <h2
                id="how-it-works-heading"
                className="text-xl font-bold tracking-tight text-white sm:text-2xl"
              >
                Как работает система
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {WORKFLOW_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0e1c33]/85 p-5 transition-colors hover:border-sky-400/30"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-sky-400 tabular-nums">
                          {item.step}
                        </span>
                        <Icon className="h-4 w-4 text-sky-300/80 shrink-0" />
                      </div>
                      <h3 className="mt-3 text-base font-bold text-white leading-snug">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-300/90">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Primary Center CTA */}
          <section className="flex flex-col items-center justify-center pt-2 text-center">
            <button
              type="button"
              onClick={onEnterDemo}
              className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-blue-600 px-8 py-4 text-base font-bold text-white shadow-[0_12px_32px_rgba(37,99,235,0.38)] transition-all hover:bg-blue-500 active:scale-[0.99] whitespace-nowrap"
            >
              <span>Войти в демо</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </section>
        </div>
      </main>
    </div>
  );
}
