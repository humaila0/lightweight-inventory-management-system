const { execSync } = require("child_process");
const path = require("path");
const fs = require("fs");

const testsDir = path.join(__dirname, "..");
const resultsDir = path.join(testsDir, "allure-results");

function run(cmd) {
  execSync(cmd, { cwd: testsDir, stdio: "inherit", shell: true });
}

if (!fs.existsSync(resultsDir)) {
  console.log("No allure-results found. Run npm test first.");
  process.exit(1);
}

try {
  run("npx allure generate allure-results -o allure-report --clean");
  console.log("Allure report: tests/allure-report/index.html");
} catch {
  console.log("\nAllure HTML report needs Java JDK 17+ installed.");
  console.log("Raw Allure results are in tests/allure-results/ (pass/fail, screenshots).");
  console.log("After installing Java, run: npx allure generate allure-results -o allure-report --clean");
  process.exit(0);
}
