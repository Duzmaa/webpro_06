"use strict";

// フォームで入力した日付が実在するかを確認する。
function validDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }
    const date = new Date(value + "T00:00:00Z");
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// フォームの数値が空欄ではなく指定範囲に収まるかを確認する。
function validNumber(value, min, integer = false) {
    if (typeof value !== "string" || value.trim() === "") {
        return false;
    }
    const number = Number(value);
    return Number.isFinite(number) && number >= min &&
        (!integer || Number.isSafeInteger(number));
}

module.exports = { validDate, validNumber };
