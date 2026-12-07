import React from "react";
import { CheckCircle2, MapPin, Pencil, Trash2 } from "lucide-react";

// A saved delivery address. When `setCurrentSelectedAddress` is passed (checkout)
// the card is selectable; on the account page it only offers edit/delete.
const AddressCard = ({
  addressInfo,
  handleDeleteAddress,
  handleEditAddress,
  setCurrentSelectedAddress,
  selectedId,
}) => {
  const selectable = Boolean(setCurrentSelectedAddress);
  const isSelected = selectable && selectedId === addressInfo?._id;

  const select = () => {
    if (selectable) setCurrentSelectedAddress(addressInfo);
  };

  return (
    <div
      role={selectable ? "radio" : undefined}
      aria-checked={selectable ? isSelected : undefined}
      tabIndex={selectable ? 0 : undefined}
      onClick={select}
      onKeyDown={(e) => {
        if (selectable && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          select();
        }
      }}
      className={`relative flex h-full flex-col rounded-xl border-2 bg-white p-3 text-left sm:p-4 transition focus:outline-none focus-visible:ring-4 focus-visible:ring-yellow-400/40 ${
        isSelected
          ? "border-neutral-900 shadow-sm"
          : "border-neutral-200 hover:border-neutral-300"
      } ${selectable ? "cursor-pointer" : ""}`}
    >
      {isSelected && (
        <CheckCircle2
          className="absolute right-2.5 top-2.5 h-4 w-4 fill-neutral-900 sm:right-3 sm:top-3 sm:h-5 sm:w-5 text-white"
          aria-hidden="true"
        />
      )}

      <div className="flex items-start gap-2 sm:gap-3">
        <MapPin
          className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400 sm:h-5 sm:w-5"
          aria-hidden="true"
        />
        <div className="min-w-0 pr-6 text-xs text-neutral-600 sm:text-sm">
          <p className="break-words font-semibold text-neutral-900">
            {addressInfo?.address}
          </p>
          <p>
            {addressInfo?.city} – {addressInfo?.pincode}
          </p>
          <p className="mt-0.5 sm:mt-1">Phone: {addressInfo?.phone}</p>
          {addressInfo?.notes && (
            <p className="mt-0.5 break-words text-neutral-500 sm:mt-1">
              Note: {addressInfo.notes}
            </p>
          )}
        </div>
      </div>

      <div className="mt-3 flex gap-1 border-t border-neutral-100 pt-2 sm:mt-4 sm:gap-2 sm:pt-3">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleEditAddress(addressInfo);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-neutral-700 sm:px-2.5 sm:py-1.5 sm:text-sm transition hover:bg-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          Edit
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleDeleteAddress(addressInfo);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-red-600 sm:px-2.5 sm:py-1.5 sm:text-sm transition hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          Delete
        </button>
      </div>
    </div>
  );
};

export default AddressCard;
