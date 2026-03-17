import { useState, useEffect } from "react";
import { LogOut, Save } from "lucide-react";
import { useGetSettings, useSaveSettings, getGetSettingsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { IosCard, IosInput, IosButton, IosPageTransition } from "@/components/ui/ios";
import { useAdmin } from "@/store/use-store";

export default function Settings() {
  const { data: settings, isLoading } = useGetSettings();
  const { mutateAsync: saveSetting } = useSaveSettings();
  const queryClient = useQueryClient();
  const { logout } = useAdmin();

  const [formData, setFormData] = useState({
    businessName: "",
    deliveryWindow: "",
    zelle: "",
    paypal: "",
  });
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (settings) {
      setFormData({
        businessName: settings.businessName || "",
        deliveryWindow: settings.deliveryWindow || "",
        zelle: settings.zelle || "",
        paypal: settings.paypal || "",
      });
    }
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const keys = Object.keys(formData) as (keyof typeof formData)[];
      for (const key of keys) {
        if (formData[key] !== settings?.[key]) {
          await saveSetting({ data: { key, value: formData[key] } });
        }
      }
      // If password is filled, update it
      if (password) {
        await saveSetting({ data: { key: "password", value: password } });
        setPassword("");
      }
      
      queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
      setToast("Settings saved");
      setTimeout(() => setToast(""), 3000);
    } catch (e) {
      console.error(e);
      alert("Failed to save some settings.");
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) return null;

  return (
    <IosPageTransition>
      <div className="bg-white px-4 pt-12 pb-4 border-b border-black/5 sticky top-0 z-10 flex justify-between items-end">
        <h1 className="text-[28px] font-bold tracking-tight mb-1">Settings</h1>
        <IosButton 
          variant="ghost" 
          onClick={logout} 
          className="text-red-500 font-medium px-0 -mb-1 flex gap-1 items-center"
        >
          <LogOut className="w-4 h-4" /> Logout
        </IosButton>
      </div>

      <div className="px-4 py-6 space-y-6">
        
        {/* Business Group */}
        <div>
          <h2 className="text-[13px] font-semibold text-text-secondary uppercase tracking-wider pl-4 mb-2">Business</h2>
          <div className="bg-white rounded-[12px] border border-black/5 overflow-hidden divide-y divide-black/5">
            <div className="p-3">
              <label className="text-[13px] text-text-secondary block mb-1">Store Name</label>
              <input 
                value={formData.businessName}
                onChange={e => setFormData({...formData, businessName: e.target.value})}
                className="w-full text-[17px] outline-none"
                placeholder="Sweet Shabbos"
              />
            </div>
            <div className="p-3">
              <label className="text-[13px] text-text-secondary block mb-1">Delivery Window</label>
              <input 
                value={formData.deliveryWindow}
                onChange={e => setFormData({...formData, deliveryWindow: e.target.value})}
                className="w-full text-[17px] outline-none"
                placeholder="Friday 9 AM - 1 PM"
              />
            </div>
          </div>
        </div>

        {/* Payment Group */}
        <div>
          <h2 className="text-[13px] font-semibold text-text-secondary uppercase tracking-wider pl-4 mb-2">Payment Handlers</h2>
          <div className="bg-white rounded-[12px] border border-black/5 overflow-hidden divide-y divide-black/5">
            <div className="p-3">
              <label className="text-[13px] text-text-secondary block mb-1">Zelle (phone or email)</label>
              <input 
                value={formData.zelle}
                onChange={e => setFormData({...formData, zelle: e.target.value})}
                className="w-full text-[17px] outline-none"
                placeholder="555-555-5555 or email@example.com"
              />
            </div>
            <div className="p-3">
              <label className="text-[13px] text-text-secondary block mb-1">PayPal Email</label>
              <input 
                value={formData.paypal}
                onChange={e => setFormData({...formData, paypal: e.target.value})}
                className="w-full text-[17px] outline-none"
                placeholder="email@example.com"
                type="email"
              />
            </div>
          </div>
        </div>

        {/* Security Group */}
        <div>
          <h2 className="text-[13px] font-semibold text-text-secondary uppercase tracking-wider pl-4 mb-2">Security</h2>
          <div className="bg-white rounded-[12px] border border-black/5 overflow-hidden p-3">
             <label className="text-[13px] text-text-secondary block mb-1">Change Admin Password</label>
              <input 
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full text-[17px] outline-none"
                placeholder="Leave blank to keep current"
                type="password"
              />
          </div>
        </div>

        <IosButton className="w-full h-[54px] text-[17px] mt-4" onClick={handleSave} disabled={saving}>
          {saving ? "Saving..." : "Save Settings"}
        </IosButton>

        {/* Toast */}
        <div className={`fixed bottom-24 left-1/2 -translate-x-1/2 bg-[#34C759] text-white px-6 py-3 rounded-full font-medium shadow-lg transition-all duration-300 ${toast ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0 pointer-events-none'}`}>
          {toast}
        </div>
      </div>
    </IosPageTransition>
  );
}
