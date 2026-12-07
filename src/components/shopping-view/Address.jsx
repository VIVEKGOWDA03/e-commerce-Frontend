import React, { useEffect, useState } from "react";
import { addressFormControls } from "@/config";
import { useDispatch, useSelector } from "react-redux";
import {
  addNewAddress,
  deleteAddress,
  editAddress,
  fetchAllAddress,
} from "@/store/shop/address-slice";
import AddressCard from "./AddressCard";
import { showToast } from "@/lib/toast";
import { AdminField } from "../admin-view/AdminUI";
import { btn } from "../admin-view/adminUtils";

const initialAddressFormData = {
  address: "",
  city: "",
  phone: "",
  pincode: "",
  notes: "",
};

const Address = ({ setCurrentSelectedAddress, selectedId }) => {
  const [formData, setFormData] = useState(initialAddressFormData);
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { addressList } = useSelector((state) => state.shopAddress);
  const [currentEditedId, setCurrentEditedId] = useState(null);
  const addresses = Array.isArray(addressList) ? addressList : [];

  function handleManageAddress(event) {
    event.preventDefault();
    if (addresses.length >= 3 && currentEditedId == null) {
      setFormData(initialAddressFormData);
      showToast("You Can Add Max 3 Address", "error");
      return;
    }

    currentEditedId !== null
      ? dispatch(
          editAddress({
            userId: user?.id,
            addressId: currentEditedId,
            formData,
          })
        ).then((data) => {
          if (data?.payload?.success) {
            dispatch(fetchAllAddress({ userId: user?.id }));
            setCurrentEditedId(null);
            setFormData(initialAddressFormData);
            showToast("Address edited successfully!", "success");
          }
        })
      : dispatch(
          addNewAddress({
            ...formData,
            userId: user?.id,
          })
        ).then((data) => {
          if (data?.payload?.success) {
            dispatch(fetchAllAddress({ userId: user?.id }));
            setFormData(initialAddressFormData);
            showToast("Address added successfully!", "success");
          }
        });
  }

  function handleDeleteAddress(getCurrentAddress) {
    dispatch(
      deleteAddress({ userId: user?.id, addressId: getCurrentAddress?._id })
    ).then((data) => {
      if (data?.payload?.success) {
        dispatch(fetchAllAddress({ userId: user?.id }));
        showToast("Address deleted successfully!", "warning");
      }
    });
  }

  function handleEditAddress(getCurrentAddress) {
    setCurrentEditedId(getCurrentAddress?._id);
    setFormData({
      ...formData,
      address: getCurrentAddress?.address || "",
      city: getCurrentAddress?.city || "",
      phone: getCurrentAddress?.phone || "",
      pincode: getCurrentAddress?.pincode || "",
      notes: getCurrentAddress?.notes || "",
    });

    dispatch(fetchAllAddress({ userId: user?.id }));
  }

  function cancelEdit() {
    setCurrentEditedId(null);
    setFormData(initialAddressFormData);
  }

  function isFormValid() {
    return Object.keys(formData)
      .map((key) => String(formData[key] ?? "").trim() !== "")
      .every((item) => item);
  }

  useEffect(() => {
    dispatch(fetchAllAddress({ userId: user?.id }));
  }, [dispatch]);

  const editing = currentEditedId !== null;

  return (
    <div className="space-y-4 sm:space-y-6">
      {addresses.length > 0 && (
        <div
          role={setCurrentSelectedAddress ? "radiogroup" : undefined}
          aria-label="Saved addresses"
          className="grid gap-2.5 sm:grid-cols-2 sm:gap-3"
        >
          {addresses.map((singleAddressItem) => (
            <AddressCard
              key={singleAddressItem?._id}
              addressInfo={singleAddressItem}
              handleDeleteAddress={handleDeleteAddress}
              handleEditAddress={handleEditAddress}
              setCurrentSelectedAddress={setCurrentSelectedAddress}
              selectedId={selectedId}
            />
          ))}
        </div>
      )}

      <form
        onSubmit={handleManageAddress}
        className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-5"
      >
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-sm font-semibold text-neutral-900 sm:text-base">
            {editing ? "Edit address" : "Add a new address"}
          </h3>
          <span className="text-[11px] text-neutral-500 sm:text-xs">
            {addresses.length}/3 saved
          </span>
        </div>

        <div className="mt-3 grid gap-3 sm:mt-4 sm:grid-cols-2 sm:gap-4">
          {addressFormControls.map((control) => {
            const isTextarea = control.componentType === "textarea";
            return (
              <div
                key={control.name}
                className={
                  isTextarea || control.name === "address" ? "sm:col-span-2" : ""
                }
              >
                <AdminField
                  id={`address-${control.name}`}
                  label={control.label}
                  componenttype={control.componentType}
                  name={control.name}
                  type={isTextarea ? undefined : control.type}
                  placeholder={control.placeholder}
                  rows={isTextarea ? 3 : undefined}
                  value={formData[control.name]}
                  onChange={(e) =>
                    setFormData({ ...formData, [control.name]: e.target.value })
                  }
                />
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap gap-2 sm:mt-5 sm:gap-3">
          <button
            type="submit"
            disabled={!isFormValid()}
            className={btn.primary}
          >
            {editing ? "Save changes" : "Add address"}
          </button>
          {editing && (
            <button type="button" onClick={cancelEdit} className={btn.secondary}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default Address;
