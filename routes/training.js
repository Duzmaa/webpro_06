"use strict";

const express = require("express");
const router = express.Router();
const { validDate, validNumber } = require("./validation");

// 利用者プロフィール（表示用）
const profile = { name: "Duzmaa" };

// 初期データ：データベースではなく配列に保存する
let trainings = [
    {
        "id": 1,
        "date": "2026-12-18",
        "exercise": "Bench Press",
        "weight": 20,
        "reps": 10,
        "sets": 3
    },
    {
        "id": 2,
        "date": "2026-12-19",
        "exercise": "Squat",
        "weight": 30,
        "reps": 12,
        "sets": 3
    }
];
let nextId = 3;

// 入力値の確認と型変換（登録・変更で共通）
function readForm(body = {}) {
    const exercise = typeof body.exercise === "string" ? body.exercise.trim() : "";

    if (!validDate(body.date) || !exercise ||
        !validNumber(body.weight, 0) || !validNumber(body.reps, 1, true) ||
        !validNumber(body.sets, 1, true)) {
        return null;
    }
    return {
        date: body.date, exercise: exercise, weight: Number(body.weight),
        reps: Number(body.reps), sets: Number(body.sets)
    };
}

// 一覧表示
router.get("/", (req, res) => {
    res.render("training/list", { trainings: trainings, profile: profile });
});

// 新規登録画面
router.get("/new", (req, res) => {
    res.render("training/form", {
        record: {  },
        editing: false,
        error: ""
    });
});

// データ追加
router.post("/", (req, res) => {
    const values = readForm(req.body);
    if (!values) {
        return res.status(400).render("training/form", {
            record: req.body || {}, editing: false,
            error: "入力内容を確認してください。"
        });
    }
    trainings.push({ id: nextId++, ...values });
    res.redirect("/training");
});

// 編集画面
router.get("/:id/edit", (req, res) => {
    const training = trainings.find(item => item.id === Number(req.params.id));
    if (!training) {
        return res.status(404).render("not-found");
    }
    res.render("training/form", {
        record: training, editing: true, error: ""
    });
});

// データ変更
router.post("/:id/edit", (req, res) => {
    const training = trainings.find(item => item.id === Number(req.params.id));
    if (!training) {
        return res.status(404).render("not-found");
    }
    const values = readForm(req.body);
    if (!values) {
        return res.status(400).render("training/form", {
            record: { ...req.body, id: training.id }, editing: true,
            error: "入力内容を確認してください。"
        });
    }
    Object.assign(training, values);
    res.redirect("/training/" + training.id);
});

// データ削除
router.post("/:id/delete", (req, res) => {
    const index = trainings.findIndex(item => item.id === Number(req.params.id));
    if (index === -1) {
        return res.status(404).render("not-found");
    }
    trainings.splice(index, 1);
    res.redirect("/training");
});

// 詳細表示
router.get("/:id", (req, res) => {
    const training = trainings.find(item => item.id === Number(req.params.id));
    if (!training) {
        return res.status(404).render("not-found");
    }
    res.render("training/detail", { training: training });
});

module.exports = router;
