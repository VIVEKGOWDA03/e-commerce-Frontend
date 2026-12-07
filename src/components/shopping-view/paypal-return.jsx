import React, { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { capturePayment } from "@/store/shop/order-slice";

const PaypalReturnPage = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const paymentId = params.get("paymentId");
  const payerId = params.get("PayerId");

  useEffect(() => {
    if (paymentId && payerId) {
      const OrderId = JSON.parse(sessionStorage.getItem("currentOrderId"));
      dispatch(capturePayment({ paymentId, payerId, orderId: OrderId })).then(
        (data) => {
          if (data?.payload?.success) {
            sessionStorage.removeItem("currentOrderId");
            window.location.href = "/shop/payment-success";
          }
        }
      );
    }
  }, [payerId, paymentId, dispatch]);

  return (
    <div
      className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-12 text-center sm:py-20"
      role="status"
      aria-live="polite"
    >
      <Loader2
        className="h-9 w-9 animate-spin text-neutral-400 sm:h-12 sm:w-12"
        aria-hidden="true"
      />
      <h1 className="mt-4 text-lg font-bold sm:mt-6 sm:text-2xl tracking-tight text-neutral-900">
        Processing your payment…
      </h1>
      <p className="mt-2 text-sm text-neutral-600 sm:text-base">
        Please don&apos;t close or refresh this page while we confirm your payment.
      </p>
    </div>
  );
};

export default PaypalReturnPage;
