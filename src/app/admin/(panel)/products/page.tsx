import { asc } from "drizzle-orm";
import ConfirmButton from "@/components/admin/ConfirmButton";
import ImageField from "@/components/admin/ImageField";
import { db } from "@/db";
import { BADGES, categories, products, type Category, type Product } from "@/db/schema";
import { getDict, getLocale, type Dict, type Locale } from "@/lib/i18n";
import { storageEnabled } from "@/lib/storage";
import { createProduct, deleteProduct, saveProduct } from "../../actions";

export const dynamic = "force-dynamic";

const STEPS = [
  { value: 250, label: "250 g" },
  { value: 500, label: "500 g" },
  { value: 1000, label: "1 kg" },
];

const field =
  "w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-base focus:border-leaf focus:outline-none";
const labelCls = "mb-1 block text-xs font-semibold text-ink/60";

function Fields({
  t,
  full,
  locale,
  cats,
  p,
  storage,
}: {
  t: Dict;
  full: Dict["admin"];
  locale: Locale;
  cats: Category[];
  p?: Product;
  storage: boolean;
}) {
  const a = full;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
      <div className="sm:col-span-1">
        <label className={labelCls}>{a.emoji}</label>
        <input name="emoji" defaultValue={p?.emoji ?? "🍎"} required maxLength={8} className={`${field} text-center text-xl`} />
      </div>
      <div className="col-span-2 sm:col-span-2">
        <label className={labelCls}>{a.nameEn}</label>
        <input name="nameEn" defaultValue={p?.nameEn} required maxLength={60} className={field} />
      </div>
      <div className="col-span-2 sm:col-span-3">
        <label className={labelCls}>{a.nameKn}</label>
        <input name="nameKn" defaultValue={p?.nameKn} required maxLength={60} className={field} />
      </div>

      <div className="sm:col-span-2">
        <label className={labelCls}>{a.price}</label>
        <input name="pricePerKg" type="number" inputMode="numeric" min={1} max={10000} defaultValue={p?.pricePerKg} required className={field} />
      </div>
      <div className="sm:col-span-2">
        <label className={labelCls}>{a.mrp}</label>
        <input name="mrpPerKg" type="number" inputMode="numeric" min={1} max={10000} defaultValue={p?.mrpPerKg ?? ""} className={field} />
      </div>
      <div className="sm:col-span-2">
        <label className={labelCls}>{a.step}</label>
        <select name="stepGrams" defaultValue={p?.stepGrams ?? 1000} className={field}>
          {STEPS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div className="col-span-1 sm:col-span-3">
        <label className={labelCls}>{a.category}</label>
        <select name="categoryId" defaultValue={p?.categoryId ?? ""} className={field}>
          <option value="">{a.noCategory}</option>
          {cats.map((c) => (
            <option key={c.id} value={c.id}>
              {c.emoji} {locale === "kn" ? c.nameKn : c.nameEn}
            </option>
          ))}
        </select>
      </div>
      <div className="col-span-1 sm:col-span-3">
        <label className={labelCls}>{a.badge}</label>
        <select name="badge" defaultValue={p?.badge ?? ""} className={field}>
          <option value="">{a.noBadge}</option>
          {BADGES.map((b) => (
            <option key={b} value={b}>
              {t.badges[b]}
            </option>
          ))}
        </select>
      </div>

      <ImageField
        current={p?.imageUrl ?? null}
        enabled={storage}
        labels={{ photo: a.photo, choose: a.choosePhoto, remove: a.removePhoto, hint: a.photoHint, off: a.storageOff }}
      />
    </div>
  );
}

export default async function ProductsPage() {
  const locale = await getLocale();
  const t = getDict(locale);
  const a = t.admin;
  const storage = storageEnabled();

  const [items, cats] = await Promise.all([
    db.select().from(products).orderBy(asc(products.sortOrder), asc(products.id)),
    db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.id)),
  ]);

  return (
    <div className="space-y-6">
      <form action={createProduct} className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
        <h2 className="mb-4 font-display text-xl font-bold text-leaf">{a.addFruit}</h2>
        <Fields t={t} full={a} locale={locale} cats={cats} storage={storage} />
        <button type="submit" className="mt-4 rounded-2xl bg-leaf px-6 py-3 font-bold text-white">
          {a.add}
        </button>
      </form>

      <ul className="space-y-4">
        {items.map((p) => (
          <li key={p.id}>
            <form action={saveProduct} className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
              <input type="hidden" name="id" value={p.id} />
              <Fields t={t} full={a} locale={locale} cats={cats} p={p} storage={storage} />
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <label className="mr-auto flex items-center gap-2 text-sm font-semibold">
                  <input type="checkbox" name="inStock" defaultChecked={p.inStock} className="size-5 accent-[var(--color-leaf)]" />
                  {a.inStock}
                </label>
                <ConfirmButton
                  message={a.confirmDelete}
                  formAction={deleteProduct}
                  className="rounded-2xl bg-rose-50 px-5 py-2.5 text-sm font-bold text-rose-800"
                >
                  {a.delete}
                </ConfirmButton>
                <button type="submit" className="rounded-2xl bg-leaf px-6 py-2.5 text-sm font-bold text-white">
                  {a.save}
                </button>
              </div>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
