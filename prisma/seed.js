const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.product.createMany({
    data: [
      { name: "Retro Camera", description: "90s vintage style", price: 150, imageUrl: "https://placehold.co/400" },
      { name: "Smart Watch", description: "Latest tech", price: 299, imageUrl: "https://placehold.co/400" },
    ],
  });
  console.log("Seed successful!");
}
main().finally(() => prisma.$disconnect());