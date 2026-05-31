import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import AppError from "../utils/appError.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${Date.now()}${ext}`);
  },
});

const memoryStorage = multer.memoryStorage();

const makeFileFilter = ({ allowedExtensions, allowedMimeTypes, message }) => (_req, file, cb) => {
  const hasAllowedExtension = allowedExtensions.test(path.extname(file.originalname));
  const hasAllowedMimeType = allowedMimeTypes.includes(file.mimetype);

  if (hasAllowedExtension && hasAllowedMimeType) {
    cb(null, true);
  } else {
    cb(new AppError(message, 400), false);
  }
};

const imageFileFilter = makeFileFilter({
  allowedExtensions: /\.(jpeg|jpg|png|webp)$/i,
  allowedMimeTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
  message: "Only JPEG, JPG, PNG, and WEBP images are allowed.",
});

const documentFileFilter = makeFileFilter({
  allowedExtensions: /\.(jpeg|jpg|png|pdf)$/i,
  allowedMimeTypes: ["image/jpeg", "image/jpg", "image/png", "application/pdf"],
  message: "Only JPEG, JPG, PNG, and PDF files are allowed.",
});

const doctorRegistrationFileFilter = (req, file, cb) => {
  if (file.fieldname === "profileImage") return imageFileFilter(req, file, cb);
  return documentFileFilter(req, file, cb);
};

const limits = { fileSize: 5 * 1024 * 1024 };

export const uploadProfileImage = multer({ storage: memoryStorage, fileFilter: imageFileFilter, limits }).single("profileImage");
export const uploadDocuments = multer({ storage: memoryStorage, fileFilter: documentFileFilter, limits }).array("documents", 5);
export const uploadPaymentScreenshot = multer({ storage, fileFilter: documentFileFilter, limits }).single("screenshot");
export const uploadDoctorRegistration = multer({ storage: memoryStorage, fileFilter: doctorRegistrationFileFilter, limits }).fields([
  { name: "profileImage", maxCount: 1 },
  { name: "documents", maxCount: 5 },
]);
