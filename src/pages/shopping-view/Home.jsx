import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  fetchAllFilteredProducts,
  fetchProductsDetails,
} from "@/store/shop/products-slice";
import ShoppingProductTitle, { ProductCardSkeleton } from "./ProductTitle";
import { addToCart, fetchCartItems } from "@/store/cart-slice";
import ProductDetailsDialog from "@/components/shopping-view/productdeatils";
import { showToast } from "@/lib/toast";
import { getFeatureImages } from "@/store/common-slice";
import { brandWithImages, categoryWithImages } from "@/config";
import Loading from "@/components/common/Loading";
import { btn } from "@/components/admin-view/adminUtils";

// Shown when no banners have been uploaded from the admin "Home banners" page.
const FALLBACK_POSTERS = [
  "/assets/imp/s5.webp",
  "/assets/imp/s4.webp",
  "/assets/imp/s2.webp",
];

const SectionHeading = ({ title, action }) => (
  <div className="mb-3 flex items-end justify-between gap-4 sm:mb-6">
    <h2 className="text-lg font-bold tracking-tight text-neutral-900 sm:text-2xl">
      {title}
    </h2>
    {action}
  </div>
);

const ShoppingHome = () => {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const { user } = useSelector((state) => state.auth);
  const { productList, productDetails, isLoading: productsLoading } =
    useSelector((state) => state.shopProducts);
  const { featureImageList } = useSelector((state) => state.commonfeature);
  const { isLoading } = useSelector((state) => state.auth);

  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);

  const dispatch = useDispatch();
  const [displayProducts, setDisplayProducts] = useState(productList);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  // Banners uploaded by the admin (Home banners page)
  const banners = (Array.isArray(featureImageList) ? featureImageList : [])
    .map((item) => item?.image)
    .filter(Boolean);

  // Function to get random products from the product list
  const getRandomProducts = (products, count) => {
    const shuffled = [...products].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  };

  useEffect(() => {
    // Function to handle window resize event
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    // If screen width is 425px or smaller, select 8 random products
    if (windowWidth <= 425) {
      const randomProducts = getRandomProducts(productList, 8);
      setDisplayProducts(randomProducts);
    } else {
      // Show all products for larger screens
      setDisplayProducts(productList);
    }
  }, [windowWidth, productList]);

  // Automatically move to the next banner
  useEffect(() => {
    if (banners.length < 2) return undefined;
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % banners.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [banners.length]);

  const goToNextSlide = () =>
    setCurrentIndex((prevIndex) => (prevIndex + 1) % banners.length);
  const goToPrevSlide = () =>
    setCurrentIndex((prevIndex) =>
      prevIndex === 0 ? banners.length - 1 : prevIndex - 1
    );

  function handleNavigateToLisitingPage(getCurrentItem, section) {
    sessionStorage.removeItem("filters");

    if (getCurrentItem.id !== "all") {
      const currentFilter = {
        [section]: [getCurrentItem.id],
      };
      sessionStorage.setItem("filters", JSON.stringify(currentFilter));
    }

    navigate("/shop/listing");
  }

  function handleGetProductDetails(getCurrentProductId) {
    dispatch(fetchProductsDetails({ id: getCurrentProductId }));
  }

  function handleAddtoCart(getCurrentProductId) {
    if (!user?.id) {
      console.log("User is not logged in or userId is missing");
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
  }

  useEffect(() => {
    if (productDetails !== null) setOpenDetailsDialog(true);
  }, [productDetails]);

  useEffect(() => {
    dispatch(
      fetchAllFilteredProducts({
        filterParams: {},
        sortParams: "price-lowtohigh",
      })
    );
  }, [dispatch]);

  useEffect(() => {
    dispatch(getFeatureImages());
  }, [dispatch]);

  if (isLoading) {
    return <Loading />;
  }

  const showProducts = displayProducts && displayProducts.length > 0;

  return (
    <div className="mx-auto w-full max-w-7xl px-3 pb-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
      {/* Hero */}
      {banners.length > 0 ? (
        <section
          className="relative overflow-hidden rounded-2xl bg-neutral-200"
          aria-roledescription="carousel"
          aria-label="Featured offers"
        >
          <div className="relative h-[150px] sm:h-[340px] lg:h-[460px]">
            {banners.map((src, index) => (
              <img
                key={src + index}
                src={src}
                alt={`Offer ${index + 1}`}
                loading={index === 0 ? "eager" : "lazy"}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                  index === currentIndex ? "opacity-100" : "opacity-0"
                }`}
                aria-hidden={index !== currentIndex}
              />
            ))}
          </div>

          {banners.length > 1 && (
            <>
              <button
                type="button"
                onClick={goToPrevSlide}
                aria-label="Previous slide"
                className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 sm:left-3 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-white/90 text-neutral-900 shadow transition hover:bg-white focus:outline-none focus-visible:ring-4 focus-visible:ring-yellow-400/50"
              >
                <ChevronLeftIcon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goToNextSlide}
                aria-label="Next slide"
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 sm:right-3 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-white/90 text-neutral-900 shadow transition hover:bg-white focus:outline-none focus-visible:ring-4 focus-visible:ring-yellow-400/50"
              >
                <ChevronRightIcon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              </button>
              <div className="absolute inset-x-0 bottom-2 flex justify-center gap-1.5 sm:bottom-3 sm:gap-2">
                {banners.map((src, index) => (
                  <button
                    key={src + index}
                    type="button"
                    onClick={() => setCurrentIndex(index)}
                    aria-label={`Go to slide ${index + 1}`}
                    aria-current={index === currentIndex}
                    className={`h-1.5 rounded-full transition-all sm:h-2 ${
                      index === currentIndex
                        ? "w-5 bg-yellow-400 sm:w-6"
                        : "w-1.5 bg-white/70 hover:bg-white sm:w-2"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      ) : (
        <section className="grid items-center gap-6 overflow-hidden rounded-xl bg-neutral-900 p-5 text-white sm:gap-8 sm:rounded-2xl sm:p-10 lg:grid-cols-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-yellow-400 sm:text-sm">
              New season
            </p>
            <h1 className="mt-2 text-2xl font-bold leading-tight sm:mt-3 sm:text-5xl">
              New styles,
              <br />
              made for you.
            </h1>
            <p className="mt-2 max-w-md text-sm text-neutral-300 sm:mt-4 sm:text-base">
              Fresh fashion for men, women and kids. Find your next favourite
              piece.
            </p>
            <Link
              to="/shop/listing"
              className={`${btn.primary} mt-4 h-9 px-4 text-sm sm:mt-7 sm:h-12 sm:px-6 sm:text-base`}
            >
              Shop now
              <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            </Link>
          </div>
          <div className="hidden grid-cols-3 gap-3 lg:grid">
            {FALLBACK_POSTERS.map((src, i) => (
              <img
                key={src}
                src={src}
                alt=""
                loading="lazy"
                className={`aspect-[3/4] w-full rounded-xl object-cover ${
                  i === 1 ? "translate-y-6" : ""
                }`}
              />
            ))}
          </div>
        </section>
      )}

      {/* Categories */}
      <section className="mt-7 sm:mt-10">
        <SectionHeading title="Shop by category" />
        <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-6">
          {categoryWithImages.map((categoryItem) => (
            <button
              type="button"
              onClick={() =>
                handleNavigateToLisitingPage(categoryItem, "Category")
              }
              key={categoryItem.id}
              className="group flex flex-col items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white p-3 transition hover:-translate-y-0.5 sm:gap-3 sm:p-5 hover:border-neutral-300 hover:shadow-md focus:outline-none focus-visible:ring-4 focus-visible:ring-yellow-400/40"
            >
              <img
                src={categoryItem.image}
                alt=""
                loading="lazy"
                className="h-10 w-auto object-contain transition group-hover:scale-105 sm:h-16"
              />
              <span className="text-xs font-semibold text-neutral-900 sm:text-sm">
                {categoryItem.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Brands */}
      <section className="mt-8 sm:mt-12">
        <SectionHeading title="Shop by brand" />
        <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-6">
          {brandWithImages.map((brandItem) => (
            <button
              type="button"
              onClick={() => handleNavigateToLisitingPage(brandItem, "Brand")}
              key={brandItem.id}
              aria-label={`Shop ${brandItem.label}`}
              className="flex h-14 items-center justify-center rounded-xl border border-neutral-200 bg-white p-3 sm:h-24 sm:p-4 transition hover:border-neutral-300 hover:shadow-md focus:outline-none focus-visible:ring-4 focus-visible:ring-yellow-400/40"
            >
              <img
                src={brandItem.image}
                alt={`${brandItem.label} logo`}
                loading="lazy"
                className="h-8 w-8 object-contain sm:h-12 sm:w-12"
              />
            </button>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="mt-8 sm:mt-12">
        <SectionHeading
          title="New & featured"
          action={
            <Link
              to="/shop/listing"
              className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-800 hover:text-neutral-950 sm:text-sm"
            >
              View all
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {showProducts
            ? displayProducts.map((productItem) => (
                <ShoppingProductTitle
                  key={productItem._id}
                  handleGetProductDetails={handleGetProductDetails}
                  product={productItem}
                  handleAddtoCart={handleAddtoCart}
                />
              ))
            : productsLoading
            ? Array.from({ length: 8 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))
            : null}
        </div>
        {!showProducts && !productsLoading && (
          <p className="py-10 text-center text-sm text-neutral-500">
            No products available right now. Please check back soon.
          </p>
        )}
      </section>

      <ProductDetailsDialog
        open={openDetailsDialog}
        setOpen={setOpenDetailsDialog}
        productDetails={productDetails}
      />
    </div>
  );
};

export default ShoppingHome;
