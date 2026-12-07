import React from "react";
import { useSelector } from "react-redux";
import { StatusBadge } from "../admin-view/AdminUI";
import {
  formatCurrency,
  formatDate,
  shortOrderId,
} from "../admin-view/adminUtils";

const Row = ({ label, children }) => (
  <div className="flex items-center justify-between gap-3 py-2 text-xs sm:gap-4 sm:text-sm">
    <dt className="text-neutral-500">{label}</dt>
    <dd className="text-right font-medium text-neutral-900">{children}</dd>
  </div>
);

const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "—");

// Body of the order-details modal (the modal shell lives in Orders.jsx).
const ShoppingOdersDetails = ({ orderDetails }) => {
  const { user } = useSelector((state) => state.auth);
  const items = Array.isArray(orderDetails?.cartItems)
    ? orderDetails.cartItems
    : [];
  const address = orderDetails?.addressInfo;

  if (!orderDetails) return null;

  return (
    <div className="grid gap-5 sm:gap-6">
      <dl className="divide-y divide-neutral-100 rounded-xl border border-neutral-200 px-3 sm:px-4">
        <Row label="Order ID">{shortOrderId(orderDetails._id)}</Row>
        <Row label="Placed on">{formatDate(orderDetails.orderDate)}</Row>
        <Row label="Status">
          <StatusBadge status={orderDetails.orderStatus} />
        </Row>
        <Row label="Payment">
          {capitalize(orderDetails.paymentMethod)} ·{" "}
          {capitalize(orderDetails.paymentStatus)}
        </Row>
      </dl>

      <section>
        <h3 className="text-xs font-semibold text-neutral-900 sm:text-sm">
          Items ({items.length})
        </h3>
        <ul className="mt-2 divide-y divide-neutral-100 rounded-xl sm:mt-3 border border-neutral-200">
          {items.map((item, idx) => (
            <li
              key={item?.productId || idx}
              className="flex items-center gap-2.5 p-2.5 sm:gap-3 sm:p-3"
            >
              {item?.image ? (
                <img
                  src={item.image}
                  alt=""
                  className="h-11 w-11 shrink-0 rounded-lg bg-neutral-100 object-cover sm:h-14 sm:w-14"
                />
              ) : (
                <div className="h-11 w-11 shrink-0 rounded-lg bg-neutral-100 sm:h-14 sm:w-14" />
              )}
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-xs font-medium text-neutral-900 sm:text-sm">
                  {item?.title}
                </p>
                <p className="text-[11px] text-neutral-500 sm:text-xs">
                  Qty {item?.quantity} × {formatCurrency(item?.price)}
                </p>
              </div>
              <p className="text-xs font-semibold text-neutral-900 sm:text-sm">
                {formatCurrency((item?.price || 0) * (item?.quantity || 0))}
              </p>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-baseline justify-between px-1">
          <span className="text-xs text-neutral-600 sm:text-sm">Order total</span>
          <span className="text-base font-bold text-neutral-900 sm:text-lg">
            {formatCurrency(orderDetails.totalAmount)}
          </span>
        </div>
      </section>

      <section>
        <h3 className="text-xs font-semibold text-neutral-900 sm:text-sm">Shipping</h3>
        <div className="mt-2 space-y-0.5 rounded-xl border border-neutral-200 p-3 text-xs sm:mt-3 sm:p-4 sm:text-sm text-neutral-600">
          {user?.userName && (
            <p className="font-medium text-neutral-900">{user.userName}</p>
          )}
          {address?.address && <p>{address.address}</p>}
          <p>
            {[address?.city, address?.pincode].filter(Boolean).join(" – ")}
          </p>
          {address?.phone && <p>Phone: {address.phone}</p>}
          {address?.notes && (
            <p className="text-neutral-500">Note: {address.notes}</p>
          )}
        </div>
      </section>
    </div>
  );
};

export default ShoppingOdersDetails;
