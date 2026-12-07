import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  ChevronDown,
  LogOut,
  Menu,
  Search,
  ShoppingCart,
  UserRound,
} from "lucide-react";
import { shoppingViewHeaderMenuItems } from "@/config";
import { logoutUser, resetTokenAndCredentials } from "@/store/auth-slice";
import { fetchCartItems } from "@/store/cart-slice";
import { AdminDrawer } from "../admin-view/AdminOverlays";
import UserCartWrapper from "./cart-wrapper";

const menuItemClass =
  "flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-neutral-800 outline-none data-[highlighted]:bg-neutral-100";

const ShoppingHeader = () => {
  const { user } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.shopCart);
  const [openCartSheet, setOpenCartSheet] = useState(false);
  const [openMenuSheet, setOpenMenuSheet] = useState(false);
  const [searchText, setSearchText] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const cartCount = cartItems?.items?.length || 0;
  const userName = user?.userName || "Account";
  const initial = userName.charAt(0).toUpperCase();

  function handleLogout() {
    // dispatch(logoutUser());
    dispatch(resetTokenAndCredentials());
    sessionStorage.clear();
    navigate("/auth/login");
  }

  function handleNavigateAcc() {
    setOpenCartSheet(false);
    setOpenMenuSheet(false);
    navigate("/shop/account");
  }

  function handleSearch(event) {
    event.preventDefault();
    const keyword = searchText.trim();
    navigate(
      keyword ? `/shop/search?keyword=${encodeURIComponent(keyword)}` : "/shop/search"
    );
    setOpenMenuSheet(false);
  }

  useEffect(() => {
    if (user?.id) {
      dispatch(fetchCartItems({ userId: user?.id }));
    }
  }, [dispatch, user?.id]);

  function handleNavigate(getCurrentMennuItem) {
    sessionStorage.removeItem("filters");
    const currentFilter =
      getCurrentMennuItem.id !== "home" &&
      getCurrentMennuItem.id !== "products" &&
      getCurrentMennuItem.id !== "search"
        ? {
            Category: [getCurrentMennuItem.id],
          }
        : null;

    sessionStorage.setItem("filters", JSON.stringify(currentFilter));
    location.pathname.includes("listing") && currentFilter !== null
      ? setSearchParams(
          new URLSearchParams(`?category=${getCurrentMennuItem.id}`)
        )
      : navigate(getCurrentMennuItem.path);
    setOpenMenuSheet(false);
  }

  // Which top-level link is "current"
  const activeCategories = (
    searchParams.get("category") ||
    searchParams.get("Category") ||
    ""
  ).split(",");
  function isActive(menuItem) {
    const path = location.pathname;
    if (menuItem.id === "home") return path.includes("/shop/home");
    if (!path.includes("/shop/listing")) return false;
    if (menuItem.id === "products")
      return activeCategories.filter(Boolean).length === 0;
    return activeCategories.includes(menuItem.id);
  }

  const renderNav = (vertical = false) => (
    <nav
      aria-label="Shop"
      className={
        vertical ? "flex flex-col gap-1" : "flex items-center gap-1"
      }
    >
      {shoppingViewHeaderMenuItems.map((menuItem) => {
        const active = isActive(menuItem);
        return (
          <button
            key={menuItem.id}
            type="button"
            onClick={() => handleNavigate(menuItem)}
            aria-current={active ? "page" : undefined}
            className={`rounded-lg text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 ${
              vertical ? "px-3 py-2 text-left text-sm" : "px-3 py-2"
            } ${
              active
                ? "bg-neutral-900 text-white"
                : "text-neutral-700 hover:bg-neutral-100"
            }`}
          >
            {menuItem.label}
          </button>
        );
      })}
    </nav>
  );

  const renderSearch = (className = "") => (
    <form onSubmit={handleSearch} className={`relative ${className}`} role="search">
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
        aria-hidden="true"
      />
      <input
        type="search"
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        placeholder="Search products"
        aria-label="Search products"
        className="h-10 w-full rounded-full border border-neutral-200 bg-neutral-100 pl-9 pr-4 text-base text-neutral-900 sm:text-sm placeholder:text-neutral-500 transition focus:border-neutral-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-yellow-400/30"
      />
    </form>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center gap-1 px-3 sm:h-16 sm:gap-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => setOpenMenuSheet(true)}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-neutral-700 transition hover:bg-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 sm:h-10 sm:w-10 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
        </button>

        <Link to="/shop/home" className="flex shrink-0 items-center" aria-label="Urban Store home">
          <span className="whitespace-nowrap font-rubikVinyl text-lg leading-none sm:text-2xl text-neutral-900">
            Urban <span className="rounded bg-yellow-400 px-1 text-neutral-900">Store</span>
          </span>
        </Link>

        <div className="ml-4 hidden lg:block">
          {renderNav()}
        </div>

        {renderSearch("ml-auto hidden w-full max-w-xs md:block")}

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Link
            to="/shop/search"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-neutral-700 transition hover:bg-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 sm:h-10 sm:w-10 md:hidden"
            aria-label="Search"
          >
            <Search className="h-[18px] w-[18px] sm:h-5 sm:w-5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setOpenCartSheet(true)}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg text-neutral-700 sm:h-10 sm:w-10 transition hover:bg-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
            aria-label={`Open cart, ${cartCount} item${cartCount === 1 ? "" : "s"}`}
          >
            <ShoppingCart className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-yellow-400 px-1 text-[10px] sm:h-5 sm:min-w-5 sm:text-[11px] font-bold text-neutral-900 ring-2 ring-white">
                {cartCount}
              </span>
            )}
          </button>

          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button
                type="button"
                className="flex items-center gap-2 rounded-full p-1 transition sm:ml-1 sm:pr-2 hover:bg-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
                aria-label="Account menu"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-900 text-xs font-semibold sm:h-8 sm:w-8 sm:text-sm text-yellow-400">
                  {initial}
                </span>
                <ChevronDown
                  className="hidden h-4 w-4 text-neutral-500 sm:block"
                  aria-hidden="true"
                />
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="end"
                sideOffset={8}
                className="z-50 min-w-[13rem] rounded-xl border border-neutral-200 bg-white p-1.5 shadow-xl"
              >
                <div className="px-3 py-2">
                  <p className="text-xs text-neutral-500">Signed in as</p>
                  <p className="truncate text-sm font-semibold text-neutral-900">
                    {userName}
                  </p>
                </div>
                <DropdownMenu.Separator className="my-1 h-px bg-neutral-100" />
                <DropdownMenu.Item className={menuItemClass} onSelect={handleNavigateAcc}>
                  <UserRound className="h-4 w-4" aria-hidden="true" />
                  My account &amp; orders
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  className={`${menuItemClass} text-red-600`}
                  onSelect={handleLogout}
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Log out
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      </div>

      {/* Cart drawer */}
      <UserCartWrapper
        open={openCartSheet}
        setOpenCartSheet={setOpenCartSheet}
        cartItems={cartItems?.items?.length ? cartItems.items : []}
      />

      {/* Mobile menu drawer */}
      <AdminDrawer
        open={openMenuSheet}
        onOpenChange={setOpenMenuSheet}
        side="left"
        width="max-w-xs"
        title="Menu"
        description="Browse categories"
      >
        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-5">
          {renderSearch()}
          {renderNav(true)}
        </div>
        <div className="border-t border-neutral-200 p-4">
          <p className="mb-3 truncate text-sm text-neutral-600">
            Signed in as <span className="font-semibold text-neutral-900">{userName}</span>
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleNavigateAcc}
              className="flex h-9 items-center justify-center gap-2 rounded-lg border border-neutral-300 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
            >
              <UserRound className="h-4 w-4" aria-hidden="true" />
              Account
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex h-9 items-center justify-center gap-2 rounded-lg bg-neutral-900 text-sm font-medium text-white hover:bg-neutral-800"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Log out
            </button>
          </div>
        </div>
      </AdminDrawer>
    </header>
  );
};

export default ShoppingHeader;
