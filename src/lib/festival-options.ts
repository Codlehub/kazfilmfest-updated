// src/lib/festival-options.ts
// Списки для формы фестиваля: общие для браузера и сервера

export const FESTIVAL_TYPES = [
  { value: 'NATIONAL',      label: 'Национальный' },
  { value: 'INTERNATIONAL', label: 'Международный' },
  { value: 'YOUTH',         label: 'Молодёжный' },
  { value: 'ECOLOGICAL',    label: 'Экологический' },
  { value: 'URBAN',         label: 'Городской' },
  { value: 'ONLINE',        label: 'Онлайн' },
] as const

export const GENRES = [
  'Авторское', 'Документальное', 'Анимация', 'Короткометражное', 'Экология',
  'Молодёжное', 'Исторический', 'Игровое', 'Экспериментальное',
]

// Координаты нужны карте фестивалей
export const CITY_COORDS: Record<string, [number, number]> = {
  'Алматы':           [43.238, 76.945],
  'Астана':           [51.18, 71.45],
  'Шымкент':          [42.317, 69.590],
  'Атырау':           [47.112, 51.921],
  'Актау':            [43.65, 51.17],
  'Актобе':           [50.28, 57.21],
  'Павлодар':         [52.29, 76.97],
  'Семей':            [50.41, 80.26],
  'Усть-Каменогорск': [49.97, 82.62],
  'Караганда':        [49.80, 73.10],
}

export const SCHEDULE_TYPES = [
  { value: 'screening',    label: 'Показ' },
  { value: 'ceremony',     label: 'Церемония' },
  { value: 'masterclass',  label: 'Мастер-класс' },
  { value: 'pitching',     label: 'Питчинг' },
  { value: 'discussion',   label: 'Дискуссия' },
  { value: 'networking',   label: 'Нетворкинг' },
  { value: 'organization', label: 'Организация' },
] as const
