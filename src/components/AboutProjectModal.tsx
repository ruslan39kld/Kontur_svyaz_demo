import { useEffect } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  Bot,
  CalendarClock,
  CheckCircle2,
  Cpu,
  FileSpreadsheet,
  Link2,
  Lock,
  Radio,
  ShieldCheck,
  X,
} from 'lucide-react';

interface AboutProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CAPABILITIES = [
  {
    title: 'Умные оповещения с кнопками-ответами',
    description:
      'Мгновенная рассылка по группам с интерактивными кнопками подтверждения и автоматическим подсчётом откликов в реальном времени.',
    icon: BellRing,
  },
  {
    title: 'ИИ-модерация текста до отправки',
    description:
      'Автоматическая проверка содержания перед запуском рассылки: система блокирует ненормативную лексику и угрозы.',
    icon: Bot,
  },
  {
    title: '3 уровня ролей с проверкой прав на сервере',
    description:
      'Разграничение доступа для операторов, руководителей и администраторов с серверной валидацией каждого действия.',
    icon: ShieldCheck,
  },
  {
    title: 'Планировщик с проверкой каждые 15 секунд',
    description:
      'Точные разовые и циклические автоотправки по расписанию с автоматическим контролем выполнения.',
    icon: CalendarClock,
  },
  {
    title: '8 автономных процессов 24/7',
    description:
      'Непрерывная фоновая работа очереди доставки, синхронизации статусов, сбора ответов и формирования сводок без участия человека.',
    icon: Cpu,
  },
  {
    title: 'Автогенерация Excel-отчётов по статусам',
    description:
      '4 типа готовых отчётов для руководства: структурированное текстовое резюме и готовый Excel-файл.',
    icon: FileSpreadsheet,
  },
  {
    title: 'Интеграции: мессенджер MAX, Redmine, GigaChat, Excel',
    description:
      'Готовые коннекторы к корпоративному мессенджеру MAX, трекеру задач Redmine, GigaChat и выгрузке в Excel. Подключение по API к действующей корпоративной системе заказчика и гибкая настройка под его инфраструктуру',
    icon: Link2,
    wide: true,
  },
];

const PROJECT_NUMBERS = [
  { value: '30', label: 'сообщений в секунду' },
  { value: '2000+', label: 'сообщений ежедневно в автономном режиме' },
  { value: '8', label: 'автономных процессов' },
  { value: '4', label: 'типа отчётов' },
  { value: '3', label: 'уровня ролей' },
  { value: '~90', label: 'функций' },
];

const BATTLE_PROOFS = [
  {
    metric: '50 сотрудников · 07:30 → 08:50',
    title: 'Ежедневный контроль прибытия',
    description:
      'Автоотправка уходит в 07:30, сотрудники подтверждают прибытие одной кнопкой, а в 08:50 руководитель получает готовый отчёт.',
    icon: CalendarClock,
  },
  {
    metric: '29 из 29 подтверждений',
    title: 'Ознакомление с документами',
    description:
      'Полная фиксация прочтения приказов и инструкций с точным временем ответа каждого сотрудника.',
    icon: CheckCircle2,
  },
  {
    metric: 'Закрытый контур',
    title: 'Данные внутри организации',
    description:
      'Списки персонала, статусы и журналы оповещений не покидают контур заказчика.',
    icon: Lock,
  },
];

export function AboutProjectModal({ isOpen, onClose }: AboutProjectModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-6 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-project-modal-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Sticky Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-7">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600 border border-sky-200 shrink-0">
              <Radio className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-sky-700">О проекте</p>
              <h2
                id="about-project-modal-title"
                className="text-base font-bold tracking-tight text-slate-900 truncate sm:text-lg"
              >
                Контур Связи — готовая система, работающая в бою
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно «О проекте»"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Modal Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar px-5 py-6 sm:px-7 space-y-7">
          {/* Block 1: Что это */}
          <section aria-labelledby="about-what-is-it">
            <h3
              id="about-what-is-it"
              className="text-sm font-bold text-slate-900"
            >
              Что это
            </h3>
            <div className="mt-2.5 rounded-xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-sm leading-relaxed text-slate-700 sm:text-[15px]">
                <strong className="text-slate-900">«Контур Связи»</strong> — корпоративная платформа массового оповещения персонала, внедрённая и ежедневно работающая в реальной организации. Сообщение уходит сотням людей за секунды внутри защищённого контура организации — и система сама фиксирует, кто получил, кто ответил и кто молчит. Текущее веб-приложение — интерактивная витрина ключевых сценариев на фиктивных данных.
              </p>
            </div>
          </section>

          {/* Block 2: Возможности боевой системы */}
          <section aria-labelledby="about-capabilities">
            <h3
              id="about-capabilities"
              className="text-sm font-bold text-slate-900"
            >
              Возможности боевой системы
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                return (
                  <div
                    key={cap.title}
                    className={`rounded-xl border border-slate-200 bg-white p-4 ${
                      cap.wide ? 'md:col-span-2' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 text-sky-600 border border-sky-100 shrink-0 mt-0.5">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 leading-snug">
                          {cap.title}
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {cap.description}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Block 3: Возможности готового проекта */}
          <section aria-labelledby="about-numbers">
            <h3
              id="about-numbers"
              className="text-sm font-bold text-slate-900"
            >
              Возможности готового проекта
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {PROJECT_NUMBERS.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-xl border border-slate-200 bg-slate-50/80 p-4"
                >
                  <div className="font-mono text-2xl font-bold tracking-tight text-sky-700 tabular-nums sm:text-3xl">
                    {metric.value}
                  </div>
                  <p className="mt-1.5 text-xs leading-snug text-slate-600">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Block 4: Проверено в бою */}
          <section aria-labelledby="about-proven">
            <h3
              id="about-proven"
              className="text-sm font-bold text-slate-900"
            >
              Проверено в бою
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3.5 md:grid-cols-3">
              {BATTLE_PROOFS.map((proof) => {
                const Icon = proof.icon;
                return (
                  <div
                    key={proof.title}
                    className="rounded-xl border border-sky-200 bg-sky-50/50 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-sky-800 tabular-nums">
                        {proof.metric}
                      </span>
                      <Icon className="h-4 w-4 text-sky-600 shrink-0" />
                    </div>
                    <h4 className="mt-2.5 text-sm font-bold text-slate-900 leading-snug">
                      {proof.title}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {proof.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Block 5: Жёлтый блок «ДЕМО-РЕЖИМ» */}
          <section className="rounded-xl border border-amber-300 bg-amber-50 p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="inline-block rounded bg-amber-400 px-2 py-0.5 text-[10px] font-bold tracking-wide text-slate-950">
                  ДЕМО-РЕЖИМ
                </span>
                <p className="mt-2 text-xs font-medium leading-relaxed text-amber-950 sm:text-sm">
                  Вы смотрите демо-витрину: рассылки локальные, сообщения живут только в «Демо-мессенджере» и не отправляются в реальные каналы связи.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Sticky Footer with Blue Primary CTA */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:px-7">
          <span className="text-xs text-slate-500">
            Нажмите Esc или кликните вне окна, чтобы закрыть
          </span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-blue-700 whitespace-nowrap"
          >
            <span>Понятно, вернуться в демо</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
