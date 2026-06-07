'use client'
import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { Trophy, X, Play, Clock } from 'lucide-react'
import { ShareButtons } from '@/components/ui/ShareButtons'
import { useLang } from '@/lib/i18n'
import { createPortal } from 'react-dom'

type LocalizedString = { ru: string; en: string; kz: string }

const ARCHIVE = [
  {
    id: '1', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2024,
    winner: 'Бауыржан Шакенов',
    film:     { ru: 'Степь зовёт',           en: 'The Steppe Calls',         kz: 'Дала шақырады' },
    director: 'Бауыржан Шакенов',
    category: { ru: 'Гран-при',              en: 'Grand Prix',               kz: 'Гран-при' },
    country:  { ru: 'Казахстан',             en: 'Kazakhstan',               kz: 'Қазақстан' },
    genre:    { ru: 'Драма',                 en: 'Drama',                    kz: 'Драма' },
    duration: '112',
    description: {
      ru: 'История о казахском пастухе, который борется за сохранение традиционного уклада жизни перед лицом стремительной урбанизации. Фильм исследует конфликт между корнями и прогрессом через призму одной семьи в бескрайних степях Центрального Казахстана.',
      en: 'A story about a Kazakh shepherd fighting to preserve traditional ways of life in the face of rapid urbanization. The film explores the conflict between roots and progress through the lens of one family in the vast steppes of Central Kazakhstan.',
      kz: 'Жылдам урбанизация алдында дәстүрлі өмір салтын сақтауға тырысатын қазақ малшысы туралы әңгіме. Фильм Орталық Қазақстанның ұлан-байтақ далаларындағы бір отбасы арқылы тамыр мен прогресс арасындағы қақтығысты зерттейді.',
    },
    trailerYoutubeId: 'of7dFk5Uc-w',
  },
  {
    id: '2', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2024,
    winner: 'Асель Нуркенова',
    film:     { ru: 'Балхаш',                en: 'Balkhash',                 kz: 'Балқаш' },
    director: 'Асель Нуркенова',
    category: { ru: 'Лучший документальный', en: 'Best Documentary',         kz: 'Үздік деректі фильм' },
    country:  { ru: 'Казахстан',             en: 'Kazakhstan',               kz: 'Қазақстан' },
    genre:    { ru: 'Документальный',        en: 'Documentary',              kz: 'Деректі' },
    duration: '87',
    description: {
      ru: 'Документальная поэма об исчезающем озере Балхаш. Автор следует за рыбаками, учёными и жителями прибрежных сёл, чьи судьбы неразрывно связаны с водой.',
      en: 'A documentary poem about the disappearing Lake Balkhash. The filmmaker follows fishermen, scientists, and villagers whose lives are inseparably tied to the water.',
      kz: 'Жоғалып бара жатқан Балқаш көлі туралы деректі поэма. Автор суға тағдырлары тығыз байланысты балықшыларды, ғалымдарды және жағалау ауылдарының тұрғындарын ізбасарлайды.',
    },
    trailerYoutubeId: '',
  },
  {
    id: '3', festival: 'Astana IFF', festivalId: 'astana-iff', year: 2024,
    winner: 'Zhang Wei',
    film:     { ru: 'Хроники Шёлкового пути', en: 'The Silk Road Chronicles', kz: 'Жібек жолының жылнамалары' },
    director: 'Zhang Wei',
    category: { ru: 'Лучший копродукционный', en: 'Best Co-production',      kz: 'Үздік копродукция' },
    country:  { ru: 'Китай/Казахстан',        en: 'China/Kazakhstan',         kz: 'Қытай/Қазақстан' },
    genre:    { ru: 'Исторический',           en: 'Historical',               kz: 'Тарихи' },
    duration: '134',
    description: {
      ru: 'Эпическое путешествие по Великому шёлковому пути глазами торговца XII века. Совместное китайско-казахстанское производство воссоздаёт атмосферу средневековых городов.',
      en: 'An epic journey along the Great Silk Road through the eyes of a 12th-century merchant. This Chinese-Kazakhstani co-production recreates the atmosphere of medieval cities.',
      kz: 'XII ғасыр саудагерінің көзімен Ұлы Жібек жолы бойымен эпикалық саяхат. Қытай-қазақстандық бірлескен өндіріс ортағасырлық қалалардың атмосферасын қайта жаңғыртады.',
    },
    trailerYoutubeId: '',
  },
  {
    id: '4', festival: 'Astana Eco Film', festivalId: 'astana-eco-film', year: 2024,
    winner: 'Асель Нуркенова',
    film:     { ru: 'Балхаш',               en: 'Balkhash',                  kz: 'Балқаш' },
    director: 'Асель Нуркенова',
    category: { ru: 'Гран-при',             en: 'Grand Prix',                kz: 'Гран-при' },
    country:  { ru: 'Казахстан',            en: 'Kazakhstan',                kz: 'Қазақстан' },
    genre:    { ru: 'Документальный',       en: 'Documentary',               kz: 'Деректі' },
    duration: '87',
    description: {
      ru: 'Документальная поэма об исчезающем озере Балхаш. Автор следует за рыбаками, учёными и жителями прибрежных сёл, чьи судьбы неразрывно связаны с водой.',
      en: 'A documentary poem about the disappearing Lake Balkhash. The filmmaker follows fishermen, scientists, and villagers whose lives are inseparably tied to the water.',
      kz: 'Жоғалып бара жатқан Балқаш көлі туралы деректі поэма. Автор суға тағдырлары тығыз байланысты балықшыларды, ғалымдарды және жағалау ауылдарының тұрғындарын ізбасарлайды.',
    },
    trailerYoutubeId: '',
  },
  {
    id: '5', festival: 'Turan Film Festival', festivalId: 'turan-film-festival', year: 2024,
    winner: 'Бауыржан Шакенов',
    film:     { ru: 'Степь зовёт',               en: 'The Steppe Calls',          kz: 'Дала шақырады' },
    director: 'Бауыржан Шакенов',
    category: { ru: 'Гран-при Тюркского мира',   en: 'Grand Prix of the Turkic World', kz: 'Түркі әлемінің Гран-прийі' },
    country:  { ru: 'Казахстан',                 en: 'Kazakhstan',                kz: 'Қазақстан' },
    genre:    { ru: 'Драма',                     en: 'Drama',                     kz: 'Драма' },
    duration: '112',
    description: {
      ru: 'История о казахском пастухе, который борется за сохранение традиционного уклада жизни перед лицом стремительной урбанизации.',
      en: 'A story about a Kazakh shepherd fighting to preserve traditional ways of life in the face of rapid urbanization.',
      kz: 'Жылдам урбанизация алдында дәстүрлі өмір салтын сақтауға тырысатын қазақ малшысы туралы әңгіме.',
    },
    trailerYoutubeId: '',
  },
  {
    id: '6', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2023,
    winner: 'Yermek Tursunov',
    film:     { ru: 'Сын кочевника',         en: 'Son of the Nomad',          kz: 'Көшпелінің ұлы' },
    director: 'Yermek Tursunov',
    category: { ru: 'Гран-при',              en: 'Grand Prix',                kz: 'Гран-при' },
    country:  { ru: 'Казахстан/Франция',     en: 'Kazakhstan/France',         kz: 'Қазақстан/Франция' },
    genre:    { ru: 'Драма',                 en: 'Drama',                     kz: 'Драма' },
    duration: '119',
    description: {
      ru: 'Глубоко личная история молодого казаха, выросшего во Франции и вернувшегося на родину предков. Фильм исследует тему идентичности и поиска себя между двумя мирами.',
      en: 'A deeply personal story of a young Kazakh who grew up in France and returned to his ancestral homeland. The film explores identity and the search for self between two worlds.',
      kz: 'Францияда өскен және ата-бабасының жеріне оралған жас қазақтың жеке тарихы. Фильм екі әлем арасындағы сәйкестік пен өзін-өзі іздеу тақырыбын зерттейді.',
    },
    trailerYoutubeId: '',
  },
  {
    id: '7', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2023,
    winner: 'Адиль Ахметов',
    film:     { ru: 'Кочевник XXI',              en: 'Nomad XXI',                 kz: 'Көшпелі XXI' },
    director: 'Адиль Ахметов',
    category: { ru: 'Лучший казахский фильм',    en: 'Best Kazakh Film',          kz: 'Үздік қазақ фильмі' },
    country:  { ru: 'Казахстан',                 en: 'Kazakhstan',                kz: 'Қазақстан' },
    genre:    { ru: 'Драма',                     en: 'Drama',                     kz: 'Драма' },
    duration: '96',
    description: {
      ru: 'Современная притча о молодом программисте из Алматы, который бросает всё и уходит в степь. Параллельно разворачивается легенда о батыре, искавшем смысл бытия.',
      en: 'A modern parable about a young programmer from Almaty who abandons everything and goes to the steppe. Running parallel is a legend about a warrior who sought the meaning of existence.',
      kz: 'Бәрін тастап далаға кеткен жас Алматы бағдарламашысы туралы заманауи мысал. Бір мезгілде болмыстың мәнін іздеген батыр туралы аңыз өрбиді.',
    },
    trailerYoutubeId: '',
  },
  {
    id: '8', festival: 'Astana IFF', festivalId: 'astana-iff', year: 2023,
    winner: 'Сабира Тасова',
    film:     { ru: 'Прощай, Аральское море',  en: 'Farewell, Aral Sea',        kz: 'Қош бол, Арал теңізі' },
    director: 'Сабира Тасова',
    category: { ru: 'Лучший дебют',            en: 'Best Debut',                kz: 'Үздік дебют' },
    country:  { ru: 'Казахстан',               en: 'Kazakhstan',                kz: 'Қазақстан' },
    genre:    { ru: 'Документальный',          en: 'Documentary',               kz: 'Деректі' },
    duration: '73',
    description: {
      ru: 'Дебютная работа — пронзительный документальный фильм о людях, оставшихся жить у высохшего Аральского моря. Реквием по целому миру, которого больше нет.',
      en: 'A debut work — a poignant documentary about people who stayed to live near the dried-up Aral Sea. A requiem for an entire world that no longer exists.',
      kz: 'Дебюттік жұмыс — кеуіп кеткен Арал теңізі жанында қалып өмір сүрген адамдар туралы ауыр деректі фильм. Енді жоқ бүтін бір дүниеге арналған реквием.',
    },
    trailerYoutubeId: '',
  },
  {
    id: '9', festival: 'Astana Eco Film', festivalId: 'astana-eco-film', year: 2023,
    winner: 'Максат Алибеков',
    film:     { ru: 'Последние пастбища',      en: 'The Last Pastures',         kz: 'Соңғы жайылымдар' },
    director: 'Максат Алибеков',
    category: { ru: 'Гран-при',               en: 'Grand Prix',                kz: 'Гран-при' },
    country:  { ru: 'Казахстан',              en: 'Kazakhstan',                kz: 'Қазақстан' },
    genre:    { ru: 'Документальный',         en: 'Documentary',               kz: 'Деректі' },
    duration: '81',
    description: {
      ru: 'Документальное исследование последних кочевых пастбищ Казахстана и людей, сохраняющих вековые традиции скотоводства вопреки натиску современности.',
      en: 'A documentary exploration of Kazakhstan\'s last nomadic pastures and the people preserving centuries-old herding traditions despite the pressures of modernity.',
      kz: 'Қазақстанның соңғы көшпелі жайылымдарын және заманауи қысымға қарамастан ғасырлық мал шаруашылығы дәстүрлерін сақтаған адамдарды деректі зерттеу.',
    },
    trailerYoutubeId: '',
  },
  {
    id: '10', festival: 'Almaty Film Festival', festivalId: 'almaty-film-festival', year: 2023,
    winner: 'Дина Смаилова',
    film:     { ru: 'Огни Алматы',            en: 'Lights of Almaty',          kz: 'Алматы шамдары' },
    director: 'Дина Смаилова',
    category: { ru: 'Лучший дебют',           en: 'Best Debut',                kz: 'Үздік дебют' },
    country:  { ru: 'Казахстан',              en: 'Kazakhstan',                kz: 'Қазақстан' },
    genre:    { ru: 'Драма',                  en: 'Drama',                     kz: 'Драма' },
    duration: '88',
    description: {
      ru: 'Дебютная городская драма о трёх молодых людях, чьи пути пересекаются в ночном Алматы. Нуар-атмосфера мегаполиса и истории о мечтах, потерях и надежде.',
      en: 'A debut urban drama about three young people whose paths cross in nighttime Almaty. Noir atmosphere of the metropolis and stories of dreams, losses, and hope.',
      kz: 'Түнгі Алматыда жолдары қиылысқан үш жас адам туралы дебюттік қалалық драма. Мегаполистің нуар атмосферасы және арман, жоғалту мен үміт туралы әңгімелер.',
    },
    trailerYoutubeId: '',
  },
  {
    id: '11', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2022,
    winner: 'Рустем Абенов',
    film:     { ru: 'Алатау',                 en: 'Alatau',                    kz: 'Алатау' },
    director: 'Рустем Абенов',
    category: { ru: 'Гран-при',              en: 'Grand Prix',                kz: 'Гран-при' },
    country:  { ru: 'Казахстан',             en: 'Kazakhstan',                kz: 'Қазақстан' },
    genre:    { ru: 'Драма',                 en: 'Drama',                     kz: 'Драма' },
    duration: '107',
    description: {
      ru: 'Философская притча о горном проводнике, который ведёт группу альпинистов к вершине Алатау. Путешествие через горы становится метафорой пути человека через испытания.',
      en: 'A philosophical parable about a mountain guide leading a group of climbers to the summit of Alatau. The journey through the mountains becomes a metaphor for a person\'s path through trials.',
      kz: 'Альпинистер тобын Алатаудың шыңына апаратын тау нұсқаушысы туралы философиялық мысал. Таулар арқылы саяхат адамның сынақтар арқылы өтетін жолының метафорасына айналады.',
    },
    trailerYoutubeId: '',
  },
  {
    id: '12', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2022,
    winner: 'Назгуль Сарикова',
    film:     { ru: 'Женщины степей',         en: 'Women of the Steppes',      kz: 'Дала әйелдері' },
    director: 'Назгуль Сарикова',
    category: { ru: 'Лучшая режиссура',      en: 'Best Direction',            kz: 'Үздік режиссура' },
    country:  { ru: 'Казахстан',             en: 'Kazakhstan',                kz: 'Қазақстан' },
    genre:    { ru: 'Драма',                 en: 'Drama',                     kz: 'Драма' },
    duration: '98',
    description: {
      ru: 'Три поколения казахских женщин одной семьи — бабушка, мать и дочь — каждая в своё время сталкивается с одним и тем же выбором между долгом и свободой.',
      en: 'Three generations of Kazakh women from one family — grandmother, mother, and daughter — each in her own time faces the same choice between duty and freedom.',
      kz: 'Бір отбасының үш буын қазақ әйелі — әже, ана және қыз — әрқайсысы өз уақытында міндет пен бостандық арасындағы бірдей таңдауға тап болады.',
    },
    trailerYoutubeId: '',
  },
  {
    id: '13', festival: 'Astana IFF', festivalId: 'astana-iff', year: 2022,
    winner: 'Тимур Бекмамбетов',
    film:     { ru: 'Кочевник Digital',       en: 'Nomad Digital',             kz: 'Көшпелі Digital' },
    director: 'Тимур Бекмамбетов',
    category: { ru: 'Инновационный фильм',   en: 'Innovative Film',           kz: 'Инновациялық фильм' },
    country:  { ru: 'Казахстан/США',         en: 'Kazakhstan/USA',            kz: 'Қазақстан/АҚШ' },
    genre:    { ru: 'Экшн',                  en: 'Action',                    kz: 'Экшн' },
    duration: '115',
    description: {
      ru: 'Первый казахстанский screenlife-фильм, действие которого разворачивается на экранах устройств. Молодой хакер из Астаны расследует исчезновение отца через цифровые следы.',
      en: 'The first Kazakhstani screenlife film, told entirely through device screens. A young hacker from Astana investigates his father\'s disappearance through digital traces.',
      kz: 'Барлығы құрылғы экрандары арқылы айтылатын алғашқы қазақстандық screenlife-фильм. Астаналық жас хакер цифрлық іздер арқылы әкесінің жоғалуын зерттейді.',
    },
    trailerYoutubeId: '',
  },
  {
    id: '14', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2021,
    winner: 'Дарежан Омирбаев',
    film:     { ru: 'Шахматист',              en: 'The Chess Player',          kz: 'Шахматшы' },
    director: 'Дарежан Омирбаев',
    category: { ru: 'Гран-при',              en: 'Grand Prix',                kz: 'Гран-при' },
    country:  { ru: 'Казахстан',             en: 'Kazakhstan',                kz: 'Қазақстан' },
    genre:    { ru: 'Драма',                 en: 'Drama',                     kz: 'Драма' },
    duration: '92',
    description: {
      ru: 'Минималистичная драма мастера казахского кино. Профессор философии переживает личный кризис и находит спасение в шахматах — игре, где каждый ход имеет смысл.',
      en: 'A minimalist drama by a master of Kazakhstani cinema. A philosophy professor goes through a personal crisis and finds salvation in chess — a game where every move has meaning.',
      kz: 'Қазақ киносының шебері жасаған минималистік драма. Философия профессоры жеке дағдарысты бастан өткеріп, шахматта — әр жүрістің мәні бар ойында — құтқарылуын табады.',
    },
    trailerYoutubeId: '',
  },
  {
    id: '15', festival: 'Astana Eco Film', festivalId: 'astana-eco-film', year: 2021,
    winner: 'Алия Нурова',
    film:     { ru: 'Вода в пустыне',         en: 'Water in the Desert',       kz: 'Шөлдегі су' },
    director: 'Алия Нурова',
    category: { ru: 'Гран-при',              en: 'Grand Prix',                kz: 'Гран-при' },
    country:  { ru: 'Казахстан',             en: 'Kazakhstan',                kz: 'Қазақстан' },
    genre:    { ru: 'Документальный',        en: 'Documentary',               kz: 'Деректі' },
    duration: '68',
    description: {
      ru: 'Документальный фильм о проекте по восстановлению воды в опустыненных районах южного Казахстана и о людях, посвятивших жизнь борьбе с наступающей пустыней.',
      en: 'A documentary about a water restoration project in the desertified areas of southern Kazakhstan and the people who dedicated their lives to fighting the advancing desert.',
      kz: 'Оңтүстік Қазақстанның шөлге айналған аймақтарында суды қалпына келтіру жобасы және ілгерілеп келе жатқан шөлмен күреске өмірін арнаған адамдар туралы деректі фильм.',
    },
    trailerYoutubeId: '',
  },
]

