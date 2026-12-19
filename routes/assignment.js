"use strict";

const express = require("express");
const router = express.Router();
const { validDate } = require("./validation");

// 初期データ：データベースではなく配列に保存する
let assignments = [
    {
        "id": 1,
        "subject": "Webプログラミング",
        "title": "最終レポート",
        "deadline": "2027-01-15",
        "status": "作業中",
        "description": "3つのWebアプリケーションの仕様書を作成する。"
    },
    {
        "id": 2,
        "subject": "数学",
        "title": "演習問題",
        "deadline": "2027-01-08",
        "status": "未提出",
        "description": "指定された問題を解く。"
    }
];
let nextId = 3;

// 入力値の確認と型変換（登録・変更で共通）
function readForm(body = {}) {
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";

    if (!subject || !title || !validDate(body.deadline) ||
        !["未提出", "作業中", "提出済み"].includes(body.status)) {
        return null;
    }
    return {
        subject: subject, title: title, deadline: body.deadline,
        status: body.status, description: description
    };
}

// 一覧表示
router.get("/", (req, res) => {
    res.render("assignment/list", { assignments: assignments });
});

// 新規登録画面
router.get("/new", (req, res) => {
    res.render("assignment/form", {
        record: { status: "未提出" },
        editing: false,
        error: ""
    });
});

// データ追加
router.post("/", (req, res) => {
    const values = readForm(req.body);
    if (!values) {
        return res.status(400).render("assignment/form", {
            record: req.body || {}, editing: false,
            error: "入力内容を確認してください。"
        });
    }
    assignments.push({ id: nextId++, ...values });
    res.redirect("/assignment");
});

// 編集画面
router.get("/:id/edit", (req, res) => {
    const assignment = assignments.find(item => item.id === Number(req.params.id));
    if (!assignment) {
        return res.status(404).render("not-found");
    }
    res.render("assignment/form", {
        record: assignment, editing: true, error: ""
    });
});

// データ変更
router.post("/:id/edit", (req, res) => {
    const assignment = assignments.find(item => item.id === Number(req.params.id));
    if (!assignment) {
        return res.status(404).render("not-found");
    }
    const values = readForm(req.body);
    if (!values) {
        return res.status(400).render("assignment/form", {
            record: { ...req.body, id: assignment.id }, editing: true,
            error: "入力内容を確認してください。"
        });
    }
    Object.assign(assignment, values);
    res.redirect("/assignment/" + assignment.id);
});

// データ削除
router.post("/:id/delete", (req, res) => {
    const index = assignments.findIndex(item => item.id === Number(req.params.id));
    if (index === -1) {
        return res.status(404).render("not-found");
    }
    assignments.splice(index, 1);
    res.redirect("/assignment");
});

// 詳細表示
router.get("/:id", (req, res) => {
    const assignment = assignments.find(item => item.id === Number(req.params.id));
    if (!assignment) {
        return res.status(404).render("not-found");
    }
    res.render("assignment/detail", { assignment: assignment });
});

module.exports = router;
