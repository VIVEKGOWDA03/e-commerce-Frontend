import React from "react";
import { ShoppingBag } from "lucide-react";
import { brandOptionsMap } from "@/config";
import { formatCurrency } from "@/components/admin-view/adminUtils";

const LOW_STOCK_LIMIT = 5;

// Product card used by the home, listing and search pages.
const ShoppingProductTitle = ({
  product,
  handleGetProductDetails,
  handleAddtoCart,
}) => {
  const price = Number(product?.price) || 0;
  const salePrice = Number(product?.salePrice) || 0;
  const onSale = salePrice > 0 && salePrice < price;
  const discount = onSale ? Math.round(((price - salePrice) / price) * 100) : 0;
  const currentPrice = salePrice > 0 ? salePrice : price;
  const stock = Number(product?.totalStock) || 0;
  const outOfStock = stock <= 0;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white transition duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <button
        type="button"
        onClick={() => handleGetProductDetails(product?._id)}
        className="flex flex-1 flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-yellow-400"
        aria-label={`View details for ${product?.title}`}
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-neutral-100">
          <img
            src={product?.image}
            alt={product?.title || "Product"}
            loading="lazy"
            className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
              outOfStock ? "opacity-60 grayscale" : ""
            }`}
          />
          {discount > 0 && !outOfStock && (
            <span className="absolute left-2 top-2 rounded-full bg-yellow-400 px-2 py-0.5 text-[10px] font-bold sm:px-2.5 sm:py-1 sm:text-xs text-neutral-900 shadow-sm">
              -{discount}%
            </span>
          )}
          {outOfStock ? (
            <span className="absolute left-2 top-2 rounded-full bg-neutral-900 px-2 py-0.5 text-[10px] font-semibold sm:px-2.5 sm:py-1 sm:text-xs text-white">
              Out of stock
            </span>
          ) : (
            stock <= LOW_STOCK_LIMIT && (
              <span className="absolute bottom-2 left-2 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-medium sm:px-2.5 sm:py-1 sm:text-xs text-amber-700 shadow-sm">
                Only {stock} left
              </span>
            )
          )}
        </div>

        <div className="flex flex-1 flex-col p-2.5 sm:p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500 sm:text-[11px]">
            {brandOptionsMap[product?.brand] || product?.brand}
          </p>
          <h3 className="mt-0.5 line-clamp-2 text-xs font-medium leading-snug sm:text-sm text-neutral-900">
            {product?.title}
          </h3>
          <div className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-1.5 sm:pt-2">
            <span className="text-sm font-bold text-neutral-900 sm:text-base">
              {formatCurrency(currentPrice)}
            </span>
            {onSale && (
              <span className="text-[11px] text-neutral-400 line-through sm:text-xs">
                {formatCurrency(price)}
              </span>
            )}
          </div>
        </div>
      </button>

      <div className="px-2.5 pb-2.5 sm:px-3 sm:pb-3">
        <button
          type="button"
          disabled={outOfStock}
          onClick={() => handleAddtoCart(product?._id, product?.totalStock)}
          className="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-neutral-900 text-xs font-semibold sm:h-10 sm:gap-2 sm:text-sm text-white transition hover:bg-neutral-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-yellow-400/50 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-500"
        >
          <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          {outOfStock ? "Out of stock" : "Add to cart"}
        </button>
      </div>
    </article>
  );
};

export default ShoppingProductTitle;

export const ProductCardSkeleton = () => (
  <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
    <div className="aspect-[4/5] w-full animate-pulse bg-neutral-200" />
    <div className="space-y-2 p-2.5 sm:p-3">
      <div className="h-3 w-1/3 animate-pulse rounded bg-neutral-200" />
      <div className="h-4 w-4/5 animate-pulse rounded bg-neutral-200" />
      <div className="h-4 w-1/3 animate-pulse rounded bg-neutral-200" />
      <div className="mt-3 h-8 w-full animate-pulse sm:h-10 rounded-lg bg-neutral-200" />
    </div>
  </div>
);
