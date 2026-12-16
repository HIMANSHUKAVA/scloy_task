
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

// Project folders
const ROOT = __dirname;

const PROJECTS = [
  "Smart_order_manegment_backend",
  "Smart_order_manegment_frontend",
];

// Backup repository ke bahar banega
const BACKUP_DIR = path.join(
  path.dirname(ROOT),
  `${path.basename(ROOT)}-console-logs-backup`
);

const MANIFEST_PATH = path.join(BACKUP_DIR, "manifest.json");

const EXTENSIONS = [".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs"];

const IGNORE_DIRS = [
  "node_modules",
  "dist",
  "build",
  ".git",
  "coverage",
];

// Babel packages frontend ke node_modules se load honge
const frontendPath = path.join(
  ROOT,
  "Smart_order_manegment_frontend"
);

const parser = require(
  require.resolve("@babel/parser", { paths: [frontendPath] })
);

const traverse = require(
  require.resolve("@babel/traverse", { paths: [frontendPath] })
).default;

function hash(content) {
  return crypto
    .createHash("sha256")
    .update(content)
    .digest("hex");
}

function getFiles(directory) {
  let files = [];

  if (!fs.existsSync(directory)) return files;

  const entries = fs.readdirSync(directory, {
    withFileTypes: true,
  });

  for (const entry of entries) {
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

function findConsoleLogs(filePath, source) {
  const extension = path.extname(filePath);

  const plugins = [
    "decorators-legacy",
    "classProperties",
    "topLevelAwait",
  ];

  if ([".tsx", ".jsx"].includes(extension)) {
    plugins.push("jsx");
  }

  if ([".ts", ".tsx"].includes(extension)) {
    plugins.push("typescript");
  }

  const ast = parser.parse(source, {
    sourceType: "unambiguous",
    plugins,
  });

  const ranges = [];

  traverse(ast, {
    CallExpression(callPath) {
      const callee = callPath.node.callee;

      const isConsoleLog =
        callee.type === "MemberExpression" &&
        callee.computed === false &&
        callee.object.type === "Identifier" &&
        callee.object.name === "console" &&
        callee.property.type === "Identifier" &&
        callee.property.name === "log";

      if (!isConsoleLog) return;

      // Only standalone console.log statements
      const parent = callPath.parentPath;

      if (
        parent.isExpressionStatement() &&
        parent.node.expression === callPath.node
      ) {
        ranges.push({
          start: parent.node.start,
          end: parent.node.end,
        });
      }
    },
  });

  return ranges;
}

function commentLogs(source, ranges) {
  let updated = source;

  // Reverse order so earlier source positions remain unchanged
  ranges.sort((a, b) => b.start - a.start);

  for (const range of ranges) {
    const originalStatement = updated.slice(
      range.start,
      range.end
    );

    const commentedStatement = originalStatement
      .split(/\r\n|\n|\r/)
      .map((line) => `// ${line}`)
      .join("\n");

    updated =
      updated.slice(0, range.start) +
      commentedStatement +
      updated.slice(range.end);
  }

  return updated;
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

function turnOff() {
  if (fs.existsSync(BACKUP_DIR)) {
    console.log("Backup already exists. Restore it first using: node clean-logs.js on");
    return;
  }

  const files = getProjectFiles();
  const changes = [];

  // Parse all files before modifying anything
  for (const filePath of files) {
    const original = fs.readFileSync(filePath, "utf8");

    let ranges;

    try {
      ranges = findConsoleLogs(filePath, original);
    } catch (error) {
      throw new Error(
        `Cannot parse ${path.relative(ROOT, filePath)}: ${error.message}`
      );
    }

    if (ranges.length === 0) continue;

    const updated = commentLogs(original, ranges);

    changes.push({
      filePath,
      original,
      updated,
      relativePath: path.relative(ROOT, filePath),
      mode: fs.statSync(filePath).mode,
    });
  }

  if (changes.length === 0) {
    console.log("No active console.log statements found.");
    return;
  }

  fs.mkdirSync(BACKUP_DIR, { recursive: true });

  const manifest = [];

  try {
    // First save all original files
    for (const item of changes) {
      const backupPath = path.join(
        BACKUP_DIR,
        item.relativePath
      );

      fs.mkdirSync(path.dirname(backupPath), {
        recursive: true,
      });

      fs.writeFileSync(backupPath, item.original, {
        mode: item.mode,
      });

      manifest.push({
        relativePath: item.relativePath,
        updatedHash: hash(item.updated),
        mode: item.mode,
      });
    }

    // Save manifest
    fs.writeFileSync(
      MANIFEST_PATH,
      JSON.stringify(manifest, null, 2)
    );

    // Now comment logs
    for (const item of changes) {
      fs.writeFileSync(item.filePath, item.updated);
    }

    console.log("Successfully commented console.log statements!");
    console.log("Files changed:", changes.length);
    console.log("Backup:", BACKUP_DIR);
  } catch (error) {
    // Roll back if something fails
    for (const item of changes) {
      fs.writeFileSync(item.filePath, item.original);
    }

    fs.rmSync(BACKUP_DIR, {
      recursive: true,
      force: true,
    });

    throw error;
  }
}

function turnOn() {
  if (!fs.existsSync(MANIFEST_PATH)) {
    console.log("Backup not found. Nothing to restore.");
    return;
  }

  const manifest = JSON.parse(
    fs.readFileSync(MANIFEST_PATH, "utf8")
  );

  // Verify every file before restoring any file
  for (const item of manifest) {
    const filePath = path.join(ROOT, item.relativePath);
    const backupPath = path.join(
      BACKUP_DIR,
      item.relativePath
    );

    if (!fs.existsSync(filePath) || !fs.existsSync(backupPath)) {
      throw new Error(`File or backup missing: ${item.relativePath}`);
    }

    const current = fs.readFileSync(filePath, "utf8");

    if (hash(current) !== item.updatedHash) {
      throw new Error(
        `File changed after commenting: ${item.relativePath}\n` +
        "Restore cancelled to protect your changes."
      );
    }
  }

  // Restore original files
  for (const item of manifest) {
    const filePath = path.join(ROOT, item.relativePath);
    const backupPath = path.join(
      BACKUP_DIR,
      item.relativePath
    );

    fs.copyFileSync(backupPath, filePath);
    fs.chmodSync(filePath, item.mode);
  }

  fs.rmSync(BACKUP_DIR, {
    recursive: true,
    force: true,
  });

  console.log("Successfully restored original console.log statements!");
  console.log("Restored files:", manifest.length);
}

const command = process.argv[2];

try {
  if (command === "off") {
    turnOff();
  } else if (command === "on") {
    turnOn();
  } else {
    console.log("Usage:");
    console.log("node clean-logs.js off");
    console.log("node clean-logs.js on");
  }
} catch (error) {
  console.error("Error:", error.message);
  process.exitCode = 1;
}
