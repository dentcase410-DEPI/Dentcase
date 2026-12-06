const CLOUD = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
const MAX_MB = 10;

// بيرفع صورة على Cloudinary ويرجّع { url, publicId }
export function uploadImage(file, onProgress) {
  return new Promise((resolve, reject) => {
    if (!CLOUD || !PRESET) {
      return reject(new Error("رفع الصور مش متضبط (راجعي ملف .env)"));
    }
    if (!file.type.startsWith("image/")) {
      return reject(new Error("الملف لازم يكون صورة"));
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      return reject(new Error(`حجم الصورة أكبر من ${MAX_MB} ميجا`));
    }

    const form = new FormData();
    form.append("file", file);
    form.append("upload_preset", PRESET);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      let data = null;
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        // رد مش JSON
      }
      if (xhr.status >= 200 && xhr.status < 300 && data?.secure_url) {
        resolve({ url: data.secure_url, publicId: data.public_id });
      } else {
        reject(new Error(data?.error?.message || "فشل رفع الصورة"));
      }
    };
    xhr.onerror = () => reject(new Error("مشكلة في الاتصال"));

    xhr.send(form);
  });
}

// نسخة مصغّرة ومضغوطة من الصورة للعرض (أسرع بكتير من الأصل)
export function cloudinaryUrl(url, width = 1200) {
  return url ? url.replace("/upload/", `/upload/w_${width},q_auto,f_auto/`) : "";
}