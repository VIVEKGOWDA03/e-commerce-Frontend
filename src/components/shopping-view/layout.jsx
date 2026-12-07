import React from "react";
import { Outlet } from "react-router-dom";
import ShoppingHeader from "./header";
import Footer from "./Footer";

const Shoppinglayout = () => {
  return (
    <div className="flex min-h-dvh flex-col bg-neutral-50 text-neutral-900">
      <ShoppingHeader />
      <main className="flex w-full flex-1 flex-col">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Shoppinglayout;
