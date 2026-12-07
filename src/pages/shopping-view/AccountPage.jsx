import React, { useState } from "react";
import { MapPin, Package } from "lucide-react";
import Address from "@/components/shopping-view/Address";
import ShoppingOrders from "@/components/shopping-view/Orders";
import { useSelector } from "react-redux";

const TABS = [
  { id: "orders", label: "Orders", icon: Package },
  { id: "address", label: "Addresses", icon: MapPin },
];

const ShoppingAccountPage = () => {
  const [tab, setTab] = useState("orders");
  const { user } = useSelector((state) => state.auth);

  return (
    <div className="mx-auto w-full max-w-5xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
      <h1 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
        My account
      </h1>
      {user?.userName && (
        <p className="mt-0.5 text-xs text-neutral-500 sm:mt-1 sm:text-sm">
          Signed in as {user.userName}
        </p>
      )}

      <div
        role="tablist"
        aria-label="Account sections"
        className="mt-4 flex gap-1 border-b border-neutral-200 sm:mt-6"
      >
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={active}
              aria-controls={`panel-${id}`}
              onClick={() => setTab(id)}
              className={`-mb-px inline-flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-medium sm:gap-2 sm:px-4 sm:py-3 sm:text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 ${
                active
                  ? "border-neutral-900 text-neutral-900"
                  : "border-transparent text-neutral-500 hover:text-neutral-800"
              }`}
            >
              <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`panel-${tab}`}
        aria-labelledby={`tab-${tab}`}
        className="mt-4 sm:mt-6"
      >
        {tab === "orders" ? <ShoppingOrders /> : <Address />}
      </div>
    </div>
  );
};

export default ShoppingAccountPage;
