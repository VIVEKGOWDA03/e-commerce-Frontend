import { deleteCartItems, updateCartItems } from "@/store/cart-slice";
import { Minus, Plus, Trash2 } from "lucide-react";
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { showToast } from "@/lib/toast";
import { formatCurrency } from "@/components/admin-view/adminUtils";

const stepperButton =
  "flex h-7 w-7 items-center justify-center text-neutral-700 sm:h-8 sm:w-8 transition hover:bg-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 disabled:cursor-not-allowed disabled:text-neutral-300 disabled:hover:bg-transparent";

const UserCartItemsContent = ({ cartItem }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.shopCart);
  const { productList } = useSelector((state) => state.shopProducts);

  const handleCartItemDelete = (getCartItem) => {
    dispatch(
      deleteCartItems({ userId: user?.id, productId: getCartItem?.productId })
    ).then((data) => {
      if (data?.payload?.success) {
        showToast("Item removed from cart", "success");
      }
    });
  };

  const handleUpdateQuantity = (getCartItem, typeOfAction) => {
    if (typeOfAction === "plus") {
      const existingItem = cartItems.items?.find(
        (item) => item.productId === getCartItem?.productId
      );
      const product = productList.find(
        (p) => p._id === getCartItem?.productId
      );
      const totalStock = product?.totalStock || 0;
      if (existingItem && existingItem.quantity + 1 > totalStock) {
        showToast(`Only ${existingItem.quantity} items can be added.`, "info");
        return;
      }
    }

    dispatch(
      updateCartItems({
        userId: user?.id,
        productId: getCartItem?.productId,
        quantity:
          typeOfAction === "plus"
            ? getCartItem.quantity + 1
            : getCartItem.quantity - 1,
      })
    ).then((data) => {
      if (data?.payload?.success) {
        showToast("Cart updated", "success");
      }
    });
  };

  const getEffectivePrice =
    cartItem?.salePrice && cartItem.salePrice < cartItem.price
      ? cartItem.salePrice
      : cartItem.price;

  return (
    <div className="flex gap-3 py-3 sm:py-4">
      <img
        className="h-16 w-16 shrink-0 rounded-lg bg-neutral-100 object-cover sm:h-20 sm:w-20"
        src={cartItem?.image}
        alt={cartItem?.title}
        loading="lazy"
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 text-xs font-medium leading-snug text-neutral-900 sm:text-sm">
            {cartItem?.title}
          </h3>
          <button
            type="button"
            onClick={() => handleCartItemDelete(cartItem)}
            className="-mr-1 -mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-red-50 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
            aria-label={`Remove ${cartItem?.title} from cart`}
          >
            <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          </button>
        </div>
        <p className="mt-0.5 text-[11px] text-neutral-500 sm:text-xs">
          {formatCurrency(getEffectivePrice)} each
        </p>

        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex items-center overflow-hidden rounded-lg border border-neutral-300">
            <button
              type="button"
              onClick={() => handleUpdateQuantity(cartItem, "minus")}
              disabled={cartItem?.quantity === 1}
              className={stepperButton}
              aria-label="Decrease quantity"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span
              className="w-7 text-center text-xs font-medium text-neutral-900 sm:w-8 sm:text-sm"
              aria-live="polite"
            >
              {cartItem?.quantity}
            </span>
            <button
              type="button"
              onClick={() => handleUpdateQuantity(cartItem, "plus")}
              className={stepperButton}
              aria-label="Increase quantity"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <span className="text-xs font-bold text-neutral-900 sm:text-sm">
            {formatCurrency(getEffectivePrice * cartItem?.quantity)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default UserCartItemsContent;
