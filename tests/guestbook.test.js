import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { Context } from '@deepseek-ai/cordis'
import Storage from '@deepseek-ai/dsh-storage'
import * as StorageDomain from '@deepseek-ai/dsh-storage-domain'
import * as StorageJson from '@deepseek-ai/dsh-storage-json'
import * as GreetPlugin from '../index.js'
import { mountTestRuntime } from '../scripts/fixtures/tool-runtime.mjs'

test('the guestbook remembers only an explicit check-in across plugin reloads', async t => {
  const root = await mkdtemp(join(tmpdir(), 'moon-port-'))
  const ctx = new Context()
  t.after(async () => {
    try { await ctx.fiber.dispose() } finally { await rm(root, { recursive: true, force: true }) }
  })
  await mountTestRuntime(ctx)
  await ctx.plugin(Storage)
  await ctx.plugin(StorageJson, { root })
  await ctx.plugin(StorageDomain, { backend: 'json' })
  const plugin = await ctx.plugin(GreetPlugin)

  const book = ctx.tools.get('guestbook')
  await ctx.tools.get('greet').execute({ name: 'Ada' })
  assert.deepEqual(await book.execute({ action: 'last' }), { status: 'empty' })
  assert.deepEqual(await book.execute({ action: 'record', name: ' Ada ' }), { status: 'recorded', name: 'Ada' })
  for (const args of [
    { action: 'record' }, { action: 'record', name: ' ' }, { action: 'record', name: 'x'.repeat(81) },
    { action: 'last', name: 'Bob' }, { action: 'forget' }, { action: 'last', extra: true },
  ]) {
    await assert.rejects(() => book.execute(args))
  }
  assert.deepEqual(await book.execute({ action: 'last' }), { status: 'last', name: 'Ada' })
  assert.deepEqual(await book.execute({ action: 'record', name: '小满' }), { status: 'recorded', name: '小满' })
  await plugin.dispose()
  assert.equal(ctx.tools.get('guestbook'), undefined)
  await ctx.plugin(GreetPlugin)
  const reopened = ctx.tools.get('guestbook')
  const last = await reopened.execute({ action: 'last' })
  assert.deepEqual(last, { status: 'last', name: '小满' })
  assert.deepEqual(reopened.output.render({ action: 'last' }, last), [{ type: 'text', text: 'The last visitor was 小满.' }])
})