type ArchiveEntry = typeof ARCHIVE[0]

const FEST_COLORS: Record<string, string> = {
  'eurasia-iff':          'bg-brand-50 border-brand-200 text-brand-700',
  'astana-iff':           'bg-indigo-50 border-indigo-200 text-indigo-700',
  'astana-eco-film':      'bg-emerald-50 border-emerald-200 text-emerald-700',
  'turan-film-festival':  'bg-amber-50 border-amber-200 text-amber-700',
  'almaty-film-festival': 'bg-violet-50 border-violet-200 text-violet-700',
}

function TrailerButton({ youtubeId }: { youtubeId: string }) {
  const { t } = useLang()
  if (!youtubeId) {
    return (
      <div className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[var(--subtle)] border border-[var(--border)] text-[var(--muted)]">
        <Play size={18} className="opacity-30" />
        <span className="text-sm">{t('archiveTrailerUnavailable')}</span>
      </div>
    )
  }
  return (
    <a
      href={`https://www.youtube.com/watch?v=${youtubeId}`}
      target="_blank"
      rel="noopener noreferrer"
      className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white font-medium transition-colors min-h-[44px]"
    >
      <img
        src={`https://img.youtube.com/vi/${youtubeId}/default.jpg`}
        alt=""
        className="w-8 h-6 object-cover rounded opacity-80"
        loading="lazy"
      />
      <Play size={18} />
      {t('archiveWatchTrailer')}
    </a>
  )
}

