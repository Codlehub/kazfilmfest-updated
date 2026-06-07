'use client'
import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { Trophy, X, Play, Clock } from 'lucide-react'
import { ShareButtons } from '@/components/ui/ShareButtons'
import { useLang } from '@/lib/i18n'
import { createPortal } from 'react-dom'

type LocalizedString = { ru: string; en: string; kz: string }

const ARCHIVE: ArchiveEntry[] = [
  {
    id: '1', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2024,
    winner: 'Гжегож Дебовски',
    film:     { ru: 'Почти ничего',           en: 'Next to Nothing',         kz: 'Ештеңе жоқ' },
    director: 'Гжегож Дебовски',
    category: { ru: 'Гран-при',              en: 'Grand Prix',               kz: 'Гран-при' },
    country:  { ru: 'Польша',             en: 'Poland',               kz: 'Польша' },
    genre:    { ru: 'Драма',                 en: 'Drama',                    kz: 'Драма' },
    duration: '94',
    description: {
      ru: 'История разворачивается вокруг группы польских фермеров, которые устраивают акцию протеста у дома местного депутата, предавшего их интересы во время голосования.',
      en: 'The story revolves around a group of Polish farmers who stage a protest action at the house of a local MP who betrayed their interests during the vote..',
      kz: 'Оқиға дауыс беру кезінде өз мүдделеріне опасыздық жасаған жергілікті депутаттың үйінде наразылық акциясын өткізетін поляк фермерлерінің тобына байланысты.',
    },
    trailerYoutubeId: '',
  },
  {
    id: '2', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2024,
    winner: 'Асель Нуркенова',
    film:     { ru: 'Жоктау',                en: 'Joqtau',                 kz: 'Жоқтау' },
    director: 'Аруан Анартай',
    category: { ru: 'Лучшая режиссура', en: 'Best Direction',         kz: 'Үздік режиссура' },
    country:  { ru: 'Казахстан',             en: 'Kazakhstan',               kz: 'Қазақстан' },
    genre:    { ru: 'Драма',        en: 'Drama',              kz: 'Драма' },
    duration: '80',
    description: {
      ru: 'Фильм рассказывает о молодой паре — Ермане и Амире, которые отправляются в долгое и эмоционально тяжёлое путешествие на старом автомобиле через бескрайние степи Казахстана.',
      en: 'The film tells about a young couple, Yermana and Amir, who embark on a long and emotionally difficult journey in an old car through the endless steppes of Kazakhstan.',
      kz: 'Фильм Қазақстанның шексіз даласы арқылы ескі автокөлікпен ұзақ және эмоционалды ауыр сапарға аттанатын жас жұп-Ерман мен Әміре туралы баяндайды.',
    },
    trailerYoutubeId: '62lHzti-ki0',
  },
  {
    id: '3', festival: 'Turan Film Festival', festivalId: 'turan-film-festival', year: 2024,
    winner: 'Айбота Қали',
    film:     { ru: 'Айналайын', en: 'Aynalayyn', kz: 'Айналайын' },
    director: 'Айбота Қали',
    category: { ru: 'Гран-при', en: 'Grand Prix',      kz: 'Гран-при' },
    country:  { ru: 'Казахстан',        en: 'Kazakhstan',         kz: 'Қазақстан' },
    genre:    { ru: 'Социальная драма',           en: 'Social drama',               kz: 'Әлеуметтік драма' },
    duration: '',
    description: {
      ru: 'Сюжет фокусируется на личной или социальной драме героев в современных реалиях.',
      en: 'The plot focuses on the personal or social drama of the characters in modern realities..',
      kz: 'Сюжет қазіргі шындықтағы кейіпкерлердің жеке немесе әлеуметтік драмасына бағытталған.',
    },
    trailerYoutubeId: '',
  },
  {
    id: '4', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2024,
    winner: 'Махди Флейфель',
    film:     { ru: 'В неведомую страну',               en: 'To a Land Unknown',                  kz: 'Белгісіз елге' },
    director: 'Махди Флейфель',
    category: { ru: 'Приз жюри NETPAC',             en: 'NETPAC Jury Prize',                kz: 'ETPAC қазылар алқасы сыйлығы' },
    country:  { ru: 'Палестина / Греция',            en: 'Palestine / Greece',                kz: 'Палестина / Греция' },
    genre:    { ru: 'Социальная криминальная драма',       en: 'Social Crime Drama',               kz: 'Әлеуметтік қылмыстық драма' },
    duration: '105',
    description: {
      ru: 'В центре истории — двое двоюродных братьев, палестинских беженцев Хатиб и Реда, которые застряли в Афинах. Их главная мечта — скопить денег на фальшивые паспорта, чтобы улететь в Германию и начать там новую, безопасную жизнь.',
      en: 'The story centers on two cousins, Palestinian refugees Khatib and Reda, who are stranded in Athens. Their main dream is to save money for fake passports in order to fly to Germany and start a new, safe life there.',
      kz: 'Тарихтың орталығында Афинада қалып қойған палестиналық босқындар Хатиб пен Редтің екі немере ағасы бар. Олардың басты арманы — Германияға ұшып, сол жерде жаңа, қауіпсіз өмір бастау үшін жалған төлқұжаттарға ақша жинау.',
    },
    trailerYoutubeId: '',
  },
  /* {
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
  },*/
  {
    id: '6', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2023,
    winner: 'Асаф Корман',
    film:     { ru: 'Рядом с ней',         en: 'Next to Her',          kz: 'Оның қасында' },
    director: 'Асаф Корман',
    category: { ru: 'Гран-при',              en: 'Grand Prix',                kz: 'Гран-при' },
    country:  { ru: 'Израиль',     en: 'Israel',         kz: 'Израиль' },
    genre:    { ru: 'Психологическая драма',                 en: 'Psychological drama',                     kz: 'Психологиялық драма' },
    duration: '90',
    description: {
      ru: 'Сюжет рассказывает о 27-летней Чели, которая в одиночку воспитывает свою младшую сестру Габи, имеющую ментальные нарушения. Их глубокая, созависимая связь подвергается суровому испытанию, когда социальные службы заставляют Чели отдавать сестру в дневной центр ухода.',
      en: 'The plot tells the story of 27-year-old Cheli, who is raising her younger sister Gaby, who has mental disorders, alone. Their deep, codependent bond is put to the test when social services force Cheli to send her sister to a day care center.',
      kz: 'Сюжетте 27 жастағы Чели туралы айтылады, ол өзінің кішкентай әпкесі Габиді жалғыз өзі тәрбиелейді, ол ақыл-ой кемістігі бар. Олардың терең, тәуелді байланысы әлеуметтік қызметтер Челиді күндізгі күтім орталығына апасын беруге мәжбүр еткен кезде қатты сынақтан өтеді.',
    },
    trailerYoutubeId: '93Fh_SU91jU',
  },
  {
    id: '7', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2023,
    winner: 'Нариман Туребаев',
    film:     { ru: 'Приключение',              en: 'Adventure',                 kz: 'Жетістік' },
    director: 'Нариман Туребаев',
    category: { ru: 'Приз NETPAC',    en: 'NETPAC Jury Prize',          kz: 'ETPAC қазылар алқасы сыйлығы' },
    country:  { ru: 'Казахстан',                 en: 'Kazakhstan',                kz: 'Қазақстан' },
    genre:    { ru: 'Артхаус',                     en: 'Arthouse',                     kz: 'Артхаус' },
    duration: '82',
    description: {
      ru: 'Картина представляет собой современную кинематографическую адаптацию повести Фёдора Достоевского «Белые ночи».',
      en: 'The film is a modern cinematic adaptation of Fyodor Dostoevskys novella "White Nights".',
      kz: 'Сурет-Федор Достоевскийдің "Ақ түндер"әңгімесінің заманауи кинематографиялық бейімделуі.',
    },
    trailerYoutubeId: '',
  },
  {
    id: '8', festival: 'XI МКФ Бастау', festivalId: 'almaty-film-festival', year: 2023,
    winner: 'Золяргал Пуревдаш',
    film:     { ru: 'Если бы я только мог впасть в спячку',  en: 'If Only I Could Hibernate',        kz: 'Баавгай болохсон' },
    director: 'Золяргал Пуревдаш',
    category: { ru: 'Гран-при',            en: 'Grand Prix',                kz: 'Гран-при' },
    country:  { ru: 'Монголия',               en: 'Mongolia',                kz: 'Моңғолия' },
    genre:    { ru: 'Социальная реалистическая драма',          en: 'Social Realistic Drama',               kz: 'Әлеуметтік реалистік драма' },
    duration: '96',
    description: {
      ru: 'История о бедном, но гордом подростке Ульзии, который живёт в юрточном районе Улан-Батора. Он обладает выдающимся талантом к физике и мечтает выиграть научную олимпиаду ради получения стипендии.',
      en: 'The story is about a poor but proud teenager, Ulziya, who lives in a yurt district of Ulaanbaatar. He has an outstanding talent for physics and dreams of winning the Science Olympiad in order to receive a scholarship.',
      kz: 'Оқиға Ұлан-Батордың киіз үй аймағында тұратын кедей, бірақ мақтаншақ жасөспірім Ульзия туралы. Оның физикаға деген керемет таланты бар және стипендия алу үшін ғылыми олимпиадада жеңіске жетуді армандайды.',
    },
    trailerYoutubeId: '',
  },
  {
    id: '9', festival: 'VIII МКФ BAIQONYR', festivalId: 'almaty-film-festival', year: 2023,
    winner: 'Марина Зиберт, Дамир Танатов',
    film:     { ru: 'Сабыр',      en: 'Sabyr',         kz: 'Сабыр' },
    director: 'Марина Зиберт, Дамир Танатов',
    category: { ru: 'Гран-при',               en: 'Grand Prix',                kz: 'Гран-при' },
    country:  { ru: 'Казахстан',              en: 'Kazakhstan',                kz: 'Қазақстан' },
    genre:    { ru: 'Социальная драма',         en: 'Social drama',               kz: 'Әлеуметтік драма' },
    duration: '81',
    description: {
      ru: 'Трогательная история о второкласснике Сабыржане, который не умеет читать и писать. Учителя и мама считают мальчика ленивым и постоянно ругают его, не подозревая, что у ребёнка дислексия — специфическое расстройство, требующее особого подхода.',
      en: 'A touching story about Sabyrzhan, a second-grader who cannot read or write. The teachers and the mother consider the boy lazy and constantly scold him, not suspecting that the child has dyslexia — a specific disorder that requires a special approach.',
      kz: 'Оқуды және жазуды білмейтін екінші сынып оқушысы Сабыржан туралы әсерлі оқиға. Мұғалімдер мен аналар баланы жалқау деп санайды және баланың дислексиясы ерекше тәсілді қажет ететін ерекше бұзылыс екенін білмей, оны үнемі ұрысады.',
    },
    trailerYoutubeId: 'FP59C5gaEHY',
  },
  {
    id: '10', festival: 'VIII МКФ BAIQONYR', festivalId: 'almaty-film-festival', year: 2023,
    winner: 'Ильяс Ахмет',
    film:     { ru: 'Клубничная принцесса',            en: 'Strawberry Princess',          kz: 'Құлпынай ханшайымы' },
    director: 'Ильяс Ахмет',
    category: { ru: 'Лучшая режиссерская работа',           en: 'Best Directors Work',                kz: 'Үздік режиссерлік жұмыс' },
    country:  { ru: 'Казахстан',              en: 'Kazakhstan',                kz: 'Қазақстан' },
    genre:    { ru: 'Короткометражная ностальгическая драма',                  en: 'Short nostalgic drama',                     kz: 'Қысқа ностальгиялық драма' },
    duration: '35',
    description: {
      ru: 'Алма-Ата, 1991 год. Мальчик Галым тайком смотрит запретную кассету, но видеомагнитофон намертво «зажёвывает» плёнку. Строгий отец вот-вот вернётся домой, и у Галыма есть считанные минуты, чтобы спасти видеомагнитофон и избежать сурового наказания.',
      en: 'Alma Ata, 1991. The boy Galym secretly watches the forbidden tape, but the VCR tightly "chews" the film. The strict father is about to return home, and Galym has a few minutes to save the video recorder and avoid severe punishment.',
      kz: 'Алматы, 1991 жыл. Бала Галым тыйым салынған таспаны жасырын түрде көреді, бірақ бейнемагнитофон фильмді мықтап "шайнайды". Қатал әке үйге оралғалы жатыр, ал ғалымның бейнемагнитофонды сақтап қалуға және ауыр жазадан құтылуға бірнеше минуты бар.',
    },
    trailerYoutubeId: '',
  },
  {
    id: '11', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2022,
    winner: 'Актан Арым Кубат',
    film:     { ru: 'Я помню',                 en: 'Esimde',                    kz: 'Эсимде' },
    director: 'Актан Арым Кубат',
    category: { ru: 'Гран-при',              en: 'Grand Prix',                kz: 'Гран-при' },
    country:  { ru: 'Кыргызстан',             en: 'Kyrgyzstan',                kz: 'Қырғызстан' },
    genre:    { ru: 'Авторская драма',                 en: 'Authors drama',                     kz: 'Авторлық драма' },
    duration: '105',
    description: {
      ru: 'История о пожилом мужчине по имени Зарлык, который после 23 лет тяжелых скитаний и мытарств на чужбине возвращается в родной Кыргызстан. За эти годы он полностью потерял память.',
      en: 'The story is about an elderly man named Zarlyk, who returns to his native Kyrgyzstan after 23 years of hard wandering and ordeal in a foreign land. Over the years, he had completely lost his memory.',
      kz: 'Зарлык есімді қарт адам туралы әңгіме, ол 23 жыл бойы шетелде ауыр серуендеп, сынақтан өткеннен кейін туған Қырғызстанға оралады. Осы жылдар ішінде ол есте сақтау қабілетін мүлдем жоғалтты.',
    },
    trailerYoutubeId: 'ZSHTJDKfDEs',
  },
  {
    id: '12', festival: 'Евразия IFF', festivalId: 'eurasia-iff', year: 2022,
    winner: 'Серик Апрымов',
    film:     { ru: 'Ауыл ',         en: 'Women of the Steppes',      kz: 'Ауыл' },
    director: 'Серик Апрымов',
    category: { ru: 'Лучшая режиссура',      en: 'Best Direction',            kz: 'Үздік режиссура' },
    country:  { ru: 'Казахстан',             en: 'Kazakhstan',                kz: 'Қазақстан' },
    genre:    { ru: 'Драма',                 en: 'Drama',                     kz: 'Драма' },
    duration: '90',
    description: {
      ru: 'Молодой городской режиссер по имени Айдос отправляется в командировку, чтобы снять документальную ленту о рыбаках на озере Балхаш. Случайно сбившись с пути, он попадает в отдаленный казахский аул.',
      en: 'A young urban director named Aidos goes on a business trip to make a documentary about fishermen on Lake Balkhash. Having accidentally lost his way, he ends up in a remote Kazakh village.',
      kz: 'Айдос есімді жас режиссер Балқаш көліндегі балықшылар туралы деректі фильм түсіру үшін іссапарға аттанады. Жолдан абайсызда адасып, ол шалғайдағы қазақ ауылына түседі.',
    },
    trailerYoutubeId: 'O5q9_ykgxU8',
  },
  /*{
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
  }, */
]

