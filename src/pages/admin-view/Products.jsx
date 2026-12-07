import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Loader2,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import ProductImageUploade from "@/components/admin-view/image-uploade";
import { showToast } from "@/lib/toast";
import {
  AdminField,
  EmptyState,
  PageHeader,
  Panel,
  TableSkeleton,
} from "@/components/admin-view/AdminUI";
import {
  AdminDrawer,
  ConfirmDialog,
} from "@/components/admin-view/AdminOverlays";
import {
  btn,
  formatCurrency,
  inputClass,
} from "@/components/admin-view/adminUtils";
import { addProductFormElements } from "@/config";
import {
  addNewProduct,
  deleteProduct,
  editProduct,
  fetchAllProduct,
} from "@/store/admin/Product-Slice";

const LOW_STOCK_LIMIT = 5;

const initialFormData = {
  title: "",
  description: "",
  category: "",
  brand: "",
  price: "",
  salePrice: "",
  totalStock: "",
};

const FULL_WIDTH_FIELDS = ["title", "description"];

const optionsFor = (name) =>
  addProductFormElements.find((el) => el.name === name)?.options || [];
const labelFor = (name, id) =>
  optionsFor(name).find((o) => o.id === id)?.label || id || "—";

const StockCell = ({ stock }) => {
  const n = Number(stock);
  if (n <= 0)
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600">
        <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" />
        Out of stock
      </span>
    );
  if (n <= LOW_STOCK_LIMIT)
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600">
        <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" />
        Low · {n}
      </span>
    );
  return <span className="text-neutral-700">{n}</span>;
};

