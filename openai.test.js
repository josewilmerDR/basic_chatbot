const test = require('node:test');
const assert = require('node:assert/strict');
const { OpenAIAPI } = require('./openai');

test('sends one POST to OpenAI and rejects redirects', async (t) => {
    const request = t.mock.method(globalThis, 'fetch', async (url, options) => {
        assert.equal(url, 'https://api.openai.com/v1/chat/completions');
        assert.equal(options.method, 'POST');
        assert.equal(options.redirect, 'error');
        return Response.json({ choices: [{ message: { content: ' hello ' } }] });
    });
    assert.equal(await OpenAIAPI.generateResponse('test'), 'hello');
    request.mock.mockImplementation(async () => { throw new TypeError('redirect rejected'); });
    await assert.rejects(OpenAIAPI.generateResponse('test'), /redirect rejected/);
    assert.equal(request.mock.callCount(), 2);
});
