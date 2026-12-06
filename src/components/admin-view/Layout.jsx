import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import AdminSidebar from "./Sidebar";
import Adminheader from "./header";

const AdminLayout = () => {
  const [openSidebar, setOpenSidebar] = useState(false);

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <AdminSidebar open={openSidebar} setOpen={setOpenSidebar} />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Adminheader setOpen={setOpenSidebar} />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
