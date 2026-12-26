"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { categories, categoryNames, type Category, type Item } from "@/data/wardrobe";

export function ItemDialog({
  item,
  open,
  onClose,
  onSave,
}: {
  item: Item | undefined;
  open: boolean;
  onClose: () => void;
  onSave: (item: Item) => void;
}) {
  const [name, setName] = useState(item?.name ?? "");
  const [category, setCategory] = useState<Category>(item?.category ?? "tshirt");
  const [color, setColor] = useState(item?.color ?? "#202020");
  const [size, setSize] = useState(item?.size ?? "");
  const [brand, setBrand] = useState(item?.brand ?? "");
  const [notes, setNotes] = useState(item?.notes ?? "");
  const [image, setImage] = useState(item?.image ?? "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function upload(file: File) {
    setLoading(true);
    setError("");
    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 600 / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      setImage(canvas.toDataURL("image/png"));
      bitmap.close();
    } catch {
      setError("This photo could not be opened. Please choose another image.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!value) onClose();
      }}
    >
      <DialogContent className="wardrobe-dialog lg-panel">
        <DialogTitle>{item ? "Edit item" : "Add item"}</DialogTitle>
        <DialogDescription>Your clothes, your details.</DialogDescription>
        <form
          className="item-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!/^#[0-9a-f]{6}$/i.test(color)) {
              setError("Enter a six-digit hex colour.");
              return;
            }
            const base = { ...(item ?? {}) };
            delete base.size;
            delete base.brand;
            delete base.notes;
            onSave({
              ...base,
              id: item?.id ?? crypto.randomUUID(),
              name: name.trim(),
              category,
              color,
              wornCount: item?.wornCount ?? 0,
              ...(size.trim() ? { size: size.trim() } : {}),
              ...(brand.trim() ? { brand: brand.trim() } : {}),
              ...(notes.trim() ? { notes: notes.trim() } : {}),
              image,
            });
          }}
        >
          <label>
            Name
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              placeholder="e.g. Heavyweight black tee"
            />
          </label>
          <div className="form-row">
            <label>
              Category
              <select
                aria-label="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {categoryNames[c]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Size
              <input value={size} onChange={(e) => setSize(e.target.value)} placeholder="M, L, 32" />
            </label>
          </div>
          <label>
            Colour
            <div className="colour-field">
              <input
                aria-label="Colour picker"
                type="color"
                value={/^#[0-9a-f]{6}$/i.test(color) ? color : "#202020"}
                onChange={(e) => setColor(e.target.value)}
              />
              <input
                aria-label="Colour hex"
                value={color}
                onChange={(e) => setColor(e.target.value)}
              />
            </div>
          </label>
          <label>
            Brand
            <input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Optional" />
          </label>
          <label>
            Notes
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Fit, occasion, or care note"
            />
          </label>
          <label>
            Photo
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void upload(f);
              }}
            />
          </label>
          {image && (
            <div className="photo-check">
              <img src={image} alt="Selected photo" width={60} height={70} />
              <button type="button" className="lg-pill-btn-sm" onClick={() => setImage("")}>
                Remove photo
              </button>
            </div>
          )}
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="dialog-submit-row">
            <button type="button" className="lg-pill-btn" onClick={onClose}>
              Cancel
            </button>
            <button className="lg-pill-btn-solid" disabled={loading || !name.trim()} type="submit">
              {loading ? "Preparing photo…" : "Save item"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
