import { readFile } from "node:fs/promises";
import { win32 } from "node:path";
import { fileURLToPath } from "node:url";
import * as xlsx from "xlsx";
import AppError from "./error.js";

export async function readQuiz(file) {
  if (!file) throw new AppError("A quiz workbook is required", 400);
  let buffer;
  try {
    buffer = await readFile(file);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    const name = win32.basename(file);
    buffer = await readFile(fileURLToPath(new URL("../pdf/" + encodeURIComponent(name), import.meta.url)))
      .catch(() => { throw new AppError("Quiz file unavailable", 404); });
  }

  let rows;
  try {
    const book = xlsx.read(buffer, { type: "buffer" });
    rows = xlsx.utils.sheet_to_json(book.Sheets[book.SheetNames[0]]);
  } catch {
    throw new AppError("Cannot read the quiz workbook", 400);
  }
  if (!rows.length) throw new AppError("Add at least one question", 400);
  return rows.map((row, index) => {
    const fields = Object.fromEntries(Object.entries(row).map(([key, value]) =>
      [key.trim().toLowerCase(), String(value).trim()]));
    const question = { Sl_No: fields.sl_no || index + 1 };
    for (const key of ["Question", "A", "B", "C", "D", "Correct"]) {
      question[key] = fields[key.toLowerCase()];
      if (!question[key]) throw new AppError("Missing " + key + " in question " + (index + 1), 400);
    }
    question.Correct = question.Correct.toUpperCase();
    if (!/^[A-D]$/.test(question.Correct)) throw new AppError("Use A-D for the answer to question " + (index + 1), 400);
    return question;
  });
}
