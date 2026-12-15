
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import { mkdirSync } from "fs";
import { randomUUID } from "crypto";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadDirectory = path.resolve(
    __dirname,
    "../../public/images/profiles"
);

mkdirSync(uploadDirectory, { recursive: true });

const allowedTypes = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp"
};

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDirectory);
    },

    filename: (req, file, cb) => {
        const extension = allowedTypes[file.mimetype];

        cb(null, `${randomUUID()}${extension}`);
    }
});

function fileFilter(req, file, cb) {
    if (!allowedTypes[file.mimetype]) {
        return cb(
            new Error("Formato no permitido. Usá JPG, PNG o WEBP.")
        );
    }

    cb(null, true);
}

export const uploadProfilePhoto = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});
