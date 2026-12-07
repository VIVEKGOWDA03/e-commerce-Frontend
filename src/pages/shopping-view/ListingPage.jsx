import React, { useEffect, useState } from "react";
import ProductFilter from "./Filter";
import { PackageSearch, SlidersHorizontal, X } from "lucide-react";
import { FilterOptions, sortBy } from "@/config";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAllFilteredProducts,
  fetchProductsDetails,
} from "@/store/shop/products-slice";
import ShoppingProductTitle, { ProductCardSkeleton } from "./ProductTitle";
import { useSearchParams } from "react-router-dom";
import ProductDetailsDialog from "@/components/shopping-view/productdeatils";
import { addToCart, fetchCartItems } from "@/store/cart-slice";
import { showToast } from "@/lib/toast";
import { AdminDrawer } from "@/components/admin-view/AdminOverlays";
import { EmptyState } from "@/components/admin-view/AdminUI";
import { btn } from "@/components/admin-view/adminUtils";

const ShoppingListingPage = () => {
  const { productList, isLoading, productDetails } = useSelector(
    (state) => state.shopProducts
  );
  const { cartItems } = useSelector((state) => state.shopCart);
  const { user } = useSelector((state) => state.auth);

  const [filters, setFilters] = useState({});
  const [sort, setSort] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);
  const [openFilters, setOpenFilters] = useState(false);
  const categorySearchParams = searchParams.get("category");
  const dispatch = useDispatch();

  function createsearchParamsHelper(filterParams) {
    const queryParams = [];
    for (const [key, value] of Object.entries(filterParams)) {
      if (Array.isArray(value) && value.length > 0) {
        const paramValue = value.join(",");
        queryParams.push(`${key}=${encodeURIComponent(paramValue)}`);
      }
    }
    return queryParams.join("&");
  }
  function handleGetProductDetails(getCurrentProductId) {
    dispatch(fetchProductsDetails({ id: getCurrentProductId }));
  }
  function handleAddtoCart(getCurrentProductId, getTotalStock) {
    let getCartItems = cartItems.items || [];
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

  function handleSort(value) {
    setSort(value);
  }
  function handleFilter(getSectionId, getCurrentOptions) {
    let copyFilters = { ...filters };
    const indexOfCurrentSection =
      Object.keys(copyFilters).indexOf(getSectionId);

    if (indexOfCurrentSection === -1) {
      copyFilters = {
        ...copyFilters,
        [getSectionId]: [getCurrentOptions],
      };
    } else {
      copyFilters[getSectionId] = [...copyFilters[getSectionId]];
      const indexOfCurrentOption =
        copyFilters[getSectionId].indexOf(getCurrentOptions);
      if (indexOfCurrentOption === -1)
        copyFilters[getSectionId].push(getCurrentOptions);
      else copyFilters[getSectionId].splice(indexOfCurrentOption, 1);
    }
    setFilters(copyFilters);
    sessionStorage.setItem("filters", JSON.stringify(copyFilters));
  }

  function clearFilters() {
    sessionStorage.removeItem("filters");
    setFilters({});
    setSearchParams(new URLSearchParams());
  }

  useEffect(() => {
    setSort("price-high-low");
    setFilters(JSON.parse(sessionStorage.getItem("filters")) || {});
  }, [categorySearchParams]);

  useEffect(() => {
    if (filters && Object.keys(filters).length > 0) {
      const createQueryString = createsearchParamsHelper(filters);
      setSearchParams(new URLSearchParams(createQueryString));
    }
  }, [filters]);
  useEffect(() => {
    if (filters !== null && sort !== null) {
      dispatch(
        fetchAllFilteredProducts({ filterParams: filters, sortParams: sort })
      );
    }
  }, [dispatch, sort, filters]);

  useEffect(() => {
    if (productDetails !== null) setOpenDetailsDialog(true);
  }, [productDetails]);

  // Chips for the active filters
  const activeChips = Object.entries(filters || {}).flatMap(
    ([section, ids]) =>
      (Array.isArray(ids) ? ids : []).map((id) => ({
        section,
        id,
        label:
          FilterOptions[section]?.find((option) => option.id === id)?.label ||
          id,
      }))
  );

  const selectedCategories = filters?.Category || [];
  const pageTitle =
    selectedCategories.length === 1
      ? FilterOptions.Category.find((c) => c.id === selectedCategories[0])
          ?.label || "Products"
      : "All products";

  const products = Array.isArray(productList) ? productList : [];
  const sortValue = sortBy.some((s) => s.id === sort) ? sort : "";

  return (
    <div className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
      <div className="mb-4 sm:mb-6">
        <h1 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
          {pageTitle}
        </h1>
        <p className="mt-0.5 text-xs text-neutral-500 sm:mt-1 sm:text-sm">
          {isLoading
            ? "Loading products…"
            : `${products.length} product${products.length === 1 ? "" : "s"}`}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_1fr]">
        {/* Desktop filters */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-xl border border-neutral-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-neutral-900">
                Filters
              </h2>
              {activeChips.length > 0 && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-sm font-medium text-neutral-600 underline-offset-2 hover:text-neutral-900 hover:underline"
                >
                  Clear all
                </button>
              )}
            </div>
            <ProductFilter
              filter={filters}
              handleFilters={handleFilter}
              idPrefix="desktop"
            />
          </div>
        </aside>

        <section className="min-w-0">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setOpenFilters(true)}
              className={`${btn.secondary} !h-8 !px-3 !text-xs sm:!h-10 sm:!text-sm lg:hidden`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              Filters
              {activeChips.length > 0 && (
                <span className="rounded-full bg-neutral-900 px-1.5 text-xs text-white">
                  {activeChips.length}
                </span>
              )}
            </button>

            <div className="ml-auto flex items-center gap-2">
              <label htmlFor="sort" className="whitespace-nowrap text-xs text-neutral-600 sm:text-sm">
                Sort by
              </label>
              <select
                id="sort"
                value={sortValue}
                onChange={(e) => handleSort(e.target.value)}
                className="h-8 min-w-[9rem] rounded-lg border border-neutral-300 bg-white px-2 text-xs text-neutral-900 transition focus:border-neutral-900 focus:outline-none focus:ring-4 focus:ring-yellow-400/30 sm:h-10 sm:min-w-[11rem] sm:px-3 sm:text-sm"
              >
                <option value="" disabled>
                  Recommended
                </option>
                {sortBy.map((sortItem) => (
                  <option key={sortItem.id} value={sortItem.id}>
                    {sortItem.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Active filters */}
          {activeChips.length > 0 && (
            <ul className="mt-4 flex flex-wrap items-center gap-2">
              {activeChips.map((chip) => (
                <li key={`${chip.section}-${chip.id}`}>
                  <button
                    type="button"
                    onClick={() => handleFilter(chip.section, chip.id)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 py-1 pl-3 pr-2 text-sm font-medium text-white transition hover:bg-neutral-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-yellow-400/50"
                    aria-label={`Remove filter ${chip.label}`}
                  >
                    {chip.label}
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-2 text-sm font-medium text-neutral-600 underline-offset-2 hover:text-neutral-900 hover:underline"
                >
                  Clear all
                </button>
              </li>
            </ul>
          )}

          {/* Results */}
          <div className="mt-4 sm:mt-6">
            {isLoading && products.length === 0 ? (
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : products.length > 0 ? (
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3">
                {products.map((productItem) => (
                  <ShoppingProductTitle
                    key={productItem._id}
                    product={productItem}
                    handleGetProductDetails={handleGetProductDetails}
                    handleAddtoCart={handleAddtoCart}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-neutral-200 bg-white">
                <EmptyState
                  icon={PackageSearch}
                  title="No products found"
                  message="Try removing a filter or choosing a different category."
                  action={
                    activeChips.length > 0 && (
                      <button
                        type="button"
                        className={btn.secondary}
                        onClick={clearFilters}
                      >
                        Clear filters
                      </button>
                    )
                  }
                />
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Mobile filter drawer */}
      <AdminDrawer
        open={openFilters}
        onOpenChange={setOpenFilters}
        side="left"
        width="max-w-xs"
        title="Filters"
        description="Narrow down the products"
      >
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <ProductFilter
            filter={filters}
            handleFilters={handleFilter}
            idPrefix="mobile"
          />
        </div>
        <div className="flex gap-3 border-t border-neutral-200 p-4">
          {activeChips.length > 0 && (
            <button type="button" className={btn.secondary} onClick={clearFilters}>
              Clear
            </button>
          )}
          <button
            type="button"
            className={`${btn.primary} flex-1`}
            onClick={() => setOpenFilters(false)}
          >
            Show {products.length} result{products.length === 1 ? "" : "s"}
          </button>
        </div>
      </AdminDrawer>

      <ProductDetailsDialog
        open={openDetailsDialog}
        setOpen={setOpenDetailsDialog}
        productDetails={productDetails}
      />
    </div>
  );
};

export default ShoppingListingPage;
