const express = require("express");
const Favorite = require("../models/Favorite");

const router = express.Router();

router.get("/", (req, res) => {
    res.render("index");
});

router.get("/search", async(req, res) => {
    try {
        const {
            ingredient,
            mealType,
            difficulty,
            maxCookTime,
            notes
        } = req.query;

        if (!ingredient) {
            return res.render("error", {
                message: "Please enter an ingredient."
            });
        }

        const apiUrl = `https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(
      ingredient
    )}`;

        const response = await fetch(apiUrl);
        const data = await response.json();

        res.render("results", {
            ingredient,
            mealType,
            difficulty,
            maxCookTime,
            notes,
            recipes: data.meals || []
        });
    } catch (error) {
        console.error("Search error:", error);

        res.render("error", {
            message: "Unable to fetch recipes. Please try again."
        });
    }
});

router.post("/favorites", async(req, res) => {
    try {
        const {
            mealId,
            name,
            image,
            ingredient,
            mealType,
            difficulty,
            maxCookTime,
            notes
        } = req.body;

        if (!mealId || !name || !image) {
            return res.render("error", {
                message: "Missing recipe information. Please search again and try saving the recipe."
            });
        }

        const existingFavorite = await Favorite.findOne({ mealId });

        if (!existingFavorite) {
            await Favorite.create({
                mealId,
                name,
                image,
                ingredient: ingredient || "Not provided",
                mealType: mealType || "Any",
                difficulty: difficulty || "Any",
                maxCookTime: maxCookTime || "Any",
                notes: notes || ""
            });
        }

        res.redirect("/favorites");
    } catch (error) {
        console.error("Save favorite error:", error);

        res.render("error", {
            message: "Unable to save favorite recipe."
        });
    }
});

router.get("/recipes/:id", async(req, res) => {
    try {
        const mealId = req.params.id;

        const apiUrl = `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`;

        const response = await fetch(apiUrl);
        const data = await response.json();

        const recipe = data.meals ? data.meals[0] : null;

        if (!recipe) {
            return res.render("error", {
                message: "Recipe details could not be found."
            });
        }

        res.render("details", {
            recipe
        });
    } catch (error) {
        console.error("Recipe details error:", error);

        res.render("error", {
            message: "Unable to load recipe details. Please try again."
        });
    }
});

router.get("/favorites", async(req, res) => {
    try {
        const { mealType, difficulty, maxCookTime } = req.query;

        const filter = {};

        if (mealType && mealType !== "All") {
            filter.mealType = mealType;
        }

        if (difficulty && difficulty !== "All") {
            filter.difficulty = difficulty;
        }

        if (maxCookTime && maxCookTime !== "All") {
            filter.maxCookTime = maxCookTime;
        }

        const favorites = await Favorite.find(filter).sort({ createdAt: -1 });

        res.render("favorites", {
            favorites,
            selectedMealType: mealType || "All",
            selectedDifficulty: difficulty || "All",
            selectedMaxCookTime: maxCookTime || "All"
        });
    } catch (error) {
        console.error("Load favorites error:", error);

        res.render("error", {
            message: "Unable to load favorite recipes."
        });
    }
});

router.post("/favorites/:id/delete", async(req, res) => {
    try {
        await Favorite.findByIdAndDelete(req.params.id);
        res.redirect("/favorites");
    } catch (error) {
        console.error("Delete favorite error:", error);

        res.render("error", {
            message: "Unable to delete favorite recipe."
        });
    }
});

module.exports = router;