import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ImageOff, Loader2, Trash2 } from "lucide-react";
import {
  addFeatureImages,
  deleteFeatureImage,
  getFeatureImages,
} from "@/store/common-slice";
import ProductImageUploade from "@/components/admin-view/image-uploade";
import { showToast } from "@/lib/toast";
import {
  EmptyState,
  PageHeader,
  Panel,
} from "@/components/admin-view/AdminUI";
import { ConfirmDialog } from "@/components/admin-view/AdminOverlays";
import { btn } from "@/components/admin-view/adminUtils";

const AdminFeatures = () => {
  const dispatch = useDispatch();
  const { featureImageList, isLoading } = useSelector(
    (state) => state.commonfeature
  );

  const [imageFile, setImageFile] = useState(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const [imageLoadingState, setImageLoadingState] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  useEffect(() => {
    dispatch(getFeatureImages());
  }, [dispatch]);

  const images = Array.isArray(featureImageList) ? featureImageList : [];

  async function handleAdd() {
    if (!uploadedImageUrl) return;
    setSaving(true);
    try {
      const data = await dispatch(
        addFeatureImages({ image: uploadedImageUrl })
      ).unwrap();
      if (data?.success) {
        dispatch(getFeatureImages());
        setImageFile(null);
        setUploadedImageUrl("");
        showToast.success("Banner added to the home page.");
      } else {
        showToast.error("Could not add the banner.");
      }
    } catch {
      showToast.error("Could not add the banner.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!toDelete) return;
    setSaving(true);
    try {
      await dispatch(deleteFeatureImage(toDelete._id)).unwrap();
      showToast.success("Banner removed.");
      setToDelete(null);
    } catch {
      showToast.error("Could not remove the banner.");
    } finally {
      setSaving(false);
    }
  }

  const busy = imageLoadingState || saving;

  return (
    <>
      <PageHeader
        title="Home banners"
        description="Images shown in the hero slider on your storefront home page."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="Add a banner" className="xl:col-span-1 self-start">
          <ProductImageUploade
            imageFile={imageFile}
            setImageFile={setImageFile}
            uploadedImageUrl={uploadedImageUrl}
            setUploadedImageUrl={setUploadedImageUrl}
            setImageLoadingState={setImageLoadingState}
            imageLoadingState={imageLoadingState}
            hint="Wide images (e.g. 1920×800) look best."
          />
          <button
            type="button"
            onClick={handleAdd}
            disabled={!uploadedImageUrl || busy}
            className={`${btn.primary} mt-5 w-full`}
          >
            {saving && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            {saving ? "Adding…" : "Add banner"}
          </button>
        </Panel>

        <Panel
          title={`Live banners${images.length ? ` (${images.length})` : ""}`}
          className="xl:col-span-2"
          flush
        >
          {isLoading && images.length === 0 ? (
            <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className="h-44 animate-pulse rounded-xl bg-neutral-200"
                />
              ))}
            </div>
          ) : images.length === 0 ? (
            <EmptyState
              icon={ImageOff}
              title="No banners yet"
              message="Upload an image to feature it on the home page."
            />
          ) : (
            <ul className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
              {images.map((img, index) => (
                <li
                  key={img._id}
                  className="group relative overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100"
                >
                  <img
                    src={img.image}
                    alt={`Home banner ${index + 1}`}
                    loading="lazy"
                    className="h-44 w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/70 to-transparent px-3 pb-2.5 pt-8 text-sm text-white">
                    <span className="font-medium">Banner {index + 1}</span>
                    <button
                      type="button"
                      onClick={() => setToDelete({ ...img, index })}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-white transition hover:bg-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      aria-label={`Delete banner ${index + 1}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Delete this banner?"
        message="It will be removed from the home page slider immediately. This can't be undone."
        confirmLabel="Delete banner"
        loading={saving}
        onConfirm={handleDelete}
      />

    </>
  );
};

export default AdminFeatures;
