
import 'dotenv/config';

import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL is not defined.');
}

const adapter = new PrismaPg({
  connectionString: databaseUrl,
});

const prisma = new PrismaClient({ adapter });

const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const catalogue = [
  {
    brand: 'Dior',
    fragrances: [
      {
        name: 'Sauvage',
        concentration: 'EDT',
        gender: 'MEN',
        releaseYear: 2015,
        notes: [
          ['Bergamot', 'TOP'],
          ['Pepper', 'TOP'],
          ['Lavender', 'MIDDLE'],
          ['Ambroxan', 'BASE'],
          ['Cedar', 'BASE'],
        ],
      },
      {
        name: 'Sauvage',
        concentration: 'EDP',
        gender: 'MEN',
        releaseYear: 2018,
        notes: [
          ['Bergamot', 'TOP'],
          ['Nutmeg', 'TOP'],
          ['Lavender', 'MIDDLE'],
          ['Vanilla', 'BASE'],
          ['Ambroxan', 'BASE'],
        ],
      },
      {
        name: 'Homme Intense',
        concentration: 'EDP',
        gender: 'MEN',
        releaseYear: 2011,
        notes: [
          ['Lavender', 'TOP'],
          ['Iris', 'MIDDLE'],
          ['Pear', 'MIDDLE'],
          ['Cedar', 'BASE'],
          ['Vetiver', 'BASE'],
        ],
      },
    ],
  },
  {
    brand: 'Chanel',
    fragrances: [
      {
        name: 'Bleu de Chanel',
        concentration: 'EDT',
        gender: 'MEN',
        releaseYear: 2010,
        notes: [
          ['Citrus', 'TOP'],
          ['Mint', 'TOP'],
          ['Ginger', 'MIDDLE'],
          ['Jasmine', 'MIDDLE'],
          ['Sandalwood', 'BASE'],
        ],
      },
      {
        name: 'Bleu de Chanel',
        concentration: 'EDP',
        gender: 'MEN',
        releaseYear: 2014,
        notes: [
          ['Grapefruit', 'TOP'],
          ['Mint', 'TOP'],
          ['Ginger', 'MIDDLE'],
          ['Incense', 'BASE'],
          ['Sandalwood', 'BASE'],
        ],
      },
      {
        name: 'Coco Mademoiselle',
        concentration: 'EDP',
        gender: 'WOMEN',
        releaseYear: 2001,
        notes: [
          ['Orange', 'TOP'],
          ['Bergamot', 'TOP'],
          ['Rose', 'MIDDLE'],
          ['Jasmine', 'MIDDLE'],
          ['Patchouli', 'BASE'],
          ['Vanilla', 'BASE'],
        ],
      },
    ],
  },
  {
    brand: 'Yves Saint Laurent',
    fragrances: [
      {
        name: 'Y',
        concentration: 'EDP',
        gender: 'MEN',
        releaseYear: 2018,
        notes: [
          ['Apple', 'TOP'],
          ['Ginger', 'TOP'],
          ['Sage', 'MIDDLE'],
          ['Juniper', 'MIDDLE'],
          ['Tonka Bean', 'BASE'],
          ['Cedar', 'BASE'],
        ],
      },
      {
        name: 'La Nuit de L Homme',
        concentration: 'EDT',
        gender: 'MEN',
        releaseYear: 2009,
        notes: [
          ['Cardamom', 'TOP'],
          ['Lavender', 'MIDDLE'],
          ['Cedar', 'BASE'],
          ['Vetiver', 'BASE'],
        ],
      },
      {
        name: 'Libre',
        concentration: 'EDP',
        gender: 'WOMEN',
        releaseYear: 2019,
        notes: [
          ['Lavender', 'TOP'],
          ['Mandarin Orange', 'TOP'],
          ['Orange Blossom', 'MIDDLE'],
          ['Jasmine', 'MIDDLE'],
          ['Vanilla', 'BASE'],
          ['Ambergris', 'BASE'],
        ],
      },
    ],
  },
  {
    brand: 'Giorgio Armani',
    fragrances: [
      {
        name: 'Acqua di Gio Profondo',
        concentration: 'EDP',
        gender: 'MEN',
        releaseYear: 2020,
        notes: [
          ['Sea Notes', 'TOP'],
          ['Bergamot', 'TOP'],
          ['Rosemary', 'MIDDLE'],
          ['Lavender', 'MIDDLE'],
          ['Patchouli', 'BASE'],
          ['Musk', 'BASE'],
        ],
      },
      {
        name: 'Stronger With You Intensely',
        concentration: 'EDP',
        gender: 'MEN',
        releaseYear: 2019,
        notes: [
          ['Pink Pepper', 'TOP'],
          ['Juniper', 'TOP'],
          ['Cinnamon', 'MIDDLE'],
          ['Toffee', 'MIDDLE'],
          ['Vanilla', 'BASE'],
          ['Tonka Bean', 'BASE'],
        ],
      },
      {
        name: 'My Way',
        concentration: 'EDP',
        gender: 'WOMEN',
        releaseYear: 2020,
        notes: [
          ['Bergamot', 'TOP'],
          ['Orange Blossom', 'TOP'],
          ['Tuberose', 'MIDDLE'],
          ['Jasmine', 'MIDDLE'],
          ['Vanilla', 'BASE'],
          ['Cedar', 'BASE'],
        ],
      },
    ],
  },
  {
    brand: 'Tom Ford',
    fragrances: [
      {
        name: 'Oud Wood',
        concentration: 'EDP',
        gender: 'UNISEX',
        releaseYear: 2007,
        notes: [
          ['Cardamom', 'TOP'],
          ['Rosewood', 'TOP'],
          ['Oud', 'MIDDLE'],
          ['Sandalwood', 'MIDDLE'],
          ['Vanilla', 'BASE'],
          ['Amber', 'BASE'],
        ],
      },
      {
        name: 'Tobacco Vanille',
        concentration: 'EDP',
        gender: 'UNISEX',
        releaseYear: 2007,
        notes: [
          ['Tobacco', 'TOP'],
          ['Spices', 'TOP'],
          ['Vanilla', 'MIDDLE'],
          ['Cacao', 'MIDDLE'],
          ['Dried Fruits', 'BASE'],
          ['Woody Notes', 'BASE'],
        ],
      },
      {
        name: 'Neroli Portofino',
        concentration: 'EDP',
        gender: 'UNISEX',
        releaseYear: 2011,
        notes: [
          ['Bergamot', 'TOP'],
          ['Lemon', 'TOP'],
          ['Neroli', 'MIDDLE'],
          ['Orange Blossom', 'MIDDLE'],
          ['Amber', 'BASE'],
          ['Musk', 'BASE'],
        ],
      },
    ],
  },
  {
    brand: 'Creed',
    fragrances: [
      {
        name: 'Aventus',
        concentration: 'EDP',
        gender: 'MEN',
        releaseYear: 2010,
        notes: [
          ['Pineapple', 'TOP'],
          ['Blackcurrant', 'TOP'],
          ['Bergamot', 'TOP'],
          ['Birch', 'MIDDLE'],
          ['Jasmine', 'MIDDLE'],
          ['Musk', 'BASE'],
          ['Oakmoss', 'BASE'],
        ],
      },
      {
        name: 'Green Irish Tweed',
        concentration: 'EDP',
        gender: 'MEN',
        releaseYear: 1985,
        notes: [
          ['Lemon', 'TOP'],
          ['Verbena', 'TOP'],
          ['Violet Leaf', 'MIDDLE'],
          ['Iris', 'MIDDLE'],
          ['Sandalwood', 'BASE'],
          ['Ambergris', 'BASE'],
        ],
      },
      {
        name: 'Silver Mountain Water',
        concentration: 'EDP',
        gender: 'UNISEX',
        releaseYear: 1995,
        notes: [
          ['Bergamot', 'TOP'],
          ['Mandarin Orange', 'TOP'],
          ['Green Tea', 'MIDDLE'],
          ['Blackcurrant', 'MIDDLE'],
          ['Musk', 'BASE'],
          ['Sandalwood', 'BASE'],
        ],
      },
    ],
  },
  {
    brand: 'Versace',
    fragrances: [
      {
        name: 'Eros',
        concentration: 'EDT',
        gender: 'MEN',
        releaseYear: 2012,
        notes: [
          ['Mint', 'TOP'],
          ['Green Apple', 'TOP'],
          ['Lemon', 'TOP'],
          ['Tonka Bean', 'MIDDLE'],
          ['Geranium', 'MIDDLE'],
          ['Vanilla', 'BASE'],
          ['Cedar', 'BASE'],
        ],
      },
      {
        name: 'Dylan Blue',
        concentration: 'EDT',
        gender: 'MEN',
        releaseYear: 2016,
        notes: [
          ['Bergamot', 'TOP'],
          ['Grapefruit', 'TOP'],
          ['Black Pepper', 'MIDDLE'],
          ['Ambroxan', 'BASE'],
          ['Musk', 'BASE'],
        ],
      },
      {
        name: 'Bright Crystal',
        concentration: 'EDT',
        gender: 'WOMEN',
        releaseYear: 2006,
        notes: [
          ['Yuzu', 'TOP'],
          ['Pomegranate', 'TOP'],
          ['Peony', 'MIDDLE'],
          ['Magnolia', 'MIDDLE'],
          ['Musk', 'BASE'],
          ['Amber', 'BASE'],
        ],
      },
    ],
  },
  {
    brand: 'Jean Paul Gaultier',
    fragrances: [
      {
        name: 'Le Male',
        concentration: 'EDT',
        gender: 'MEN',
        releaseYear: 1995,
        notes: [
          ['Mint', 'TOP'],
          ['Lavender', 'TOP'],
          ['Cardamom', 'MIDDLE'],
          ['Cinnamon', 'MIDDLE'],
          ['Vanilla', 'BASE'],
          ['Tonka Bean', 'BASE'],
        ],
      },
      {
        name: 'Le Male Le Parfum',
        concentration: 'EDP',
        gender: 'MEN',
        releaseYear: 2020,
        notes: [
          ['Cardamom', 'TOP'],
          ['Lavender', 'MIDDLE'],
          ['Iris', 'MIDDLE'],
          ['Vanilla', 'BASE'],
          ['Woody Notes', 'BASE'],
        ],
      },
      {
        name: 'Ultra Male',
        concentration: 'EDT',
        gender: 'MEN',
        releaseYear: 2015,
        notes: [
          ['Pear', 'TOP'],
          ['Lemon', 'TOP'],
          ['Cinnamon', 'MIDDLE'],
          ['Lavender', 'MIDDLE'],
          ['Vanilla', 'BASE'],
          ['Amber', 'BASE'],
        ],
      },
    ],
  },
  {
    brand: 'Maison Francis Kurkdjian',
    fragrances: [
      {
        name: 'Baccarat Rouge 540',
        concentration: 'EDP',
        gender: 'UNISEX',
        releaseYear: 2015,
        notes: [
          ['Saffron', 'TOP'],
          ['Jasmine', 'TOP'],
          ['Amberwood', 'MIDDLE'],
          ['Ambergris', 'MIDDLE'],
          ['Fir Resin', 'BASE'],
          ['Cedar', 'BASE'],
        ],
      },
      {
        name: 'Gentle Fluidity Silver',
        concentration: 'EDP',
        gender: 'UNISEX',
        releaseYear: 2019,
        notes: [
          ['Juniper', 'TOP'],
          ['Nutmeg', 'TOP'],
          ['Coriander', 'MIDDLE'],
          ['Musk', 'BASE'],
          ['Amberwood', 'BASE'],
        ],
      },
      {
        name: 'Grand Soir',
        concentration: 'EDP',
        gender: 'UNISEX',
        releaseYear: 2016,
        notes: [
          ['Cinnamon', 'TOP'],
          ['Lavender', 'TOP'],
          ['Amber', 'MIDDLE'],
          ['Benzoin', 'MIDDLE'],
          ['Vanilla', 'BASE'],
          ['Tonka Bean', 'BASE'],
        ],
      },
    ],
  },
  {
    brand: 'Parfums de Marly',
    fragrances: [
      {
        name: 'Layton',
        concentration: 'EDP',
        gender: 'MEN',
        releaseYear: 2016,
        notes: [
          ['Apple', 'TOP'],
          ['Bergamot', 'TOP'],
          ['Lavender', 'MIDDLE'],
          ['Geranium', 'MIDDLE'],
          ['Vanilla', 'BASE'],
          ['Pepper', 'BASE'],
        ],
      },
      {
        name: 'Herod',
        concentration: 'EDP',
        gender: 'MEN',
        releaseYear: 2012,
        notes: [
          ['Cinnamon', 'TOP'],
          ['Pepper', 'TOP'],
          ['Tobacco', 'MIDDLE'],
          ['Incense', 'MIDDLE'],
          ['Vanilla', 'BASE'],
          ['Musk', 'BASE'],
        ],
      },
      {
        name: 'Delina',
        concentration: 'EDP',
        gender: 'WOMEN',
        releaseYear: 2017,
        notes: [
          ['Rhubarb', 'TOP'],
          ['Lychee', 'TOP'],
          ['Bergamot', 'TOP'],
          ['Turkish Rose', 'MIDDLE'],
          ['Peony', 'MIDDLE'],
          ['Vanilla', 'BASE'],
          ['Musk', 'BASE'],
        ],
      },
    ],
  },
] as const;

