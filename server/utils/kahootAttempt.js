import { KahootAttempt } from '../models/KahootAttempt.js';

const createAttemptError = (message, code) => {
  const error = new Error(message);
  error.code = code;
  return error;
};

export const loadOrCreateKahootAttempt = async ({
  quiz,
  code,
  playerKey,
  studentName,
}) => {
  let attempt = await KahootAttempt.findOne({
    quiz: quiz._id,
    code,
  });

  // An existing student can resume their attempt.
  if (attempt) {
    if (attempt.playerKey !== playerKey) {
      throw createAttemptError(
        'This student code has already been assigned to another attempt. Ask your teacher for your own code.',
        'CODE_USED'
      );
    }

    return attempt;
  }

  // Do not allow new attempts after the teacher closes the quiz.
  if (quiz.kahootClosedAt) {
    throw createAttemptError(
      'This quiz has been closed by the teacher.',
      'CLOSED'
    );
  }

  const isOpen = Boolean(quiz.autoStart || quiz.kahootIsOpen);
  const now = new Date();

  try {
    return await KahootAttempt.create({
      quiz: quiz._id,
      code,
      playerKey,
      studentName,
      status: isOpen ? 'in_progress' : 'waiting',
      currentQuestionIndex: 0,
      currentQuestionAnswered: false,
      startedAt: isOpen ? now : null,
      questionStartedAt: isOpen ? now : null,
      questionEndsAt: isOpen
        ? new Date(now.getTime() + 20000)
        : null,
    });

  } catch (error) {
    // Handle two students trying to claim the same code simultaneously.
    if (error.code !== 11000) throw error;

    attempt = await KahootAttempt.findOne({
      quiz: quiz._id,
      code,
    });

    if (!attempt || attempt.playerKey !== playerKey) {
      throw createAttemptError(
        'This student code has already been used. Ask your teacher for another code.',
        'CODE_USED'
      );
    }

    return attempt;
  }
};