import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ChevronLeft, Loader2 } from "lucide-react";
import { useCart } from "@/store/use-store";
import { formatPrice, getCurrentWeekMonday } from "@/lib/utils";
import { IosCard, IosInput, IosButton, IosPageTransition } from "@/components/ui/ios";
import { useCreateOrder } from "@workspace/api-client-react";

export default function Checkout() {
  const [, setLocation] = useLocation();
  const currentWeek = getCurrentWeekMonday();
  const { items, getTotal, customerName, address, phone, setCustomerDetails, clearCart } = useCart();
  const { mutate: submitOrder, isPending } = useCreateOrder();
  
  const [error, setError] = useState("");

  const total = getTotal();

  if (items.length === 0 && !isPending) {
    setLocation('/');
    return null;
  }

  const handlePlaceOrder = () => {
    if (!customerName || !address || !phone) {
      setError("Please fill in all details");
      return;
    }

    submitOrder({
      data: {
        customerName,
        address,
        phone,
        week: currentWeek,
        items: items.map(i => ({
          itemId: i.id,
          name: i.name,
          qty: i.qty,
          price: i.price
        }))
      }
    }, {
      onSuccess: () => {
        clearCart();
        setLocation('/success');
      },
      onError: () => {
        setError("Something went wrong. Please try again.");
      }
    });
  };

  return (
    <IosPageTransition className="pb-safe bg-[#F2F2F7] min-h-screen">
      {/* Header */}
      <div className="pt-12 px-4 pb-4 flex items-center relative sticky top-0 bg-[#F2F2F7]/90 backdrop-blur-md z-10">
        <Link href="/" className="flex items-center text-[#0071E3] absolute left-4 active:opacity-50">
          <ChevronLeft className="w-6 h-6 -ml-2" />
          <span className="text-[17px] font-medium">Back</span>
        </Link>
        <h1 className="text-[17px] font-semibold mx-auto">Your Order</h1>
      </div>

      <div className="px-4 py-4 space-y-6">
        {/* Order Summary */}
        <IosCard className="space-y-3">
          <h2 className="text-[15px] font-semibold text-text-secondary uppercase tracking-wider mb-2">Summary</h2>
          {items.map(item => (
            <div key={item.id} className="flex justify-between text-[16px]">
              <span className="text-text-primary">
                {item.emoji} {item.name} <span className="text-text-tertiary">×{item.qty}</span>
              </span>
              <span className="font-medium text-text-primary">{formatPrice(item.price * item.qty)}</span>
            </div>
          ))}
          <div className="h-[0.5px] bg-border my-2 w-full" />
          <div className="flex justify-between items-center text-[19px] font-bold">
            <span>Total</span>
            <span className="text-[#0071E3]">{formatPrice(total)}</span>
          </div>
        </IosCard>

        {/* Form Details */}
        <div className="space-y-4">
          <h2 className="text-[15px] font-semibold text-text-secondary uppercase tracking-wider px-2">Delivery Details</h2>
          
          <div className="space-y-3">
            <IosInput 
              placeholder="Full Name" 
              value={customerName}
              onChange={(e) => setCustomerDetails({ customerName: e.target.value })}
            />
            <IosInput 
              placeholder="Delivery Address" 
              value={address}
              onChange={(e) => setCustomerDetails({ address: e.target.value })}
            />
            <IosInput 
              placeholder="Phone / WhatsApp" 
              type="tel"
              value={phone}
              onChange={(e) => setCustomerDetails({ phone: e.target.value })}
            />
          </div>
        </div>

        {/* Information Callout */}
        <div className="bg-[#0071E3]/10 text-[#0071E3] rounded-xl p-4 text-[14px] font-medium flex gap-3 items-start">
          <span className="text-xl">💳</span>
          <p>Payment is collected after delivery via Zelle or PayPal — nothing needed now.</p>
        </div>

        {error && (
          <p className="text-red-500 text-sm text-center font-medium">{error}</p>
        )}

        <IosButton 
          className="w-full h-[54px] text-[17px]" 
          onClick={handlePlaceOrder}
          disabled={isPending}
        >
          {isPending ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            `Place Order - ${formatPrice(total)}`
          )}
        </IosButton>
      </div>
    </IosPageTransition>
  );
}
