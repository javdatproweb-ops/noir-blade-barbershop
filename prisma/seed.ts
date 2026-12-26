import { PrismaClient, BarberGrade, BookingSource, BookingStatus, ExceptionStatus, ExceptionType, PaymentStatus, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding NOIR BLADE barbershop database...");

  const adminPasswordHash = await bcrypt.hash("Admin123!", 10);
  const barberPasswordHash = await bcrypt.hash("Barber123!", 10);

  await prisma.user.upsert({
    where: { login: "admin" },
    update: {},
    create: {
      login: "admin",
      passwordHash: adminPasswordHash,
      role: UserRole.ADMIN,
      name: "Управляющий NOIR BLADE",
    },
  });

  const categoriesData = [
    { slug: "haircuts", name: "Стрижки", sortOrder: 1 },
    { slug: "beard", name: "Борода и бритьё", sortOrder: 2 },
    { slug: "complex", name: "Комплексы", sortOrder: 3 },
    { slug: "care", name: "Уход", sortOrder: 4 },
  ];

  const categories = new Map<string, string>();
  for (const cat of categoriesData) {
    const record = await prisma.serviceCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, sortOrder: cat.sortOrder },
      create: cat,
    });
    categories.set(cat.slug, record.id);
  }

  const servicesData = [
    {
      categorySlug: "haircuts",
      name: "Мужская стрижка",
      description: "Консультация, подбор формы, мытьё головы, стрижка машинкой и ножницами, укладка.",
      durationMinutes: 60,
      price: 180000,
      isPopular: true,
      sortOrder: 1,
    },
    {
      categorySlug: "haircuts",
      name: "Фейд / Skin Fade",
      description: "Чистый переход в ноль с акцентом на геометрию и баланс пропорций.",
      durationMinutes: 45,
      price: 160000,
      isPopular: true,
      sortOrder: 2,
    },
    {
      categorySlug: "beard",
      name: "Моделирование бороды",
      description: "Оформление контуров, распаривание горячим полотенцем, масло и бальзам.",
      durationMinutes: 45,
      price: 120000,
      isPopular: true,
      sortOrder: 3,
    },
    {
      categorySlug: "beard",
      name: "Королевское бритьё",
      description: "Классическое бритьё опасной бритвой с двумя компрессами и успокаивающим уходом.",
      durationMinutes: 45,
      price: 140000,
      isPopular: false,
      sortOrder: 4,
    },
    {
      categorySlug: "complex",
      name: "Стрижка + Борода",
      description: "Фирменный комплекс: полная смена образа с выверенной формой волос и бороды.",
      durationMinutes: 90,
      price: 270000,
      isPopular: true,
      sortOrder: 5,
    },
    {
      categorySlug: "complex",
      name: "Black Club Ritual",
      description: "Стрижка, борода, чёрная маска, скраб и уход за кожей головы с массажем.",
      durationMinutes: 120,
      price: 380000,
      isPopular: false,
      sortOrder: 6,
    },
    {
      categorySlug: "care",
      name: "Уход за кожей лица",
      description: "Очищение, паровая подготовка, маска с активированным углём и увлажнение.",
      durationMinutes: 30,
      price: 110000,
      isPopular: false,
      sortOrder: 7,
    },
    {
      categorySlug: "care",
      name: "Тонирование седины",
      description: "Естественное затемнение волос или бороды без резких границ и эффекта окрашивания.",
      durationMinutes: 30,
      price: 130000,
      isPopular: false,
      sortOrder: 8,
    },
  ];

  const existingServices = await prisma.service.findMany();
  const services = [];
  if (existingServices.length === 0) {
    for (const s of servicesData) {
      const created = await prisma.service.create({
        data: {
          categoryId: categories.get(s.categorySlug)!,
          name: s.name,
          description: s.description,
          durationMinutes: s.durationMinutes,
          price: s.price,
          isPopular: s.isPopular,
          sortOrder: s.sortOrder,
        },
      });
      services.push(created);
    }
  } else {
    services.push(...existingServices);
  }

  const barbersData = [
    {
      login: "aziz",
      slug: "aziz-karimov",
      name: "Азиз Каримов",
      grade: BarberGrade.TOP,
      experienceYears: 9,
      bio: "Шеф-барбер и основатель стиля NOIR BLADE. Специализируется на архитектурных мужских стрижках и чистых фейдах.",
      approach: "Сначала анализирую рост волос и форму черепа — затем строю силуэт, который держит форму без долгой укладки.",
      specialties: ["Skin Fade", "Классика", "Борода", "Подбор образа"],
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=900&q=85",
      sortOrder: 1,
      ratingAvg: 4.98,
      reviewsCount: 2,
      gallery: [
        { url: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=900&q=85", caption: "Чистый skin fade с текстурой" },
        { url: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=900&q=85", caption: "Моделирование бороды" },
        { url: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=900&q=85", caption: "Классическая укладка" },
      ],
    },
    {
      login: "timur",
      slug: "timur-rahimov",
      name: "Тимур Рахимов",
      grade: BarberGrade.SENIOR,
      experienceYears: 7,
      bio: "Мастер классических форм и королевского бритья. Работает спокойно, точно и без спешки.",
      approach: "Хорошая стрижка — это тишина, внимание к деталям и ощущение свежести ещё три недели после визита.",
      specialties: ["Королевское бритьё", "Кроп", "Стрижка ножницами"],
      avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=900&q=85",
      sortOrder: 2,
      ratingAvg: 4.92,
      reviewsCount: 2,
      gallery: [
        { url: "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=900&q=85", caption: "Работа в классическом стиле" },
        { url: "https://images.unsplash.com/photo-1605497788044-5a32c7078486?w=900&q=85", caption: "Оформление контуров" },
      ],
    },
    {
      login: "sardor",
      slug: "sardor-alimov",
      name: "Сардор Алимов",
      grade: BarberGrade.SENIOR,
      experienceYears: 6,
      bio: "Эксперт по современным текстурным стрижкам, удлинённым формам и камуфляжу седины.",
      approach: "Объединяю европейский минимализм и индивидуальную динамику, чтобы стрижка выглядела естественно в любой день.",
      specialties: ["Текстурный кроп", "Удлинённые стрижки", "Тонирование"],
      avatarUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=900&q=85",
      sortOrder: 3,
      ratingAvg: 4.95,
      reviewsCount: 1,
      gallery: [
        { url: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=900&q=85", caption: "Текстурный кроп" },
        { url: "https://images.unsplash.com/photo-1593702288056-7927b442d0fa?w=900&q=85", caption: "Премиальный уход" },
      ],
    },
    {
      login: "javohir",
      slug: "javohir-nazarov",
      name: "Жавохир Назаров",
      grade: BarberGrade.MASTER,
      experienceYears: 4,
      bio: "Быстрый и аккуратный барбер с сильным чувством пропорций. Любимец постоянных клиентов за идеальные линии бороды.",
      approach: "Чёткая геометрия, комфортное общение и абсолютная чистота инструмента.",
      specialties: ["Фейд", "Линии бороды", "Укладка"],
      avatarUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=900&q=85",
      sortOrder: 4,
      ratingAvg: 4.88,
      reviewsCount: 1,
      gallery: [
        { url: "https://images.unsplash.com/photo-1517832606299-7ae9b720a186?w=900&q=85", caption: "Фейд и борода" },
      ],
    },
  ];

  const barbers = [];
  for (const b of barbersData) {
    const user = await prisma.user.upsert({
      where: { login: b.login },
      update: {},
      create: {
        login: b.login,
        passwordHash: barberPasswordHash,
        role: UserRole.BARBER,
        name: b.name,
      },
    });

    const barber = await prisma.barber.upsert({
      where: { slug: b.slug },
      update: {},
      create: {
        userId: user.id,
        slug: b.slug,
        name: b.name,
        grade: b.grade,
        experienceYears: b.experienceYears,
        bio: b.bio,
        approach: b.approach,
        specialties: b.specialties,
        avatarUrl: b.avatarUrl,
        sortOrder: b.sortOrder,
        ratingAvg: b.ratingAvg,
        reviewsCount: b.reviewsCount,
      },
    });

    barbers.push(barber);

    const galleryCount = await prisma.barberGalleryItem.count({ where: { barberId: barber.id } });
    if (galleryCount === 0) {
      await prisma.barberGalleryItem.createMany({
        data: b.gallery.map((g, idx) => ({
          barberId: barber.id,
          imageUrl: g.url,
          caption: g.caption,
          sortOrder: idx + 1,
        })),
      });
    }

    for (const s of services) {
      await prisma.barberService.upsert({
        where: { barberId_serviceId: { barberId: barber.id, serviceId: s.id } },
        update: {},
        create: {
          barberId: barber.id,
          serviceId: s.id,
          customPrice: b.grade === BarberGrade.TOP ? s.price + 40000 : null,
        },
      });
    }

    for (let day = 0; day <= 6; day++) {
      await prisma.workingHours.upsert({
        where: { barberId_dayOfWeek: { barberId: barber.id, dayOfWeek: day } },
        update: {},
        create: {
          barberId: barber.id,
          dayOfWeek: day,
          isWorking: day !== 1 || b.sortOrder % 2 === 0, // часть мастеров отдыхает в понедельник
          startTime: "10:00",
          endTime: "21:00",
          breakStart: "14:00",
          breakEnd: "15:00",
        },
      });
    }
  }

  // Schedule exception example (upcoming day off for second barber)
  const existingExceptions = await prisma.scheduleException.count();
  if (existingExceptions === 0 && barbers[1]) {
    const inThreeDays = new Date();
    inThreeDays.setUTCDate(inThreeDays.getUTCDate() + 3);
    await prisma.scheduleException.create({
      data: {
        barberId: barbers[1].id,
        type: ExceptionType.DAY_OFF,
        date: inThreeDays,
        note: "Личный выходной",
        status: ExceptionStatus.APPROVED,
      },
    });
  }

  // Sample clients, bookings, reviews
  const existingClients = await prisma.client.count();
  if (existingClients === 0 && barbers.length >= 4 && services.length >= 5) {
    const clientNames = [
      { name: "Рустам Исмаилов", phone: "+998901234567" },
      { name: "Даниил Ким", phone: "+998909876543" },
      { name: "Фаррух Юсупов", phone: "+998935551122" },
      { name: "Александр Петров", phone: "+998977778899" },
    ];

    const createdClients = [];
    for (const c of clientNames) {
      createdClients.push(await prisma.client.create({ data: c }));
    }

    const now = new Date();
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    yesterday.setUTCHours(10, 0, 0, 0);

    const b1 = await prisma.booking.create({
      data: {
        clientId: createdClients[0].id,
        barberId: barbers[0].id,
        serviceId: services[4].id,
        startsAt: yesterday,
        endsAt: new Date(yesterday.getTime() + 90 * 60 * 1000),
        price: 310000,
        durationMinutes: 90,
        status: BookingStatus.COMPLETED,
        source: BookingSource.WEBSITE,
        paymentStatus: PaymentStatus.PAID,
      },
    });

    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    tomorrow.setUTCHours(11, 0, 0, 0);

    await prisma.booking.create({
      data: {
        clientId: createdClients[1].id,
        barberId: barbers[0].id,
        serviceId: services[0].id,
        startsAt: tomorrow,
        endsAt: new Date(tomorrow.getTime() + 60 * 60 * 1000),
        price: 220000,
        durationMinutes: 60,
        status: BookingStatus.CONFIRMED,
        source: BookingSource.TELEGRAM_MINI_APP,
        paymentStatus: PaymentStatus.UNPAID,
      },
    });

    await prisma.clientNote.create({
      data: {
        clientId: createdClients[0].id,
        barberId: barbers[0].id,
        note: "Высокий фейд 0.5, сверху оставлять 4 см, матовая глина.",
      },
    });

    await prisma.review.createMany({
      data: [
        {
          bookingId: b1.id,
          clientId: createdClients[0].id,
          barberId: barbers[0].id,
          rating: 5,
          comment: "Лучший фейд в городе. Атмосфера как в закрытом клубе, всё точно по времени.",
          isPublished: true,
        },
        {
          clientId: createdClients[1].id,
          barberId: barbers[0].id,
          rating: 5,
          comment: "Азиз идеально чувствует форму. Хожу уже второй год и ни разу не пожалел.",
          isPublished: true,
        },
        {
          clientId: createdClients[2].id,
          barberId: barbers[1].id,
          rating: 5,
          comment: "Королевское бритьё у Тимура — настоящий ритуал. Очень расслабляет.",
          isPublished: true,
        },
        {
          clientId: createdClients[3].id,
          barberId: barbers[1].id,
          rating: 5,
          comment: "Спокойная музыка, вкусный эспрессо и безупречный сервис.",
          isPublished: true,
        },
        {
          clientId: createdClients[2].id,
          barberId: barbers[2].id,
          rating: 5,
          comment: "Сардор сделал отличный текстурный кроп, укладка занимает ровно минуту.",
          isPublished: true,
        },
        {
          clientId: createdClients[3].id,
          barberId: barbers[3].id,
          rating: 5,
          comment: "Очень аккуратное моделирование бороды. Обязательно вернусь.",
          isPublished: true,
        },
      ],
    });
  }

  console.log("Seed completed successfully.");
  console.log("Admin credentials: admin / Admin123!");
  console.log("Barber credentials: aziz / Barber123! (timur, sardor, javohir)");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
