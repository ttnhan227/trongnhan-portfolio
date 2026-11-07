import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const targetPath = path.join(rootDir, "public", "Tran_Trong_Nhan_CV.pdf");

// Google Drive configuration
const MASTER_FOLDER_ID = "1lISpgB5BFsA99ULXFPTzKm1wvoGg1fQI"; // 01_Career/CVs/master
const DEFAULT_CV_FILE_ID = "1E4nfOcSjuYGFDIyp-S6q0zW6six8GQos"; // Fallback ID

function findLatestCvFile() {
  try {
    const output = execSync(`gdrive readonly ls ${MASTER_FOLDER_ID} --json`, {
      encoding: "utf-8",
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
      shell: true,
    });
    const items = JSON.parse(output.trim());
    
    // Find all PDF files named Tran_Trong_Nhan_CV.pdf
    const candidates = items.filter(
      (item) => item.name === "Tran_Trong_Nhan_CV.pdf" && item.mimeType === "application/pdf"
    );

    if (candidates.length > 0) {
      // Sort by modifiedTime descending so the newest version is always picked
      candidates.sort((a, b) => new Date(b.modifiedTime).getTime() - new Date(a.modifiedTime).getTime());
      return candidates[0];
    }
  } catch (err) {
    console.warn("[sync:cv] Warning: Could not list folder dynamically, falling back to default file ID.", err.message);
  }
  return { id: DEFAULT_CV_FILE_ID, name: "Tran_Trong_Nhan_CV.pdf" };
}

function syncCv() {
  console.log("[sync:cv] Scanning Google Drive master folder for latest CV...");
  const cvFile = findLatestCvFile();
  console.log(`[sync:cv] Selected: ${cvFile.name} (ID: ${cvFile.id}${cvFile.modifiedTime ? `, Modified: ${cvFile.modifiedTime}` : ""})`);

  try {
    const cmd = `gdrive readonly download ${cvFile.id} --out "${targetPath}"`;
    execSync(cmd, {
      stdio: "inherit",
      windowsHide: true,
      shell: true,
    });

    if (fs.existsSync(targetPath)) {
      const stats = fs.statSync(targetPath);
      console.log(`[sync:cv] Successfully synchronized CV:`);
      console.log(`  Path: ${targetPath}`);
      console.log(`  Size: ${(stats.size / 1024).toFixed(1)} KB (${stats.size} bytes)`);
      console.log(`  Last Modified: ${stats.mtime.toISOString()}`);
    } else {
      throw new Error(`File was not created at ${targetPath}`);
    }
  } catch (err) {
    console.error("[sync:cv] Error downloading CV from Google Drive:", err.message);
    process.exit(1);
  }
}

syncCv();
