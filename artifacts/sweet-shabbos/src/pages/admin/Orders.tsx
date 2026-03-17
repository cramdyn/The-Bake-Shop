import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useGetOrders, useUpdateOrderStatus, getGetOrdersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getCurrentWeekMonday, getPreviousWeek, getNextWeek, formatWeekLabel, formatPrice } from "@/lib/utils";
import { IosCard, IosPageTransition, IosBadge, IosButton } from "@/components/ui/ios";

export default function Orders() {
  const [week, setWeek] = useState(getCurrentWeekMonday());
  const { data: orders, isLoading } = useGetOrders({ week });
  const { mutate: updateStatus } = useUpdateOrderStatus();
  const queryClient = useQueryClient();

  const totalRevenue = orders?.reduce((sum, o) => sum + o.total, 0) || 0;
  const totalOrders = orders?.length || 0;
  const pendingOrders = orders?.filter(o => o.status === "pending").length || 0;

  const handleStatusUpdate = (id: string, newStatus: "pending" | "delivered") => {
    updateStatus({ id, data: { status: newStatus } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetOrdersQueryKey({ week }) });
      }
    });
  };

  return (
    <IosPageTransition>
      {/* Header with Week Selector */}
      <div className="bg-white px-4 pt-12 pb-4 border-b border-black/5 sticky top-0 z-10">
        <h1 className="text-[28px] font-bold tracking-tight mb-4">Orders</h1>
        
        <div className="flex items-center justify-between bg-[#F2F2F7] rounded-xl p-1">
          <button 
            onClick={() => setWeek(getPreviousWeek(week))}
            className="p-2 rounded-lg hover:bg-white transition-colors text-text-secondary"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="font-semibold text-[15px]">Week of {formatWeekLabel(week)}</span>
          <button 
            onClick={() => setWeek(getNextWeek(week))}
            className="p-2 rounded-lg hover:bg-white transition-colors text-text-secondary"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="px-4 py-4 flex gap-3 overflow-x-auto snap-x">
        <div className="bg-white px-4 py-3 rounded-[14px] border-[0.5px] border-black/5 min-w-[110px] snap-start">
          <p className="text-[12px] font-semibold text-text-tertiary uppercase tracking-wider mb-1">Revenue</p>
          <p className="text-[20px] font-bold text-text-primary">{formatPrice(totalRevenue)}</p>
        </div>
        <div className="bg-white px-4 py-3 rounded-[14px] border-[0.5px] border-black/5 min-w-[110px] snap-start">
          <p className="text-[12px] font-semibold text-text-tertiary uppercase tracking-wider mb-1">Orders</p>
          <p className="text-[20px] font-bold text-text-primary">{totalOrders}</p>
        </div>
        <div className="bg-white px-4 py-3 rounded-[14px] border-[0.5px] border-black/5 min-w-[110px] snap-start">
          <p className="text-[12px] font-semibold text-[#FF9500] uppercase tracking-wider mb-1">Pending</p>
          <p className="text-[20px] font-bold text-text-primary">{pendingOrders}</p>
        </div>
      </div>

      {/* Orders List */}
      <div className="px-4 pb-6 space-y-4">
        {isLoading && <p className="text-center py-10 text-text-tertiary">Loading orders...</p>}
        
        {!isLoading && orders?.length === 0 && (
          <div className="text-center py-16 bg-white rounded-[16px] border border-black/5">
            <p className="text-4xl mb-3">📭</p>
            <p className="text-text-secondary font-medium text-[17px]">No orders for this week</p>
          </div>
        )}

        {orders?.map(order => (
          <IosCard key={order.id} className="space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-[17px]">{order.customerName}</h3>
                <p className="text-[14px] text-text-secondary leading-snug max-w-[80%] mt-0.5">{order.address}</p>
                <p className="text-[14px] text-text-secondary mt-0.5">{order.phone}</p>
              </div>
              <IosBadge status={order.status}>{order.status}</IosBadge>
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-black/5">
              {order.items.map(item => (
                <span key={item.id} className="bg-[#F2F2F7] px-2.5 py-1 rounded-[6px] text-[13px] font-medium text-text-primary">
                  {item.itemName} × {item.qty}
                </span>
              ))}
            </div>

            <div className="flex justify-between items-center pt-1">
              <span className="font-bold text-[#0071E3] text-[18px]">{formatPrice(order.total)}</span>
              
              {order.status === 'pending' ? (
                <IosButton 
                  variant="outline" 
                  className="py-1.5 px-3 h-auto text-[14px]"
                  onClick={() => handleStatusUpdate(order.id, "delivered")}
                >
                  Mark Delivered
                </IosButton>
              ) : (
                <span className="text-[13px] text-text-tertiary font-medium">Delivered</span>
              )}
            </div>
          </IosCard>
        ))}
      </div>
    </IosPageTransition>
  );
}
