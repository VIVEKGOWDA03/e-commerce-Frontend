import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { Loader2 } from "lucide-react";
import {
  getAllOrdersForAdmin,
  getOrderDetailsForAdmin,
  updateOrderStatus,
} from "@/store/admin/order-slice";
import { showToast } from "@/lib/toast";
import { AdminModal } from "./AdminOverlays";
import { AdminField, StatusBadge } from "./AdminUI";
import {
  ORDER_STATUSES,
  btn,
  formatCurrency,
  formatDate,
} from "./adminUtils";

const Row = ({ label, children }) => (
  <div>
    <dt className="text-xs font-medium uppercase tracking-wide text-neutral-500">
      {label}
    </dt>
    <dd className="mt-1 text-sm text-neutral-900">{children || "—"}</dd>
  </div>
);

const PaymentPill = ({ status }) => {
  const paid = status === "paid";
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${
        paid
          ? "bg-green-50 text-green-700 ring-green-600/20"
          : "bg-neutral-100 text-neutral-700 ring-neutral-500/20"
      }`}
    >
      {status || "—"}
    </span>
  );
};

const OrderBody = ({ orderDetails }) => {
  const dispatch = useDispatch();
  const [status, setStatus] = useState(orderDetails.orderStatus || "");
  const [saving, setSaving] = useState(false);

  const address = orderDetails.addressInfo || {};
  const items = orderDetails.cartItems || [];
  const unchanged = status === orderDetails.orderStatus;

  async function handleUpdateStatus(event) {
    event.preventDefault();
    if (!status || unchanged) return;

    setSaving(true);
    try {
      const data = await dispatch(
        updateOrderStatus({ id: orderDetails._id, orderStatus: status })
      ).unwrap();

      if (data?.success) {
        showToast.success("Order status updated.");
        await dispatch(getOrderDetailsForAdmin({ id: orderDetails._id }));
        dispatch(getAllOrdersForAdmin());
      } else {
        showToast.error(data?.message || "Could not update the status.");
      }
    } catch {
      showToast.error("Could not update the status.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
        <Row label="Total">
          <span className="font-semibold">
            {formatCurrency(orderDetails.totalAmount)}
          </span>
        </Row>
        <Row label="Status">
          <StatusBadge status={orderDetails.orderStatus} />
        </Row>
        <Row label="Payment method">
          <span className="capitalize">{orderDetails.paymentMethod}</span>
        </Row>
        <Row label="Payment status">
          <PaymentPill status={orderDetails.paymentStatus} />
        </Row>
      </dl>

      <section>
        <h3 className="mb-3 text-sm font-semibold text-neutral-900">
          Items ({items.length})
        </h3>
        {items.length === 0 ? (
          <p className="text-sm text-neutral-500">No items on this order.</p>
        ) : (
          <ul className="divide-y divide-neutral-100 rounded-xl border border-neutral-200">
            {items.map((item, i) => (
              <li
                key={item.productId || i}
                className="flex items-center gap-3 p-3"
              >
                <img
                  src={item.image}
                  alt=""
                  className="h-12 w-12 shrink-0 rounded-lg bg-neutral-100 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-neutral-900">
                    {item.title}
                  </p>
                  <p className="text-xs text-neutral-500">
                    Qty {item.quantity} × {formatCurrency(item.price)}
                  </p>
                </div>
                <p className="text-sm font-medium text-neutral-900">
                  {formatCurrency(
                    (Number(item.price) || 0) * (Number(item.quantity) || 0)
                  )}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h3 className="mb-3 text-sm font-semibold text-neutral-900">
          Shipping details
        </h3>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 rounded-xl bg-neutral-50 p-4 sm:grid-cols-3">
          {address.address && <Row label="Address">{address.address}</Row>}
          <Row label="City">{address.city}</Row>
          <Row label="Pincode">{address.pincode}</Row>
          <Row label="Phone">{address.phone}</Row>
          {address.notes && <Row label="Notes">{address.notes}</Row>}
        </dl>
      </section>

      <form
        onSubmit={handleUpdateStatus}
        className="flex flex-col gap-3 border-t border-neutral-200 pt-5 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <AdminField
            id="order-status"
            label="Update order status"
            componenttype="select"
            options={ORDER_STATUSES}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          />
        </div>
        <button
          type="submit"
          className={btn.primary}
          disabled={saving || !status || unchanged}
        >
          {saving && (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          Save status
        </button>
      </form>

    </div>
  );
};

const AdminOrderDetailsView = ({ orderDetails, onClose }) => (
  <AdminModal
    open={Boolean(orderDetails)}
    onOpenChange={(open) => !open && onClose()}
    title={
      orderDetails ? `Order #${String(orderDetails._id).slice(-8).toUpperCase()}` : "Order"
    }
    description={orderDetails ? `Placed on ${formatDate(orderDetails.orderDate)}` : undefined}
    maxWidth="max-w-2xl"
  >
    {orderDetails && (
      <OrderBody key={orderDetails._id} orderDetails={orderDetails} />
    )}
  </AdminModal>
);

export default AdminOrderDetailsView;
