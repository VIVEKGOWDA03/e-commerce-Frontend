import React from "react";
import { NavLink } from "react-router-dom";
import { AdminSidebarMenuItems } from "@/config";
import { AdminDrawer } from "./AdminOverlays";

const Brand = () => (
  <div className="flex items-center gap-2.5 px-6 py-5">
    <span className="whitespace-nowrap font-rubikVinyl text-xl leading-none text-white">
      Urban <span className="text-yellow-400">Store</span>
    </span>
    <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/70">
      Admin
    </span>
  </div>
);

const MenuItems = ({ onNavigate }) => (
  <nav className="flex-1 space-y-1 px-3 py-2" aria-label="Admin">
    {AdminSidebarMenuItems.map((item) => (
      <NavLink
        key={item.path}
        to={item.path}
        onClick={onNavigate}
        className={({ isActive }) =>
          `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 ${
            isActive
              ? "bg-white/10 text-white"
              : "text-neutral-400 hover:bg-white/5 hover:text-white"
          }`
        }
      >
        {({ isActive }) => (
          <>
            <span
              className={`flex h-5 w-5 items-center justify-center [&>svg]:h-5 [&>svg]:w-5 ${
                isActive ? "text-yellow-400" : ""
              }`}
              aria-hidden="true"
            >
              {item.icon}
            </span>
            {item.label}
            {isActive && (
              <span className="ml-auto h-1.5 w-1.5 rounded-full bg-yellow-400" />
            )}
          </>
        )}
      </NavLink>
    ))}
  </nav>
);

const AdminSidebar = ({ open, setOpen }) => (
  <>
    {/* Mobile / tablet drawer */}
    <AdminDrawer
      open={open}
      onOpenChange={setOpen}
      side="left"
      width="max-w-xs"
      className="bg-neutral-900 lg:hidden"
      title="Admin navigation"
      hideHeader
    >
      <Brand />
      <MenuItems onNavigate={() => setOpen(false)} />
    </AdminDrawer>

    {/* Desktop sidebar */}
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-neutral-900 lg:flex">
      <Brand />
      <MenuItems />
      <p className="px-6 py-4 text-xs text-neutral-500">
        © {new Date().getFullYear()} Urban Store
      </p>
    </aside>
  </>
);

export default AdminSidebar;
