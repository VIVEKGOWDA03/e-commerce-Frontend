import React from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import UserCartItemsContent from "./cart-items-content";
import { AdminDrawer } from "../admin-view/AdminOverlays";
import { btn, formatCurrency } from "../admin-view/adminUtils";
import { EmptyState } from "../admin-view/AdminUI";

const UserCartWrapper = ({ cartItems, setOpenCartSheet, open }) => {
  const navigate = useNavigate();
  const hasItems = Array.isArray(cartItems) && cartItems.length > 0;
  const totalCartAmount = hasItems
    ? cartItems.reduce(
        (sum, currentItem) =>
          sum +
          (currentItem?.salePrice > 0
            ? currentItem.salePrice
            : currentItem?.price) *
            currentItem?.quantity,
        0
      )
    : 0;
  const itemCount = hasItems
    ? cartItems.reduce((n, item) => n + (item?.quantity || 0), 0)
    : 0;

  return (
    <AdminDrawer
      open={open}
      onOpenChange={setOpenCartSheet}
      side="right"
      width="max-w-md"
      title="Your cart"
      description={
        hasItems
          ? `${itemCount} item${itemCount === 1 ? "" : "s"}`
          : "Nothing here yet"
      }
    >
      {hasItems ? (
        <>
          <div className="flex-1 divide-y divide-neutral-100 overflow-y-auto px-4 sm:px-6">
            {cartItems.map((item) => (
              <UserCartItemsContent key={item.productId} cartItem={item} />
            ))}
          </div>

          <div className="border-t border-neutral-200 bg-neutral-50 px-4 py-4 sm:px-6 sm:py-5">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-neutral-600">Subtotal</span>
              <span className="text-lg font-bold text-neutral-900 sm:text-xl">
                {formatCurrency(totalCartAmount)}
              </span>
            </div>
            <p className="mt-1 text-xs text-neutral-500">
              Delivery details are added at checkout.
            </p>
            <button
              type="button"
              onClick={() => {
                navigate("/shop/checkout");
                setOpenCartSheet(false);
              }}
              className={`${btn.primary} mt-3 h-10 w-full sm:mt-4 sm:h-12 sm:text-base`}
            >
              Checkout
            </button>
            <button
              type="button"
              onClick={() => setOpenCartSheet(false)}
              className={`${btn.secondary} mt-2 h-9 w-full sm:h-10`}
            >
              Continue shopping
            </button>
          </div>
        </>
      ) : (
        <div className="flex flex-1 items-center justify-center">
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            message="Looks like you haven't added anything yet. Let's find something you'll love."
            action={
              <button
                type="button"
                className={btn.primary}
                onClick={() => {
                  navigate("/shop/listing");
                  setOpenCartSheet(false);
                }}
              >
                Start shopping
              </button>
            }
          />
        </div>
      )}
    </AdminDrawer>
  );
};

export default UserCartWrapper;
