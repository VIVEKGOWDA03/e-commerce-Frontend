import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ShoppingBag } from "lucide-react";
import { addToCart, fetchCartItems } from "@/store/cart-slice";
import { setProductDetails } from "@/store/shop/products-slice";
import { addReview, getReview } from "@/store/shop/review-slice";
import { showToast } from "@/lib/toast";
import { brandOptionsMap, categoryOptionsMap } from "@/config";
import StarRating from "../common/StarRating";
import { AdminModal } from "../admin-view/AdminOverlays";
import { btn, formatCurrency, inputClass } from "../admin-view/adminUtils";

const ProductDetailsDialog = ({ setOpen, open, productDetails }) => {
  const dispatch = useDispatch();
  const [reviewMsg, setreviewMsg] = useState("");
  const [rating, setRating] = useState(0);
  const { reviews } = useSelector((state) => state.shopReview);
  const { user } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.shopCart);

  const handleRatingChange = (getRating) => setRating(getRating);

  const handleAddtoCart = (getCurrentProductId, getTotalStock) => {
    const getCartItems = cartItems?.items || [];
    const existingItem = getCartItems.find(
      (item) => item.productId === getCurrentProductId
    );
    if (existingItem && existingItem.quantity + 1 > getTotalStock) {
      showToast(`Only ${existingItem.quantity} items can be added.`, "info");
      return;
    }

    dispatch(
      addToCart({
        userId: user?.id,
        productId: getCurrentProductId,
        quantity: 1,
      })
    ).then((data) => {
      if (data?.payload?.success) {
        dispatch(fetchCartItems({ userId: user?.id }));
        showToast("Product added to cart", "success");
      }
    });
  };

  const handleDialogClose = () => {
    setOpen(false);
    dispatch(setProductDetails(null));
    setRating(0);
    setreviewMsg("");
  };

  const handleAddReview = () => {
    const formData = {
      productId: productDetails?._id,
      userId: user?.id,
      userName: user?.userName,
      reviewMessage: reviewMsg,
      reviewValue: rating,
    };

    dispatch(addReview({ formData })).then((data) => {
      if (data?.payload?.success) {
        setRating(0);
        setreviewMsg("");
        dispatch(getReview({ id: productDetails?._id }));
        showToast("Review added", "success");
      } else {
        showToast(data?.payload?.message || "Failed to add review.", "error");
      }
    });
  };

  useEffect(() => {
    if (productDetails !== null && productDetails?._id) {
      dispatch(getReview({ id: productDetails._id }));
    }
  }, [productDetails]);

  const reviewList = Array.isArray(reviews) ? reviews : [];
  const averageReview =
    reviewList.length > 0
      ? reviewList.reduce((sum, r) => sum + (r.reviewValue || 0), 0) /
        reviewList.length
      : 0;

  const price = Number(productDetails?.price) || 0;
  const salePrice = Number(productDetails?.salePrice) || 0;
  const onSale = salePrice > 0 && salePrice < price;
  const discount = onSale ? Math.round(((price - salePrice) / price) * 100) : 0;
  const currentPrice = salePrice > 0 ? salePrice : price;
  const stock = Number(productDetails?.totalStock) || 0;
  const outOfStock = stock <= 0;

  return (
    <AdminModal
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) handleDialogClose();
      }}
      title={productDetails?.title || "Product details"}
      description={
        brandOptionsMap[productDetails?.brand] || productDetails?.brand
      }
      maxWidth="max-w-4xl"
    >
      <div className="grid gap-4 md:grid-cols-2 md:gap-8">
        <div className="relative overflow-hidden rounded-xl bg-neutral-100">
          <img
            src={productDetails?.image}
            alt={productDetails?.title || "Product"}
            className="aspect-[4/3] w-full object-cover sm:aspect-square md:aspect-[4/5]"
          />
          {onSale && !outOfStock && (
            <span className="absolute left-2 top-2 rounded-full bg-yellow-400 px-2 py-0.5 text-[10px] font-bold sm:left-3 sm:top-3 sm:px-3 sm:py-1 sm:text-xs text-neutral-900 shadow-sm">
              -{discount}%
            </span>
          )}
        </div>

        <div className="flex flex-col">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500 sm:text-xs">
            {categoryOptionsMap?.[productDetails?.category] ||
              productDetails?.category}
          </p>

          <div className="mt-1.5 flex flex-wrap items-baseline gap-2 sm:mt-3 sm:gap-3">
            <span className="text-2xl font-bold text-neutral-900 sm:text-3xl">
              {formatCurrency(currentPrice)}
            </span>
            {onSale && (
              <>
                <span className="text-sm text-neutral-400 line-through sm:text-base">
                  {formatCurrency(price)}
                </span>
                <span className="text-xs font-semibold text-emerald-700 sm:text-sm">
                  {discount}% off
                </span>
              </>
            )}
          </div>

          <div className="mt-2 flex items-center gap-2">
            {reviewList.length > 0 ? (
              <>
                <StarRating rating={averageReview} />
                <span className="text-xs text-neutral-600 sm:text-sm">
                  {averageReview.toFixed(1)} ({reviewList.length} review
                  {reviewList.length === 1 ? "" : "s"})
                </span>
              </>
            ) : (
              <span className="text-xs text-neutral-500 sm:text-sm">No reviews yet</span>
            )}
          </div>

          {productDetails?.description && (
            <p className="mt-3 text-xs leading-relaxed text-neutral-600 sm:mt-4 sm:text-sm">
              {productDetails.description}
            </p>
          )}

          <p
            className={`mt-3 text-xs font-medium sm:mt-4 sm:text-sm ${
              outOfStock
                ? "text-red-600"
                : stock <= 5
                ? "text-amber-700"
                : "text-emerald-700"
            }`}
          >
            {outOfStock
              ? "Currently out of stock"
              : stock <= 5
              ? `Only ${stock} left in stock`
              : "In stock"}
          </p>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() =>
              handleAddtoCart(productDetails?._id, productDetails?.totalStock)
            }
            className={`${btn.primary} mt-3 h-10 w-full sm:mt-4 sm:h-12 sm:text-base`}
          >
            <ShoppingBag className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            {outOfStock ? "Out of stock" : "Add to cart"}
          </button>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-6 border-t border-neutral-200 pt-4 sm:mt-8 sm:pt-6">
        <h2 className="text-base font-semibold text-neutral-900 sm:text-lg">Reviews</h2>

        {reviewList.length > 0 ? (
          <ul className="mt-3 max-h-60 space-y-3 overflow-y-auto pr-1 sm:mt-4 sm:space-y-4">
            {reviewList.map((reviewItem, idx) => (
              <li key={reviewItem?._id || idx} className="flex items-start gap-2.5 sm:gap-3">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-xs font-semibold uppercase sm:h-9 sm:w-9 sm:text-sm text-white"
                  aria-hidden="true"
                >
                  {reviewItem?.userName?.charAt(0)}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-neutral-900 sm:text-sm">
                    {reviewItem?.userName}
                  </p>
                  <StarRating rating={reviewItem?.reviewValue} size="sm" />
                  {reviewItem?.reviewMessage && (
                    <p className="mt-1 break-words text-xs text-neutral-600 sm:text-sm">
                      {reviewItem.reviewMessage}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-xs text-neutral-500 sm:text-sm">
            Be the first to share your thoughts on this product.
          </p>
        )}

        <div className="mt-4 rounded-xl bg-neutral-50 p-3 sm:mt-6 sm:p-4">
          <label
            htmlFor="review"
            className="block text-xs font-medium text-neutral-800 sm:text-sm"
          >
            Write a review
          </label>
          <div className="mt-2">
            <StarRating rating={rating} handleRatingChange={handleRatingChange} />
          </div>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              id="review"
              name="reviewMsg"
              value={reviewMsg}
              onChange={(e) => setreviewMsg(e.target.value)}
              className={inputClass}
              placeholder="Share your thoughts…"
            />
            <button
              type="button"
              onClick={handleAddReview}
              disabled={reviewMsg.trim() === ""}
              className={`${btn.secondary} sm:shrink-0`}
            >
              Submit
            </button>
          </div>
        </div>
      </section>
    </AdminModal>
  );
};

export default ProductDetailsDialog;
