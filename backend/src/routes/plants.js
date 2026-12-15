import express from "express";

import {
    getPlants,
    getPlantBySlug,
    searchPlants,
    getPlantsByCategory
} from "../controllers/plantsController.js";

const router = express.Router();

router.get("/", getPlants);

router.get("/search", searchPlants);

router.get("/category/:category", getPlantsByCategory);

router.get("/:slug", getPlantBySlug);

export default router;