import { asc } from "drizzle-orm";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { db } from "@/db";
import { products } from "@/db/schema";
import { getDict, getLocale } from "@/lib/i18n";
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
  p,
}: {
  t: ReturnType<typeof getDict>["admin"];
  p?: { nameEn: string; nameKn: string; emoji: string; pricePerKg: number; stepGrams: number };
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
      <div className="sm:col-span-1">
        <label className={labelCls}>{t.emoji}</label>
        <input name="emoji" defaultValue={p?.emoji ?? "🍎"} required maxLength={8} className={`${field} text-center text-xl`} />
      </div>
      <div className="col-span-2 sm:col-span-2">
        <label className={labelCls}>{t.nameEn}</label>
        <input name="nameEn" defaultValue={p?.nameEn} required maxLength={60} className={field} />
      </div>
      <div className="col-span-2 sm:col-span-3">
        <label className={labelCls}>{t.nameKn}</label>
        <input name="nameKn" defaultValue={p?.nameKn} required maxLength={60} className={field} />
      </div>
      <div className="sm:col-span-2">
        <label className={labelCls}>{t.price}</label>
        <input
          name="pricePerKg"
          type="number"
          inputMode="numeric"
          min={1}
          max={10000}
          defaultValue={p?.pricePerKg}
          required
          className={field}
        />
      </div>
      <div className="sm:col-span-2">
        <label className={labelCls}>{t.step}</label>
        <select name="stepGrams" defaultValue={p?.stepGrams ?? 1000} className={field}>
          {STEPS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export default async function ProductsPage() {
  const locale = await getLocale();
  const t = getDict(locale).admin;
  const items = await db.select().from(products).orderBy(asc(products.sortOrder), asc(products.id));

  return (
    <div className="space-y-6">
      <form action={createProduct} className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
        <h2 className="mb-4 font-display text-xl font-bold text-leaf">{t.addFruit}</h2>
        <Fields t={t} />
        <button type="submit" className="mt-4 rounded-2xl bg-leaf px-6 py-3 font-bold text-white">
          {t.add}
        </button>
      </form>

      <ul className="space-y-4">
        {items.map((p) => (
          <li key={p.id}>
            <form action={saveProduct} className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
              <input type="hidden" name="id" value={p.id} />
              <Fields t={t} p={p} />
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <label className="mr-auto flex items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    name="inStock"
                    defaultChecked={p.inStock}
                    className="size-5 accent-[var(--color-leaf)]"
                  />
                  {t.inStock}
                </label>
                <ConfirmButton
                  message={t.confirmDelete}
                  formAction={deleteProduct}
                  className="rounded-2xl bg-rose-50 px-5 py-2.5 text-sm font-bold text-rose-800"
                >
                  {t.delete}
                </ConfirmButton>
                <button type="submit" className="rounded-2xl bg-leaf px-6 py-2.5 text-sm font-bold text-white">
                  {t.save}
                </button>
              </div>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
