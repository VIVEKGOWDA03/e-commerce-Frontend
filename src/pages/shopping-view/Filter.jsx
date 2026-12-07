import React from "react";
import { ChevronDown } from "lucide-react";
import { FilterOptions } from "@/config";

// Filter groups (Category, Brand ...). `filter` is the selected map
// { Category: ["men"], Brand: [...] } and `handleFilters(section, optionId)`
// toggles one option.
const ProductFilter = ({ filter, handleFilters, idPrefix = "filter" }) => {
  return (
    <div className="divide-y divide-neutral-200">
      {Object.keys(FilterOptions).map((keyItems) => (
        <details key={keyItems} className="group py-4 first:pt-0 last:pb-0" open>
          <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg text-sm font-semibold text-neutral-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 [&::-webkit-details-marker]:hidden">
            {keyItems}
            <ChevronDown
              className="h-4 w-4 text-neutral-500 transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <ul className="mt-3 space-y-1">
            {FilterOptions[keyItems].map((option) => {
              const id = `${idPrefix}-${keyItems}-${option.id}`;
              const checked = Boolean(
                filter && filter[keyItems] && filter[keyItems].includes(option.id)
              );
              return (
                <li key={option.id}>
                  <label
                    htmlFor={id}
                    className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm text-neutral-700 transition hover:bg-neutral-100"
                  >
                    <input
                      id={id}
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleFilters(keyItems, option.id)}
                      className="h-4 w-4 rounded border-neutral-300 accent-neutral-900"
                    />
                    <span className={checked ? "font-medium text-neutral-900" : ""}>
                      {option.label}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </details>
      ))}
    </div>
  );
};

export default ProductFilter;
