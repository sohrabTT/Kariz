import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({ url: "file:./prisma/dev.db" });
const prisma = new PrismaClient({ adapter });

async function main() {
  const tag = await prisma.tag.create({
    data: { name: "مشتری ویژه", color: "amber" },
  });
  console.log("created tag:", tag);

  const sale = await prisma.sale.create({
    data: {
      first_name: "سارا",
      last_name: "محمدی",
      email: "sara.mohammadi@atomic.dev",
      administrator: true,
      user_id: "test-uuid-" + Date.now(),
    },
  });
  console.log("created sale:", sale);

  const company = await prisma.company.create({
    data: { name: "صنایع پارس", sector: "تولیدی", sale: { connect: { id: sale.id } } },
  });
  console.log("created company:", company);

  const contact = await prisma.contact.create({
    data: {
      first_name: "علی",
      last_name: "رضایی",
      status: "warm",
      tags: JSON.stringify([1, 2]),
      company: { connect: { id: company.id } },
      sale: { connect: { id: sale.id } },
    },
  });
  console.log("created contact:", contact);

  const counts = await Promise.all([
    prisma.tag.count(),
    prisma.sale.count(),
    prisma.company.count(),
    prisma.contact.count(),
  ]);
  console.log("counts [tag, sale, company, contact]:", counts);
}

main()
  .catch((e) => {
    console.error("FAILED:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
