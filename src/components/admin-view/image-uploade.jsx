import React, { useEffect, useRef, useState } from "react";
import api from "@/lib/api";
import { AlertCircle, Loader2, UploadCloud } from "lucide-react";
import { btn } from "./adminUtils";

const ProductImageUploade = ({
  imageFile,
  setImageFile,
  uploadedImageUrl,
  setUploadedImageUrl,
  setImageLoadingState,
  imageLoadingState,
  isEditMode = false,
  hint = "PNG, JPG or WebP.",
}) => {
  const inputRef = useRef(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  function pickFile(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file (PNG, JPG or WebP).");
      return;
    }
    setError("");
    setImageFile(file);
  }

  function handleChange(event) {
    pickFile(event.target.files?.[0]);
    // allow re-selecting the same file later
    event.target.value = "";
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);
    pickFile(event.dataTransfer.files?.[0]);
  }

  function handleRemove() {
    setImageFile(null);
    setUploadedImageUrl("");
    setError("");
  }

  useEffect(() => {
    if (imageFile === null) return;

    let cancelled = false;
    async function upload() {
      setImageLoadingState(true);
      setError("");
      try {
        const data = new FormData();
        data.append("my_file", imageFile);
        // FormData: axios sets the multipart Content-Type (with boundary) itself.
        const response = await api.post(
          "/api/admin/products/upload-image",
          data
        );
        if (cancelled) return;
        if (response?.data?.success) {
          setUploadedImageUrl(response.data.result.url);
        } else {
          setError("Upload failed. Please try again.");
        }
      } catch {
        if (!cancelled) setError("Upload failed. Please try again.");
      } finally {
        if (!cancelled) setImageLoadingState(false);
      }
    }
    upload();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageFile]);

  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-neutral-800">
        Image
      </span>

      <input
        id="admin-image-upload"
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={handleChange}
      />

      {imageLoadingState ? (
        <div className="flex h-44 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-neutral-300 bg-neutral-50 text-sm text-neutral-600">
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
          Uploading…
        </div>
      ) : uploadedImageUrl ? (
        <div className="overflow-hidden rounded-xl border border-neutral-200">
          <img
            src={uploadedImageUrl}
            alt="Selected upload preview"
            className="h-44 w-full bg-neutral-100 object-contain"
          />
          <div className="flex items-center justify-end gap-2 border-t border-neutral-200 bg-white p-2">
            <button
              type="button"
              className={`${btn.secondary} h-9`}
              onClick={() => inputRef.current?.click()}
            >
              Replace
            </button>
            {!isEditMode && (
              <button
                type="button"
                className={`${btn.secondary} h-9`}
                onClick={handleRemove}
              >
                Remove
              </button>
            )}
          </div>
        </div>
      ) : (
        <label
          htmlFor="admin-image-upload"
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`flex h-44 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 text-center transition focus-within:ring-4 focus-within:ring-yellow-400/30 ${
            dragging
              ? "border-yellow-500 bg-yellow-50"
              : "border-neutral-300 bg-neutral-50 hover:border-neutral-400 hover:bg-neutral-100"
          }`}
        >
          <UploadCloud className="h-8 w-8 text-neutral-400" aria-hidden="true" />
          <span className="text-sm font-medium text-neutral-800">
            Drag &amp; drop, or <span className="underline">browse</span>
          </span>
          <span className="text-xs text-neutral-500">{hint}</span>
        </label>
      )}

      {error && (
        <p
          role="alert"
          className="mt-2 flex items-center gap-1.5 text-xs text-red-600"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
};

export default ProductImageUploade;
