import { AlertTriangle, RotateCcw, ShieldCheck, X } from 'lucide-react';

interface DemoInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onResetDemoData: () => void;
}

export function DemoInfoModal({
  isOpen,
  onClose,
  onResetDemoData,
}: DemoInfoModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-orange-600 shrink-0">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <span className="inline-block rounded bg-orange-500 px-2 py-0.5 text-[10px] font-bold tracking-wide text-white">
                ДЕМО-РЕЖИМ
              </span>
              <h2
                id="demo-modal-title"
                className="mt-1 text-lg font-bold text-slate-900"
              >
                Это интерактивная витрина системы
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
          <p>
            <strong className="text-slate-900">«Контур Связи — ДЕМО»</strong> — это демонстрационный прототип корпоративной платформы оповещения для показа заказчику.
          </p>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs text-slate-700">
            <p className="flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Никаких реальных отправок:</strong> приложение работает полностью локально в браузере без подключения к Telegram, SMS-шлюзам, корпоративным серверам и внешним API.
              </span>
            </p>
            <p className="flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
              <span>
                <strong>Живая имитация мессенджера:</strong> все оповещения поступают в раздел «Демо-мессенджер», проходят статусы «Отправлено → Доставлено → Прочитано», а нажатие кнопок-ответов мгновенно пересчитывает статистику на Дашборде и в Истории.
              </span>
            </p>
            <p className="flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                <strong>Сохранение в localStorage:</strong> созданные оповещения, ответы и изменения статусов сотрудников сохраняются при перезагрузке страницы.
              </span>
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => {
              onResetDemoData();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Сбросить демо-данные
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-900 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
          >
            Понятно, продолжить показ
          </button>
        </div>
      </div>
    </div>
  );
}
