require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

const recipeRoutes = require("./routes/recipeRoutes");

const app = express();
const PORT = process.env.PORT || 7000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use("/", recipeRoutes);

/* Direct homepage route for Render */
app.get("/", (req, res) => {
    res.render("index");
});

/* Test route to confirm Render is using this code */
app.get("/test", (req, res) => {
    res.send("Test route works");
});

app.use("/", recipeRoutes);

app.use((req, res) => {
    res.status(404).render("error", {
        message: "Page not found."
    });
});

mongoose
    .connect(process.env.MONGO_CONNECTION_STRING)
    .then(() => {
        console.log("Connected to MongoDB");
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB connection error:", error.message);
    });