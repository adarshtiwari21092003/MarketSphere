import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';

const prisma = new PrismaClient();

const products = [
  { id:'p1', name:'Studio Wireless Headphones', category:'Electronics', price:129.99, oldPrice:169.99, rating:4.8, reviews:248, image:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900', badge:'BESTSELLER', seller:'Nova Audio', stock:24, description:'Immersive sound, soft-touch comfort and all-day battery life.' },
  { id:'p2', name:'Everyday Carry Backpack', category:'Accessories', price:74, oldPrice:96, rating:4.7, reviews:183, image:'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900', badge:'TRENDING', seller:'Northline', stock:18, description:'A thoughtfully organized backpack for work and weekends.' },
  { id:'p3', name:'Minimal Ceramic Set', category:'Home', price:48, oldPrice:60, rating:4.9, reviews:96, image:'https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?w=900', badge:'NEW', seller:'Form & Field', stock:32, description:'A beautiful everyday ceramic set with a handcrafted finish.' },
  { id:'p4', name:'Essential Running Shoes', category:'Fashion', price:98, oldPrice:120, rating:4.6, reviews:321, image:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900', badge:'POPULAR', seller:'Stride Co.', stock:12, description:'Lightweight support designed to keep you moving.' },
  { id:'p5', name:'Smart Desk Lamp', category:'Home', price:59, oldPrice:79, rating:4.5, reviews:74, image:'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900', badge:'SALE', seller:'Luma Living', stock:41, description:'A clean, adjustable light for focused work.' },
  { id:'p6', name:'Daily Skincare Kit', category:'Beauty', price:39, oldPrice:52, rating:4.8, reviews:155, image:'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=900', badge:'EDITOR PICK', seller:'Kindred Skin', stock:29, description:'A simple daily ritual with gentle essentials.' },
  { id:'p7', name:'Modern Analog Watch', category:'Accessories', price:145, oldPrice:185, rating:4.7, reviews:112, image:'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900', badge:'LIMITED', seller:'Atelier Time', stock:9, description:'A refined everyday timepiece with a clean silhouette.' },
  { id:'p8', name:'Weekend Coffee Kit', category:'Home', price:42, oldPrice:55, rating:4.9, reviews:88, image:'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=900', badge:'FAN FAVORITE', seller:'Daily Ritual', stock:20, description:'Everything you need for a slower, better coffee ritual.' }
];

async function main() {
  for (const item of products) {
    const email = `seed-${item.id}@marketsphere.invalid`;

    const user = await prisma.user.upsert({
      where: { email },
      update: { name: item.seller, role: 'SELLER' },
      create: {
        email,
        name: item.seller,
        role: 'SELLER',
        passwordHash: await bcrypt.hash(randomUUID(), 10)
      }
    });

    const seller = await prisma.seller.upsert({
      where: { userId: user.id },
      update: { storeName: item.seller, status: 'ACTIVE' },
      create: {
        userId: user.id,
        storeName: item.seller,
        status: 'ACTIVE'
      }
    });

    const category = await prisma.category.upsert({
      where: { name: item.category },
      update: {},
      create: { name: item.category }
    });

    await prisma.product.upsert({
      where: { id: item.id },
      update: {
        name: item.name,
        description: item.description,
        price: item.price,
        oldPrice: item.oldPrice,
        rating: item.rating,
        reviewCount: item.reviews,
        badge: item.badge,
        imageUrl: item.image,
        sellerId: seller.id,
        categoryId: category.id,
        active: true
      },
      create: {
        id: item.id,
        name: item.name,
        description: item.description,
        price: item.price,
        oldPrice: item.oldPrice,
        rating: item.rating,
        reviewCount: item.reviews,
        badge: item.badge,
        imageUrl: item.image,
        sellerId: seller.id,
        categoryId: category.id,
        active: true
      }
    });

    await prisma.variant.upsert({
      where: { sku: `MS-${item.id.toUpperCase()}` },
      update: { stock: item.stock, reserved: 0 },
      create: {
        productId: item.id,
        sku: `MS-${item.id.toUpperCase()}`,
        attributes: {},
        stock: item.stock
      }
    });

    console.log(`Seeded: ${item.id} - ${item.name}`);
  }

  console.log('MarketSphere product seeding completed.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
