import { db } from "./index";
import { products } from "./schema";

const seed = [
  { nameEn: "Apple", nameKn: "ಸೇಬು", emoji: "🍎", pricePerKg: 200, stepGrams: 1000 },
  { nameEn: "Pomegranate", nameKn: "ದಾಳಿಂಬೆ", emoji: "🍎", pricePerKg: 180, stepGrams: 1000 },
  { nameEn: "Grapes", nameKn: "ದ್ರಾಕ್ಷಿ", emoji: "🍇", pricePerKg: 120, stepGrams: 500 },
  { nameEn: "Orange / Mandarin", nameKn: "ಕಿತ್ತಳೆ", emoji: "🍊", pricePerKg: 100, stepGrams: 1000 },
  { nameEn: "Sweet Lime", nameKn: "ಮೋಸಂಬಿ", emoji: "🍋", pricePerKg: 80, stepGrams: 1000 },
  { nameEn: "Dragon Fruit", nameKn: "ಡ್ರ್ಯಾಗನ್ ಫ್ರೂಟ್", emoji: "🐉", pricePerKg: 150, stepGrams: 500 },
  { nameEn: "Kiwi", nameKn: "ಕಿವಿ", emoji: "🥝", pricePerKg: 30, stepGrams: 500 },
  { nameEn: "Custard Apple", nameKn: "ಸೀತಾಫಲ", emoji: "🍈", pricePerKg: 120, stepGrams: 500 },
  { nameEn: "Sapota", nameKn: "ಸಪೋಟ", emoji: "🥔", pricePerKg: 80, stepGrams: 1000 },
  { nameEn: "Banana", nameKn: "ಬಾಳೆಹಣ್ಣು", emoji: "🍌", pricePerKg: 60, stepGrams: 1000 },
  { nameEn: "Mango", nameKn: "ಮಾವಿನಹಣ್ಣು", emoji: "🥭", pricePerKg: 150, stepGrams: 1000 },
];

async function main() {
  const existing = await db.select({ id: products.id }).from(products).limit(1);
  if (existing.length) {
    console.log("Products already exist — skipping seed.");
    process.exit(0);
  }
  await db.insert(products).values(seed.map((p, i) => ({ ...p, sortOrder: i + 1 })));
  console.log(`Seeded ${seed.length} products.`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
