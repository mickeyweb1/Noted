import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

import { User } from '../models/User.js';
import {
  forgotPassword,
  resetPassword,
} from '../controllers/authController.js';
import bcrypt from 'bcryptjs';

const makeResponse = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
});

test('forgot password returns a generic response for unknown accounts', async () => {
  const originalFindOne = User.findOne;
  let queriedEmail;

  User.findOne = async ({ email }) => {
    queriedEmail = email;
    return null;
  };

  try {
    const response = makeResponse();

    await forgotPassword(
      { body: { email: '  STUDENT@EXAMPLE.TEST ' } },
      response,
      (error) => { throw error; }
    );

    assert.equal(queriedEmail, 'student@example.test');
    assert.equal(response.statusCode, 200);
    assert.equal(response.body.success, true);
  } finally {
    User.findOne = originalFindOne;
  }
});

test('forgot password rejects a missing email', async () => {
  const response = makeResponse();

  await forgotPassword(
    { body: {} },
    response,
    (error) => { throw error; }
  );

  assert.equal(response.statusCode, 400);
  assert.equal(response.body.success, false);
});

test('reset password rejects passwords shorter than eight characters', async () => {
  const originalFindOne = User.findOne;
  let databaseCalled = false;

  User.findOne = () => {
    databaseCalled = true;
    throw new Error('Database should not be queried');
  };

  try {
    const response = makeResponse();

    await resetPassword(
      {
        params: { token: 'test-token' },
        body: { password: 'short' },
      },
      response,
      (error) => { throw error; }
    );

    assert.equal(response.statusCode, 400);
    assert.equal(databaseCalled, false);
  } finally {
    User.findOne = originalFindOne;
  }
});

test('reset password rejects invalid or expired tokens', async () => {
  const originalFindOneAndUpdate = User.findOneAndUpdate;

  let receivedQuery;

  User.findOneAndUpdate = async (query) => {
    receivedQuery = query;
    return null;
  };

  try {
    const token = 'invalid-test-token';
    const response = makeResponse();

    await resetPassword(
      {
        params: { token },
        body: { password: 'new-secure-password' },
      },
      response,
      (error) => { throw error; }
    );

    const expectedHash = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    assert.equal(receivedQuery.passwordResetToken, expectedHash);
    assert.ok(receivedQuery.passwordResetExpires.$gt instanceof Date);

    assert.equal(response.statusCode, 400);

  } finally {
    User.findOneAndUpdate = originalFindOneAndUpdate;
  }
});

test('reset password consumes the token and prevents reuse', async () => {
  const originalFindOneAndUpdate = User.findOneAndUpdate;

  const token = 'single-use-test-token';

  const storedToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');

  let activeToken = storedToken;
  let activeExpiry = new Date(Date.now() + 60000);
  let storedPassword;
  
  User.findOneAndUpdate = async (query, update) => {
    const tokenMatches = activeToken === query.passwordResetToken;
    const expiryMatches = activeExpiry > query.passwordResetExpires.$gt;

    if (!tokenMatches || !expiryMatches) {
      return null;
    }

    storedPassword = update.$set.password;

    activeToken = undefined;
    activeExpiry = null;

    return { _id: 'test-user-id' };
  };

  try {
    const firstResponse = makeResponse();

    await resetPassword(
      {
        params: { token },
        body: { password: 'new-secure-password' },
      },
      firstResponse,
      (error) => { throw error; }
    );

    assert.equal(firstResponse.statusCode, 200);
    assert.equal(activeToken, undefined);

    assert.equal(
      await bcrypt.compare('new-secure-password', storedPassword),
      true
    );

    const secondResponse = makeResponse();

    await resetPassword(
      {
        params: { token },
        body: { password: 'another-secure-password' },
      },
      secondResponse,
      (error) => { throw error; }
    );

    assert.equal(secondResponse.statusCode, 400);

  } finally {
    User.findOneAndUpdate = originalFindOneAndUpdate;
  }
});