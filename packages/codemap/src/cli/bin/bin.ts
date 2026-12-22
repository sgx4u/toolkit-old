#!/usr/bin/env node
import process from "node:process";
import { runCli } from "../run-cli/run-cli.js";

/** Runs `codemap` with this process's arguments and streams, and sets the exit code. */
export async function runBin(): Promise<void> {
    process.exitCode = await runCli({
        argv: process.argv.slice(2),
        stdout: process.stdout,
        stderr: process.stderr,
        cwd: process.cwd(),
        env: process.env,
    });
}

void runBin();
