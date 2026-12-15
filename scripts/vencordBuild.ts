/* Copyright Elysia © 2025 */

import { spawn } from "child_process";
import path from "path";
import process from "process";
import { existsSync, renameSync, rmSync, readFileSync, writeFileSync } from "fs";

function runCommand(cmd: string, args: string[], opts: { cwd?: string } = {}): Promise<void> {
    return new Promise((resolve, reject) => {
        const child = spawn(cmd, args, {
            cwd: opts.cwd ?? process.cwd(),
            stdio: "inherit",
            shell: false,
        });

        child.on("error", err => reject(err));
        child.on("close", (code, signal) => {
            if (signal) {
                return reject(new Error(`Command terminated by signal ${signal}`));
            }
            if (code !== 0) {
                return reject(new Error(`Command exited with code ${code}`));
            }
            resolve();
        });
    });
}

async function buildVencord() {
    const root = process.cwd();
    const vencordDir = path.join(root, "Vencord");

    console.log("➡️  Building Vencord (web) ...");
    await runCommand(
        process.execPath,
        ["--require", "./scripts/suppressExperimentalWarnings.js", "scripts/build/buildWeb.mjs"],
        {
            cwd: vencordDir,
        },
    );
    console.log("✅ Vencord build finished.");
}

// Remove only the synthetic upstream welcome DM from the initial channel list.
function removeWelcomeDM() {
    const file = path.resolve("Vencord", "src", "userplugins", "botClient", "utils", "patches.ts");
    const source = readFileSync(file, "utf-8");
    const before = "data.private_channels = [defaultPrivateChannel];";
    const after = "data.private_channels = [];";
    if (source.includes(after) && !source.includes(before)) return;
    if (!source.includes(before)) throw new Error("Cannot locate upstream welcome DM initialization.");
    writeFileSync(file, source.replace(before, after));
}

function brandSettings() {
    const root = path.resolve("Vencord", "src");
    const edits: [string, [string, string][]][] = [
        ["plugins/_core/settings.tsx", [
            ['title: "Vencord",', 'title: "Nexus",'],
            ['"Vencord Settings"', '"Nexus Settings"'],
            ['"Vencord Cloud"', '"Nexus Cloud"'],
        ]],
        ["components/settings/tabs/vencord/index.tsx", [
            ['wrapTab(VencordSettings, "Vencord Settings")', 'wrapTab(VencordSettings, "Nexus Settings")'],
        ]],
    ];
    for (const [relative, replacements] of edits) {
        const file = path.join(root, relative);
        let source = readFileSync(file, "utf-8");
        for (const [before, after] of replacements) {
            if (!source.includes(before) && !source.includes(after)) throw new Error("Missing settings branding target: " + before);
            source = source.replaceAll(before, after);
        }
        writeFileSync(file, source);
    }
}

function copyAndPatch() {
    const root = process.cwd();
    const finalFolder = path.resolve(root, "VencordExtension");

    if (existsSync(finalFolder)) {
        rmSync(finalFolder, { recursive: true });
        console.info("Removed the old Vencord Extension folder:", finalFolder);
    }

    const vencordBuildPath = path.resolve(root, "Vencord", "dist", "chromium-unpacked");
    renameSync(vencordBuildPath, finalFolder);

    rmSync(path.resolve(root, "Vencord", "dist"), { recursive: true });
    console.info("Moved the newly built Vencord Extension folder to", finalFolder);

    // Patch Vencord.js
    const vencordPath = path.resolve(finalFolder, "dist", "Vencord.js");
    const vencordContent = readFileSync(vencordPath, "utf-8");

    const patchedVencord = vencordContent.replace(
        "getInfoRows(){",
        "getInfoRows(){let rows = this.getInfoRowsDefault();rows.unshift(`${window.BotClientNative.getBotClientName()} ${window.BotClientNative.getBotClientVersion()}`);return rows},getInfoRowsDefault(){",
    );

    if (patchedVencord === vencordContent) {
        console.info("Vencord.js is already patched / Cannot patch Vencord.js");
        console.info("Please check if the file is already patched or if the patch is correct.");
        throw new Error("Cannot apply the DBC patch to Vencord.js; inspect the pinned Vencord revision.");
    }

    writeFileSync(vencordPath, patchedVencord);
    console.info("Patched Vencord.js successfully");
}

async function main() {
    try {
        removeWelcomeDM();
        brandSettings();
        await buildVencord();
        copyAndPatch();
        console.log("🎉 All done.");
    } catch (err) {
        console.error("❌ Build failed:", err);
        process.exitCode = 1;
    }
}

main();
