import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { PackageOpen } from "lucide-react";
import ShoppingOdersDetails from "./oder-details";
import {
  getAllOrdersByUser,
  getOrderDetails,
  resetOrderDetails,
} from "@/store/shop/order-slice";
import { AdminModal } from "../admin-view/AdminOverlays";
import {
  EmptyState,
  StatusBadge,
  TableSkeleton,
} from "../admin-view/AdminUI";
import {
  btn,
  formatCurrency,
  formatDate,
  shortOrderId,
} from "../admin-view/adminUtils";

const ShoppingOrders = () => {
  const [openDetailsDialog, setOpenDetailsDailog] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { orderList, orderDetails, isLoading } = useSelector(
    (state) => state.shopOrder
  );
  const orders = Array.isArray(orderList) ? orderList : [];

  function handleFetchOrderDetails(getId) {
    dispatch(getOrderDetails({ id: getId }));
  }

  function handleCloseDetails() {
    setOpenDetailsDailog(false);
    dispatch(resetOrderDetails());
  }

  useEffect(() => {
    dispatch(getAllOrdersByUser({ userId: user?.id }));
  }, [dispatch]);

  useEffect(() => {
    if (orderDetails !== null) setOpenDetailsDailog(true);
  }, [orderDetails]);

  return (
    <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
      {isLoading && orders.length === 0 ? (
        <TableSkeleton rows={4} cols={4} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={PackageOpen}
          title="No orders yet"
          message="When you place an order, it will show up here."
          action={
            <button
              type="button"
              className={btn.primary}
              onClick={() => navigate("/shop/listing")}
            >
              Start shopping
            </button>
          }
        />
      ) : (
        <>
        <ul className="divide-y divide-neutral-100 sm:hidden">
          {orders.map((orderItem) => (
            <li key={orderItem?._id} className="p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-neutral-900">
                  {shortOrderId(orderItem?._id)}
                </span>
                <span className="text-sm font-semibold text-neutral-900">
                  {formatCurrency(orderItem?.totalAmount)}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <StatusBadge status={orderItem?.orderStatus} />
                <span className="text-[11px] text-neutral-500">
                  {formatDate(orderItem?.orderDate)}
                </span>
              </div>
              <button
                type="button"
                className={`${btn.secondary} mt-2.5 !h-8 w-full !text-xs`}
                onClick={() => handleFetchOrderDetails(orderItem?._id)}
              >
                View details
              </button>
            </li>
          ))}
        </ul>
        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Order</th>
                <th className="hidden px-4 py-3 font-semibold sm:table-cell">
                  Date
                </th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Total</th>
                <th className="px-4 py-3">
                  <span className="sr-only">Details</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {orders.map((orderItem) => (
                <tr key={orderItem?._id} className="hover:bg-neutral-50">
                  <td className="px-4 py-3 font-medium text-neutral-900">
                    {shortOrderId(orderItem?._id)}
                    <span className="block text-xs font-normal text-neutral-500 sm:hidden">
                      {formatDate(orderItem?.orderDate)}
                    </span>
                  </td>
                  <td className="hidden px-4 py-3 text-neutral-600 sm:table-cell">
                    {formatDate(orderItem?.orderDate)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={orderItem?.orderStatus} />
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-neutral-900">
                    {formatCurrency(orderItem?.totalAmount)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      className={`${btn.secondary} h-9 px-3`}
                      onClick={() => handleFetchOrderDetails(orderItem?._id)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}

      <AdminModal
        open={openDetailsDialog}
        onOpenChange={(isOpen) => {
          if (!isOpen) handleCloseDetails();
        }}
        title="Order details"
        description={orderDetails ? shortOrderId(orderDetails._id) : undefined}
        maxWidth="max-w-xl"
      >
        <ShoppingOdersDetails orderDetails={orderDetails} />
      </AdminModal>
    </div>
  );
};

export default ShoppingOrders;
