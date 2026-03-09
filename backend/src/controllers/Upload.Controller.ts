import fs from "fs";
import csv from "csv-parser";
import type { Request, Response } from "express";

export const uploadCsv = (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  const emails: string[] = [];

  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on("data", (row) => {

      if(row.email && typeof row.email === "string") {
        emails.push(row.email.trim());
      }
    })
    .on("end", () => {
      fs.unlinkSync(req.file!.path);

      return res.json({
        emails,
        count: emails.length,
      });
    })
    .on("error", () => {
      return res.status(500).json({ message: "CSV parsing failed" });
    });
};