type ArchiveEntry = {
  id: string
  festival: string
  festivalId: string
  year: number
  winner: string
  film: LocalizedString
  director: string
  category: LocalizedString
  country: LocalizedString
  genre: LocalizedString
  duration: string
  description: LocalizedString
  trailerYoutubeId: string
}

const FEST_COLORS: Record<string, string> = {
  'eurasia-iff':          'bg-brand-50 border-brand-200 text-brand-700',
  'astana-iff':           'bg-indigo-50 border-indigo-200 text-indigo-700',
  'astana-eco-film':      'bg-emerald-50 border-emerald-200 text-emerald-700',
  'turan-film-festival':  'bg-amber-50 border-amber-200 text-amber-700',
  'almaty-film-festival': 'bg-violet-50 border-violet-200 text-violet-700',
  'bastau-iff':           'bg-blue-50 border-blue-200 text-blue-700',
  'baiqonyr-ff':          'bg-rose-50 border-rose-200 text-rose-700',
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
      aria-label={L(entry.film!)}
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
    () => [...new Set(ARCHIVE.map(a => a.year))].sort((a, b) => (b ?? 0) - (a ?? 0)), []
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
  () => [...new Set(filtered.map(a => a.year))].sort((a, b) => (b ?? 0) - (a ?? 0)),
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
