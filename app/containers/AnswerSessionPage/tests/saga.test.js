import axios from 'axios';
import { expectSaga } from 'redux-saga-test-plan';

import {
  captureTestLinkTokenFromUrl,
  clearTestLinkToken,
  getTestLinkToken,
} from 'utils/testLinkToken';

import AnswerSessionPageSaga, {
  createUserSession,
  fetchOrCreateUserSession,
  verifyPatientData,
} from 'containers/AnswerSessionPage/saga';
import {
  fetchPreviousQuestionRequest,
  nextQuestionRequest,
  setEhrPatientDetail,
  setTestRunFill,
  submitAnswer,
  submitAnswerFailure,
  submitAnswerSuccess,
  verifyPatientDataRequest,
  verifyPatientDataSuccess,
} from 'containers/AnswerSessionPage/actions';

const userSessionResponse = {
  data: {
    data: {
      id: 'us-1',
      type: 'user_session',
      attributes: { language_code: 'en' },
    },
  },
};

const setUrl = (url) => window.history.replaceState({}, '', url);

const land = (url) => {
  setUrl(url);
  captureTestLinkTokenFromUrl();
  expect(window.location.search).not.toContain('test_link_token');
};

const runWithCapturedBody = (saga, sessionId) => {
  const capturedBodies = [];

  return expectSaga(saga, { payload: { sessionId } })
    .provide({
      select: () => ({ query: {} }),
      call({ fn, args }, next) {
        if (fn === axios.post) {
          capturedBodies.push(args[1]);
          return userSessionResponse;
        }
        return next();
      },
    })
    .run()
    .then(() => capturedBodies);
};

describe('AnswerSessionPage saga — test-link token forwarding', () => {
  beforeEach(() => {
    clearTestLinkToken();
    setUrl('/');
  });

  describe.each([
    ['createUserSession', createUserSession],
    ['fetchOrCreateUserSession', fetchOrCreateUserSession],
  ])('%s', (_name, saga) => {
    it('forwards a test_link_token captured at bootstrap at the top level of the payload', async () => {
      land('/interventions/i-1/sessions/s-1/fill?test_link_token=abc');

      const [body] = await runWithCapturedBody(saga, 's-1');

      expect(body).toEqual({
        user_session: { session_id: 's-1', health_clinic_id: undefined },
        test_link_token: 'abc',
      });
      expect(body.user_session.test_link_token).toBeUndefined();
    });

    it('leaves the payload unchanged when no token was captured', async () => {
      const [body] = await runWithCapturedBody(saga, 's-1');

      expect(body).toEqual({
        user_session: { session_id: 's-1', health_clinic_id: undefined },
      });
      expect(body).not.toHaveProperty('test_link_token');
    });

    it('keeps the token after success, so a later create in the same tab is still marked', async () => {
      land('/interventions/i-1/sessions/s-1/fill?test_link_token=abc');

      await runWithCapturedBody(saga, 's-1');
      expect(getTestLinkToken()).toEqual('abc');

      const [body] = await runWithCapturedBody(saga, 's-2');
      expect(body).toHaveProperty('test_link_token', 'abc');
    });
  });

  describe.each([
    ['createUserSession', createUserSession],
    ['fetchOrCreateUserSession', fetchOrCreateUserSession],
  ])('%s — reports what the backend said about the marker', (_name, saga) => {
    const runWithMeta = (saga_, testRun) =>
      expectSaga(saga_, { payload: { sessionId: 's-1' } }).provide({
        select: () => ({ query: {} }),
        call: ({ fn }, next) =>
          fn === axios.post
            ? {
                data: {
                  ...userSessionResponse.data,
                  meta: { test_run: testRun },
                },
              }
            : next(),
      });

    it.each([[true], [false]])('forwards meta.test_run === %s', async (flag) =>
      runWithMeta(saga, flag).put(setTestRunFill(flag, false)).run(),
    );

    it('reports a token that was sent but did not apply', async () => {
      land('/interventions/i-1/sessions/s-1/fill?test_link_token=abc');

      return runWithMeta(saga, false).put(setTestRunFill(false, true)).run();
    });

    it('reports no failure when the link did apply', async () => {
      land('/interventions/i-1/sessions/s-1/fill?test_link_token=abc');

      return runWithMeta(saga, true).put(setTestRunFill(true, true)).run();
    });

    it('reports no failure when no link was sent', async () =>
      runWithMeta(saga, false).put(setTestRunFill(false, false)).run());
  });
});

