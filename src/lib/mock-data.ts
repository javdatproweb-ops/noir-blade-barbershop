export interface MockCategory {
  id: string;
  name: string;
  slug: string;
}

export interface MockService {
  id: string;
  categoryId: string;
  categorySlug: string;
  name: string;
  description: string;
  durationMinutes: number;
  price: number;
  isPopular: boolean;
}

export interface MockBarber {
  id: string;
  slug: string;
  name: string;
  grade: "TOP" | "SENIOR" | "MASTER" | "JUNIOR";
  experienceYears: number;
  bio: string;
  approach: string;
  specialties: string[];
  avatarUrl: string;
  ratingAvg: number;
  reviewsCount: number;
  nearestSlot: string;
  gallery: Array<{ id: string; imageUrl: string; caption: string }>;
}

export interface MockReview {
  id: string;
  barberId: string;
  barberName: string;
  clientName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export const MOCK_CATEGORIES: MockCategory[] = [
  { id: "cat-1", name: "Стрижки", slug: "haircuts" },
  { id: "cat-2", name: "Борода и бритьё", slug: "beard" },
  { id: "cat-3", name: "Комплексы", slug: "complex" },
  { id: "cat-4", name: "Уход", slug: "care" },
];

export const MOCK_SERVICES: MockService[] = [
  {
    id: "srv-1",
    categoryId: "cat-1",
    categorySlug: "haircuts",
    name: "Мужская стрижка",
    description: "Консультация, подбор формы, мытьё головы, стрижка машинкой и ножницами, укладка.",
    durationMinutes: 60,
    price: 180000,
    isPopular: true,
  },
  {
    id: "srv-2",
    categoryId: "cat-1",
    categorySlug: "haircuts",
    name: "Фейд / Skin Fade",
    description: "Чистый переход в ноль с акцентом на геометрию и баланс пропорций.",
    durationMinutes: 45,
    price: 160000,
    isPopular: true,
  },
  {
    id: "srv-3",
    categoryId: "cat-2",
    categorySlug: "beard",
    name: "Моделирование бороды",
    description: "Оформление контуров, распаривание горячим полотенцем, масло и бальзам.",
    durationMinutes: 45,
    price: 120000,
    isPopular: true,
  },
  {
    id: "srv-4",
    categoryId: "cat-2",
    categorySlug: "beard",
    name: "Королевское бритьё",
    description: "Классическое бритьё опасной бритвой с двумя компрессами и успокаивающим уходом.",
    durationMinutes: 45,
    price: 140000,
    isPopular: false,
  },
  {
    id: "srv-5",
    categoryId: "cat-3",
    categorySlug: "complex",
    name: "Стрижка + Борода",
    description: "Фирменный комплекс: полная смена образа с выверенной формой волос и бороды.",
    durationMinutes: 90,
    price: 270000,
    isPopular: true,
  },
  {
    id: "srv-6",
    categoryId: "cat-3",
    categorySlug: "complex",
    name: "Black Club Ritual",
    description: "Стрижка, борода, чёрная маска, скраб и уход за кожей головы с массажем.",
    durationMinutes: 120,
    price: 380000,
    isPopular: false,
  },
  {
    id: "srv-7",
    categoryId: "cat-4",
    categorySlug: "care",
    name: "Уход за кожей лица",
    description: "Очищение, паровая подготовка, маска с активированным углём и увлажнение.",
    durationMinutes: 30,
    price: 110000,
    isPopular: false,
  },
  {
    id: "srv-8",
    categoryId: "cat-4",
    categorySlug: "care",
    name: "Тонирование седины",
    description: "Естественное затемнение волос или бороды без резких границ.",
    durationMinutes: 30,
    price: 130000,
    isPopular: false,
  },
];

export const MOCK_BARBERS: MockBarber[] = [
  {
    id: "brb-1",
    slug: "aziz-karimov",
    name: "Азиз Каримов",
    grade: "TOP",
    experienceYears: 9,
    bio: "Шеф-барбер и основатель стиля NOIR BLADE. Специализируется на архитектурных мужских стрижках и чистых фейдах.",
    approach: "Сначала анализирую рост волос и форму черепа — затем строю силуэт, который держит форму без долгой укладки.",
    specialties: ["Skin Fade", "Классика", "Борода", "Подбор образа"],
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=900&q=85",
    ratingAvg: 4.98,
    reviewsCount: 124,
    nearestSlot: "Сегодня, 16:30",
    gallery: [
      { id: "g1", imageUrl: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=900&q=85", caption: "Чистый skin fade с текстурой" },
      { id: "g2", imageUrl: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=900&q=85", caption: "Моделирование бороды" },
      { id: "g3", imageUrl: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=900&q=85", caption: "Классическая укладка" },
    ],
  },
  {
    id: "brb-2",
    slug: "timur-rahimov",
    name: "Тимур Рахимов",
    grade: "SENIOR",
    experienceYears: 7,
    bio: "Мастер классических форм и королевского бритья. Работает спокойно, точно и без спешки.",
    approach: "Хорошая стрижка — это тишина, внимание к деталям и ощущение свежести ещё три недели после визита.",
    specialties: ["Королевское бритьё", "Кроп", "Стрижка ножницами"],
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=900&q=85",
    ratingAvg: 4.92,
    reviewsCount: 89,
    nearestSlot: "Сегодня, 18:00",
    gallery: [
      { id: "g4", imageUrl: "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=900&q=85", caption: "Работа в классическом стиле" },
      { id: "g5", imageUrl: "https://images.unsplash.com/photo-1605497788044-5a32c7078486?w=900&q=85", caption: "Оформление контуров" },
    ],
  },
  {
    id: "brb-3",
    slug: "sardor-alimov",
    name: "Сардор Алимов",
    grade: "SENIOR",
    experienceYears: 6,
    bio: "Эксперт по современным текстурным стрижкам, удлинённым формам и камуфляжу седины.",
    approach: "Объединяю европейский минимализм и индивидуальную динамику, чтобы стрижка выглядела естественно каждый день.",
    specialties: ["Текстурный кроп", "Удлинённые стрижки", "Тонирование"],
    avatarUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=900&q=85",
    ratingAvg: 4.95,
    reviewsCount: 76,
    nearestSlot: "Завтра, 11:00",
    gallery: [
      { id: "g6", imageUrl: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=900&q=85", caption: "Текстурный кроп" },
      { id: "g7", imageUrl: "https://images.unsplash.com/photo-1593702288056-7927b442d0fa?w=900&q=85", caption: "Премиальный уход" },
    ],
  },
  {
    id: "brb-4",
    slug: "javohir-nazarov",
    name: "Жавохир Назаров",
    grade: "MASTER",
    experienceYears: 4,
    bio: "Быстрый и аккуратный барбер с сильным чувством пропорций. Любимец постоянных клиентов за идеальные линии бороды.",
    approach: "Чёткая геометрия, комфортное общение и абсолютная чистота инструмента.",
    specialties: ["Фейд", "Линии бороды", "Укладка"],
    avatarUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=900&q=85",
    ratingAvg: 4.88,
    reviewsCount: 54,
    nearestSlot: "Сегодня, 15:00",
    gallery: [
      { id: "g8", imageUrl: "https://images.unsplash.com/photo-1517832606299-7ae9b720a186?w=900&q=85", caption: "Фейд и борода" },
    ],
  },
];

export const MOCK_REVIEWS: MockReview[] = [
  {
    id: "rev-1",
    barberId: "brb-1",
    barberName: "Азиз Каримов",
    clientName: "Рустам Исмаилов",
    rating: 5,
    comment: "Лучший фейд в городе. Атмосфера как в закрытом клубе, всё точно по времени и без лишней суеты.",
    createdAt: "2026-12-20",
  },
  {
    id: "rev-2",
    barberId: "brb-2",
    barberName: "Тимур Рахимов",
    clientName: "Фаррух Юсупов",
    rating: 5,
    comment: "Королевское бритьё у Тимура — настоящий ритуал. Выходишь совершенно другим человеком.",
    createdAt: "2026-12-18",
  },
  {
    id: "rev-3",
    barberId: "brb-3",
    barberName: "Сардор Алимов",
    clientName: "Даниил Ким",
    rating: 5,
    comment: "Сардор сделал идеальный текстурный кроп. Укладка утром занимает ровно минуту.",
    createdAt: "2026-12-14",
  },
  {
    id: "rev-4",
    barberId: "brb-4",
    barberName: "Жавохир Назаров",
    clientName: "Александр Петров",
    rating: 5,
    comment: "Очень аккуратные линии бороды и отличный эспрессо. Записываюсь теперь только через Telegram.",
    createdAt: "2026-12-10",
  },
];
