/**
 * Phase 1: Jira Setup — creates the project backlog automatically.
 *
 * What this script does:
 *   1. Reads your Jira credentials from .env
 *   2. Creates 1 Epic: "AI-Driven Inventory Management System"
 *   3. Creates 7 User Stories under that Epic (Product, Stock, Supplier,
 *      Dashboard, Project Setup, Automation Testing, Containerization)
 *   4. Creates 2 simple Tasks under each Story ("Implement ..." / "Test ...")
 *
 * No npm install needed — uses Node's built-in fetch (Node 18+).
 *
 * Run with:  node scripts/create-jira-structure.js
 */

import { readFileSync, existsSync } from "fs";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(__dirname, "..", ".env");

// ---------- 1. Load .env manually (no dependency needed) ----------
function loadEnv(filePath) {
  if (!existsSync(filePath)) {
    console.error(
      `\n❌ Could not find .env file at: ${filePath}\n` +
        `   Copy .env.example to .env and fill in your real values first.\n`
    );
    process.exit(1);
  }
  const lines = readFileSync(filePath, "utf-8").split("\n");
  const env = {};
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const value = trimmed.slice(idx + 1).trim();
    env[key] = value;
  }
  return env;
}

const env = loadEnv(envPath);
const { JIRA_HOST, JIRA_EMAIL, JIRA_API_TOKEN, JIRA_PROJECT_KEY } = env;

const missing = ["JIRA_HOST", "JIRA_EMAIL", "JIRA_API_TOKEN", "JIRA_PROJECT_KEY"].filter(
  (k) => !env[k] || env[k].includes("your-") || env[k].includes("paste-")
);
if (missing.length) {
  console.error(
    `\n❌ Please fill in real values for: ${missing.join(", ")} in your .env file.\n`
  );
  process.exit(1);
}

const authHeader =
  "Basic " + Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN}`).toString("base64");

const apiBase = `${JIRA_HOST.replace(/\/$/, "")}/rest/api/3`;

// ---------- 2. Small helper to call Jira REST API ----------
async function jiraFetch(endpoint, options = {}) {
  const res = await fetch(`${apiBase}${endpoint}`, {
    ...options,
    headers: {
      Authorization: authHeader,
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(
      `Jira API error ${res.status} on ${endpoint}\n${text}\n` +
        `Tip: double check JIRA_HOST, JIRA_EMAIL, JIRA_API_TOKEN, and JIRA_PROJECT_KEY in .env`
    );
  }
  // Some endpoints (like DELETE) return no body
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

function toDescriptionDoc(text) {
  // Jira Cloud requires "Atlassian Document Format" for descriptions
  return {
    type: "doc",
    version: 1,
    content: [
      {
        type: "paragraph",
        content: [{ type: "text", text }],
      },
    ],
  };
}

async function createIssue({ type, summary, description, parentKey }) {
  const fields = {
    project: { key: JIRA_PROJECT_KEY },
    summary,
    issuetype: { name: type },
    description: toDescriptionDoc(description || summary),
  };
  if (parentKey) {
    fields.parent = { key: parentKey };
  }

  const result = await jiraFetch("/issue", {
    method: "POST",
    body: JSON.stringify({ fields }),
  });
  console.log(`  ✅ ${type} created: ${result.key}  —  ${summary}`);
  return result.key;
}

// ---------- 3. Define the Phase 1 backlog content ----------
const stories = [
  {
    summary: "Project Setup",
    description:
      "As a Project Manager, I want all project work tracked in Jira so that development and testing progress can be managed effectively.",
  },
  {
    summary: "Product Management",
    description:
      "As an Inventory Manager, I want to manage products (add, update, delete, view, search) so inventory records remain accurate.",
  },
  {
    summary: "Stock Management",
    description:
      "As an Inventory Manager, I want to manage stock movements (stock in, stock out, history) so inventory quantities stay accurate.",
  },
  {
    summary: "Supplier Management",
    description:
      "As an Inventory Manager, I want to manage suppliers (add, update, delete, view) so product sourcing information is maintained.",
  },
  {
    summary: "Dashboard",
    description:
      "As a business owner, I want a dashboard showing total products, total suppliers, low stock, and out-of-stock items.",
  },
  {
    summary: "Automation Testing",
    description:
      "As a QA Engineer, I want automated Playwright tests so critical business workflows can be validated automatically.",
  },
  {
    summary: "Containerization",
    description:
      "As a DevOps Engineer, I want the application containerized with Docker so deployment is simple and consistent.",
  },
];

// ---------- 4. Run it ----------
async function main() {
  console.log(`\n🚀 Setting up Jira project "${JIRA_PROJECT_KEY}" on ${JIRA_HOST}\n`);

  console.log("Step 1: Creating Epic...");
  const epicKey = await createIssue({
    type: "Epic",
    summary: "AI-Driven Inventory Management System",
    description:
      "Lightweight full-stack Inventory Management System — React + Vite frontend, Node/Express backend, SQLite database, Playwright + Allure testing, Docker deployment.",
  });

  console.log("\nStep 2: Creating User Stories under the Epic...");
  for (const story of stories) {
    const storyKey = await createIssue({
      type: "Story",
      summary: story.summary,
      description: story.description,
      parentKey: epicKey,
    });

    console.log(`   Adding tasks for "${story.summary}"...`);
    await createIssue({
      type: "Task",
      summary: `Implement: ${story.summary}`,
      description: `Build the functionality described in story ${storyKey} (${story.summary}).`,
      parentKey: epicKey,
    });
    await createIssue({
      type: "Task",
      summary: `Test: ${story.summary}`,
      description: `Write and run test cases for story ${storyKey} (${story.summary}).`,
      parentKey: epicKey,
    });
  }

  console.log(
    `\n🎉 Done! Open your Jira board to see the Epic, 7 Stories, and 14 Tasks.\n` +
      `   ${JIRA_HOST}/jira/software/projects/${JIRA_PROJECT_KEY}/boards\n`
  );
}

main().catch((err) => {
  console.error("\n❌ Something went wrong:\n", err.message);
  process.exit(1);
});
