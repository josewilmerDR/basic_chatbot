const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { OpenAIAPI } = require('./openai');
const app = require('./server');

test('upstream failure returns 502 and the next request still succeeds', async t => {
    const upstream = t.mock.method(OpenAIAPI, 'generateResponse', async () => {
        throw new TypeError('redirect rejected');
    });
    const server = app.listen(0, '127.0.0.1');
    t.after(() => server.close());
    await once(server, 'listening');
    const send = () => fetch(`http://127.0.0.1:${server.address().port}/getChatbotResponse`, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}',
    });
    const failed = await send();
    assert.equal(failed.status, 502);
    assert.doesNotMatch(await failed.text(), /redirect rejected/);
    upstream.mock.mockImplementation(async () => 'ok');
    assert.deepEqual(await (await send()).json(), { chatbotResponse: 'ok' });
});
