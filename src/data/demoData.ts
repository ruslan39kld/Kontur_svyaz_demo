import {
  AlertTemplate,
  AppState,
  DeliveryStatus,
  EmployeeStatus,
  Group,
  MessengerMessage,
  ScheduleItem,
  SentAlert,
  SignalType,
} from '../types';

export const SIGNAL_META: Record<
  SignalType,
  {
    label: string;
    shortLabel: string;
    emoji: string;
    badgeBg: string;
    badgeText: string;
    badgeBorder: string;
    accentDot: string;
    ringClass: string;
  }
> = {
  red: {
    label: 'Красная тревога',
    shortLabel: 'Красная',
    emoji: '🔴',
    badgeBg: 'bg-red-50',
    badgeText: 'text-red-700',
    badgeBorder: 'border-red-200',
    accentDot: 'bg-red-600',
    ringClass: 'ring-red-200',
  },
  yellow: {
    label: 'Жёлтая тревога',
    shortLabel: 'Жёлтая',
    emoji: '🟡',
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-800',
    badgeBorder: 'border-amber-200',
    accentDot: 'bg-amber-500',
    ringClass: 'ring-amber-200',
  },
  blue: {
    label: 'Информация',
    shortLabel: 'Информация',
    emoji: '🔵',
    badgeBg: 'bg-sky-50',
    badgeText: 'text-sky-700',
    badgeBorder: 'border-sky-200',
    accentDot: 'bg-sky-600',
    ringClass: 'ring-sky-200',
  },
  green: {
    label: 'Отбой',
    shortLabel: 'Отбой',
    emoji: '✅',
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-700',
    badgeBorder: 'border-emerald-200',
    accentDot: 'bg-emerald-600',
    ringClass: 'ring-emerald-200',
  },
};

export const EMPLOYEE_STATUS_META: Record<
  EmployeeStatus,
  {
    label: string;
    excluded: boolean;
    textClass: string;
    bgClass: string;
    dotClass: string;
  }
> = {
  working: {
    label: 'На работе',
    excluded: false,
    textClass: 'text-emerald-700',
    bgClass: 'bg-emerald-50',
    dotClass: 'bg-emerald-500',
  },
  business_trip: {
    label: 'Командировка',
    excluded: false,
    textClass: 'text-sky-700',
    bgClass: 'bg-sky-50',
    dotClass: 'bg-sky-500',
  },
  vacation: {
    label: 'Отпуск',
    excluded: true,
    textClass: 'text-amber-800',
    bgClass: 'bg-amber-50',
    dotClass: 'bg-amber-500',
  },
  sick: {
    label: 'Больничный',
    excluded: true,
    textClass: 'text-rose-700',
    bgClass: 'bg-rose-50',
    dotClass: 'bg-rose-500',
  },
};

export function isExcludedStatus(status: EmployeeStatus): boolean {
  return status === 'vacation' || status === 'sick';
}

