import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Clock,
  IndianRupee,
  Package,
  ShoppingCart,
  TriangleAlert,
} from "lucide-react";
import { getAllOrdersForAdmin } from "@/store/admin/order-slice";
import { fetchAllProduct } from "@/store/admin/Product-Slice";
import {
  EmptyState,
  PageHeader,
  Panel,
  StatCard,
  StatusBadge,
  TableSkeleton,
} from "@/components/admin-view/AdminUI";
import {
  ORDER_STATUSES,
  TONES,
  formatCurrency,
  formatDate,
  getOrderStatus,
  shortOrderId,
} from "@/components/admin-view/adminUtils";

const LOW_STOCK_LIMIT = 5;
// Orders that have been paid for / accepted (pending = awaiting payment).
const REVENUE_STATUSES = ["confirmed", "inProcess", "inShipping", "deliverd"];

const viewAll = (to) => (
  <Link
    to={to}
    className="inline-flex items-center gap-1 text-sm font-medium text-neutral-700 hover:text-neutral-900"
  >
    View all <ArrowRight className="h-4 w-4" aria-hidden="true" />
  </Link>
);

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const { orderList, isLoading: ordersLoading } = useSelector(
    (state) => state.adminOrder
  );
  const { productList, isLoading: productsLoading } = useSelector(
    (state) => state.adminProducts
  );

  useEffect(() => {
    dispatch(getAllOrdersForAdmin());
    dispatch(fetchAllProduct());
  }, [dispatch]);

  const orders = useMemo(
    () => (Array.isArray(orderList) ? orderList : []),
    [orderList]
  );
  const products = useMemo(
    () => (Array.isArray(productList) ? productList.filter(Boolean) : []),
    [productList]
  );

  const stats = useMemo(() => {
    const revenue = orders
      .filter((o) => REVENUE_STATUSES.includes(o.orderStatus))
      .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
    const counts = Object.fromEntries(ORDER_STATUSES.map((s) => [s.id, 0]));
    orders.forEach((o) => {
      if (o.orderStatus in counts) counts[o.orderStatus] += 1;
    });
    const toProcess = counts.pending + counts.confirmed;
    return { revenue, counts, toProcess };
  }, [orders]);

  const recentOrders = useMemo(
    () =>
      [...orders]
        .sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate))
        .slice(0, 6),
    [orders]
  );

  const lowStock = useMemo(
    () =>
      products
        .filter((p) => Number(p.totalStock) <= LOW_STOCK_LIMIT)
        .sort((a, b) => Number(a.totalStock) - Number(b.totalStock))
        .slice(0, 5),
    [products]
  );

  const loadingOrders = ordersLoading && orders.length === 0;
  const loadingProducts = productsLoading && products.length === 0;

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="A quick look at how your store is doing."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Revenue"
          value={formatCurrency(stats.revenue)}
          hint="From confirmed orders"
          icon={IndianRupee}
          loading={loadingOrders}
        />
        <StatCard
          label="Total orders"
          value={orders.length}
          hint="All time"
          icon={ShoppingCart}
          loading={loadingOrders}
        />
        <StatCard
          label="Awaiting action"
          value={stats.toProcess}
          hint="Pending or confirmed, not yet processed"
          icon={Clock}
          loading={loadingOrders}
        />
        <StatCard
          label="Products"
          value={products.length}
          hint={`${lowStock.length} low on stock`}
          icon={Package}
          loading={loadingProducts}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel
          title="Recent orders"
          action={viewAll("/admin/orders")}
          flush
          className="xl:col-span-2"
        >
          {loadingOrders ? (
            <TableSkeleton rows={4} cols={4} />
          ) : recentOrders.length === 0 ? (
            <EmptyState
              icon={ShoppingCart}
              title="No orders yet"
              message="New orders will show up here as customers check out."
            />
          ) : (
            <>
            <ul className="divide-y divide-neutral-100 sm:hidden">
              {recentOrders.map((order) => (
                <li key={order._id} className="px-4 py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-neutral-800">
                      {shortOrderId(order._id)}
                    </span>
                    <span className="text-sm font-semibold text-neutral-900">
                      {formatCurrency(order.totalAmount)}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <StatusBadge status={order.orderStatus} />
                    <span className="text-xs text-neutral-500">
                      {formatDate(order.orderDate)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-neutral-200 text-xs uppercase tracking-wide text-neutral-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Order</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 text-right font-medium">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {recentOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-neutral-50">
                      <td
                        className="px-5 py-3 font-mono text-xs text-neutral-700"
                        title={order._id}
                      >
                        {shortOrderId(order._id)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-neutral-600">
                        {formatDate(order.orderDate)}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={order.orderStatus} />
                      </td>
                      <td className="px-5 py-3 text-right font-medium text-neutral-900">
                        {formatCurrency(order.totalAmount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </>
          )}
        </Panel>

        <div className="space-y-6">
          <Panel title="Orders by status">
            {orders.length === 0 ? (
              <p className="text-sm text-neutral-500">No orders to show yet.</p>
            ) : (
              <>
                <div
                  className="flex h-2.5 overflow-hidden rounded-full bg-neutral-100"
                  role="img"
                  aria-label="Orders by status"
                >
                  {ORDER_STATUSES.filter((s) => stats.counts[s.id] > 0).map(
                    (s) => (
                      <div
                        key={s.id}
                        className={TONES[s.tone].dot}
                        style={{
                          width: `${(stats.counts[s.id] / orders.length) * 100}%`,
                        }}
                      />
                    )
                  )}
                </div>
                <ul className="mt-4 space-y-2.5">
                  {ORDER_STATUSES.map((s) => (
                    <li
                      key={s.id}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="flex items-center gap-2 text-neutral-600">
                        <span
                          className={`h-2 w-2 rounded-full ${TONES[s.tone].dot}`}
                        />
                        {getOrderStatus(s.id).label}
                      </span>
                      <span className="font-medium text-neutral-900">
                        {stats.counts[s.id]}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Panel>

          <Panel title="Low stock" action={viewAll("/admin/products")}>
            {loadingProducts ? (
              <div className="h-16 animate-pulse rounded bg-neutral-100" />
            ) : lowStock.length === 0 ? (
              <p className="text-sm text-neutral-500">
                Every product has more than {LOW_STOCK_LIMIT} in stock.
              </p>
            ) : (
              <ul className="space-y-3">
                {lowStock.map((p) => (
                  <li key={p._id} className="flex items-center gap-3">
                    <img
                      src={p.image}
                      alt=""
                      className="h-10 w-10 rounded-lg bg-neutral-100 object-cover"
                    />
                    <span className="min-w-0 flex-1 truncate text-sm text-neutral-800">
                      {p.title}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-medium ${
                        Number(p.totalStock) <= 0
                          ? "text-red-600"
                          : "text-amber-600"
                      }`}
                    >
                      <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" />
                      {Number(p.totalStock) <= 0
                        ? "Out of stock"
                        : `${p.totalStock} left`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
