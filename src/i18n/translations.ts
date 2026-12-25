export type Lang = 'RU' | 'KG' | 'EN';

export interface SiteTranslations {
  meta: {
    htmlLang: string;
    title: string;
  };
  header: {
    navAria: string;
    snowAria: string;
    snowOff: string;
    snowOn: string;
    langAria: string;
    partnersAria: string;
    partners: string;
    downloadAria: string;
    nav: Record<
      | 'home'
      | 'advantages'
      | 'problems'
      | 'how-it-works'
      | 'inventory'
      | 'faq'
      | 'book',
      string
    >;
  };
  block3: {
    ribbon1Title: string;
    ribbon1Body: string;
    ribbon2Title: string;
    ribbon2Body: string;
    ribbon3Title: string;
    ribbon3Body: string;
  };
  block4: {
    cards: Array<{ title: string; body: string }>;
  };
  block5: {
    steps: Array<{ bold: string; rest: string; alt: string }>;
  };
  block6: {
    cards: Array<{
      prefix: string;
      tier: string;
      lines: string[];
    }>;
    bars: Array<{ title: string; body: string }>;
  };
  block7: {
    items: Array<{
      question: string;
      shortQuestion: string;
      answer: string;
    }>;
  };
  block8: {
    headingLeft: string[];
    headingRight: string[];
    cta: string;
    polesAlt: string;
  };
  footer: {
    bookOnline: string;
    sectionsTitle: string;
    contactsTitle: string;
    privacy: string;
    terms: string;
  };
}

