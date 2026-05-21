import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Əvvəlki məlumatları təmizləyək
  await prisma.product.deleteMany({});

  console.log('Seed: Məhsullar yaradılır...');

  await prisma.product.createMany({
    data: [
      {
        name: 'iPhone 15 Pro',
        description: 'Titanium dizayn, A17 Pro çip, 48MP kamera sistemi ilə ən yeni iPhone modeli.',
        price: 2499.00,
        imageUrl: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500',
        category: 'Elektronika',
        stock: 15,
      },
      {
        name: 'Sony WH-1000XM5',
        description: 'Sənayenin ən yaxşı aktiv səsboğma (ANC) texnologiyasına malik simsiz qulaqlıq.',
        price: 649.00,
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
        category: 'Elektronika',
        stock: 25,
      },
      {
        name: 'Dəri Gödəkcə (Premium)',
        description: '100% təbii dəridən hazırlanmış, şık və davamlı payız-qış gödəkcəsi.',
        price: 189.90,
        imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500',
        category: 'Geyim',
        stock: 30,
      },
      {
        name: 'Nike Air Max 270',
        description: 'Gündəlik istifadə üçün dizayn edilmiş rahat və idman üslublu ayaqqabı.',
        price: 259.00,
        imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
        category: 'Geyim',
        stock: 20,
      },
      {
        name: 'Mexaniki İdman Saatı',
        description: 'Paslanmaz polad korpus, suya davamlı və avtomatik mexanizmə malik qol saatı.',
        price: 399.00,
        imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
        category: 'Aksesuar',
        stock: 10,
      }
    ],
  });

  console.log('Seed: Uğurla tamamlandı.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
