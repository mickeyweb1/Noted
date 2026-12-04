#!/usr/bin/env python3
"""Apply the agreed Noted AI fixes to a local checkout. Run from repo root."""
from __future__ import annotations
import json
import shutil
from datetime import datetime
from pathlib import Path

ROOT = Path.cwd()
NODE_RANGE = ">=22.12.0 <25"
BACKUP_DIR = ROOT / f".noted-fix-backup-{datetime.now().strftime('%Y%m%d-%H%M%S')}"

PROTECT_JS = r'''import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import dotenv from "dotenv";

dotenv.config();

const unauthorizedError = (message = "Not authorized, token failed or expired") => {
  const error = new Error(message);
  error.status = 401;
  return error;
};

// Keep JWT validation separate from database lookup. A temporary database
// outage must not be mistaken for an invalid or expired login session.
export const protect = async (req, res, next) => {
  const authorizationHeader = Object.entries(req.headers).find(
    ([name]) => name.toLowerCase() === "authorization",
  )?.[1];

  const tokenMatch = String(authorizationHeader || "")
    .trim()
    .match(/^Bearer\s+(\S+)$/i);
  const token = tokenMatch?.[1];

  if (!token) {
    return next(unauthorizedError("Not authorized, no token provided"));
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    const error = new Error("JWT_SECRET is not configured.");
    error.status = 500;
    return next(error);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, secret);
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return next(unauthorizedError());
    }
    return next(error);
  }

  if (
    !decoded ||
    typeof decoded !== "object" ||
    typeof decoded.id !== "string" ||
    !decoded.id.trim()
  ) {
    return next(unauthorizedError());
  }

  try {
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return next(unauthorizedError("Not authorized, user no longer exists"));
    }

    req.user = user;
    return next();
  } catch (error) {
    // The central error handler should return a server error (normally 500).
    // The client clears sessions on 401, so database failures must not become 401.
    return next(error);
  }
};
'''

PROTECT_TEST = r'''import test, { after } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { protect } from "../middleware/protect.js";

const TEST_SECRET = "protect-middleware-test-secret";
const TEST_USER_ID = "65b123456789012345678901";
const originalJwtSecret = process.env.JWT_SECRET;
const originalFindById = User.findById;

process.env.JWT_SECRET = TEST_SECRET;

after(() => {
  User.findById = originalFindById;
  if (originalJwtSecret === undefined) delete process.env.JWT_SECRET;
  else process.env.JWT_SECRET = originalJwt_SECRET;
});

const makeToken = () => jwt.sign({ id: TEST_USER_ID }, TEST_SECRET);
const makeRequest = (token) => ({
  headers: token ? { authorization: `Bearer ${token}` } : {},
});

const runProtect = async (token) => {
  const req = makeRequest(token);
  let nextCalled = false;
  let nextError;
  await protect(req, {}, (error) => {
    nextCalled = true;
    nextError = error;
  });
  return { req, nextCalled, nextError };
};

test("protect rejects a request without a bearer token", async () => {
  const result = await runProtect(null);
  assert.equal(result.nextCalled, true);
  assert.equal(result.nextError.status, 401);
  assert.equal(result.nextError.message, "Not authorized, no token provided");
});

test("protect rejects an invalid JWT without querying the database", async () => {
  let databaseWasQueried = false;
  User.findById = () => {
    databaseWasQueried = true;
    throw new Error("The database should not be queried for an invalid token");
  };

  const result = await runProtect("not-a-valid-jwt");
  assert.equal(result.nextCalled, true);
  assert.equal(result.nextError.status, 401);
  assert.equal(databaseWasQueried, false);
});

test("protect forwards database errors instead of converting them to 401", async () => {
  const databaseError = new Error("MongoNetworkError: database unavailable");
  databaseError.name = "MongoNetworkError";
  User.findById = () => ({ select: async () => { throw databaseError; } });

  const result = await runProtect(makeToken());
  assert.equal(result.nextCalled, true);
  assert.equal(result.nextError, databaseError);
  assert.notEqual(result.nextError.status, 401);
});

test("protect returns 401 when a valid token belongs to a deleted user", async () => {
  User.findById = () => ({ select: async () => null });

  const result = await runProtect(makeToken());
  assert.equal(result.nextCalled, true);
  assert.equal(result.nextError.status, 401);
});

test("protect attaches the user and continues for a valid session", async () => {
  const user = { _id: TEST_USER_ID, fullName: "Test User" };
  User.findById = (id) => ({
    select: async (fields) => {
      assert.equal(id, TEST_USER_ID);
      assert.equal(fields, "-password");
      return user;
    },
  });

  const result = await runProtect(makeToken());
  assert.equal(result.nextCalled, true);
  assert.equal(result.nextError, undefined);
  assert.equal(result.req.user, user);
});
'''

AUDIT_STEP = '''      - name: Report dependency vulnerabilities (@DIR@)
        continue-on-error: true
        working-directory: @DIR@
        run: |
          npm audit --json > npm-audit.json || true
          node <<'NODE'
          const fs = require("node:fs");
          let report;
          try {
            report = JSON.parse(fs.readFileSync("npm-audit.json", "utf8"));
          } catch (error) {
            console.log(`[npm audit] Could not read report: ${error.message}`);
            process.exit(0);
          }
          console.log(`[npm audit] Totals: ${JSON.stringify(report.metadata?.vulnerabilities ?? {})}`);
          for (const [name, item] of Object.entries(report.vulnerabilities ?? {})) {
            let fix = "not specified";
            if (item.fixAvailable === true) fix = "compatible fix available";
            else if (item.fixAvailable === false) fix = "no compatible automatic fix";
            else if (item.fixAvailable && typeof item.fixAvailable === "object") {
              fix = `${item.fixAvailable.name || name}@${item.fixAvailable.version}`;
            }
            console.log(`[npm audit] ${name} | ${item.severity} | direct=${item.isDirect} | range=${item.range} | fix=${fix}`);
          }
          NODE
'''