export const TRANSLATIONS: Record<Lang, SiteTranslations> = {
  RU: {
    meta: {
      htmlLang: 'ru',
      title: 'Rento — Онлайн-прокат горнолыжного снаряжения',
    },
    header: {
      navAria: 'Навигация',
      snowAria: 'Снегопад',
      snowOff: 'Выключить снегопад',
      snowOn: 'Включить снегопад',
      langAria: 'Выбор языка',
      partnersAria: 'Для партнеров',
      partners: 'Для партнеров',
      downloadAria: 'Скачать приложение',
      nav: {
        home: 'Главная',
        advantages: 'Преимущества',
        problems: 'Зачем Rento',
        'how-it-works': 'Как это работает',
        inventory: 'Инвентарь',
        faq: 'FAQ',
        book: 'Запись',
      },
    },
    block3: {
      ribbon1Title: 'Выдача за 2–3 минуты',
      ribbon1Body: 'по цифровому QR-коду',
      ribbon2Title: 'Прозрачные условия залога',
      ribbon2Body: 'быстрый возврат при сдаче оборудования',
      ribbon3Title: 'Работает офлайн',
      ribbon3Body: 'QR-код брони открывается на склоне даже без интернета',
    },
    block4: {
      cards: [
        {
          title: 'Долгие очереди',
          body: 'Выстаивание в живой очереди на кассе и примерке.',
        },
        {
          title: 'Сложный учёт залогов',
          body: 'Долгое оформление расписок и риск утери документов.',
        },
        {
          title: 'Неопределённость',
          body: 'Неизвестно, останется ли нужный размер на базе к вашему приезду.',
        },
        {
          title: 'Спорные повреждения',
          body: 'Риск получить штраф за царапины, которые уже были на лыжах.',
        },
      ],
    },
    block5: {
      steps: [
        {
          bold: 'Скачайте приложение',
          rest: ' и зарегистрируйтесь по номеру телефона.',
          alt: 'Шаг 1 — Регистрация',
        },
        {
          bold: 'Выберите прокатную точку',
          rest: ' и укажите даты поездки.',
          alt: 'Шаг 2 — Выбор прокатной точки',
        },
        {
          bold: 'Укажите параметры',
          rest: ' — рост, вес, размер ноги и выберите комплект инвентаря.',
          alt: 'Шаг 3 — Укажите параметры и комплект инвентаря',
        },
        {
          bold: 'Оплатите бронь онлайн',
          rest: ' через Finik и получите персональный офлайн QR-код.',
          alt: 'Шаг 4 — Онлайн-оплата брони',
        },
        {
          bold: 'Приезжайте на базу',
          rest: ' и сканируйте QR-код — снаряжение будет готово к выдаче.',
          alt: 'Шаг 5 — Сканирование QR-кода',
        },
      ],
    },
    block6: {
      cards: [
        {
          prefix: 'Класс ',
          tier: 'Basic',
          lines: [
            'Надёжный и комфортный инвентарь для тех, кто только делает первые шаги на склоне или ценит экономию.',
          ],
        },
        {
          prefix: 'Класс ',
          tier: 'Premium',
          lines: [
            'Современное снаряжение известных брендов для уверенно катающихся любителей.',
          ],
        },
        {
          prefix: 'Класс ',
          tier: 'Professional',
          lines: [
            'Топовые модели',
            'и экспертный инвентарь',
            'для максимальной скорости и жёсткого контроля.',
          ],
        },
      ],
      bars: [
        {
          title: 'Горнолыжные комплекты',
          body: 'Лыжи, ботинки, палки, шлемы.',
        },
        {
          title: 'Сноубордические комплекты',
          body: 'Сноуборды и ботинки к ним.',
        },
        {
          title: 'Летнее оборудование',
          body: 'Велосипеды, SUP-доски и другое.',
        },
      ],
    },
    block7: {
      items: [
        {
          question:
            'Как забрать снаряжение на базе и что делать, если на склоне не будет интернета?',
          shortQuestion: 'Как забрать снаряжение на базе и что делать, если ',
          answer:
            'Выдача занимает считанные минуты по персональному QR-коду бронирования. Ваш QR-код автоматически сохраняется в памяти смартфона при оформлении, поэтому он легко открывается на кассе даже при полном отсутствии мобильной связи.',
        },
        {
          question:
            'Как система подбирает подходящий размер и настройки креплений?',
          shortQuestion:
            'Как система подбирает подходящий размер и настройки креплений?',
          answer:
            'При оформлении брони вы указываете рост, вес, размер обуви и уровень катания. Система автоматически рассчитывает длину лыж или сноуборда и передаёт параметры в прокат, чтобы крепления были настроены заранее к вашему приезду.',
        },
        {
          question:
            'Чем отличаются классы инвентаря Basic, Premium и Professional?',
          shortQuestion:
            'Чем отличаются классы инвентаря Basic, Premium и Professional?',
          answer:
            'Basic — надёжный и комфортный инвентарь для новичков и экономии. Premium — современные модели известных брендов для уверенных любителей. Professional — топовое экспертное снаряжение для максимальной скорости и жёсткого контроля.',
        },
        {
          question: 'Какими способами можно оплатить бронирование?',
          shortQuestion: 'Какими способами можно оплатить бронирование?',
          answer:
            'Оплата проходит онлайн прямо в приложении через Finik — быстро, безопасно и без скрытых комиссий. Сразу после оплаты вы получаете электронный чек и персональный офлайн QR-код.',
        },
        {
          question: 'Как отменить поездку и вернуть оплаченные средства?',
          shortQuestion: 'Как отменить поездку и вернуть оплаченные средства?',
          answer:
            'Отменить бронь можно в пару нажатий в разделе «Мои бронирования». Средства возвращаются тем же способом оплаты без комиссии в соответствии с прозрачными условиями возврата.',
        },
        {
          question:
            'Что делать, если на лыжах появится царапина или повреждение?',
          shortQuestion:
            'Что делать, если на лыжах появится царапина или повреждение?',
          answer:
            'Состояние инвентаря фиксируется при выдаче и сдаче в приложении, поэтому вы защищены от спорных штрафов за старые царапины. Обычный износ от катания не оплачивается отдельно.',
        },
        {
          question: 'Как оформляется залог при получении снаряжения?',
          shortQuestion: 'Как оформляется залог при получении снаряжения?',
          answer:
            'Вам не нужно оставлять паспорт или наличные на кассе. Верификация проходит онлайн через приложение (в том числе через Түндүк), а условия залога полностью прозрачны ещё до оплаты.',
        },
      ],
    },
    block8: {
      headingLeft: ['Готовы', 'покорять', 'склоны'],
      headingRight: ['без лишних', 'забот?'],
      cta: 'ЗАПИСАТЬСЯ ОНЛАЙН',
      polesAlt: 'Горнолыжные палки',
    },
    footer: {
      bookOnline: 'Забронировать онлайн',
      sectionsTitle: 'Разделы сайта',
      contactsTitle: 'Контакты',
      privacy: 'Политика конфиденциальности',
      terms: 'Условия использования',
    },
  },

  KG: {
    meta: {
      htmlLang: 'ky',
      title: 'Rento — Тоо лыжа жабдыктарын онлайн ижаралоо',
    },
    header: {
      navAria: 'Навигация',
      snowAria: 'Кар жаашы',
      snowOff: 'Карды өчүрүү',
      snowOn: 'Карды күйгүзүү',
      langAria: 'Тилди тандоо',
      partnersAria: 'Өнөктөштөр үчүн',
      partners: 'Өнөктөштөр үчүн',
      downloadAria: 'Тиркемени жүктөп алуу',
      nav: {
        home: 'Башкы бет',
        advantages: 'Артыкчылыктар',
        problems: 'Эмнеге Rento',
        'how-it-works': 'Кантип иштейт',
        inventory: 'Инвентарь',
        faq: 'FAQ',
        book: 'Жазылуу',
      },
    },
    block3: {
      ribbon1Title: '2–3 мүнөттө берүү',
      ribbon1Body: 'санарип QR-код аркылуу',
      ribbon2Title: 'Ачык күрөө шарттары',
      ribbon2Body: 'жабдыкты өткөргөндө\nтез кайтаруу',
      ribbon3Title: 'Офлайн иштейт',
      ribbon3Body: 'Брондоонун QR-коду интернетсиз да ачылат',
    },
    block4: {
      cards: [
        {
          title: 'Узун кезектер',
          body: 'Кассада жана кийип көрүүдө жандуу кезекте туруу.',
        },
        {
          title: 'Күрөөнү эсепке алуу',
          body: 'Тил каттарды узак толтуруу жана документ жоготуу тобокелдиги.',
        },
        {
          title: 'Белгисиздик',
          body: 'Сиз келгенде керектүү өлчөм калаар-калбасы белгисиз.',
        },
        {
          title: 'Талаштуу чийиндер',
          body: 'Мурун бар болгон чийиндер үчүн айып пул төлөө тобокелдиги.',
        },
      ],
    },
    block5: {
      steps: [
        {
          bold: 'Тиркемени жүктөп алыңыз',
          rest: ' жана телефон номериңиз менен катталыңыз.',
          alt: '1-кадам — Каттоо',
        },
        {
          bold: 'Ижара түйүнүн тандап,',
          rest: ' датасын белгилеңиз.',
          alt: '2-кадам — Ижара түйүнүн тандоо',
        },
        {
          bold: 'Бой, салмак, бут өлчөмүн',
          rest: ' жазып, комплект тандаңыз.',
          alt: '3-кадам — Параметрлерди жана инвентарь комплектин тандоо',
        },
        {
          bold: 'Бронду онлайн төлөңүз',
          rest: ' Finik аркылуу жана жеке офлайн QR-код алыңыз.',
          alt: '4-кадам — Бронду онлайн төлөө',
        },
        {
          bold: 'Базага келиңиз',
          rest: ' жана QR-кодду сканерлеңиз — жабдыктар даяр болот.',
          alt: '5-кадам — QR-кодду сканерлөө',
        },
      ],
    },
    block6: {
      cards: [
        {
          prefix: 'Класс ',
          tier: 'Basic',
          lines: [
            'Биринчи жолу тепкендер же үнөмдүү бааны тандагандар үчүн ишенимдүү жана ыңгайлуу инвентарь.',
          ],
        },
        {
          prefix: 'Класс ',
          tier: 'Premium',
          lines: [
            'Ишенимдүү тепкен сүйүүчүлөр үчүн белгилүү бренддердин заманбап жабдыктары.',
          ],
        },
        {
          prefix: 'Класс ',
          tier: 'Professional',
          lines: [
            'Топ моделдер',
            'жана эксперттик инвентарь',
            'жогорку ылдамдык жана так көзөмөл үчүн.',
          ],
        },
      ],
      bars: [
        {
          title: 'Тоо лыжа комплекттери',
          body: 'Лыжа, өтүк, таяктар, шлемдер.',
        },
        {
          title: 'Сноуборд комплекттери',
          body: 'Сноуборддор жана өтүктөр.',
        },
        {
          title: 'Жайкы жабдыктар',
          body: 'Велосипед, SUP-такта жана башкалар.',
        },
      ],
    },
    block7: {
      items: [
        {
          question:
            'Базадан жабдыктарды кантип алууга болот жана тоодо интернет жок болсо эмне кылыш керек?',
          shortQuestion:
            'Базадан жабдыктарды кантип алууга болот жана интернет жок ',
          answer:
            'Берүү жеке QR-код аркылуу бир нече мүнөт гана алат. QR-код брондоодо смартфонуңуздун эс тутумунда автоматтык түрдө сакталат, ошондуктан байланыш жок болгондо да кассада оңой ачылат.',
        },
        {
          question:
            'Система ылайыктуу өлчөмдү жана бекиткичтердин жөндөөлөрүн кантип тандайт?',
          shortQuestion:
            'Система ылайыктуу өлчөмдү жана бекиткичтердин жөндөөлөрүн кантип тандайт?',
          answer:
            'Брондоодо боюңузду, салмагыңызды, бут кийим өлчөмүңүздү жана тебүү деңгээлиңизди көрсөтөсүз. Система лыжа же сноуборддун узундугун автоматтык эсептеп, сиз келгиче бекиткичтерди алдын ала жөндөп коюу үчүн ижарага жиберет.',
        },
        {
          question:
            'Basic, Premium жана Professional инвентарь класстары эмнеси менен айырмаланат?',
          shortQuestion:
            'Basic, Premium жана Professional инвентарь класстары эмнеси менен айырмаланат?',
          answer:
            'Basic — жаңы баштагандар жана үнөмдөө үчүн ишенимдүү, ыңгайлуу инвентарь. Premium — ишенимдүү тепкен сүйүүчүлөр үчүн белгилүү бренддердин заманбап моделдери. Professional — максималдуу ылдамдык жана так көзөмөл үчүн эксперттик жабдыктар.',
        },
        {
          question: 'Брондоону кандай жолдор менен төлөсө болот?',
          shortQuestion: 'Брондоону кандай жолдор менен төлөсө болот?',
          answer:
            'Төлөм тиркемеде түз эле Finik аркылуу онлайн өтөт — тез, коопсуз жана жашыруун комиссиясыз. Төлөгөндөн кийин дароо электрондук дүмүрчөк жана жеке офлайн QR-код аласыз.',
        },
        {
          question: 'Сапарды кантип жокко чыгарып, акчаны кайтарса болот?',
          shortQuestion:
            'Сапарды кантип жокко чыгарып, акчаны кайтарса болот?',
          answer:
            'Бронду «Менин брондоолорум» бөлүмүндө бир нече басуу менен жокко чыгарууга болот. Каражат ачык кайтаруу шарттарына ылайык комиссиясыз ошол эле төлөм ыкмасына кайтарылат.',
        },
        {
          question: 'Лыжада чийин же бузулуу пайда болсо эмне кылыш керек?',
          shortQuestion:
            'Лыжада чийин же бузулуу пайда болсо эмне кылыш керек?',
          answer:
            'Инвентардын абалы берүү жана өткөрүүдө тиркемеде катталат, ошондуктан эски чийиндер үчүн талаштуу айып пулдардан корголосуз. Тебүүдөн болгон кадимки эскирүү өзүнчө төлөнбөйт.',
        },
        {
          question: 'Жабдыктарды алууда күрөө кантип таризделет?',
          shortQuestion: 'Жабдыктарды алууда күрөө кантип таризделет?',
          answer:
            'Кассада паспорт же накталай акча калтыруунун кереги жок. Текшерүү тиркеме аркылуу онлайн (анын ичинде Түндүк аркылуу) өтөт, ал эми күрөө шарттары төлөмгө чейин эле толугу менен ачык.',
        },
      ],
    },
    block8: {
      headingLeft: ['Тоо боорлорун', 'багындырууга', 'даярсызбы'],
      headingRight: ['ашыкча', 'убарасыз?'],
      cta: 'ОНЛАЙН ЖАЗЫЛУУ',
      polesAlt: 'Тоо лыжа таяктары',
    },
    footer: {
      bookOnline: 'Онлайн брондоо',
      sectionsTitle: 'Сайттын бөлүмдөрү',
      contactsTitle: 'Байланыш',
      privacy: 'Купуялуулук саясаты',
      terms: 'Колдонуу шарттары',
    },
  },

  EN: {
    meta: {
      htmlLang: 'en',
      title: 'Rento — Online Ski & Snowboard Rental',
    },
    header: {
      navAria: 'Navigation',
      snowAria: 'Snowfall',
      snowOff: 'Turn off snowfall',
      snowOn: 'Turn on snowfall',
      langAria: 'Select language',
      partnersAria: 'For partners',
      partners: 'For partners',
      downloadAria: 'Download the app',
      nav: {
        home: 'Home',
        advantages: 'Benefits',
        problems: 'Why Rento',
        'how-it-works': 'How it works',
        inventory: 'Gear',
        faq: 'FAQ',
        book: 'Book',
      },
    },
    block3: {
      ribbon1Title: '2–3 minute pickup',
      ribbon1Body: 'with a digital QR code',
      ribbon2Title: 'Clear deposit terms',
      ribbon2Body: 'fast refund when you return gear',
      ribbon3Title: 'Works offline',
      ribbon3Body: 'Your booking QR code opens on the slopes without internet',
    },
    block4: {
      cards: [
        {
          title: 'Long queues',
          body: 'Waiting in line at the counter and fitting area.',
        },
        {
          title: 'Complex deposits',
          body: 'Slow paper forms and the risk of losing your documents.',
        },
        {
          title: 'Uncertainty',
          body: 'No way to know if your size is left when you arrive.',
        },
        {
          title: 'Damage disputes',
          body: 'Risk of getting fined for scratches that were already there.',
        },
      ],
    },
    block5: {
      steps: [
        {
          bold: 'Download the app',
          rest: ' and sign up with your phone number.',
          alt: 'Step 1 — Sign up',
        },
        {
          bold: 'Pick a rental location',
          rest: ' and choose your trip dates.',
          alt: 'Step 2 — Pick a rental location',
        },
        {
          bold: 'Enter your fit',
          rest: ' — height, weight, shoe size, and pick your gear set.',
          alt: 'Step 3 — Enter your fit and gear set',
        },
        {
          bold: 'Pay online',
          rest: ' via Finik and get your personal offline QR code.',
          alt: 'Step 4 — Online payment',
        },
        {
          bold: 'Arrive at the resort',
          rest: ' and scan your QR code — your gear will be ready.',
          alt: 'Step 5 — Scan QR code',
        },
      ],
    },
    block6: {
      cards: [
        {
          prefix: 'Class ',
          tier: 'Basic',
          lines: [
            'Reliable, comfortable gear for first-time riders or anyone looking to save.',
          ],
        },
        {
          prefix: 'Class ',
          tier: 'Premium',
          lines: [
            'Modern equipment from leading brands for confident recreational riders.',
          ],
        },
        {
          prefix: 'Class ',
          tier: 'Professional',
          lines: [
            'Flagship models',
            'and expert gear',
            'for maximum speed and sharp control.',
          ],
        },
      ],
      bars: [
        {
          title: 'Ski packages',
          body: 'Skis, boots, poles, helmets.',
        },
        {
          title: 'Snowboard packages',
          body: 'Boards and matching boots.',
        },
        {
          title: 'Summer equipment',
          body: 'Bikes, SUP boards, and more.',
        },
      ],
    },
    block7: {
      items: [
        {
          question:
            'How do I pick up gear at the resort, and what if there is no internet on the slopes?',
          shortQuestion:
            'How do I pick up gear at the resort without internet?',
          answer:
            'Pickup takes just a couple of minutes using your personal booking QR code. Your QR code is saved automatically on your phone during booking, so it opens smoothly at the counter even with zero mobile signal.',
        },
        {
          question: 'How does the system choose the right size and bindings?',
          shortQuestion:
            'How does the system choose the right size and bindings?',
          answer:
            'When booking, you enter your height, weight, boot size, and skill level. The system calculates the right ski or board length and sends the specs to the rental shop so bindings are tuned before you arrive.',
        },
        {
          question:
            'What is the difference between Basic, Premium, and Professional gear?',
          shortQuestion:
            'What is the difference between Basic, Premium, and Professional?',
          answer:
            'Basic is reliable, comfortable gear for beginners and value seekers. Premium features modern models from well-known brands for confident riders. Professional is top-tier expert equipment built for speed and precision.',
        },
        {
          question: 'What payment methods can I use to book?',
          shortQuestion: 'What payment methods can I use to book?',
          answer:
            'Payment is processed online right in the app via Finik — fast, secure, and with no hidden fees. Immediately after payment you receive a digital receipt and your personal offline QR code.',
        },
        {
          question: 'How do I cancel a trip and get a refund?',
          shortQuestion: 'How do I cancel a trip and get a refund?',
          answer:
            'You can cancel in just a couple of taps under "My Bookings". Refunds go back to the original payment method with no fees under our transparent cancellation policy.',
        },
        {
          question: 'What if a ski gets scratched or damaged?',
          shortQuestion: 'What if a ski gets scratched or damaged?',
          answer:
            'Gear condition is logged in the app at both pickup and return, protecting you from disputed fines over existing scratches. Normal wear and tear from riding is never charged extra.',
        },
        {
          question: 'How does the deposit work at pickup?',
          shortQuestion: 'How does the deposit work at pickup?',
          answer:
            'You never need to leave your passport or cash at the counter. Verification happens online in the app (including via Tunduk), and deposit terms are completely transparent before you pay.',
        },
      ],
    },
    block8: {
      headingLeft: ['Ready to', 'hit the', 'slopes'],
      headingRight: ['hassle-', 'free?'],
      cta: 'BOOK ONLINE',
      polesAlt: 'Ski poles',
    },
    footer: {
      bookOnline: 'Book online',
      sectionsTitle: 'Site sections',
      contactsTitle: 'Contacts',
      privacy: 'Privacy Policy',
      terms: 'Terms of Use',
    },
  },
};
