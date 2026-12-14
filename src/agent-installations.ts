import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";

export const CONTEXT_OWNER = "knowbase-agent-context-v1";

/** A config created only to enable our plugin is not independent install evidence. */
export function hermesConfigIsGenerated(dir: string): boolean {
  try {
    const marker = JSON.parse(fs.readFileSync(path.join(dir, "plugins/knowbase-context/.knowbase.json"), "utf8"));
    return marker.owner === CONTEXT_OWNER && typeof marker.createdConfigHash === "string" &&
      marker.createdConfigHash === createHash("sha256").update(fs.readFileSync(path.join(dir, "config.yaml"))).digest("hex");
  } catch { return false; }
}

export interface AdditionalAgentHome {
  name: "Cursor" | "Hermes" | "Antigravity";
  /** knowbase 写入的定制根目录（plugins/、skills/ 都在其下）。 */
  dir: string;
}

/** Only client-owned state counts; our context, hooks, plugins and skills never do. */
function hasInstallMarker(dir: string, markers: string[]): boolean {
  try {
    return fs.readdirSync(dir).some(name => markers.includes(name));
  } catch {
    return false;
  }
}

export function hermesHomeDir(home = os.homedir(), value = process.env.HERMES_HOME): string {
  const configured = value?.trim();
  return configured
    ? path.resolve(configured === "~" ? home : configured.startsWith("~/") ? path.join(home, configured.slice(2)) : configured)
    : path.join(home, ".hermes");
}

/**
 * Antigravity 的全局定制根目录。IDE 与 agy CLI 共用 ~/.gemini/config/
 * （skills/、plugins/、mcp_config.json、config.json 都在这里）。
 */
export function antigravityConfigDir(home = os.homedir()): string {
  return path.join(home, ".gemini", "config");
}

/**
 * Antigravity 自己产出的条目，用作安装证据（正向白名单）。~/.gemini/config 只认
 * Antigravity 自建的文件：knowbase 会在那里建 plugins/ 与 skills/，若以目录存在为准会形成
 * 「装过一次就永远算已安装」的锁存；
 * 也不看 ~/.gemini 本身：Gemini CLI 同样使用该目录。
 */
function antigravityEvidence(home: string): Array<{ dir: string; markers: string[] }> {
  return [
    { dir: path.join(home, ".gemini", "antigravity"), markers: ["installation_id", "antigravity_state.pbtxt", "conversations", "brain"] },
    { dir: path.join(home, ".gemini", "antigravity-cli"), markers: ["settings.json"] },
    // 新版统一定制根里由 Antigravity 自建的文件；knowbase 只在这里写 plugins/ 与 skills/，不会产出这些名字
    { dir: antigravityConfigDir(home), markers: [".migrated", "config.json", "mcp_config.json", "sidecars"] },
  ];
}

export function additionalAgentHomes(home: string, includeUninstalled = false, hermesHome?: string): AdditionalAgentHome[] {
  const hermesDir = hermesHomeDir(home, hermesHome);
  const hermesMarkers = ["config.yaml", ".env", "sessions", "state.db"];
  const candidates: Array<AdditionalAgentHome & { evidence: Array<{ dir: string; markers: string[] }> }> = [
    { name: "Cursor", dir: path.join(home, ".cursor"), evidence: [{ dir: path.join(home, ".cursor"), markers: ["cli-config.json", "ide_state.json", "extensions", "projects"] }] },
    { name: "Hermes", dir: hermesDir, evidence: [{
      dir: hermesDir,
      markers: hermesConfigIsGenerated(hermesDir) ? hermesMarkers.filter(m => m !== "config.yaml") : hermesMarkers,
    }] },
    { name: "Antigravity", dir: antigravityConfigDir(home), evidence: antigravityEvidence(home) },
  ];
  return candidates
    .filter(t => includeUninstalled || t.evidence.some(e => hasInstallMarker(e.dir, e.markers)))
    .map(({ name, dir }) => ({ name, dir }));
}
