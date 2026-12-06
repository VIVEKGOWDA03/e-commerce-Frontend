import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { LogOut, Menu } from "lucide-react";
import { resetTokenAndCredentials } from "@/store/auth-slice";
import { AdminSidebarMenuItems } from "@/config";
import { btn } from "./adminUtils";

const Adminheader = ({ setOpen }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user } = useSelector((state) => state.auth);

  const pageTitle =
    AdminSidebarMenuItems.find((item) => pathname.startsWith(item.path))
      ?.label || "Admin";
  const name = user?.userName || "Admin";
  const initials = name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  function handleLogout() {
    dispatch(resetTokenAndCredentials());
    sessionStorage.clear();
    navigate("/auth/login");
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-neutral-200 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`${btn.icon} lg:hidden`}
        aria-label="Open navigation menu"
      >
        <Menu className="h-6 w-6" aria-hidden="true" />
      </button>

      <h2 className="flex-1 truncate text-lg font-semibold text-neutral-900">
        {pageTitle}
      </h2>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-3 sm:flex">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-900 text-xs font-semibold text-yellow-400"
            aria-hidden="true"
          >
            {initials}
          </span>
          <div className="leading-tight">
            <p className="text-sm font-medium text-neutral-900">{name}</p>
            <p className="text-xs capitalize text-neutral-500">
              {user?.role || "admin"}
            </p>
          </div>
        </div>
        <button type="button" onClick={handleLogout} className={btn.secondary}>
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Log out</span>
        </button>
      </div>
    </header>
  );
};

export default Adminheader;
