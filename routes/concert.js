"use strict";

const express = require("express");
const router = express.Router();
const { validDate, validNumber } = require("./validation");

// 初期データ：データベースではなく配列に保存する
let concerts = [
    {
        "id": 1,
        "name": "Winter Concert",
        "artist": "Artist A",
        "date": "2027-01-20",
        "time": "18:00",
        "venue": "東京ドーム",
        "price": 15000
    },
    {
        "id": 2,
        "name": "Spring Live",
        "artist": "Artist B",
        "date": "2027-03-10",
        "time": "19:00",
        "venue": "幕張メッセ",
        "price": 9000
    }
];
let nextId = 3;

// 入力値の確認と型変換（登録・変更で共通）
function readForm(body = {}) {
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const artist = typeof body.artist === "string" ? body.artist.trim() : "";
    const venue = typeof body.venue === "string" ? body.venue.trim() : "";

    if (!name || !artist || !venue || !validDate(body.date) ||
        typeof body.time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(body.time) ||
        !validNumber(body.price, 0, true)) {
        return null;
    }
    return {
        name: name, artist: artist, date: body.date, time: body.time,
        venue: venue, price: Number(body.price)
    };
}

// 一覧表示
router.get("/", (req, res) => {
    res.render("concert/list", { concerts: concerts });
});

// 新規登録画面
router.get("/new", (req, res) => {
    res.render("concert/form", {
        record: {  },
        editing: false,
        error: ""
    });
});

// データ追加
router.post("/", (req, res) => {
    const values = readForm(req.body);
    if (!values) {
        return res.status(400).render("concert/form", {
            record: req.body || {}, editing: false,
            error: "入力内容を確認してください。"
        });
    }
    concerts.push({ id: nextId++, ...values });
    res.redirect("/concert");
});

// 編集画面
router.get("/:id/edit", (req, res) => {
    const concert = concerts.find(item => item.id === Number(req.params.id));
    if (!concert) {
        return res.status(404).render("not-found");
    }
    res.render("concert/form", {
        record: concert, editing: true, error: ""
    });
});

// データ変更
router.post("/:id/edit", (req, res) => {
    const concert = concerts.find(item => item.id === Number(req.params.id));
    if (!concert) {
        return res.status(404).render("not-found");
    }
    const values = readForm(req.body);
    if (!values) {
        return res.status(400).render("concert/form", {
            record: { ...req.body, id: concert.id }, editing: true,
            error: "入力内容を確認してください。"
        });
    }
    Object.assign(concert, values);
    res.redirect("/concert/" + concert.id);
});

// データ削除
router.post("/:id/delete", (req, res) => {
    const index = concerts.findIndex(item => item.id === Number(req.params.id));
    if (index === -1) {
        return res.status(404).render("not-found");
    }
    concerts.splice(index, 1);
    res.redirect("/concert");
});

// 詳細表示
router.get("/:id", (req, res) => {
    const concert = concerts.find(item => item.id === Number(req.params.id));
    if (!concert) {
        return res.status(404).render("not-found");
    }
    res.render("concert/detail", { concert: concert });
});

module.exports = router;
