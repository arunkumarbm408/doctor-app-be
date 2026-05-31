import { v2 as cloudinary } from "cloudinary";
import path from "path";

const requiredEnv = ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"];

const missingEnv = () => requiredEnv.filter((key) => !process.env[key]);

const configureCloudinary = () => {
  const missing = missingEnv();
  if (missing.length) {
    throw new Error(`Missing Cloudinary env values: ${missing.join(", ")}`);
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
};

const cleanPublicId = (filename, { keepExtension = false } = {}) => {
  const extension = path.extname(filename).toLowerCase();
  const baseName = path.basename(filename, extension);
  const cleanedName = baseName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return `${cleanedName}${keepExtension ? extension : ""}`;
};

const certificateResourceOptions = (file) => {
  if (file.mimetype === "application/pdf") {
    return {
      resourceType: "raw",
      keepExtension: true,
    };
  }

  return {
    resourceType: "image",
    keepExtension: false,
  };
};

const uploadBufferToCloudinary = (
  file,
  folder,
  { resourceType = "auto", keepExtension = false } = {}
) => {
  configureCloudinary();

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: `${Date.now()}-${cleanPublicId(file.originalname, { keepExtension })}`,
        resource_type: resourceType,
        overwrite: false,
      },
      (error, result) => {
        if (error) {
          reject(new Error(`Cloudinary upload failed: ${error.message}`));
          return;
        }
        resolve(result.secure_url);
      }
    );

    uploadStream.end(file.buffer);
  });
};

export const uploadProfileImageFile = (file) =>
  uploadBufferToCloudinary(file, "profile-images", { resourceType: "image" });

export const uploadDoctorCertificateFile = (file) =>
  uploadBufferToCloudinary(file, "doctor-certificates", certificateResourceOptions(file));

export const verifyCloudinaryConfig = async () => {
  configureCloudinary();
  const result = await cloudinary.api.ping();
  return {
    status: result.status,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
  };
};
