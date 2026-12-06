import { asc } from "drizzle-orm";
import SiteHeader from "@/components/SiteHeader";
import Storefront from "@/components/Storefront";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { getDict, getLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const locale = await getLocale();
  const t = getDict(locale);
  const [items, cats] = await Promise.all([
    db.select().from(products).orderBy(asc(products.sortOrder), asc(products.id)),
    db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.id)),
  ]);

  return (
    <>
      <SiteHeader t={t} locale={locale} />
      <main>
        <Storefront
          products={items}
          categories={cats}
          t={t}
          locale={locale}
          whatsappNumber={(process.env.WHATSAPP_NUMBER ?? "").replace(/\D/g, "")}
        />
      </main>
    </>
  );
}
