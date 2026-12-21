import { useEffect, useMemo, useState } from "react";
import { LuImageUp } from "react-icons/lu";
import { button, field, label } from "../../lib/ui";
import { DRIVES } from "../../lib/bike";
import { useProductStore } from "../../stores/useProductStore";

const empty = { name: "", description: "", price: "", category: "mid", isFeatured: false, image: null, weightKg: "", seatHeightMm: "" };
const optionalNumber = (v) => (v === "" || v == null ? null : Number(v));

export default function BikeForm({ product, onDone }) {
  const { addProduct, updateProduct, saving } = useProductStore();
  const [form, setForm] = useState(() =>
    product
      ? { name: product.name, description: product.description ?? "", price: product.price, category: product.category, isFeatured: product.isFeatured, image: product.image, weightKg: product.weightKg ?? "", seatHeightMm: product.seatHeightMm ?? "" }
      : empty
  );
  const preview = usePreview(form.image);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const payload = { ...form, price: Number(form.price), weightKg: optionalNumber(form.weightKg), seatHeightMm: optionalNumber(form.seatHeightMm) };
    const ok = product ? await updateProduct(product.id, payload) : await addProduct(payload);
    if (!ok) return;
    if (!product) setForm(empty);
    onDone?.();
  };

  return (
    <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor="bike-name" className={label}>Name, with specs</label>
        <input id="bike-name" required className={field} value={form.name} onChange={set("name")} placeholder="Model - 72V 35Ah 10kW" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="bike-description" className={label}>Description</label>
        <textarea id="bike-description" rows={3} className={field} value={form.description} onChange={set("description")} />
      </div>
      <div>
        <label htmlFor="bike-price" className={label}>Price (£)</label>
        <input id="bike-price" type="number" min="0" step="1" required className={`${field} font-mono`} value={form.price} onChange={set("price")} />
      </div>
      <div>
        <label htmlFor="bike-category" className={label}>Drive</label>
        <select id="bike-category" className={field} value={form.category} onChange={set("category")}>
          {Object.entries(DRIVES).map(([k, d]) => (
            <option key={k} value={k}>{d.label}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="bike-weight" className={label}>Weight with battery (kg)</label>
        <input id="bike-weight" type="number" min="0" step="0.1" className={`${field} font-mono`} value={form.weightKg} onChange={set("weightKg")} />
      </div>
      <div>
        <label htmlFor="bike-seat" className={label}>Seat height (mm)</label>
        <input id="bike-seat" type="number" min="0" step="1" className={`${field} font-mono`} value={form.seatHeightMm} onChange={set("seatHeightMm")} />
      </div>

      <div className="flex items-center gap-4 sm:col-span-2">
        <div className="grid size-24 shrink-0 place-items-center overflow-hidden bg-bone">
          {preview ? <img src={preview} alt="" className="size-full object-contain mix-blend-multiply" /> : <LuImageUp className="text-ink/40" size={28} aria-hidden />}
        </div>
        <div>
          <label htmlFor="bike-image" className={`${button.secondary} cursor-pointer`}>
            {preview ? "Replace photo" : "Choose photo"}
          </label>
          <input
            id="bike-image"
            type="file"
            accept="image/*"
            className="sr-only"
            required={!product && !form.image}
            onChange={(e) => e.target.files[0] && setForm((f) => ({ ...f, image: e.target.files[0] }))}
          />
          <p className="mt-2 text-xs text-bone/55">Cut-outs or white backgrounds look best.</p>
        </div>
      </div>

      <label className="flex min-h-11 items-center gap-3 sm:col-span-2">
        <input type="checkbox" checked={form.isFeatured} onChange={set("isFeatured")} className="size-5 accent-volt" />
        Feature on the home page
      </label>

      <button type="submit" disabled={saving} className={`${button.primary} sm:col-span-2`}>
        {saving ? "Saving…" : product ? "Save changes" : "Add bike"}
      </button>
    </form>
  );
}

function usePreview(image) {
  const url = useMemo(() => (image instanceof File ? URL.createObjectURL(image) : null), [image]);
  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);
  return url ?? image;
}
