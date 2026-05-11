const mongoose = require("mongoose");

const favoriteSchema = new mongoose.Schema({
    mealId: {
        type: String,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    image: {
        type: String,
        required: true
    },
    ingredient: {
        type: String,
        default: "Not provided"
    },
    mealType: {
        type: String,
        default: "Any"
    },
    difficulty: {
        type: String,
        default: "Any"
    },
    maxCookTime: {
        type: String,
        default: "Any"
    },
    notes: {
        type: String,
        default: ""
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Favorite", favoriteSchema);