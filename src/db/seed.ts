import { eq, isNull } from "drizzle-orm";
import { db } from "./index";
import { categories, products } from "./schema";

const CATEGORY_SEED = [
  { key: "everyday", nameEn: "Everyday fruits", nameKn: "ದಿನನಿತ್ಯದ ಹಣ್ಣುಗಳು", emoji: "🍎" },
  { key: "exotic", nameEn: "Exotic", nameKn: "ವಿಶೇಷ ಹಣ್ಣುಗಳು", emoji: "🐉" },
  { key: "seasonal", nameEn: "Seasonal", nameKn: "ಋತುಮಾನದ ಹಣ್ಣುಗಳು", emoji: "🥭" },
];

// product name -> category key
const CATEGORY_OF: Record<string, string> = {
  Apple: "everyday",
  Pomegranate: "everyday",
  Grapes: "everyday",
  "Orange / Mandarin": "everyday",
  "Sweet Lime": "everyday",
  Banana: "everyday",
  "Dragon Fruit": "exotic",
  Kiwi: "exotic",
  Mango: "seasonal",
  "Custard Apple": "seasonal",
  Sapota: "seasonal",
};

const PRODUCT_SEED = [
  { nameEn: "Apple", nameKn: "ಸೇಬು", emoji: "🍎", pricePerKg: 200, stepGrams: 1000, badge: "bestseller" as const },
  { nameEn: "Pomegranate", nameKn: "ದಾಳಿಂಬೆ", emoji: "🍎", pricePerKg: 180, stepGrams: 1000 },
  { nameEn: "Grapes", nameKn: "ದ್ರಾಕ್ಷಿ", emoji: "🍇", pricePerKg: 120, stepGrams: 500 },
  { nameEn: "Orange / Mandarin", nameKn: "ಕಿತ್ತಳೆ", emoji: "🍊", pricePerKg: 100, stepGrams: 1000 },
  { nameEn: "Sweet Lime", nameKn: "ಮೋಸಂಬಿ", emoji: "🍋", pricePerKg: 80, stepGrams: 1000 },
  { nameEn: "Dragon Fruit", nameKn: "ಡ್ರ್ಯಾಗನ್ ಫ್ರೂಟ್", emoji: "🐉", pricePerKg: 150, stepGrams: 500, badge: "new" as const },
  { nameEn: "Kiwi", nameKn: "ಕಿವಿ", emoji: "🥝", pricePerKg: 30, stepGrams: 500 },
  { nameEn: "Custard Apple", nameKn: "ಸೀತಾಫಲ", emoji: "🍈", pricePerKg: 120, stepGrams: 500, badge: "seasonal" as const },
  { nameEn: "Sapota", nameKn: "ಸಪೋಟ", emoji: "🥔", pricePerKg: 80, stepGrams: 1000 },
  { nameEn: "Banana", nameKn: "ಬಾಳೆಹಣ್ಣು", emoji: "🍌", pricePerKg: 60, stepGrams: 1000 },
  { nameEn: "Mango", nameKn: "ಮಾವಿನಹಣ್ಣು", emoji: "🥭", pricePerKg: 150, stepGrams: 1000, badge: "seasonal" as const },
];

async function main() {
  // 1) Categories (only if none exist yet)
  let cats = await db.select().from(categories);
  if (cats.length === 0) {
    await db
      .insert(categories)
      .values(CATEGORY_SEED.map(({ key: _k, ...c }, i) => ({ ...c, sortOrder: i + 1 })));
    cats = await db.select().from(categories);
    console.log(`Seeded ${cats.length} categories.`);
  }
  const idByKey = new Map(
    CATEGORY_SEED.map((c) => [c.key, cats.find((x) => x.nameEn === c.nameEn)?.id ?? null] as const),
  );

  // 2) Products (only if none exist yet)
  const existing = await db.select({ id: products.id }).from(products).limit(1);
  if (existing.length === 0) {
    await db.insert(products).values(
      PRODUCT_SEED.map((p, i) => ({
        ...p,
        sortOrder: i + 1,
        categoryId: idByKey.get(CATEGORY_OF[p.nameEn]) ?? null,
      })),
    );
    console.log(`Seeded ${PRODUCT_SEED.length} products.`);
  } else {
    // 3) Existing shop: put uncategorised starter fruits into their categories.
    const loose = await db.select().from(products).where(isNull(products.categoryId));
    let n = 0;
    for (const p of loose) {
      const id = idByKey.get(CATEGORY_OF[p.nameEn]);
      if (id) {
        await db.update(products).set({ categoryId: id }).where(eq(products.id, p.id));
        n++;
      }
    }
    console.log(`Products already exist. Assigned ${n} to categories.`);
  }
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
