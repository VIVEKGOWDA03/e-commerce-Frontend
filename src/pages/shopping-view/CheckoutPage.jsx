import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Loader2, ShoppingBag, ShieldCheck } from "lucide-react";
import { createNewOrder } from "@/store/shop/order-slice";
import { showToast } from "@/lib/toast";
import Address from "@/components/shopping-view/Address";
import UserCartItemsContent from "@/components/shopping-view/cart-items-content";
import { EmptyState } from "@/components/admin-view/AdminUI";
import { btn, formatCurrency } from "@/components/admin-view/adminUtils";

const ShoppingCheckoutPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cartItems } = useSelector((state) => state.shopCart);
  const { user } = useSelector((state) => state.auth);
  const { approvalUrl, isLoading } = useSelector((state) => state.shopOrder);

  const [currentSelectedAddres, setCurrentSelectedAddress] = useState(null);
  const [isPaymentStart, setIsPaymentStart] = useState(false);

  const items = Array.isArray(cartItems?.items) ? cartItems.items : [];
  const itemCount = items.reduce((n, item) => n + (item?.quantity || 0), 0);

  const totalCartAmount =
    items.length > 0
      ? items.reduce(
          (sum, item) =>
            sum +
            (item?.salePrice > 0 ? item.salePrice : item?.price) *
              item?.quantity,
          0
        )
      : 0;

  const handleInitiatePaypalPayment = () => {
    if (!items.length) {
      return showToast(
        "Your cart is empty. Please add items to proceed",
        "warning"
      );
    }

    if (!currentSelectedAddres) {
      return showToast("Please select an address to proceed", "info");
    }

    const orderData = {
      userId: user?.id,
      cartId: cartItems?._id,
      cartItems: items.map((item) => ({
        productId: item?.productId,
        title: item?.title,
        image: item?.image,
        price: item?.salePrice > 0 ? item?.salePrice : item?.price,
        quantity: item?.quantity,
      })),
      addressInfo: {
        addressId: currentSelectedAddres?._id,
        city: currentSelectedAddres?.city,
        pincode: currentSelectedAddres?.pincode,
        phone: currentSelectedAddres?.phone,
        notes: currentSelectedAddres?.notes,
      },
      orderStatus: "pending",
      paymentMethod: "paypal",
      paymentStatus: "pending",
      totalAmount: totalCartAmount,
      orderDate: new Date(),
      orderUpdateDate: new Date(),
      paymentId: "",
      payerId: "",
    };

    dispatch(createNewOrder({ orderData })).then((data) => {
      if (data?.payload?.success) {
        setIsPaymentStart(true);
      } else {
        setIsPaymentStart(false);
      }
    });
  };

  useEffect(() => {
    if (approvalUrl) {
      window.location.href = approvalUrl;
    }
  }, [approvalUrl]);

  const busy = isPaymentStart || isLoading;

  return (
    <div className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
      <h1 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
        Checkout
      </h1>
      <p className="mt-0.5 text-xs text-neutral-500 sm:mt-1 sm:text-sm">
        Choose where to deliver your order and review your items.
      </p>

      <div className="mt-4 grid gap-6 sm:mt-6 sm:gap-8 lg:grid-cols-[1fr_380px]">
        <section aria-labelledby="delivery-heading">
          <h2
            id="delivery-heading"
            className="mb-3 flex items-center gap-2 text-base font-semibold sm:mb-4 sm:gap-3 sm:text-lg text-neutral-900"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-neutral-900 text-xs text-white sm:h-7 sm:w-7 sm:text-sm">
              1
            </span>
            Delivery address
          </h2>
          <Address
            selectedId={currentSelectedAddres?._id}
            setCurrentSelectedAddress={setCurrentSelectedAddress}
          />
        </section>

        <aside aria-labelledby="summary-heading">
          <div className="rounded-xl border border-neutral-200 bg-white lg:sticky lg:top-24">
            <h2
              id="summary-heading"
              className="flex items-center gap-2 border-b border-neutral-200 px-4 py-3 text-base font-semibold sm:gap-3 sm:px-5 sm:py-4 sm:text-lg text-neutral-900"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-neutral-900 text-xs text-white sm:h-7 sm:w-7 sm:text-sm">
                2
              </span>
              Order summary
            </h2>

            {items.length > 0 ? (
              <>
                <div className="max-h-[360px] divide-y divide-neutral-100 overflow-y-auto px-4 sm:px-5">
                  {items.map((item) => (
                    <UserCartItemsContent
                      key={item._id || item.productId}
                      cartItem={item}
                    />
                  ))}
                </div>

                <div className="space-y-2 border-t border-neutral-200 px-4 py-3 text-xs sm:px-5 sm:py-4 sm:text-sm">
                  <div className="flex justify-between text-neutral-600">
                    <span>
                      Items ({itemCount})
                    </span>
                    <span>{formatCurrency(totalCartAmount)}</span>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-neutral-100 pt-3">
                    <span className="text-sm font-medium text-neutral-900">Total</span>
                    <span className="text-lg font-bold text-neutral-900 sm:text-xl">
                      {formatCurrency(totalCartAmount)}
                    </span>
                  </div>
                </div>

                <div className="px-4 pb-4 sm:px-5 sm:pb-5">
                  {!currentSelectedAddres && (
                    <p className="mb-2 text-xs text-neutral-500">
                      Select a delivery address to continue.
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={handleInitiatePaypalPayment}
                    disabled={busy}
                    className={`${btn.primary} h-10 w-full sm:h-12 sm:text-base`}
                  >
                    {busy ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin sm:h-5 sm:w-5"
                          aria-hidden="true"
                        />
                        Redirecting to PayPal…
                      </>
                    ) : (
                      "Pay with PayPal"
                    )}
                  </button>
                  <p className="mt-2 flex items-center justify-center gap-1.5 text-[11px] text-neutral-500 sm:mt-3 sm:text-xs">
                    <ShieldCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                    You&apos;ll complete payment securely on PayPal.
                  </p>
                </div>
              </>
            ) : (
              <EmptyState
                icon={ShoppingBag}
                title="Your cart is empty"
                message="Add something to your cart to check out."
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
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default ShoppingCheckoutPage;
