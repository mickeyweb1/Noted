import test from 'node:test';
import assert from 'node:assert/strict';

import { KahootAttempt } from '../models/KahootAttempt.js';

import {
  loadOrCreateKahootAttempt,
} from '../utils/kahootAttempt.js';

const quizId = '65b123456789012345678901';

const makeQuiz = (overrides = {}) => ({
  _id: quizId,
  autoStart: false,
  kahootIsOpen: false,
  kahootClosedAt: null,
  ...overrides,
});

async function withModelMocks(findOne, create, callback) {
  const originalFindOne = KahootAttempt.findOne;
  const originalCreate = KahootAttempt.create;

  KahootAttempt.findOne = findOne;
  KahootAttempt.create = create;

  try {
    await callback();
  } finally {
    KahootAttempt.findOne = originalFindOne;
    KahootAttempt.create = originalCreate;
  }
}

test('student reconnects using the same player key', async () => {
  const existingAttempt = {
    playerKey: 'student-key-123',
    status: 'in_progress',
  };

  await withModelMocks(
    async () => existingAttempt,
    async () => {
      throw new Error('Should not create another attempt');
    },
    async () => {
      const attempt = await loadOrCreateKahootAttempt({
        quiz: makeQuiz(),
        code: 'K-ABC12345',
        playerKey: 'student-key-123',
        studentName: 'Student',
      });

      assert.equal(attempt, existingAttempt);
    }
  );
});

test('another player cannot take an already assigned code', async () => {
  await withModelMocks(
    async () => ({
      playerKey: 'original-player',
    }),
    async () => {
      throw new Error('Should not create an attempt');
    },
    async () => {
      await assert.rejects(
        () => loadOrCreateKahootAttempt({
          quiz: makeQuiz(),
          code: 'K-ABC12345',
          playerKey: 'different-player',
          studentName: 'Student',
        }),
        (error) => error.code === 'CODE_USED'
      );
    }
  );
});

test('closed quizzes reject new attempts', async () => {
  let createCalled = false;

  await withModelMocks(
    async () => null,
    async () => {
      createCalled = true;
    },
    async () => {
      await assert.rejects(
        () => loadOrCreateKahootAttempt({
          quiz: makeQuiz({
            kahootClosedAt: new Date(),
          }),
          code: 'K-ABC12345',
          playerKey: 'student-key',
          studentName: 'Student',
        }),
        (error) => error.code === 'CLOSED'
      );

      assert.equal(createCalled, false);
    }
  );
});

test('new attempts wait for the teacher when auto-start is disabled', async () => {
  let createdData;

  await withModelMocks(
    async () => null,
    async (data) => {
      createdData = data;
      return data;
    },
    async () => {
      await loadOrCreateKahootAttempt({
        quiz: makeQuiz(),
        code: 'K-ABC12345',
        playerKey: 'student-key',
        studentName: 'Student',
      });

      assert.equal(createdData.status, 'waiting');
      assert.equal(createdData.startedAt, null);
      assert.equal(createdData.questionEndsAt, null);
    }
  );
});

test('new attempts start immediately when auto-start is enabled', async () => {
  let createdData;

  await withModelMocks(
    async () => null,
    async (data) => {
      createdData = data;
      return data;
    },
    async () => {
      await loadOrCreateKahootAttempt({
        quiz: makeQuiz({ autoStart: true }),
        code: 'K-ABC12345',
        playerKey: 'student-key',
        studentName: 'Student',
      });

      assert.equal(createdData.status, 'in_progress');
      assert.ok(createdData.startedAt instanceof Date);
      assert.ok(createdData.questionEndsAt instanceof Date);
    }
  );
});

test('duplicate creation race resumes the winning attempt', async () => {
  const existingAttempt = {
    playerKey: 'student-key',
    status: 'in_progress',
  };

  let findCalls = 0;

  await withModelMocks(
    async () => {
      findCalls += 1;

      return findCalls === 1 ? null : existingAttempt;
    },
    async () => {
      const error = new Error('Duplicate key');
      error.code = 11000;
      throw error;
    },
    async () => {
      const attempt = await loadOrCreateKahootAttempt({
        quiz: makeQuiz(),
        code: 'K-ABC12345',
        playerKey: 'student-key',
        studentName: 'Student',
      });

      assert.equal(attempt, existingAttempt);
      assert.equal(findCalls, 2);
    }
  );
});