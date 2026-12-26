
import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";

import { User } from "../models/User.js";
import { protect } from "../middleware/protect.js";

const TEST_SECRET = "noted-protect-test-secret";
const USER_ID = "65b123456789012345678901";

async function withAuthContext(findById, callback) {
  const originalFindById = User.findById;
  const originalSecret = process.env.JWT_SECRET;

  User.findById = findById;
  process.env.JWT_SECRET = TEST_SECRET;

  try {
    await callback();
  } finally {
    User.findById = originalFindById;

    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  }
}

async function runProtect(authorization) {
  const req = {
    headers:
      authorization === undefined
        ? {}
        : { authorization },
  };

  let nextCalls = 0;
  let nextError;

  await protect(req, {}, (error) => {
    nextCalls += 1;
    nextError = error;
  });

  return {
    req,
    nextCalls,
    nextError,
  };
}

test("rejects requests without a Bearer token", async () => {
  await withAuthContext(
    () => {
      throw new Error("Database lookup should not happen");
    },
    async () => {
      const result = await runProtect();

      assert.equal(result.nextCalls, 1);
      assert.equal(result.nextError.status, 401);
    }
  );
});

test("rejects malformed authorization headers", async () => {
  await withAuthContext(
    () => {
      throw new Error("Database lookup should not happen");
    },
    async () => {
      const result = await runProtect("Basic invalid-token");

      assert.equal(result.nextCalls, 1);
      assert.equal(result.nextError.status, 401);
    }
  );
});

test("rejects invalid and expired JWTs", async () => {
  await withAuthContext(
    () => {
      throw new Error("Database lookup should not happen");
    },
    async () => {
      const invalidResult = await runProtect(
        "Bearer this-is-not-a-valid-token"
      );

      assert.equal(invalidResult.nextError.status, 401);

      const expiredToken = jwt.sign(
        {
          id: USER_ID,
          exp: Math.floor(Date.now() / 1000) - 60,
        },
        TEST_SECRET
      );

      const expiredResult = await runProtect(
        `Bearer ${expiredToken}`
      );

      assert.equal(expiredResult.nextError.status, 401);
    }
  );
});

test("rejects a valid token when its user no longer exists", async () => {
  await withAuthContext(
    () => ({
      select: async () => null,
    }),
    async () => {
      const token = jwt.sign(
        { id: USER_ID },
        TEST_SECRET,
        { expiresIn: "1h" }
      );

      const result = await runProtect(`Bearer ${token}`);

      assert.equal(result.nextCalls, 1);
      assert.equal(result.nextError.status, 401);
      assert.equal(
        result.nextError.message,
        "Not authorized, user no longer exists"
      );
    }
  );
});

test("forwards database failures to the central error handler", async () => {
  const databaseError = new Error("MongoDB unavailable");

  await withAuthContext(
    () => ({
      select: async () => {
        throw databaseError;
      },
    }),
    async () => {
      const token = jwt.sign(
        { id: USER_ID },
        TEST_SECRET,
        { expiresIn: "1h" }
      );

      const result = await runProtect(`Bearer ${token}`);

      assert.equal(result.nextCalls, 1);
      assert.equal(result.nextError, databaseError);
      assert.equal(result.nextError.status, undefined);
    }
  );
});

test("allows a valid token and attaches the user to the request", async () => {
  const account = {
    _id: USER_ID,
    fullName: "Test Student",
    email: "student@example.test",
  };

  let receivedId;
  let receivedSelection;

  await withAuthContext(
    (id) => {
      receivedId = id;

      return {
        select: async (fields) => {
          receivedSelection = fields;
          return account;
        },
      };
    },
    async () => {
      const token = jwt.sign(
        { id: USER_ID },
        TEST_SECRET,
        { expiresIn: "1h" }
      );

      const result = await runProtect(`Bearer ${token}`);

      assert.equal(result.nextCalls, 1);
      assert.equal(result.nextError, undefined);
      assert.equal(result.req.user, account);
      assert.equal(receivedId, USER_ID);
      assert.equal(receivedSelection, "-password");
    }
  );
});