FILES = [
    "server/middleware/protect.js",
    "client/src/components/layouts/AdminBottomNav.jsx",
    "server/package.json",
    "server/package-lock.json",
    "client/package.json",
    "client/package-lock.json",
    ".github/workflows/ci.yml",
]


def read(relative: str) -> str:
    path = ROOT / relative
    if not path.is_file():
        raise FileNotFoundError(f"Required file not found: {relative}")
    return path.read_text(encoding="utf-8")


def set_engine(source: str, lockfile: bool = False) -> str:
    data = json.loads(source)
    if lockfile:
        root_package = data.get("packages", {}).get("")
        if not isinstance(root_package, dict):
            raise ValueError("Lockfile root package entry is missing")
        root_package.setdefault("engines", {})["node"] = NODE_RANGE
    else:
        data.setdefault("engines", {})["node"] = NODE_RANGE
    return json.dumps(data, indent=2, ensure_ascii=False) + "\n"


def patch_bottom_nav(source: str) -> str:
    replacements = [
        (
            '  Trophy,\n} from "lucide-react";',
            '  Trophy,\n  Zap,\n} from "lucide-react";',
            "icon import",
        ),
        (
            '  const isQuizActive =\n    pathname.startsWith("/admin/game-show-creator");\n\n  const isMoreActive =\n    !isOverviewActive && !isTestActive && !isQuizActive;',
            '  const isQuizActive =\n    pathname.startsWith("/admin/game-show-creator");\n\n  const isKahootActive =\n    pathname.startsWith("/admin/kahoot");\n\n  const isMoreActive =\n    !isOverviewActive && !isTestActive && !isQuizActive && !isKahootActive;',
            "active navigation block",
        ),
        (
            '    {\n      to: "/admin/quizzes",\n      label: "Test",\n      icon: ClipboardList,\n      active: isTestActive,\n    },\n    {\n      to: "/admin/game-show-creator",',
            '    {\n      to: "/admin/quizzes",\n      label: "Test",\n      icon: ClipboardList,\n      active: isTestActive,\n    },\n    {\n      to: "/admin/kahoot",\n      label: "Kahoot",\n      icon: Zap,\n      active: isKahootActive,\n    },\n    {\n      to: "/admin/game-show-creator",',
            "main navigation tabs",
        ),
        (
            'className="grid grid-cols-4 gap-1"',
            'className="grid grid-cols-5 gap-1"',
            "bottom navigation grid",
        ),
    ]
    for old, new, label in replacements:
        if source.count(old) != 1:
            raise ValueError(f"AdminBottomNav.jsx: expected {label} snippet exactly once")
        source = source.replace(old, new, 1)
    return source


def main() -> None:
    originals = {relative: read(relative) for relative in FILES}

    test_path = ROOT / "server/tests/protect.test.js"
    if test_path.exists():
        raise FileExistsError("server/tests/protect.test.js already exists; refusing to overwrite it")

    matrix = "node-version: ['20.19.0', '22.12.0']"
    workflow = originals[".github/workflows/ci.yml"]
    if workflow.count(matrix) != 2:
        raise ValueError("ci.yml: expected the server and client Node 20/22 matrices exactly once")

    # Prepare all edits before writing any file.
    changes = {
        "server/middleware/protect.js": PROTECT_JS,
        "client/src/components/layouts/AdminBottomNav.jsx": patch_bottom_nav(
            originals["client/src/components/layouts/AdminBottomNav.jsx"]
        ),
        "server/package.json": set_engine(originals["server/package.json"]),
        "server/package-lock.json": set_engine(originals["server/package-lock.json"], lockfile=True),
        "client/package.json": set_engine(originals["client/package.json"]),
        "client/package-lock.json": set_engine(originals["client/package-lock.json"], lockfile=True),
    }

    workflow = workflow.replace(matrix, "node-version: ['22.12.0', '24.22.1']")
    for directory in ("server", "client"):
        needle = f"      - run: npm ci\n        working-directory: {directory}\n"
        if workflow.count(needle) != 1:
            raise ValueError(f"ci.yml: expected npm ci step for {directory} exactly once")
        workflow = workflow.replace(
            needle,
            needle + AUDIT_STEP.replace("@DIR@", directory),
            1,
        )
    changes[".github/workflows/ci.yml"] = workflow

    BACKUP_DIR.mkdir(parents=True, exist_ok=False)
    for relative in FILES:
        destination = BACKUP_DIR / relative
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(ROOT / relative, destination)

    for relative, content in changes.items():
        (ROOT / relative).write_text(content, encoding="utf-8", newline="\n")

    test_path.parent.mkdir(parents=True, exist_ok=True)
    test_path.write_text(PROTECT_TEST, encoding="utf-8", newline="\n")

    print("Noted AI fixes applied.")
    print(f"Backups saved to: {BACKUP_DIR.relative_to(ROOT)}")
    print("Updated:")
    for relative in FILES:
        print(f"  - {relative}")
    print("Created:")
    print("  - server/tests/protect.test.js")
    print("Preserved:")
    print("  - client/vercel.json (deployment toggle untouched)")
    print("  - AdminSideBar.jsx and Student Management navigation")
    print("  - No Student Management items added to mobile navigation")


if __name__ == "__main__":
    main()
