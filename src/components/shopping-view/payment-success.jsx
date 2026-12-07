import React from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { btn } from "../admin-view/adminUtils";

const PaymentSuccess = () => {
  const navigate = useNavigate();

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-10 text-center sm:py-16">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50 sm:h-16 sm:w-16 text-green-600">
        <CheckCircle2 className="h-7 w-7 sm:h-9 sm:w-9" aria-hidden="true" />
      </span>
      <h1 className="mt-4 text-xl font-bold sm:mt-6 sm:text-3xl tracking-tight text-neutral-900">
        Payment successful
      </h1>
      <p className="mt-2 text-sm text-neutral-600 sm:text-base">
        Thank you for your purchase. Your order has been placed and we&apos;ll start
        preparing it right away.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2 sm:mt-8 sm:gap-3">
        <button
          type="button"
          className={btn.primary}
          onClick={() => navigate("/shop/account")}
        >
          View my orders
        </button>
        <button
          type="button"
          className={btn.secondary}
          onClick={() => navigate("/shop/home")}
        >
          Continue shopping
        </button>
      </div>
    </div>
  );
};

export default PaymentSuccess;
