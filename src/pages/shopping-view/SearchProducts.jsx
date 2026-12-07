import {
  getSearchResults,
  resetSearchResults,
} from "@/store/shop/search-slice";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { Search, SearchX, X } from "lucide-react";
import ShoppingProductTitle from "./ProductTitle";
import { showToast } from "@/lib/toast";
import { addToCart, fetchCartItems } from "@/store/cart-slice";
import { fetchProductsDetails } from "@/store/shop/products-slice";
import ProductDetailsDialog from "@/components/shopping-view/productdeatils";
import { EmptyState } from "@/components/admin-view/AdminUI";
import { inputClass } from "@/components/admin-view/adminUtils";

const MIN_KEYWORD_LENGTH = 3;

const SearchProducts = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [keyword, setKeyword] = useState(searchParams.get("keyword") || "");
  const dispatch = useDispatch();
  const { searchResults } = useSelector((state) => state.shopSearch);
  const { cartItems } = useSelector((state) => state.shopCart);
  const { user } = useSelector((state) => state.auth);
  const { productDetails } = useSelector((state) => state.shopProducts);
  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);
  const results = Array.isArray(searchResults) ? searchResults : [];
  const trimmed = keyword.trim();
  const canSearch = trimmed.length >= MIN_KEYWORD_LENGTH;

  function handleAddtoCart(getCurrentProductId, getTotalStock) {
    let getCartItems = cartItems?.items || [];
    {
      if (getCartItems.length) {
        const indexOfCurrentItem = getCartItems.findIndex(
          (items) => items.productId === getCurrentProductId
        );
        if (indexOfCurrentItem > -1) {
          const getQuantity = getCartItems[indexOfCurrentItem].quantity;
          if (getQuantity + 1 > getTotalStock) {
            showToast(`Only ${getQuantity} items can be added.`, "info");
            return;
          }
        }
      }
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
  }
  function handleGetProductDetails(getCurrentProductId) {
    dispatch(fetchProductsDetails({ id: getCurrentProductId }));
  }

  // The header search box navigates here with ?keyword=…; follow it.
  const urlKeyword = searchParams.get("keyword") || "";
  useEffect(() => {
    // Keep what the user typed (e.g. a trailing space) when the URL merely
    // echoes our own trimmed keyword back.
    setKeyword((current) =>
      current.trim() === urlKeyword ? current : urlKeyword
    );
  }, [urlKeyword]);

  useEffect(() => {
    if (!canSearch) {
      dispatch(resetSearchResults());
      return undefined;
    }
    const timer = setTimeout(() => {
      setSearchParams(new URLSearchParams({ keyword: trimmed }), {
        replace: true,
      });
      dispatch(getSearchResults({ keyword: trimmed }));
    }, 500);
    return () => clearTimeout(timer);
  }, [trimmed, canSearch, dispatch]);

  useEffect(() => {
    if (productDetails !== null) setOpenDetailsDialog(true);
  }, [productDetails]);

  return (
    <div className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
      <h1 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
        Search
      </h1>

      <div className="relative mt-3 max-w-2xl sm:mt-4">
        <label htmlFor="search-keyword" className="sr-only">
          Search products
        </label>
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 sm:left-3.5 sm:h-5 sm:w-5 text-neutral-400"
          aria-hidden="true"
        />
        <input
          id="search-keyword"
          type="search"
          value={keyword}
          name="keyword"
          autoFocus
          onChange={(event) => setKeyword(event.target.value)}
          className={`${inputClass} h-10 pl-9 pr-10 text-base sm:h-12 sm:pl-11 [&::-webkit-search-cancel-button]:appearance-none`}
          placeholder="Search for products, brands…"
        />
        {keyword && (
          <button
            type="button"
            onClick={() => setKeyword("")}
            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="mt-5 sm:mt-8">
        {!canSearch ? (
          <EmptyState
            icon={Search}
            title="Find your next favourite"
            message={`Type at least ${MIN_KEYWORD_LENGTH} characters to search the store.`}
          />
        ) : results.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title={`No results for “${trimmed}”`}
            message="Check the spelling or try a more general term."
          />
        ) : (
          <>
            <p className="mb-3 text-xs text-neutral-500 sm:mb-4 sm:text-sm">
              {results.length} result{results.length === 1 ? "" : "s"} for “
              {trimmed}”
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
              {results.map((item) => (
                <ShoppingProductTitle
                  key={item._id}
                  handleAddtoCart={handleAddtoCart}
                  product={item}
                  handleGetProductDetails={handleGetProductDetails}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <ProductDetailsDialog
        open={openDetailsDialog}
        setOpen={setOpenDetailsDialog}
        productDetails={productDetails}
      />
    </div>
  );
};

export default SearchProducts;
