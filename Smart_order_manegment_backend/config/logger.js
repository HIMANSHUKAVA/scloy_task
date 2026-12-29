import winston from "winston";
import Transport from "winston-transport";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const _filename = fileURLToPath(import.meta.url);
const _dirname = path.dirname(_filename);

const backendRoot = path.resolve(_dirname, "..");
const logsFolder = path.join(backendRoot, "logs");
const stateFile = path.join(logsFolder, ".rotation.json");

try {
  fs.mkdirSync(logsFolder, { recursive: true });
} catch (error) {
  console.log(error.message);
}

const getdate = () => {
  const date = new Date();

  const year = date.getFullYear();

  const month = String(date.getMonth() + 1).padStart(2, "0");

  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

let rotationState = {
  date: getdate(),
  index: 1,
};

try {
  if (fs.existsSync(stateFile)) {
    const savedState = JSON.parse(fs.readFileSync(stateFile, "utf8"));

    if (
      typeof savedState.date === "string" &&
      Number.isInteger(savedState.index) &&
      savedState.index > 0
    ) {
      rotationState = savedState;
    }
  } else {
    fs.writeFileSync(stateFile, JSON.stringify(rotationState, null, 2));
  }
} catch {
  // Continue with default rotation state
}

const getcurrentIndex = () => {
  const today = getdate();

  if (today > rotationState.date) {
    const previous = new Date(`${rotationState.date}T00:00:00`);
    const current = new Date(`${today}T00:00:00`);

    const daysPassed = Math.max(1, Math.floor((current - previous) / 86400000));

    rotationState.index += daysPassed;
    rotationState.date = today;

    try {
      fs.writeFileSync(stateFile, JSON.stringify(rotationState, null, 2));
    } catch {
      // Ignore state saving error
    }
  }

  return rotationState.index;
};

class NumberedDailyTransport extends Transport {
  constructor(type) {
    super();
    this.type = type;
  }

  log(info, callback) {
    setImmediate(() => this.emit("logged", info));

    const err = info.level === "error";

    if (this.type === "app" && err) {
      callback();
      return;
    }

    if (this.type === "error" && !err) {
      callback();
      return;
    }

    try {
      const index = getcurrentIndex();

      const filename = `${this.type}.${index}.log`;

      const filepath = path.join(logsFolder, filename);

      const line = `${JSON.stringify(info)}\n`;

      fs.appendFile(filepath, line, (error) => {
        if (error) {
          // Logging error should not stop application
        }

        callback();
      });
    } catch {
      callback();
    }
  }
}

const logger = winston.createLogger({
  level: "info",

  format: winston.format.combine(
    winston.format.timestamp({
      format: "YYYY-MM-DD HH:mm:ss",
    }),
    winston.format.errors({ stack: true }),
    winston.format.json(),
  ),

  transports: [
    new NumberedDailyTransport("app"),
    new NumberedDailyTransport("error"),
  ],
  exitOnError: false,
});

export default logger;
