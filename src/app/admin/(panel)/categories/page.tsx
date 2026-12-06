import { asc, count, eq } from "drizzle-orm";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { tpl } from "@/lib/format";
import { getDict, getLocale } from "@/lib/i18n";
import { createCategory, deleteCategory, saveCategory } from "../../actions";

export const dynamic = "force-dynamic";

const field =
  "w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-base focus:border-leaf focus:outline-none";
const labelCls = "mb-1 block text-xs font-semibold text-ink/60";

export default async function CategoriesPage() {
  const locale = await getLocale();
  const a = getDict(locale).admin;

  const rows = await db
    .select({
      id: categories.id,
      nameEn: categories.nameEn,
      nameKn: categories.nameKn,
      emoji: categories.emoji,
      n: count(products.id),
    })
    .from(categories)
    .leftJoin(products, eq(products.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(asc(categories.sortOrder), asc(categories.id));

  const fields = (c?: { emoji: string; nameEn: string; nameKn: string }) => (
    <div className="grid grid-cols-4 gap-3">
      <div>
        <label className={labelCls}>{a.emoji}</label>
        <input name="emoji" defaultValue={c?.emoji ?? "🍎"} required maxLength={8} className={`${field} text-center text-xl`} />
      </div>
      <div className="col-span-3 sm:col-span-1">
        <label className={labelCls}>{a.nameEn}</label>
        <input name="nameEn" defaultValue={c?.nameEn} required maxLength={40} className={field} />
      </div>
      <div className="col-span-4 sm:col-span-2">
        <label className={labelCls}>{a.nameKn}</label>
        <input name="nameKn" defaultValue={c?.nameKn} required maxLength={40} className={field} />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <form action={createCategory} className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
        <h2 className="mb-4 font-display text-xl font-bold text-leaf">{a.addCategory}</h2>
        {fields()}
        <button type="submit" className="mt-4 rounded-2xl bg-leaf px-6 py-3 font-bold text-white">
          {a.addCategoryBtn}
        </button>
      </form>

      <ul className="space-y-4">
        {rows.map((c) => (
          <li key={c.id}>
            <form action={saveCategory} className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
              <input type="hidden" name="id" value={c.id} />
              {fields(c)}
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <span className="mr-auto text-sm text-ink/60">{tpl(a.fruitsIn, { n: c.n })}</span>
                <ConfirmButton
                  message={a.confirmDeleteCategory}
                  formAction={deleteCategory}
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
