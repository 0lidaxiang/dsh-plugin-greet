import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { executeTool } from './tool-runtime.mjs'

export const inject = ['tools']

// Wait for the assembled profile without blocking plugin activation.
export function apply(ctx, config) {
  void ctx.loader.await().then(async () => {
    const require = createRequire(import.meta.url)
    assert.ok(ctx.tools.get('greet'))
    assert.ok(ctx.tools.get('guestbook'))
    let calls = 0
    const call = (name, args) => executeTool(ctx, {
      signal: new AbortController().signal,
      callId: `moon-port-${++calls}`,
      name,
      arguments: args,
    })
    async function check(name, args, expected, text) {
      const result = await call(name, args)
      assert.equal(result.isError, false, JSON.stringify(result))
      assert.deepEqual(result.value, expected)
      assert.deepEqual(result.content, [{ type: 'text', text }])
    }
    const friendly = config.returnVisit ? 'Moonbase 7 calling, Ada!' : 'Hello, Ada!'
    for (const [args, expected] of [
      [{ name: 'Ada' }, friendly],
      [{ name: 'Ada', style: 'formal' }, 'Greetings, Ada.'],
      [{ name: '小明', language: 'zh' }, '你好，小明！'],
      [{ name: '小满', language: 'zh', style: 'formal' }, '您好，小满。'],
    ]) {
      await check('greet', args, { language: 'en', style: 'friendly', ...args, message: expected }, expected)
    }
    const invalid = await call('greet', { name: 42 })
    assert.equal(invalid.isError, true)
    assert.deepEqual(invalid.error.info, { name: 'ToolArgsError', code: 'INVALID_ARGS' })
    if (!config.returnVisit) {
      await check('guestbook', { action: 'last' }, { status: 'empty' }, 'The guestbook is empty.')
      await check('guestbook', { action: 'record', name: '小满' }, { status: 'recorded', name: '小满' }, '小满 checked in.')
    }
    await check('guestbook', { action: 'last' }, { status: 'last', name: '小满' }, 'The last visitor was 小满.')
    console.log(`GREET_COMPAT_OK ${require('@deepseek-ai/dsh-tools/package.json').version}`)
  }).catch(error => {
    console.error('GREET_COMPAT_FAILED', error)
    process.exitCode = 1
    void ctx.stop()
  })
}
