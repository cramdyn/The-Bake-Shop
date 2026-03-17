import { useState, useRef } from "react";
import { Plus, Trash2, Pencil, X, ImagePlus, Loader2 } from "lucide-react";
import {
  useListProducts,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
  getListProductsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { IosPageTransition } from "@/components/ui/ios";
import { formatPrice } from "@/lib/utils";

interface ProductForm {
  name: string;
  description: string;
  price: string;
  emoji: string;
  imageUrl: string | null;
}

const emptyForm = (): ProductForm => ({
  name: "",
  description: "",
  price: "",
  emoji: "🍰",
  imageUrl: null,
});

export default function Products() {
  const queryClient = useQueryClient();
  const { data: products, isLoading } = useListProducts();
  const { mutate: createProduct, isPending: isCreating } = useCreateProduct();
  const { mutate: updateProduct, isPending: isUpdating } = useUpdateProduct();
  const { mutate: deleteProduct } = useDeleteProduct();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm());
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });

  const openAdd = () => {
    setForm(emptyForm());
    setImagePreview(null);
    setEditingId(null);
    setShowForm(true);
  };

  const openEdit = (p: any) => {
    setForm({
      name: p.name,
      description: p.description || "",
      price: String(p.price),
      emoji: p.emoji,
      imageUrl: p.imageUrl || null,
    });
    setImagePreview(p.imageUrl ? `/api/storage${p.imageUrl}` : null);
    setEditingId(p.id);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm());
    setImagePreview(null);
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    setImagePreview(URL.createObjectURL(file));

    try {
      const res = await fetch("/api/storage/uploads/request-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: file.name, size: file.size, contentType: file.type }),
      });
      const { uploadURL, objectPath } = await res.json();

      await fetch(uploadURL, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      setForm((f) => ({ ...f, imageUrl: objectPath }));
    } catch (err) {
      console.error("Image upload failed:", err);
      setImagePreview(null);
      setForm((f) => ({ ...f, imageUrl: null }));
      showToast("Image upload failed");
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSubmit = () => {
    const price = parseFloat(form.price);
    if (!form.name.trim() || isNaN(price) || price <= 0) {
      showToast("Please fill in name and a valid price");
      return;
    }

    const data = {
      name: form.name.trim(),
      description: form.description.trim(),
      price,
      emoji: form.emoji || "🍰",
      imageUrl: form.imageUrl,
    };

    if (editingId) {
      updateProduct(
        { id: editingId, data },
        {
          onSuccess: () => { invalidate(); closeForm(); showToast("Product updated ✓"); },
        }
      );
    } else {
      createProduct(
        { data },
        {
          onSuccess: () => { invalidate(); closeForm(); showToast("Product added ✓"); },
        }
      );
    }
  };

  const handleDelete = (id: string) => {
    if (!confirm("Delete this product? It will be removed from all menus.")) return;
    deleteProduct(
      { id },
      { onSuccess: () => { invalidate(); showToast("Deleted"); } }
    );
  };

  return (
    <IosPageTransition>
      {/* Header */}
      <div className="bg-white px-4 pt-12 pb-4 border-b border-black/5 sticky top-0 z-10 flex justify-between items-end">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight">Products</h1>
          <p className="text-[#86868B] text-[14px]">Your full baked goods catalog</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-1.5 bg-[#0071E3] text-white text-[15px] font-semibold px-4 py-2 rounded-full active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          Add
        </button>
      </div>

      <div className="px-4 py-6 pb-24 space-y-3">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-[#0071E3]" />
          </div>
        ) : products?.length === 0 ? (
          <div className="text-center py-16 text-[#86868B]">
            <span className="text-5xl block mb-4">📦</span>
            <p className="font-semibold text-[17px] text-[#1D1D1F]">No products yet</p>
            <p className="text-[14px] mt-1">Add your first baked good to the catalog.</p>
            <button
              onClick={openAdd}
              className="mt-5 bg-[#0071E3] text-white font-semibold px-6 py-2.5 rounded-full active:scale-95 transition-all"
            >
              Add First Product
            </button>
          </div>
        ) : (
          products?.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-[16px] flex items-center gap-3 p-3 shadow-sm border border-black/5"
            >
              {/* Thumbnail */}
              <div className="w-16 h-16 rounded-[12px] overflow-hidden bg-gradient-to-br from-[#FFF9F0] to-[#FFECD2] flex items-center justify-center shrink-0">
                {p.imageUrl ? (
                  <img
                    src={`/api/storage${p.imageUrl}`}
                    alt={p.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-3xl">{p.emoji}</span>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-[16px] text-[#1D1D1F] truncate">{p.name}</p>
                {p.description && (
                  <p className="text-[13px] text-[#86868B] line-clamp-1">{p.description}</p>
                )}
                <p className="text-[15px] font-semibold text-[#0071E3] mt-0.5">{formatPrice(p.price)}</p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => openEdit(p)}
                  className="w-9 h-9 rounded-full bg-[#F2F2F7] flex items-center justify-center text-[#1D1D1F] active:bg-[#E5E5EA] transition-colors"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  className="w-9 h-9 rounded-full bg-red-50 flex items-center justify-center text-red-500 active:bg-red-100 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Toast */}
      <div className={`fixed bottom-24 left-1/2 -translate-x-1/2 bg-[#1D1D1F] text-white px-6 py-3 rounded-full text-[14px] font-medium shadow-lg transition-all duration-300 z-50 whitespace-nowrap ${toast ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"}`}>
        {toast}
      </div>

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={closeForm} />
          <div className="relative bg-white w-full sm:max-w-md rounded-t-[24px] sm:rounded-[24px] shadow-2xl z-10 overflow-hidden">
            {/* Modal header */}
            <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-black/5">
              <h2 className="text-[18px] font-bold">{editingId ? "Edit Product" : "New Product"}</h2>
              <button onClick={closeForm} className="w-8 h-8 rounded-full bg-[#F2F2F7] flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
              {/* Image upload */}
              <div>
                <label className="block text-[13px] font-semibold text-[#86868B] uppercase tracking-wide mb-2">Photo</label>
                <div className="flex items-center gap-4">
                  <div
                    onClick={() => !isUploadingImage && fileInputRef.current?.click()}
                    className="w-20 h-20 rounded-[14px] overflow-hidden bg-gradient-to-br from-[#FFF9F0] to-[#FFECD2] flex items-center justify-center cursor-pointer border-2 border-dashed border-[#D1D1D6] hover:border-[#0071E3] transition-colors relative"
                  >
                    {isUploadingImage ? (
                      <Loader2 className="w-6 h-6 animate-spin text-[#0071E3]" />
                    ) : imagePreview ? (
                      <img src={imagePreview} alt="preview" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-3xl">{form.emoji}</span>
                    )}
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploadingImage}
                      className="flex items-center gap-2 text-[#0071E3] font-semibold text-[15px] disabled:opacity-50"
                    >
                      <ImagePlus className="w-4 h-4" />
                      {imagePreview ? "Change Photo" : "Upload Photo"}
                    </button>
                    <p className="text-[12px] text-[#86868B] mt-1">JPG or PNG recommended</p>
                    {imagePreview && (
                      <button
                        type="button"
                        onClick={() => { setImagePreview(null); setForm(f => ({ ...f, imageUrl: null })); }}
                        className="text-[12px] text-red-400 mt-1"
                      >
                        Remove photo
                      </button>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageSelect}
                  />
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block text-[13px] font-semibold text-[#86868B] uppercase tracking-wide mb-1.5">Name</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Chocolate Babka"
                  className="w-full rounded-[12px] bg-[#F2F2F7] px-4 py-3 text-[16px] text-[#1D1D1F] border-2 border-transparent focus:border-[#0071E3] focus:bg-white outline-none placeholder:text-[#C7C7CC] transition-all"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-[13px] font-semibold text-[#86868B] uppercase tracking-wide mb-1.5">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="A brief description (optional)"
                  rows={2}
                  className="w-full rounded-[12px] bg-[#F2F2F7] px-4 py-3 text-[16px] text-[#1D1D1F] border-2 border-transparent focus:border-[#0071E3] focus:bg-white outline-none placeholder:text-[#C7C7CC] transition-all resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Price */}
                <div>
                  <label className="block text-[13px] font-semibold text-[#86868B] uppercase tracking-wide mb-1.5">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.price}
                    onChange={(e) => setForm(f => ({ ...f, price: e.target.value }))}
                    placeholder="0.00"
                    className="w-full rounded-[12px] bg-[#F2F2F7] px-4 py-3 text-[16px] text-[#1D1D1F] border-2 border-transparent focus:border-[#0071E3] focus:bg-white outline-none placeholder:text-[#C7C7CC] transition-all"
                  />
                </div>
                {/* Emoji */}
                <div>
                  <label className="block text-[13px] font-semibold text-[#86868B] uppercase tracking-wide mb-1.5">Emoji</label>
                  <input
                    value={form.emoji}
                    onChange={(e) => setForm(f => ({ ...f, emoji: e.target.value }))}
                    placeholder="🍰"
                    maxLength={2}
                    className="w-full rounded-[12px] bg-[#F2F2F7] px-4 py-3 text-[24px] text-center border-2 border-transparent focus:border-[#0071E3] focus:bg-white outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="px-5 pb-6 pt-3 border-t border-black/5">
              <button
                onClick={handleSubmit}
                disabled={isCreating || isUpdating || isUploadingImage}
                className="w-full bg-[#0071E3] text-white font-semibold text-[17px] py-3.5 rounded-[14px] active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {(isCreating || isUpdating) && <Loader2 className="w-4 h-4 animate-spin" />}
                {editingId ? "Save Changes" : "Add Product"}
              </button>
            </div>
          </div>
        </div>
      )}
    </IosPageTransition>
  );
}