const AdminProducts = () => {
  const dispatch = useDispatch();
  const { isLoading, productList, error } = useSelector(
    (state) => state.adminProducts || {}
  );

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [currentEditedId, setCurrentEditedId] = useState(null);
  const [formData, setFormData] = useState(initialFormData);
  const [imageFile, setImageFile] = useState(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const [imageLoadingState, setImageLoadingState] = useState(false);
  const [saving, setSaving] = useState(false);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");


  useEffect(() => {
    dispatch(fetchAllProduct());
  }, [dispatch]);

  const products = useMemo(
    () => (Array.isArray(productList) ? productList.filter(Boolean) : []),
    [productList]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter(
      (p) =>
        (!categoryFilter || p.category === categoryFilter) &&
        (!q ||
          [p.title, p.brand, p.category].some((v) =>
            String(v || "").toLowerCase().includes(q)
          ))
    );
  }, [products, query, categoryFilter]);

  function resetForm() {
    setCurrentEditedId(null);
    setFormData(initialFormData);
    setImageFile(null);
    setUploadedImageUrl("");
  }

  function openAdd() {
    resetForm();
    setDrawerOpen(true);
  }

  function openEdit(product) {
    setCurrentEditedId(product._id);
    setFormData({
      title: product.title ?? "",
      description: product.description ?? "",
      category: product.category ?? "",
      brand: product.brand ?? "",
      price: product.price ?? "",
      salePrice: product.salePrice > 0 ? product.salePrice : "",
      totalStock: product.totalStock ?? "",
    });
    setImageFile(null);
    setUploadedImageUrl(product.image || "");
    setDrawerOpen(true);
  }

  function closeDrawer() {
    if (saving) return;
    setDrawerOpen(false);
    resetForm();
  }

  const handleChange = (e) =>
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  // salePrice is optional; everything else is required.
  const requiredFilled = [
    "title",
    "description",
    "category",
    "brand",
    "price",
    "totalStock",
  ].every((key) => String(formData[key]).trim() !== "");

  const errors = {};
  if (formData.price !== "" && Number(formData.price) < 0)
    errors.price = "Price can't be negative.";
  if (formData.totalStock !== "" && Number(formData.totalStock) < 0)
    errors.totalStock = "Stock can't be negative.";
  if (
    formData.salePrice !== "" &&
    formData.price !== "" &&
    Number(formData.salePrice) > Number(formData.price)
  )
    errors.salePrice = "Sale price must be lower than the price.";

  const canSubmit =
    requiredFilled &&
    Boolean(uploadedImageUrl) &&
    Object.keys(errors).length === 0 &&
    !imageLoadingState &&
    !saving;

  async function onSubmit(event) {
    event.preventDefault();
    if (!canSubmit) return;

    const payload = {
      image: uploadedImageUrl,
      title: formData.title.trim(),
      description: formData.description.trim(),
      category: formData.category,
      brand: formData.brand,
      price: Number(formData.price),
      salePrice: Number(formData.salePrice || 0),
      totalStock: Number(formData.totalStock),
    };
    const editing = currentEditedId !== null;

    setSaving(true);
    try {
      const data = await dispatch(
        editing
          ? editProduct({ id: currentEditedId, formData: payload })
          : addNewProduct(payload)
      ).unwrap();

      if (data?.success) {
        dispatch(fetchAllProduct());
        setDrawerOpen(false);
        resetForm();
        showToast.success(editing ? "Product updated." : "Product added.");
      } else {
        showToast(
          data?.message ||
            (editing ? "Failed to update product." : "Failed to add product."),
          "error"
        );
      }
    } catch {
      showToast(
        editing ? "Failed to update product." : "Failed to add product.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const data = await dispatch(deleteProduct({ id: toDelete._id })).unwrap();
      if (data?.success) {
        dispatch(fetchAllProduct());
        showToast.success("Product deleted.");
        setToDelete(null);
      } else {
        showToast(data?.message || "Failed to delete product.", "error");
      }
    } catch {
      showToast("Failed to delete product.", "error");
    } finally {
      setDeleting(false);
    }
  }

  const initialLoading = isLoading && products.length === 0;
  const loadFailed = !isLoading && products.length === 0 && Boolean(error);
  const filtering = Boolean(query || categoryFilter);

  return (
    <>
      <PageHeader
        title="Products"
        description="Manage your catalogue, prices and stock."
        actions={
          <button type="button" className={btn.primary} onClick={openAdd}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add product
          </button>
        }
      />

      <Panel flush>
        <div className="flex flex-col gap-3 border-b border-neutral-200 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products"
              aria-label="Search products"
              className={`${inputClass} pl-9`}
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className={`${inputClass} sm:w-48`}
          >
            <option value="">All categories</option>
            {optionsFor("category").map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        {initialLoading ? (
          <TableSkeleton rows={6} cols={5} />
        ) : loadFailed ? (
          <EmptyState
            icon={TriangleAlert}
            title="Couldn't load products"
            message="Check your connection and try again."
            action={
              <button
                type="button"
                className={btn.secondary}
                onClick={() => dispatch(fetchAllProduct())}
              >
                Try again
              </button>
            }
          />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={Package}
            title={filtering ? "No matching products" : "No products yet"}
            message={
              filtering
                ? "Try a different search or category."
                : "Add your first product to start selling."
            }
            action={
              filtering ? (
                <button
                  type="button"
                  className={btn.secondary}
                  onClick={() => {
                    setQuery("");
                    setCategoryFilter("");
                  }}
                >
                  Clear filters
                </button>
              ) : (
                <button type="button" className={btn.primary} onClick={openAdd}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add product
                </button>
              )
            }
          />
        ) : (
          <>
            <ul className="divide-y divide-neutral-100 sm:hidden">
              {visible.map((product) => (
                <li key={product._id} className="flex items-center gap-3 px-4 py-3">
                  <img
                    src={product.image}
                    alt=""
                    loading="lazy"
                    className="h-14 w-14 shrink-0 rounded-lg bg-neutral-100 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-neutral-900">
                      {product.title}
                    </p>
                    <p className="truncate text-xs text-neutral-500">
                      {labelFor("brand", product.brand)} · {labelFor("category", product.category)}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-sm font-semibold text-neutral-900">
                        {formatCurrency(product.salePrice > 0 ? product.salePrice : product.price)}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-neutral-500">
                        Stock: <StockCell stock={product.totalStock} />
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col gap-1">
                    <button
                      type="button"
                      className={`${btn.icon} border border-neutral-200`}
                      onClick={() => openEdit(product)}
                      aria-label={`Edit ${product.title}`}
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className={`${btn.icon} border border-neutral-200 hover:bg-red-50 hover:text-red-600`}
                      onClick={() => setToDelete(product)}
                      aria-label={`Delete ${product.title}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
                  <tr>
                    <th className="px-3 py-3 font-medium sm:px-5">Product</th>
                    <th className="hidden px-5 py-3 font-medium md:table-cell">
                      Category
                    </th>
                    <th className="px-2 py-3 font-medium sm:px-5">Price</th>
                    <th className="hidden px-5 py-3 font-medium sm:table-cell">
                      Stock
                    </th>
                    <th className="px-5 py-3">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {visible.map((product) => (
                    <tr key={product._id} className="hover:bg-neutral-50">
                      <td className="px-3 py-3 sm:px-5">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.image}
                            alt=""
                            loading="lazy"
                            className="h-12 w-12 shrink-0 rounded-lg bg-neutral-100 object-cover"
                          />
                          <div className="min-w-0 max-w-[7rem] sm:max-w-xs md:max-w-sm">
                            <p className="truncate font-medium text-neutral-900">
                              {product.title}
                            </p>
                            <p className="truncate text-xs text-neutral-500">
                              {labelFor("brand", product.brand)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="hidden px-5 py-3 text-neutral-600 md:table-cell">
                        {labelFor("category", product.category)}
                      </td>
                      <td className="whitespace-nowrap px-2 py-3 sm:px-5">
                        {product.salePrice > 0 ? (
                          <>
                            <span className="font-medium text-neutral-900">
                              {formatCurrency(product.salePrice)}
                            </span>
                            <span className="ml-2 hidden text-xs text-neutral-400 line-through sm:inline">
                              {formatCurrency(product.price)}
                            </span>
                          </>
                        ) : (
                          <span className="font-medium text-neutral-900">
                            {formatCurrency(product.price)}
                          </span>
                        )}
                      </td>
                      <td className="hidden px-5 py-3 sm:table-cell">
                        <StockCell stock={product.totalStock} />
                      </td>
                      <td className="px-2 py-3 sm:px-5">
                        <div className="flex justify-end gap-0.5 sm:gap-1">
                          <button
                            type="button"
                            className={btn.icon}
                            onClick={() => openEdit(product)}
                            aria-label={`Edit ${product.title}`}
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className={`${btn.icon} hover:bg-red-50 hover:text-red-600`}
                            onClick={() => setToDelete(product)}
                            aria-label={`Delete ${product.title}`}
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="border-t border-neutral-200 px-5 py-3 text-xs text-neutral-500">
              Showing {visible.length} of {products.length} products
            </p>
          </>
        )}
      </Panel>

      {/* Add / edit drawer */}
      <AdminDrawer
        open={drawerOpen}
        onOpenChange={(open) => !open && closeDrawer()}
        title={currentEditedId !== null ? "Edit product" : "Add product"}
        description={
          currentEditedId !== null
            ? "Update the details and save your changes."
            : "Fill in the details to add a new product."
        }
        width="max-w-xl"
      >
        <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <ProductImageUploade
              imageFile={imageFile}
              setImageFile={setImageFile}
              uploadedImageUrl={uploadedImageUrl}
              setUploadedImageUrl={setUploadedImageUrl}
              setImageLoadingState={setImageLoadingState}
              imageLoadingState={imageLoadingState}
              isEditMode={currentEditedId !== null}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {addProductFormElements.map((el) => (
                <div
                  key={el.name}
                  className={
                    FULL_WIDTH_FIELDS.includes(el.name) ? "sm:col-span-2" : ""
                  }
                >
                  <AdminField
                    id={`product-${el.name}`}
                    name={el.name}
                    label={el.label}
                    componenttype={el.componenttype}
                    options={el.options}
                    type={el.type}
                    placeholder={el.placeholder}
                    value={formData[el.name]}
                    onChange={handleChange}
                    error={errors[el.name]}
                    required={el.name !== "salePrice"}
                    min={el.type === "number" ? 0 : undefined}
                    hint={
                      el.name === "salePrice"
                        ? "Leave empty if the product isn't on sale."
                        : undefined
                    }
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-neutral-200 px-6 py-4">
            <button
              type="button"
              className={btn.secondary}
              onClick={closeDrawer}
              disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" className={btn.primary} disabled={!canSubmit}>
              {saving && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              {currentEditedId !== null ? "Save changes" : "Add product"}
            </button>
          </div>
        </form>
      </AdminDrawer>

      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Delete this product?"
        message={
          toDelete
            ? `“${toDelete.title}” will be permanently removed from your store. This can't be undone.`
            : ""
        }
        confirmLabel="Delete product"
        loading={deleting}
        onConfirm={confirmDelete}
      />

    </>
  );
};

export default AdminProducts;