function FilmModal({ entry, onClose }: { entry: ArchiveEntry; onClose: () => void }) {
  const { t, lang } = useLang()
  const modalRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)

  const L = (field: LocalizedString) => field[lang] ?? field.ru

  useEffect(() => { setMounted(true) }, [])

  useEffect(() => {
    const scrollY = window.scrollY
    document.body.style.position = 'fixed'
    document.body.style.top = `-${scrollY}px`
    document.body.style.width = '100%'
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.position = ''
      document.body.style.top = ''
      document.body.style.width = ''
      document.body.style.overflow = ''
      window.scrollTo(0, scrollY)
    }
  }, [])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  useEffect(() => {
    const firstFocusable = modalRef.current?.querySelector<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    firstFocusable?.focus()
  }, [mounted])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key !== 'Tab') return
    const focusable = modalRef.current?.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    if (!focusable || focusable.length === 0) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last.focus() }
    } else {
      if (document.activeElement === last) { e.preventDefault(); first.focus() }
    }
  }, [])

  const modal = (
    <div
      className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center sm:p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
      role="dialog"
      aria-modal="true"
      aria-label={L(entry.film)}
    >
      <div
        ref={modalRef}
        onKeyDown={handleKeyDown}
        className="bg-white border border-[var(--border)] w-full sm:max-w-2xl rounded-t-2xl sm:rounded-2xl max-h-[85dvh] sm:max-h-[88vh] overflow-y-auto overscroll-contain shadow-2xl"
        onTouchMove={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center pt-3 pb-1 sm:hidden" aria-hidden="true">
          <div className="w-10 h-1 rounded-full bg-[var(--border)]" />
        </div>

        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${FEST_COLORS[entry.festivalId] || 'bg-gray-50 border-gray-200 text-gray-600'}`}>
            {entry.festival}
          </span>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[var(--subtle)] flex items-center justify-center hover:bg-[var(--border)] transition-colors min-w-[44px] min-h-[44px]"
            aria-label={t('archiveClose')}
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-4 sm:p-6 sm:grid sm:grid-cols-[1fr_auto] sm:gap-6">
          <div className="min-w-0">
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700">
                {L(entry.category)}
              </span>
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[var(--subtle)] border border-[var(--border)] text-[var(--muted)]">
                {L(entry.genre)}
              </span>
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[var(--subtle)] border border-[var(--border)] text-[var(--muted)]">
                {L(entry.country)}
              </span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold leading-tight mb-1">{L(entry.film)}</h2>
            <p className="text-sm text-[var(--muted)] mb-4">{t('archiveDirector')} {entry.director}</p>
            <p className="text-base leading-relaxed text-[var(--muted)] mb-5">{L(entry.description)}</p>
            <TrailerButton youtubeId={entry.trailerYoutubeId} />
          </div>

          <div className="mt-4 sm:mt-0 sm:w-36 flex sm:flex-col gap-2">
            <div className="flex-1 sm:flex-none bg-[var(--subtle)] rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-[var(--muted)] text-xs mb-1">
                <Clock size={12} /><span>{t('archiveDuration')}</span>
              </div>
              <div className="font-medium text-sm">
                {entry.duration} {t('archiveMin')}
              </div>
            </div>
            <div className="flex-1 sm:flex-none bg-[var(--subtle)] rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-[var(--muted)] text-xs mb-1">
                <Trophy size={12} className="text-amber-500" /><span>{t('archiveYear')}</span>
              </div>
              <div className="font-medium text-sm">{entry.year}</div>
            </div>
          </div>
        </div>

        <div className="px-4 sm:px-6 pb-5 pt-2 border-t border-[var(--border)]">
          <ShareButtons title={`${L(entry.film)} — KazFilmFest`} />
        </div>
      </div>
    </div>
  )

  if (!mounted) return null
  return createPortal(modal, document.body)
}

function FilmCard({ entry, onClick }: { entry: ArchiveEntry; onClick: () => void }) {
  const { t, lang } = useLang()
  const L = (field: LocalizedString) => field[lang] ?? field.ru

  return (
    <button
      onClick={onClick}
      className="card p-4 hover:-translate-y-0.5 active:scale-[0.98] transition-transform text-left w-full group cursor-pointer min-h-[44px]"
    >
      <div className={`text-xs font-medium px-2 py-0.5 rounded-full border inline-flex mb-2 ${FEST_COLORS[entry.festivalId] || 'bg-gray-50 border-gray-200 text-gray-600'}`}>
        {entry.festival}
      </div>
      {/* Здесь был значок кубка, теперь остался только чистый текст номинации */}
      <div className="badge bg-amber-50 text-amber-700 border border-amber-200 mb-2 block w-fit">
        {L(entry.category)}
      </div>
      <h3 className="font-display font-bold text-base leading-snug group-hover:text-brand-600 transition-colors">
        {L(entry.film)}
      </h3>
      <p className="text-sm text-[var(--muted)]">{t('archiveDirector')} {entry.director}</p>
      <p className="text-xs text-[var(--muted)] mt-1">{L(entry.country)}</p>
      <div className="mt-3 flex items-center gap-1 text-xs text-brand-600 opacity-0 group-hover:opacity-100 transition-opacity">
        <Play size={12} /> {t('archiveMoreDetails')}
      </div>
    </button>
  )
}

export default function ArchivePage() {
  const { t, lang } = useLang()
  const [festFilter, setFestFilter] = useState('all')
  const [yearFilter, setYearFilter] = useState('all')
  const [selectedFilm, setSelectedFilm] = useState<ArchiveEntry | null>(null)

  const L = (field: LocalizedString) => field[lang] ?? field.ru

  const handleClose = useCallback(() => setSelectedFilm(null), [])

  const years = useMemo(
    () => [...new Set(ARCHIVE.map(a => a.year))].sort((a, b) => b - a), []
  )
  const festivals = useMemo(
    () => [...new Set(ARCHIVE.map(a => a.festival))], []
  )
  const filtered = useMemo(
    () => ARCHIVE
      .filter(a => festFilter === 'all' || a.festival === festFilter)
      .filter(a => yearFilter === 'all' || a.year === Number(yearFilter)),
    [festFilter, yearFilter]
  )
  const groupedYears = useMemo(
    () => [...new Set(filtered.map(a => a.year))].sort((a, b) => b - a),
    [filtered]
  )

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 page-enter">
      <div className="mb-8 animate-fadeInUp">
        <h1 className="section-title mb-2 flex items-center gap-2">
          <Trophy size={28} className="text-amber-500" /> {t('archiveTitle')}
        </h1>
        <p className="text-[var(--muted)]">{t('archiveDesc')}</p>
      </div>

      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 mb-8 animate-fadeInUp stagger-1" role="group">
        <select
          value={yearFilter}
          onChange={e => setYearFilter(e.target.value)}
          className="select-base w-full sm:w-auto text-sm min-h-[44px]"
        >
          <option value="all">{t('archiveAllYears')}</option>
          {years.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
        <select
          value={festFilter}
          onChange={e => setFestFilter(e.target.value)}
          className="select-base w-full sm:w-auto text-sm min-h-[44px]"
        >
          <option value="all">{t('archiveAllFestivals')}</option>
          {festivals.map(f => <option key={f} value={f}>{f}</option>)}
        </select>
        <span className="text-sm text-[var(--muted)] sm:self-center">
          {t('archiveFound')} {filtered.length}
        </span>
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-[var(--muted)]">
          <Trophy size={40} className="mx-auto mb-3 opacity-20" />
          <p className="font-medium">{t('archiveEmpty')}</p>
          <p className="text-sm mt-1">{t('archiveEmptyHint')}</p>
        </div>
      )}

      {groupedYears.map((year, yi) => (
        <div key={year} className={`mb-10 animate-fadeInUp stagger-${Math.min(yi + 2, 6)}`}>
          <h2 className="font-display text-2xl font-bold mb-4 flex items-center gap-3">
            {year}
            <span className="h-px flex-1 bg-[var(--border)]" />
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filtered
              .filter(a => a.year === year)
              .map(entry => (
                <FilmCard key={entry.id} entry={entry} onClick={() => setSelectedFilm(entry)} />
              ))}
          </div>
        </div>
      ))}

      <div className="mt-8 pt-6 border-t border-[var(--border)]">
        <ShareButtons title={t('archiveShareTitle')} />
      </div>

      {selectedFilm && (
        <FilmModal entry={selectedFilm} onClose={handleClose} />
      )}
    </div>
  )
}
