"use strict";

const express = require("express");
const path = require("path");
const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use("/public", express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: false }));

// 3つのシステムを1台のサーバーで動かす
app.get("/", (req, res) => {
    res.render("home");
});
app.use("/training", require("./routes/training"));
app.use("/concert", require("./routes/concert"));
app.use("/assignment", require("./routes/assignment"));

app.use((req, res) => {
    res.status(404).render("not-found");
});

const port = process.env.PORT || 8080;
app.listen(port, () => {
    console.log("Server running at http://localhost:" + port);
});
