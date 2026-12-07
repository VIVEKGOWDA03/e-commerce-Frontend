import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Eye, Loader2, PackageSearch, Search } from "lucide-react";
import {
  getAllOrdersForAdmin,
  getOrderDetailsForAdmin,
  resetAdminOrderDetails,
} from "@/store/admin/order-slice";
import AdminOrderDetailsView from "./oder-details";
import {
  EmptyState,
  PageHeader,
  Panel,
  StatusBadge,
  TableSkeleton,
} from "./AdminUI";
import {
  ORDER_STATUSES,
  btn,
  formatCurrency,
  formatDate,
  inputClass,
  shortOrderId,
} from "./adminUtils";

const AdminOrdersView = () => {
  const dispatch = useDispatch();
  const { orderList, orderDetails, isLoading } = useSelector(
    (state) => state.adminOrder
  );

  const [statusFilter, setStatusFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [openingId, setOpeningId] = useState(null);

  useEffect(() => {
    dispatch(getAllOrdersForAdmin());
  }, [dispatch]);

  const orders = useMemo(
    () => (Array.isArray(orderList) ? orderList : []),
    [orderList]
  );

  const counts = useMemo(() => {
    const c = { all: orders.length };
    orders.forEach((o) => {
      c[o.orderStatus] = (c[o.orderStatus] || 0) + 1;
    });
    return c;
  }, [orders]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...orders]
      .sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate))
      .filter((o) => statusFilter === "all" || o.orderStatus === statusFilter)
      .filter((o) => !q || String(o._id).toLowerCase().includes(q));
  }, [orders, statusFilter, query]);

  async function handleView(id) {
    setOpeningId(id);
    try {
      await dispatch(getOrderDetailsForAdmin({ id }));
    } finally {
      setOpeningId(null);
    }
  }

  const tabs = [{ id: "all", label: "All" }, ...ORDER_STATUSES];
  const initialLoading = isLoading && orders.length === 0;

  return (
    <>
      <PageHeader
        title="Orders"
        description="Review customer orders and update their progress."
      />

      <Panel flush>
        <div className="flex flex-col gap-4 border-b border-neutral-200 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 lg:pb-0"
            role="tablist"
            aria-label="Filter orders by status"
          >
            {tabs.map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 ${
                    active
                      ? "bg-neutral-900 text-white"
                      : "text-neutral-600 hover:bg-neutral-100"
                  }`}
                >
                  {tab.label}
                  <span
                    className={`rounded-full px-1.5 text-xs ${
                      active ? "bg-white/20" : "bg-neutral-100 text-neutral-500"
                    }`}
                  >
                    {counts[tab.id] || 0}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by order ID"
              aria-label="Search orders by ID"
              className={`${inputClass} pl-9`}
            />
          </div>
        </div>

        {initialLoading ? (
          <TableSkeleton rows={6} cols={5} />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title={orders.length === 0 ? "No orders yet" : "No matching orders"}
            message={
              orders.length === 0
                ? "Orders will appear here once customers start checking out."
                : "Try a different status or search term."
            }
            action={
              orders.length > 0 && (
                <button
                  type="button"
                  className={btn.secondary}
                  onClick={() => {
                    setStatusFilter("all");
                    setQuery("");
                  }}
                >
                  Clear filters
                </button>
              )
            }
          />
        ) : (
          <>
          <ul className="divide-y divide-neutral-100 sm:hidden">
            {visible.map((order) => (
              <li key={order._id} className="flex items-center gap-3 px-4 py-3.5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-neutral-800">
                      {shortOrderId(order._id)}
                    </span>
                    <span className="text-sm font-semibold text-neutral-900">
                      {formatCurrency(order.totalAmount)}
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge status={order.orderStatus} />
                    <span className="text-xs text-neutral-500">
                      {formatDate(order.orderDate)} · {order.cartItems?.length ?? 0} item
                      {(order.cartItems?.length ?? 0) === 1 ? "" : "s"}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleView(order._id)}
                  disabled={openingId === order._id}
                  aria-label={`View order ${shortOrderId(order._id)}`}
                  className={`${btn.secondary} h-10 w-10 shrink-0 !px-0`}
                >
                  {openingId === order._id ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </li>
            ))}
          </ul>
          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
                <tr>
                  <th className="px-3 py-3 font-medium sm:px-5">Order</th>
                  <th className="hidden px-5 py-3 font-medium sm:table-cell">
                    Date
                  </th>
                  <th className="hidden px-5 py-3 font-medium md:table-cell">
                    Items
                  </th>
                  <th className="px-2 py-3 font-medium sm:px-5">Status</th>
                  <th className="px-2 py-3 text-right font-medium sm:px-5">Total</th>
                  <th className="px-5 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {visible.map((order) => (
                  <tr key={order._id} className="hover:bg-neutral-50">
                    <td
                      className="px-3 py-3.5 font-mono text-xs text-neutral-800 sm:px-5"
                      title={order._id}
                    >
                      {shortOrderId(order._id)}
                    </td>
                    <td className="hidden whitespace-nowrap px-5 py-3.5 text-neutral-600 sm:table-cell">
                      {formatDate(order.orderDate)}
                    </td>
                    <td className="hidden px-5 py-3.5 text-neutral-600 md:table-cell">
                      {order.cartItems?.length ?? 0}
                    </td>
                    <td className="px-2 py-3.5 sm:px-5">
                      <StatusBadge status={order.orderStatus} />
                    </td>
                    <td className="whitespace-nowrap px-2 py-3.5 text-right font-medium text-neutral-900 sm:px-5">
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td className="px-2 py-3.5 text-right sm:px-5">
                      <button
                        type="button"
                        onClick={() => handleView(order._id)}
                        disabled={openingId === order._id}
                        aria-label={`View order ${shortOrderId(order._id)}`}
                        className={`${btn.secondary} h-9 px-2.5 sm:px-3`}
                      >
                        {openingId === order._id ? (
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <Eye className="h-4 w-4 sm:hidden" aria-hidden="true" />
                        )}
                        <span className="hidden sm:inline">View</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </Panel>

      <AdminOrderDetailsView
        orderDetails={orderDetails}
        onClose={() => dispatch(resetAdminOrderDetails())}
      />
    </>
  );
};

export default AdminOrdersView;