export function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatTimeWithSeconds(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatDateTime(timestamp: number): string {
  return `${formatDate(timestamp)} ${formatTime(timestamp)}`;
}

export function getDeliveryStatus(sentAt: number, now: number): DeliveryStatus {
  const elapsed = now - sentAt;
  if (elapsed >= 5000) return 'read';
  if (elapsed >= 2000) return 'delivered';
  return 'sent';
}

export function resolveVariables(
  templateText: string,
  location: string,
  timestamp: number
): string {
  return templateText
    .replaceAll('{время}', formatTime(timestamp))
    .replaceAll('{дата}', formatDate(timestamp))
    .replaceAll('{место}', location.trim() || 'Главный корпус');
}

export const INITIAL_GROUPS: Group[] = [
  {
    id: 'grp-prod',
    name: 'Производственный цех №1',
    description: 'Сменные инженеры, операторы линий и мастера участков',
    location: 'Производственный корпус №1',
    employees: [
      { id: 'emp-1', name: 'Соколов Алексей Петрович', initials: 'АС', position: 'Начальник смены', phone: '+7 (900) 112-40-01', status: 'working' },
      { id: 'emp-2', name: 'Морозова Елена Викторовна', initials: 'ЕМ', position: 'Инженер по охране труда', phone: '+7 (900) 112-40-02', status: 'working' },
      { id: 'emp-3', name: 'Волков Дмитрий Сергеевич', initials: 'ДВ', position: 'Старший оператор ЧПУ', phone: '+7 (900) 112-40-03', status: 'working' },
      { id: 'emp-4', name: 'Козлов Игорь Андреевич', initials: 'ИК', position: 'Мастер участка сборки', phone: '+7 (900) 112-40-04', status: 'working' },
      { id: 'emp-5', name: 'Новикова Татьяна Олеговна', initials: 'ТН', position: 'Технолог линии', phone: '+7 (900) 112-40-05', status: 'working' },
      { id: 'emp-6', name: 'Лебедев Артём Николаевич', initials: 'АЛ', position: 'Инженер-наладчик', phone: '+7 (900) 112-40-06', status: 'business_trip' },
      { id: 'emp-7', name: 'Смирнов Павел Юрьевич', initials: 'ПС', position: 'Оператор линии №2', phone: '+7 (900) 112-40-07', status: 'vacation' },
      { id: 'emp-8', name: 'Фёдорова Ольга Михайловна', initials: 'ОФ', position: 'Контролёр ОТК', phone: '+7 (900) 112-40-08', status: 'sick' },
    ],
  },
  {
    id: 'grp-office',
    name: 'Офис и администрация',
    description: 'Руководители подразделений, HR, бухгалтерия и ИТ-поддержка',
    location: 'Бизнес-центр, корпус А (этажи 3–5)',
    employees: [
      { id: 'emp-9', name: 'Орлов Максим Владимирович', initials: 'МО', position: 'Операционный директор', phone: '+7 (900) 204-11-01', status: 'working' },
      { id: 'emp-10', name: 'Кузнецова Анна Дмитриевна', initials: 'АК', position: 'HR-директор', phone: '+7 (900) 204-11-02', status: 'working' },
      { id: 'emp-11', name: 'Павлов Сергей Иванович', initials: 'СП', position: 'Руководитель ИТ-отдела', phone: '+7 (900) 204-11-03', status: 'working' },
      { id: 'emp-12', name: 'Васильева Мария Александровна', initials: 'МВ', position: 'Главный бухгалтер', phone: '+7 (900) 204-11-04', status: 'working' },
      { id: 'emp-13', name: 'Попов Андрей Евгеньевич', initials: 'АП', position: 'Юрисконсульт', phone: '+7 (900) 204-11-05', status: 'working' },
      { id: 'emp-14', name: 'Зайцева Екатерина Павловна', initials: 'ЕЗ', position: 'Офис-менеджер', phone: '+7 (900) 204-11-06', status: 'working' },
      { id: 'emp-15', name: 'Семёнов Роман Валерьевич', initials: 'РС', position: 'Системный администратор', phone: '+7 (900) 204-11-07', status: 'business_trip' },
      { id: 'emp-16', name: 'Голубева Наталья Сергеевна', initials: 'НГ', position: 'Финансовый аналитик', phone: '+7 (900) 204-11-08', status: 'vacation' },
    ],
  },
  {
    id: 'grp-security',
    name: 'Служба безопасности и ЧС',
    description: 'Дежурные диспетчеры, инспекторы ПБ и группа быстрого реагирования',
    location: 'КПП-1 и центральный пост охраны',
    employees: [
      { id: 'emp-17', name: 'Громов Виктор Алексеевич', initials: 'ВГ', position: 'Начальник службы безопасности', phone: '+7 (900) 309-99-01', status: 'working' },
      { id: 'emp-18', name: 'Егоров Николай Петрович', initials: 'НЕ', position: 'Старший дежурный диспетчер', phone: '+7 (900) 309-99-02', status: 'working' },
      { id: 'emp-19', name: 'Степанов Кирилл Олегович', initials: 'КС', position: 'Инспектор пожарной безопасности', phone: '+7 (900) 309-99-03', status: 'working' },
      { id: 'emp-20', name: 'Николаев Денис Романович', initials: 'ДН', position: 'Сотрудник ГБР', phone: '+7 (900) 309-99-04', status: 'working' },
      { id: 'emp-21', name: 'Макаров Евгений Иванович', initials: 'ЕМ', position: 'Оператор видеонаблюдения', phone: '+7 (900) 309-99-05', status: 'working' },
      { id: 'emp-22', name: 'Захаров Олег Васильевич', initials: 'ОЗ', position: 'Инженер систем СКУД', phone: '+7 (900) 309-99-06', status: 'sick' },
      { id: 'emp-23', name: 'Борисов Станислав Игоревич', initials: 'СБ', position: 'Дежурный смены КПП-2', phone: '+7 (900) 309-99-07', status: 'working' },
    ],
  },
  {
    id: 'grp-logistics',
    name: 'Логистика и склад',
    description: 'Кладовщики, диспетчеры автопарка и координаторы отгрузок',
    location: 'Логистический терминал «Север»',
    employees: [
      { id: 'emp-24', name: 'Титов Александр Геннадьевич', initials: 'АТ', position: 'Руководитель складского комплекса', phone: '+7 (900) 418-77-01', status: 'working' },
      { id: 'emp-25', name: 'Белова Светлана Николаевна', initials: 'СБ', position: 'Диспетчер отгрузок', phone: '+7 (900) 418-77-02', status: 'working' },
      { id: 'emp-26', name: 'Комаров Илья Сергеевич', initials: 'ИК', position: 'Старший кладовщик', phone: '+7 (900) 418-77-03', status: 'working' },
      { id: 'emp-27', name: 'Крылов Вадим Андреевич', initials: 'ВК', position: 'Водитель-экспедитор', phone: '+7 (900) 418-77-04', status: 'business_trip' },
      { id: 'emp-28', name: 'Мельникова Ирина Юрьевна', initials: 'ИМ', position: 'Координатор поставок', phone: '+7 (900) 418-77-05', status: 'working' },
      { id: 'emp-29', name: 'Тарасов Михаил Дмитриевич', initials: 'МТ', position: 'Оператор погрузчика', phone: '+7 (900) 418-77-06', status: 'working' },
      { id: 'emp-30', name: 'Фролов Антон Павлович', initials: 'АФ', position: 'Специалист приёмки', phone: '+7 (900) 418-77-07', status: 'vacation' },
      { id: 'emp-31', name: 'Давыдова Ксения Олеговна', initials: 'КД', position: 'Учётчик склада', phone: '+7 (900) 418-77-08', status: 'working' },
      { id: 'emp-32', name: 'Соловьёв Григорий Борисович', initials: 'ГС', position: 'Механик автопарка', phone: '+7 (900) 418-77-09', status: 'sick' },
    ],
  },
];

export const INITIAL_TEMPLATES: AlertTemplate[] = [
  {
    id: 'tpl-fire',
    title: 'Пожарная тревога',
    signalType: 'red',
    iconName: 'flame',
    text: 'ВНИМАНИЕ! Пожарная тревога ({дата} в {время}). Объект: {место}. Немедленно покиньте помещение через ближайший эвакуационный выход, не пользуйтесь лифтами. Сбор на точке №1.',
    defaultButtons: ['Эвакуирован в безопасную зону', 'Нужна помощь'],
    defaultLocation: 'Производственный корпус №1',
    usedCount: 14,
    avgResponseSec: 28,
    effectivenessPct: 98,
  },
  {
    id: 'tpl-bomb',
    title: 'Угроза взрыва / подозрительный предмет',
    signalType: 'red',
    iconName: 'alert-octagon',
    text: 'ЭКСТРЕННО! Зафиксировано сообщение об угрозе ({дата}, {время}). Локация: {место}. Не прикасайтесь к посторонним предметам, отключите радиосвязь в зоне риска и срочно эвакуируйтесь за периметр.',
    defaultButtons: ['Покинул территорию', 'Требуется помощь службы ЧС'],
    defaultLocation: 'КПП-1 и центральный вход',
    usedCount: 3,
    avgResponseSec: 24,
    effectivenessPct: 99,
  },
  {
    id: 'tpl-evac',
    title: 'Экстренная эвакуация здания',
    signalType: 'red',
    iconName: 'door-open',
    text: 'Объявлена полная эвакуация ({дата}, {время}) по адресу: {место}. Сохраняйте спокойствие, следуйте указаниям ответственных по этажам и отметьтесь после выхода на сборном пункте.',
    defaultButtons: ['На пункте сбора', 'В процессе выхода', 'Нужна помощь'],
    defaultLocation: 'Бизнес-центр, корпус А',
    usedCount: 9,
    avgResponseSec: 35,
    effectivenessPct: 96,
  },
  {
    id: 'tpl-power',
    title: 'Техническая авария и отключение питания',
    signalType: 'yellow',
    iconName: 'zap-off',
    text: 'Предупреждение ({дата}, {время}): зафиксирован сбой электроснабжения на участке «{место}». Включено резервное питание. Сохраните рабочие данные и переведите оборудование в безопасный режим.',
    defaultButtons: ['Оборудование переведено в резерв', 'Есть сбои на участке'],
    defaultLocation: 'Производственный корпус №1',
    usedCount: 18,
    avgResponseSec: 52,
    effectivenessPct: 94,
  },
  {
    id: 'tpl-weather',
    title: 'Штормовое предупреждение',
    signalType: 'yellow',
    iconName: 'cloud-lightning',
    text: 'Внимание ({дата}, {время}): поступило штормовое предупреждение по району «{место}» (порывы ветра до 25 м/с). Работы на открытых площадках приостанавливаются, погрузочные ворота закрыть.',
    defaultButtons: ['Принял к сведению', 'Работы приостановлены'],
    defaultLocation: 'Логистический терминал «Север»',
    usedCount: 11,
    avgResponseSec: 64,
    effectivenessPct: 92,
  },
  {
    id: 'tpl-allclear',
    title: 'Отбой тревоги',
    signalType: 'green',
    iconName: 'shield-check',
    text: 'ОТБОЙ ТРЕВОГИ ({дата} в {время}). Ситуация на объекте «{место}» полностью нормализована службой безопасности. Разрешается вернуться на рабочие места в штатном режиме.',
    defaultButtons: ['Принято, возвращаюсь на рабочее место', 'Задерживаюсь'],
    defaultLocation: 'Все корпуса предприятия',
    usedCount: 22,
    avgResponseSec: 41,
    effectivenessPct: 97,
  },
  {
    id: 'tpl-meeting',
    title: 'Внеплановое совещание',
    signalType: 'blue',
    iconName: 'users',
    text: 'Оперативное собрание ({дата}, {время}). Место проведения: {место}. Просьба подтвердить участие в течение 10 минут — обсудим корректировку графика смен и поставок.',
    defaultButtons: ['Буду лично', 'Подключусь онлайн', 'Не смогу присутствовать'],
    defaultLocation: 'Конференц-зал №2, корпус А',
    usedCount: 37,
    avgResponseSec: 78,
    effectivenessPct: 91,
  },
  {
    id: 'tpl-regulations',
    title: 'Инструкции и регламенты ТБ',
    signalType: 'blue',
    iconName: 'file-text',
    text: 'Обновление корпоративного регламента от {дата} ({время}). Участок действия: {место}. Ознакомьтесь с новой инструкцией по допуску подрядчиков и подтвердите прочтение.',
    defaultButtons: ['Ознакомлен с регламентом', 'Есть вопросы'],
    defaultLocation: 'Все подразделения',
    usedCount: 29,
    avgResponseSec: 115,
    effectivenessPct: 89,
  },
  {
    id: 'tpl-arrival',
    title: 'Отчёт о прибытии на рабочее место',
    signalType: 'blue',
    iconName: 'clock',
    text: 'Доброе утро! Ежедневная перекличка ({дата}, {время}). Объект: {место}. Пожалуйста, подтвердите ваше прибытие на рабочее место нажатием кнопки ниже.',
    defaultButtons: ['На рабочем месте', 'Отсутствую'],
    defaultLocation: 'Производственный корпус №1',
    usedCount: 146,
    avgResponseSec: 46,
    effectivenessPct: 96,
  },
];

function createInitialState(): AppState {
  const now = Date.now();
  const min = 60 * 1000;
  const hour = 60 * min;

  const prodGroup = INITIAL_GROUPS[0];
  const officeGroup = INITIAL_GROUPS[1];
  const secGroup = INITIAL_GROUPS[2];
  const logGroup = INITIAL_GROUPS[3];

  const splitGroup = (group: Group) => {
    const recipients = group.employees
      .filter((e) => !isExcludedStatus(e.status))
      .map((e) => ({ id: e.id, name: e.name, position: e.position, status: e.status }));
    const excluded = group.employees
      .filter((e) => isExcludedStatus(e.status))
      .map((e) => ({
        employeeId: e.id,
        employeeName: e.name,
        employeePosition: e.position,
        reason: e.status as 'vacation' | 'sick',
      }));
    return { recipients, excluded };
  };

  const prodSplit = splitGroup(prodGroup);
  const officeSplit = splitGroup(officeGroup);
  const secSplit = splitGroup(secGroup);
  const logSplit = splitGroup(logGroup);

  const alert1Time = now - 14 * min; // Most recent active alert
  const alert2Time = now - 2 * hour;
  const alert3Time = now - 5 * hour;
  const alert4Time = now - 24 * hour;
  const alert5Time = now - 27 * hour;
  const alert6Time = now - 49 * hour;

  const initialAlerts: SentAlert[] = [
    {
      id: 'alert-demo-1',
      templateId: 'tpl-power',
      title: 'Техническая авария и отключение питания',
      signalType: 'yellow',
      groupId: prodGroup.id,
      groupName: prodGroup.name,
      rawText: INITIAL_TEMPLATES[3].text,
      resolvedText: resolveVariables(INITIAL_TEMPLATES[3].text, prodGroup.location, alert1Time),
      location: prodGroup.location,
      buttons: ['Оборудование переведено в резерв', 'Есть сбои на участке'],
      sentAt: alert1Time,
      totalInGroup: prodGroup.employees.length,
      recipients: prodSplit.recipients,
      excluded: prodSplit.excluded,
      responses: [
        {
          id: 'resp-101',
          employeeId: prodSplit.recipients[0].id,
          employeeName: prodSplit.recipients[0].name,
          employeePosition: prodSplit.recipients[0].position,
          buttonLabel: 'Оборудование переведено в резерв',
          respondedAt: alert1Time + 35 * 1000,
        },
        {
          id: 'resp-102',
          employeeId: prodSplit.recipients[1].id,
          employeeName: prodSplit.recipients[1].name,
          employeePosition: prodSplit.recipients[1].position,
          buttonLabel: 'Оборудование переведено в резерв',
          respondedAt: alert1Time + 58 * 1000,
        },
        {
          id: 'resp-103',
          employeeId: prodSplit.recipients[2].id,
          employeeName: prodSplit.recipients[2].name,
          employeePosition: prodSplit.recipients[2].position,
          buttonLabel: 'Есть сбои на участке',
          respondedAt: alert1Time + 92 * 1000,
        },
        {
          id: 'resp-104',
          employeeId: prodSplit.recipients[3].id,
          employeeName: prodSplit.recipients[3].name,
          employeePosition: prodSplit.recipients[3].position,
          buttonLabel: 'Оборудование переведено в резерв',
          respondedAt: alert1Time + 115 * 1000,
        },
      ],
      isActive: true,
      source: 'manual',
    },
    {
      id: 'alert-demo-2',
      templateId: 'tpl-meeting',
      title: 'Внеплановое совещание',
      signalType: 'blue',
      groupId: officeGroup.id,
      groupName: officeGroup.name,
      rawText: INITIAL_TEMPLATES[6].text,
      resolvedText: resolveVariables(INITIAL_TEMPLATES[6].text, 'Конференц-зал №2, корпус А', alert2Time),
      location: 'Конференц-зал №2, корпус А',
      buttons: ['Буду лично', 'Подключусь онлайн', 'Не смогу присутствовать'],
      sentAt: alert2Time,
      totalInGroup: officeGroup.employees.length,
      recipients: officeSplit.recipients,
      excluded: officeSplit.excluded,
      responses: officeSplit.recipients.slice(0, 6).map((r, i) => ({
        id: `resp-20${i}`,
        employeeId: r.id,
        employeeName: r.name,
        employeePosition: r.position,
        buttonLabel: i < 4 ? 'Буду лично' : 'Подключусь онлайн',
        respondedAt: alert2Time + (40 + i * 25) * 1000,
      })),
      isActive: true,
      source: 'manual',
    },
    {
      id: 'alert-demo-3',
      templateId: 'tpl-arrival',
      title: 'Отчёт о прибытии на рабочее место',
      signalType: 'blue',
      groupId: prodGroup.id,
      groupName: prodGroup.name,
      rawText: INITIAL_TEMPLATES[8].text,
      resolvedText: resolveVariables(INITIAL_TEMPLATES[8].text, prodGroup.location, alert3Time),
      location: prodGroup.location,
      buttons: ['На рабочем месте', 'Отсутствую'],
      sentAt: alert3Time,
      totalInGroup: prodGroup.employees.length,
      recipients: prodSplit.recipients,
      excluded: prodSplit.excluded,
      responses: prodSplit.recipients.slice(0, 5).map((r, i) => ({
        id: `resp-30${i}`,
        employeeId: r.id,
        employeeName: r.name,
        employeePosition: r.position,
        buttonLabel: i === 4 ? 'Отсутствую' : 'На рабочем месте',
        respondedAt: alert3Time + (22 + i * 18) * 1000,
      })),
      isActive: false,
      source: 'schedule',
    },
    {
      id: 'alert-demo-4',
      templateId: 'tpl-allclear',
      title: 'Отбой тревоги',
      signalType: 'green',
      groupId: secGroup.id,
      groupName: secGroup.name,
      rawText: INITIAL_TEMPLATES[5].text,
      resolvedText: resolveVariables(INITIAL_TEMPLATES[5].text, secGroup.location, alert4Time),
      location: secGroup.location,
      buttons: ['Принято, возвращаюсь на рабочее место', 'Задерживаюсь'],
      sentAt: alert4Time,
      totalInGroup: secGroup.employees.length,
      recipients: secSplit.recipients,
      excluded: secSplit.excluded,
      responses: secSplit.recipients.map((r, i) => ({
        id: `resp-40${i}`,
        employeeId: r.id,
        employeeName: r.name,
        employeePosition: r.position,
        buttonLabel: 'Принято, возвращаюсь на рабочее место',
        respondedAt: alert4Time + (15 + i * 12) * 1000,
      })),
      isActive: false,
      source: 'manual',
    },
    {
      id: 'alert-demo-5',
      templateId: 'tpl-fire',
      title: 'Пожарная тревога (учебная тренировка)',
      signalType: 'red',
      groupId: secGroup.id,
      groupName: secGroup.name,
      rawText: INITIAL_TEMPLATES[0].text,
      resolvedText: resolveVariables(INITIAL_TEMPLATES[0].text, secGroup.location, alert5Time),
      location: secGroup.location,
      buttons: ['Эвакуирован в безопасную зону', 'Нужна помощь'],
      sentAt: alert5Time,
      totalInGroup: secGroup.employees.length,
      recipients: secSplit.recipients,
      excluded: secSplit.excluded,
      responses: secSplit.recipients.map((r, i) => ({
        id: `resp-50${i}`,
        employeeId: r.id,
        employeeName: r.name,
        employeePosition: r.position,
        buttonLabel: 'Эвакуирован в безопасную зону',
        respondedAt: alert5Time + (18 + i * 9) * 1000,
      })),
      isActive: false,
      source: 'manual',
    },
    {
      id: 'alert-demo-6',
      templateId: 'tpl-weather',
      title: 'Штормовое предупреждение',
      signalType: 'yellow',
      groupId: logGroup.id,
      groupName: logGroup.name,
      rawText: INITIAL_TEMPLATES[4].text,
      resolvedText: resolveVariables(INITIAL_TEMPLATES[4].text, logGroup.location, alert6Time),
      location: logGroup.location,
      buttons: ['Принял к сведению', 'Работы приостановлены'],
      sentAt: alert6Time,
      totalInGroup: logGroup.employees.length,
      recipients: logSplit.recipients,
      excluded: logSplit.excluded,
      responses: logSplit.recipients.slice(0, 6).map((r, i) => ({
        id: `resp-60${i}`,
        employeeId: r.id,
        employeeName: r.name,
        employeePosition: r.position,
        buttonLabel: i % 2 === 0 ? 'Работы приостановлены' : 'Принял к сведению',
        respondedAt: alert6Time + (30 + i * 20) * 1000,
      })),
      isActive: false,
      source: 'manual',
    },
  ];

  const initialMessages: MessengerMessage[] = [
    {
      id: 'msg-init-2',
      kind: 'alert',
      sentAt: alert2Time,
      alertId: 'alert-demo-2',
    },
    {
      id: 'msg-init-1',
      kind: 'alert',
      sentAt: alert1Time,
      alertId: 'alert-demo-1',
    },
  ];

  const initialSchedules: ScheduleItem[] = [
    {
      id: 'sched-arrival',
      title: 'Оповещение о прибытии на рабочее место',
      templateId: 'tpl-arrival',
      groupId: 'grp-prod',
      type: 'recurring',
      scheduleLabel: 'Пн–Пт 07:30',
      time: '07:30',
      enabled: true,
      lastRunAt: alert3Time,
      isArrivalScenario: true,
    },
    {
      id: 'sched-safety',
      title: 'Еженедельная проверка инструктажа по ТБ',
      templateId: 'tpl-regulations',
      groupId: 'grp-logistics',
      type: 'recurring',
      scheduleLabel: 'Каждый Пн 09:00',
      time: '09:00',
      enabled: true,
      lastRunAt: now - 72 * hour,
    },
    {
      id: 'sched-drill',
      title: 'Плановая учебная эвакуация (квартальная)',
      templateId: 'tpl-evac',
      groupId: 'grp-office',
      type: 'once',
      scheduleLabel: 'Разово · 15.12.2026 11:00',
      time: '11:00',
      enabled: false,
    },
  ];

  return {
    groups: INITIAL_GROUPS,
    templates: INITIAL_TEMPLATES,
    alerts: initialAlerts,
    messages: initialMessages,
    schedules: initialSchedules,
    unreadMessengerCount: 0,
  };
}

export const STORAGE_KEY = 'alert_center_demo_state_v1';

export function loadAppState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (
      Array.isArray(parsed.groups) &&
      Array.isArray(parsed.templates) &&
      Array.isArray(parsed.alerts) &&
      Array.isArray(parsed.messages) &&
      Array.isArray(parsed.schedules)
    ) {
      return {
        groups: parsed.groups,
        templates: parsed.templates,
        alerts: parsed.alerts,
        messages: parsed.messages,
        schedules: parsed.schedules,
        unreadMessengerCount: typeof parsed.unreadMessengerCount === 'number' ? parsed.unreadMessengerCount : 0,
      };
    }
    return createInitialState();
  } catch {
    return createInitialState();
  }
}

export function resetAppState(): AppState {
  const fresh = createInitialState();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  } catch {
    // ignore storage quota issues
  }
  return fresh;
}