describe('AnswerSessionPage saga — EHR patient verification', () => {
  const state = {
    AnswerSessionPage: {
      userSession: { id: 'us-1', sessionId: 's-1' },
      currentQuestion: {
        id: 'q-1',
        type: 'Question::HenryFordInitial',
        settings: { required: true },
      },
    },
  };

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each(['hfhs_patient_detail', 'ehr_patient_detail'])(
    'posts to /v1/ehr/verify and stores a %s response',
    async (type) => {
      const postSpy = jest.spyOn(axios, 'post').mockResolvedValue({
        data: {
          data: { id: 'pd-1', type, attributes: { first_name: 'Jane' } },
        },
      });

      await expectSaga(
        verifyPatientData,
        verifyPatientDataRequest({ firstName: 'Jane' }),
      )
        .withState(state)
        .put(setEhrPatientDetail({ id: 'pd-1', firstName: 'Jane' }))
        .put(verifyPatientDataSuccess())
        .run();

      expect(postSpy).toHaveBeenCalledTimes(1);
      expect(postSpy).toHaveBeenCalledWith('/v1/ehr/verify', {
        ehr_patient_data: { first_name: 'Jane' },
        session_id: 's-1',
      });
    },
  );
});

// Read the wrong response key in the saga and the verified patient's details
// are silently dropped: the initial screen shows an empty form again and every
// other test stays green.
describe('AnswerSessionPage saga — EHR patient detail sent with a question', () => {
  const question = {
    id: 'q-1',
    type: 'question',
    attributes: { type: 'Question::HenryFordInitial', body: { data: [] } },
  };

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each([
    ['nextQuestion', nextQuestionRequest('us-1')],
    ['fetchPreviousQuestion', fetchPreviousQuestionRequest('us-1', 'q-2')],
  ])('%s stores the ehr_patient_detail from the response', (_name, action) => {
    jest.spyOn(axios, 'get').mockResolvedValue({
      data: {
        data: question,
        answer: null,
        ehr_patient_detail: { first_name: 'Jane', phone_number: '555-0100' },
      },
    });

    return expectSaga(AnswerSessionPageSaga)
      .withState({})
      .put(setEhrPatientDetail({ firstName: 'Jane', phoneNumber: '555-0100' }))
      .dispatch(action)
      .silentRun();
  });
});

describe('AnswerSessionPage saga — a rank order answer that is refused', () => {
  const QUESTION_ID = 'q-rank';
  const RANKED = [
    { var: 'rank_sleep', value: '1' },
    { var: 'rank_food', value: '2' },
    { var: 'rank_exercise', value: '3' },
  ];

  const runSubmit = (answerBody, required, type = 'Question::RankOrder') =>
    expectSaga(AnswerSessionPageSaga)
      .provide({
        select: () => (answerBody ? { [QUESTION_ID]: { answerBody } } : {}),
      })
      .dispatch(
        submitAnswer(QUESTION_ID, required, type, 's-1', 'us-1', false),
      );

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('reports the message the API refused it with and goes nowhere', async () => {
    jest.spyOn(axios, 'post').mockRejectedValue({
      response: {
        status: 422,
        data: { message: 'Rank must be a permutation' },
      },
    });

    await runSubmit(RANKED, true)
      .put(submitAnswerFailure(QUESTION_ID, 'Rank must be a permutation'))
      .not.put(submitAnswerSuccess(QUESTION_ID))
      .silentRun();
  });

  it.each([
    ['an empty answer', []],
    ['no answer in the store', undefined],
  ])(
    'posts a required rank order screen with no named item (%s)',
    async (_label, answerBody) => {
      const post = jest.spyOn(axios, 'post').mockResolvedValue({});

      await runSubmit(answerBody, true)
        .put(submitAnswerSuccess(QUESTION_ID))
        .silentRun();

      expect(post).toHaveBeenCalledTimes(1);
      expect(post.mock.calls[0][1]).toMatchObject({
        answer: { type: 'Answer::RankOrder' },
        skipped: false,
      });
    },
  );

  it('still never posts another required question the participant left untouched', async () => {
    const post = jest.spyOn(axios, 'post');

    await runSubmit([], true, 'Question::Multiple')
      .not.put(submitAnswerSuccess(QUESTION_ID))
      .silentRun();

    expect(post).not.toHaveBeenCalled();
  });
});
