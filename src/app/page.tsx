import { asc } from "drizzle-orm";
import SiteHeader from "@/components/SiteHeader";
import Storefront from "@/components/Storefront";
import { db } from "@/db";
import { products } from "@/db/schema";
import { getDict, getLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const locale = await getLocale();
  const t = getDict(locale);
  const items = await db.select().from(products).orderBy(asc(products.sortOrder), asc(products.id));

  return (
    <>
      <SiteHeader t={t} locale={locale} />
      <main>
        <Storefront products={items} t={t} locale={locale} />
      </main>
    </>
  );
}
