import { useState, useEffect } from "react";
import { LogOut } from "lucide-react";
import { useGetSettings, useSaveSettings, getGetSettingsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { IosButton, IosPageTransition } from "@/components/ui/ios";
import { useAdmin } from "@/store/use-store";

const DEFAULT_BILLING_MSG =
  "Hi {name}! 🎉\n\nHere's your {businessName} order:\n{items}\n\nTotal: {total}\n\nPlease send payment to {payment} 🙏\n\nHave a beautiful Shabbos! 🕯️";
const DEFAULT_THANKYOU_MSG =
  "Thank you for your order! We've received it and will start preparing your sweet Shabbos treats.";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="px-4 py-3">
      <label className="block text-[12px] font-semibold text-[#86868B] uppercase tracking-wide mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}

export default function Settings() {
  const { data: settings, isLoading } = useGetSettings();
  const { mutateAsync: saveSetting } = useSaveSettings();
  const queryClient = useQueryClient();
  const { logout } = useAdmin();

  const [ordersOpen, setOrdersOpen] = useState(true);
  const [form, setForm] = useState({
    businessName: "",
    deliveryWindow: "",
    zelle: "",
    paypal: "",
    billingMessage: DEFAULT_BILLING_MSG,
    thankYouMessage: DEFAULT_THANKYOU_MSG,
  });
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (settings) {
      setOrdersOpen(settings.ordersOpen !== "false");
      setForm({
        businessName: settings.businessName || "",
        deliveryWindow: settings.deliveryWindow || "",
        zelle: settings.zelle || "",
        paypal: settings.paypal || "",
        billingMessage: settings.billingMessage || DEFAULT_BILLING_MSG,
        thankYouMessage: settings.thankYouMessage || DEFAULT_THANKYOU_MSG,
      });
    }
  }, [settings]);

  const set = (key: keyof typeof form, value: string) =>
    setForm(f => ({ ...f, [key]: value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const keys = Object.keys(form) as (keyof typeof form)[];
      for (const key of keys) {
        if (form[key] !== (settings as any)?.[key]) {
          await saveSetting({ data: { key, value: form[key] } });
        }
      }
      const currentOrdersOpen = settings?.ordersOpen !== "false";
      if (ordersOpen !== currentOrdersOpen) {
        await saveSetting({ data: { key: "ordersOpen", value: ordersOpen ? "true" : "false" } });
      }
      if (password) {
        await saveSetting({ data: { key: "password", value: password } });
        setPassword("");
      }
      queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
      setToast("Saved ✓");
      setTimeout(() => setToast(""), 3000);
    } catch {
      alert("Failed to save.");
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) return null;

  return (
    <IosPageTransition>
      {/* Header */}
      <div className="bg-white px-4 pt-12 pb-4 border-b border-black/5 sticky top-0 z-10 flex justify-between items-end">
        <h1 className="text-[28px] font-bold tracking-tight">Settings</h1>
        <button
          onClick={logout}
          className="flex items-center gap-1.5 text-red-500 font-semibold text-[15px] active:opacity-60 transition-opacity"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>

      <div className="px-4 py-6 space-y-6 pb-32">

        {/* Orders Open/Closed Toggle */}
        <button
          onClick={() => setOrdersOpen(o => !o)}
          className={`w-full rounded-[16px] px-5 py-5 flex items-center justify-between transition-all active:scale-[0.98] border ${
            ordersOpen
              ? "bg-[#F0FBF2] border-[#34C759]/30"
              : "bg-[#FFF2F2] border-[#FF3B30]/20"
          }`}
        >
          <div className="text-left">
            <p className="font-bold text-[17px] text-[#1D1D1F]">Accept Orders</p>
            <p className={`text-[13px] font-semibold mt-0.5 ${ordersOpen ? "text-[#34C759]" : "text-[#FF3B30]"}`}>
              {ordersOpen ? "🟢 Orders are OPEN — customers can order" : "🔴 Orders are CLOSED — menu is hidden"}
            </p>
          </div>
          <div
            className={`relative w-[52px] h-[32px] rounded-full transition-all duration-300 shrink-0 ${
              ordersOpen ? "bg-[#34C759]" : "bg-[#D1D1D6]"
            }`}
          >
            <div
              className={`absolute top-[3px] w-[26px] h-[26px] bg-white rounded-full shadow-md transition-all duration-300 ${
                ordersOpen ? "left-[23px]" : "left-[3px]"
              }`}
            />
          </div>
        </button>

        {/* Business */}
        <section>
          <h2 className="text-[12px] font-bold text-[#86868B] uppercase tracking-widest pl-1 mb-2">Business</h2>
          <div className="bg-white rounded-[14px] border border-black/5 divide-y divide-black/5 overflow-hidden">
            <Field label="Store Name">
              <input
                value={form.businessName}
                onChange={e => set("businessName", e.target.value)}
                placeholder="Sweet Shabbos Bakery"
                className="w-full text-[16px] outline-none text-[#1D1D1F] placeholder:text-[#C7C7CC]"
              />
            </Field>
            <Field label="Delivery Window">
              <input
                value={form.deliveryWindow}
                onChange={e => set("deliveryWindow", e.target.value)}
                placeholder="e.g. Thursday 8:30–9:30am"
                className="w-full text-[16px] outline-none text-[#1D1D1F] placeholder:text-[#C7C7CC]"
              />
            </Field>
          </div>
        </section>

        {/* Payment */}
        <section>
          <h2 className="text-[12px] font-bold text-[#86868B] uppercase tracking-widest pl-1 mb-2">Payment</h2>
          <div className="bg-white rounded-[14px] border border-black/5 divide-y divide-black/5 overflow-hidden">
            <Field label="Zelle (phone or email)">
              <input
                value={form.zelle}
                onChange={e => set("zelle", e.target.value)}
                placeholder="555-555-5555 or email@example.com"
                className="w-full text-[16px] outline-none text-[#1D1D1F] placeholder:text-[#C7C7CC]"
              />
            </Field>
            <Field label="PayPal Email">
              <input
                value={form.paypal}
                onChange={e => set("paypal", e.target.value)}
                placeholder="email@example.com"
                type="email"
                className="w-full text-[16px] outline-none text-[#1D1D1F] placeholder:text-[#C7C7CC]"
              />
            </Field>
          </div>
        </section>

        {/* Messages */}
        <section>
          <h2 className="text-[12px] font-bold text-[#86868B] uppercase tracking-widest pl-1 mb-2">Messages</h2>
          <div className="bg-white rounded-[14px] border border-black/5 divide-y divide-black/5 overflow-hidden">
            <Field label="Billing Message">
              <p className="text-[11px] text-[#86868B] mb-2">
                Placeholders: <code className="bg-[#F2F2F7] px-1 rounded">{"{name}"}</code>{" "}
                <code className="bg-[#F2F2F7] px-1 rounded">{"{businessName}"}</code>{" "}
                <code className="bg-[#F2F2F7] px-1 rounded">{"{items}"}</code>{" "}
                <code className="bg-[#F2F2F7] px-1 rounded">{"{total}"}</code>{" "}
                <code className="bg-[#F2F2F7] px-1 rounded">{"{payment}"}</code>
              </p>
              <textarea
                value={form.billingMessage}
                onChange={e => set("billingMessage", e.target.value)}
                rows={7}
                className="w-full text-[14px] outline-none text-[#1D1D1F] resize-none leading-relaxed"
              />
            </Field>
            <Field label="Order Confirmation Message">
              <p className="text-[11px] text-[#86868B] mb-2">
                Shown to customers after they place an order.
              </p>
              <textarea
                value={form.thankYouMessage}
                onChange={e => set("thankYouMessage", e.target.value)}
                rows={3}
                className="w-full text-[14px] outline-none text-[#1D1D1F] resize-none leading-relaxed"
              />
            </Field>
          </div>
        </section>

        {/* Security */}
        <section>
          <h2 className="text-[12px] font-bold text-[#86868B] uppercase tracking-widest pl-1 mb-2">Security</h2>
          <div className="bg-white rounded-[14px] border border-black/5 overflow-hidden">
            <Field label="New Admin Password">
              <input
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Leave blank to keep current"
                type="password"
                className="w-full text-[16px] outline-none text-[#1D1D1F] placeholder:text-[#C7C7CC]"
              />
            </Field>
          </div>
        </section>

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-[#0071E3] text-white font-bold text-[17px] py-4 rounded-[14px] active:scale-[0.98] transition-all disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save Settings"}
        </button>
      </div>

      {/* Toast */}
      <div className={`fixed bottom-24 left-1/2 -translate-x-1/2 bg-[#1D1D1F] text-white px-6 py-3 rounded-full text-[14px] font-semibold shadow-lg transition-all duration-300 z-50 whitespace-nowrap ${toast ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"}`}>
        {toast}
      </div>
    </IosPageTransition>
  );
}