async function main() {
  console.log('Starting fragrance catalogue seed...');

  let brandCount = 0;
  let fragranceCount = 0;
  let noteCount = 0;
  let relationCount = 0;

  for (const brandData of catalogue) {
    const brand = await prisma.brand.upsert({
      where: {
        slug: slugify(brandData.brand),
      },
      update: {
        name: brandData.brand,
      },
      create: {
        name: brandData.brand,
        slug: slugify(brandData.brand),
      },
    });

    brandCount++;

    for (const fragranceData of brandData.fragrances) {
      const fragrance = await prisma.fragrance.upsert({
        where: {
          brandId_name_concentration: {
            brandId: brand.id,
            name: fragranceData.name,
            concentration: fragranceData.concentration,
          },
        },
        update: {
          slug: slugify(fragranceData.name),
          gender: fragranceData.gender,
          releaseYear: fragranceData.releaseYear,
        },
        create: {
          brandId: brand.id,
          name: fragranceData.name,
          slug: slugify(fragranceData.name),
          concentration: fragranceData.concentration,
          gender: fragranceData.gender,
          releaseYear: fragranceData.releaseYear,
        },
      });

      fragranceCount++;

      for (const [noteName, category] of fragranceData.notes) {
        const note = await prisma.note.upsert({
          where: {
            slug: slugify(noteName),
          },
          update: {
            name: noteName,
          },
          create: {
            name: noteName,
            slug: slugify(noteName),
          },
        });

        noteCount++;

        await prisma.fragranceNote.upsert({
          where: {
            fragranceId_noteId: {
              fragranceId: fragrance.id,
              noteId: note.id,
            },
          },
          update: {
            category,
          },
          create: {
            fragranceId: fragrance.id,
            noteId: note.id,
            category,
          },
        });

        relationCount++;
      }
    }

    console.log(`Seeded brand: ${brandData.brand}`);
  }

  console.log('\nCatalogue seed completed successfully.');
  console.log(`Brands processed: ${brandCount}`);
  console.log(`Fragrances processed: ${fragranceCount}`);
  console.log(`Note entries processed: ${noteCount}`);
  console.log(`Fragrance-note relations processed: ${relationCount}`);
}

main()
  .catch((error) => {
    console.error('Catalogue seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
