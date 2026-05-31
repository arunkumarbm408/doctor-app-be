import { v2 as cloudinary } from "cloudinary";
import path from "path";

let configured = false;

const ensureConfigured = () => {
  if (configured) return;
  const missing = ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"].filter(
    (k) => !process.env[k]
  );
  if (missing.length) throw new Error(`Missing Cloudinary env values: ${missing.join(", ")}`);
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  configured = true;
};

const cleanPublicId = (filename, keepExtension = false) => {
  const ext = path.extname(filename).toLowerCase();
  const base = path.basename(filename, ext)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return `${base}${keepExtension ? ext : ""}`;
};

const uploadBufferToCloudinary = (file, folder, { resourceType = "auto", keepExtension = false } = {}) => {
  ensureConfigured();
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder,
          public_id: `${Date.now()}-${cleanPublicId(file.originalname, keepExtension)}`,
          resource_type: resourceType,
          overwrite: false,
        },
        (error, result) => {
          if (error) return reject(new Error(`Cloudinary upload failed: ${error.message}`));
          resolve(result.secure_url);
        }
      )
      .end(file.buffer);
  });
};

const certificateOptions = (file) =>
  file.mimetype === "application/pdf"
    ? { resourceType: "raw", keepExtension: true }
    : { resourceType: "image", keepExtension: false };

export const uploadProfileImageFile = (file) =>
  uploadBufferToCloudinary(file, "profile-images", { resourceType: "image" });

export const uploadDoctorCertificateFile = (file) =>
  uploadBufferToCloudinary(file, "doctor-certificates", certificateOptions(file));

export const verifyCloudinaryConfig = async () => {
  ensureConfigured();
  const result = await cloudinary.api.ping();
  return { status: result.status, cloudName: process.env.CLOUDINARY_CLOUD_NAME };
};
