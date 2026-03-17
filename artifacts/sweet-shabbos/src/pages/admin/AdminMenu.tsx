import { useState, useEffect } from "react";
import { Trash2, Plus, GripVertical } from "lucide-react";
import { useGetMenu, useSaveMenu, getGetMenuQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getCurrentWeekMonday } from "@/lib/utils";
import { IosCard, IosInput, IosButton, IosPageTransition } from "@/components/ui/ios";

interface EditableMenuItem {
  id?: string;
  emoji: string;
  name: string;
  description: string;
  price: number;
}

export default function AdminMenu() {
  const currentWeek = getCurrentWeekMonday();
  const { data: savedMenu, isLoading } = useGetMenu({ week: currentWeek });
  const { mutate: saveMenu, isPending } = useSaveMenu();
  const queryClient = useQueryClient();

  const [items, setItems] = useState<EditableMenuItem[]>([]);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (savedMenu) {
      setItems(savedMenu.map(m => ({
        id: m.id,
        emoji: m.emoji,
        name: m.name,
        description: m.description || "",
        price: m.price
      })));
    }
  }, [savedMenu]);

  const handleUpdate = (index: number, field: keyof EditableMenuItem, value: string | number) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const handleAdd = () => {
    if (items.length >= 4) return;
    setItems([...items, { emoji: "🍪", name: "", description: "", price: 0 }]);
  };

  const handleRemove = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    const validItems = items.filter(i => i.name.trim() !== "");
    
    saveMenu({
      data: {
        week: currentWeek,
        items: validItems.map((item, index) => ({
          name: item.name,
          description: item.description,
          price: Number(item.price),
          emoji: item.emoji,
          position: index
        }))
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMenuQueryKey({ week: currentWeek }) });
        setToast("Menu saved ✓");
        setTimeout(() => setToast(""), 3000);
      }
    });
  };

  return (
    <IosPageTransition>
      <div className="bg-white px-4 pt-12 pb-4 border-b border-black/5 sticky top-0 z-10 flex justify-between items-end">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight mb-1">Menu</h1>
          <p className="text-text-secondary text-[15px]">Max 4 items per week</p>
        </div>
        <IosButton 
          variant="ghost" 
          className="px-0 active:bg-transparent text-[17px] -mb-1"
          onClick={handleSave}
          disabled={isPending}
        >
          {isPending ? "Saving..." : "Save"}
        </IosButton>
      </div>

      <div className="px-4 py-6 space-y-4 pb-24 relative">
        {isLoading && <p className="text-center text-text-tertiary">Loading...</p>}

        {items.map((item, index) => (
          <IosCard key={item.id || index} className="relative group overflow-visible">
            <button 
              onClick={() => handleRemove(index)}
              className="absolute -top-3 -right-3 w-8 h-8 bg-white border border-black/10 shadow-sm rounded-full flex items-center justify-center text-red-500 z-10 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            
            <div className="flex gap-3">
              <div className="w-[60px] shrink-0 space-y-2">
                <IosInput 
                  value={item.emoji}
                  onChange={(e) => handleUpdate(index, 'emoji', e.target.value)}
                  className="text-center text-2xl p-0"
                  maxLength={2}
                />
                <IosInput 
                  type="number"
                  placeholder="$0"
                  value={item.price || ''}
                  onChange={(e) => handleUpdate(index, 'price', e.target.value)}
                  className="text-center px-1 font-semibold text-[#0071E3]"
                />
              </div>
              <div className="flex-1 space-y-2">
                <IosInput 
                  placeholder="Item Name"
                  value={item.name}
                  onChange={(e) => handleUpdate(index, 'name', e.target.value)}
                  className="font-semibold"
                />
                <textarea 
                  placeholder="Description (optional)"
                  value={item.description}
                  onChange={(e) => handleUpdate(index, 'description', e.target.value)}
                  className="w-full h-[60px] rounded-[10px] bg-[#F2F2F7] border-[2px] border-transparent p-3 text-[#1D1D1F] transition-all focus:border-[#0071E3] focus:bg-white outline-none placeholder:text-[#86868B] text-[15px] resize-none"
                />
              </div>
            </div>
          </IosCard>
        ))}

        {items.length < 4 && (
          <button 
            onClick={handleAdd}
            className="w-full h-[60px] border-2 border-dashed border-[#0071E3]/40 rounded-[12px] flex items-center justify-center gap-2 text-[#0071E3] font-semibold active:bg-[#0071E3]/5 transition-colors"
          >
            <Plus className="w-5 h-5" /> Add Item
          </button>
        )}

        {/* Toast */}
        <div className={`fixed bottom-24 left-1/2 -translate-x-1/2 bg-[#34C759] text-white px-6 py-3 rounded-full font-medium shadow-lg transition-all duration-300 ${toast ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0 pointer-events-none'}`}>
          {toast}
        </div>
      </div>
    </IosPageTransition>
  );
}
