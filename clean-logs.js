
const fs = require("fs");
const path = require("path");
const parser = require(
  require.resolve("@babel/parser", {
    paths: [path.join(__dirname, "Smart_order_manegment_frontend")],
  }),
);
const traverse = require(
  require.resolve("@babel/traverse", {
    paths: [path.join(__dirname, "Smart_order_manegment_frontend")],
  }),
).default;

const ROOT = __dirname;

const PROJECTS = [
  "Smart_order_manegment_backend",
  "Smart_order_manegment_frontend",
];

const EXTENSIONS = [".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs"];

const IGNORE_DIRS = [
  "node_modules",
  "dist",
  "build",
  ".git",
  "coverage",
];

const MARKER = "__CLEAN_LOGS_DISABLED_V1_";

function getFiles(directory) {
  let files = [];

  if (!fs.existsSync(directory)) return files;

  for (const entry of fs.readdirSync(directory, {
    withFileTypes: true,
  })) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      if (IGNORE_DIRS.includes(entry.name)) continue;
      files = files.concat(getFiles(fullPath));
    } else if (
      entry.isFile() &&
      EXTENSIONS.includes(path.extname(entry.name))
    ) {
      files.push(fullPath);
    }
  }

  return files;
}

function getProjectFiles() {
  let files = [];

  for (const project of PROJECTS) {
    const projectPath = path.join(ROOT, project);

    if (!fs.existsSync(projectPath)) {
      throw new Error(`Project folder not found: ${project}`);
    }

    files = files.concat(getFiles(projectPath));
  }

  return files;
}

function parseCode(filePath, source) {
  const extension = path.extname(filePath);

  const plugins = [
    "decorators-legacy",
    "classProperties",
    "topLevelAwait",
  ];

  if ([".jsx", ".tsx"].includes(extension)) {
    plugins.push("jsx");
  }

  if ([".ts", ".tsx"].includes(extension)) {
    plugins.push("typescript");
  }

  return parser.parse(source, {
    sourceType: "unambiguous",
    plugins,
  });
}

function isConsoleCall(node) {
  if (!node) return false;

  const callee = node.callee;

  if (
    !callee ||
    !["MemberExpression", "OptionalMemberExpression"].includes(
      callee.type,
    )
  ) {
    return false;
  }

  return (
    callee.object.type === "Identifier" &&
    callee.object.name === "console" &&
    (
      callee.property.type === "Identifier" ||
      callee.property.type === "StringLiteral"
    )
  );
}

function findConsoleCalls(filePath, source) {
  const ast = parseCode(filePath, source);
  const ranges = [];

  function collect(path) {
    const node = path.node;

    if (!isConsoleCall(node)) return;

    ranges.push({
      start: node.start,
      end: node.end,
    });
  }

  traverse(ast, {
    CallExpression: collect,
    OptionalCallExpression: collect,
  });

  // Outer calls first, so nested calls are not replaced twice.
  ranges.sort(
    (a, b) => a.start - b.start || b.end - a.end,
  );

  const filtered = [];
  let lastEnd = -1;

  for (const range of ranges) {
    if (range.start < lastEnd) continue;

    filtered.push(range);
    lastEnd = range.end;
  }

  return filtered;
}

function disableLogs(source, ranges) {
  let updated = source;

  // Replace from the end to preserve source positions.
  for (const range of [...ranges].reverse()) {
    const original = updated.slice(
      range.start,
      range.end,
    );

    const encoded = Buffer.from(
      original,
      "utf8",
    ).toString("base64");

    const replacement =
      `void 0 /*${MARKER}${encoded}__*/`;

    updated =
      updated.slice(0, range.start) +
      replacement +
      updated.slice(range.end);
  }

  return updated;
}

function restoreLogs(source) {
  const regex = new RegExp(
    `void 0 /\\*${MARKER}([A-Za-z0-9+/=]+)__\\*/`,
    "g",
  );

  let count = 0;

  const updated = source.replace(regex, (match, encoded) => {
    try {
      const original = Buffer.from(
        encoded,
        "base64",
      ).toString("utf8");

      if (!original) return match;

      count++;
      return original;
    } catch {
      return match;
    }
  });

  return { updated, count };
}

function countDisabled(source) {
  const regex = new RegExp(
    `void 0 /\\*${MARKER}[A-Za-z0-9+/=]+__\\*/`,
    "g",
  );

  return (source.match(regex) || []).length;
}

function turnOff() {
  const files = getProjectFiles();
  const changes = [];

  // Parse every file before changing any file.
  for (const filePath of files) {
    const source = fs.readFileSync(filePath, "utf8");

    try {
      const ranges = findConsoleCalls(filePath, source);

      if (ranges.length === 0) continue;

      changes.push({
        filePath,
        updated: disableLogs(source, ranges),
        count: ranges.length,
      });
    } catch (error) {
      throw new Error(
        `Cannot parse ${path.relative(ROOT, filePath)}: ${error.message}`,
      );
    }
  }

  if (changes.length === 0) {
    console.log("No active console method calls found.");
    return;
  }

  for (const item of changes) {
    fs.writeFileSync(item.filePath, item.updated);
  }

  console.log("All console method calls disabled successfully!");
  console.log("Files changed:", changes.length);
  console.log(
    "Calls disabled:",
    changes.reduce((sum, item) => sum + item.count, 0),
  );
}

function turnOn() {
  const files = getProjectFiles();
  const changes = [];

  for (const filePath of files) {
    const source = fs.readFileSync(filePath, "utf8");

    const result = restoreLogs(source);

    if (result.count > 0) {
      changes.push({
        filePath,
        updated: result.updated,
        count: result.count,
      });
    }
  }

  if (changes.length === 0) {
    console.log("No disabled console calls found.");
    return;
  }

  for (const item of changes) {
    fs.writeFileSync(item.filePath, item.updated);
  }

  console.log("Console calls restored successfully!");
  console.log("Files changed:", changes.length);
  console.log(
    "Calls restored:",
    changes.reduce((sum, item) => sum + item.count, 0),
  );
}

function checkStatus() {
  const files = getProjectFiles();

  let active = 0;
  let disabled = 0;

  for (const filePath of files) {
    const source = fs.readFileSync(filePath, "utf8");

    try {
      active += findConsoleCalls(filePath, source).length;
      disabled += countDisabled(source);
    } catch (error) {
      throw new Error(
        `Cannot parse ${path.relative(ROOT, filePath)}: ${error.message}`,
      );
    }
  }

  console.log("--------------------------------");
  console.log("Console Logs Status");
  console.log("--------------------------------");
  console.log("Active calls:", active);
  console.log("Disabled calls:", disabled);

  if (active === 0 && disabled > 0) {
    console.log("Status: OFF 🔴");
  } else if (active > 0 && disabled === 0) {
    console.log("Status: ON 🟢");
  } else if (active > 0 && disabled > 0) {
    console.log("Status: PARTIAL ⚠️");
  } else {
    console.log("Status: NO CONSOLE CALLS");
  }

  console.log("--------------------------------");
}

const command = process.argv[2];

try {
  if (command === "off") {
    turnOff();
  } else if (command === "on") {
    turnOn();
  } else if (command === "status") {
    checkStatus();
  } else {
    console.log("Usage:");
    console.log("node clean-logs.js off");
    console.log("node clean-logs.js on");
    console.log("node clean-logs.js status");
  }
} catch (error) {
  console.error("ERROR:", error.message);
  process.exitCode = 1;
}
