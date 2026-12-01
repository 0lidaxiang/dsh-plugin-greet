import assert from 'node:assert/strict'

// A standalone context needs the host's prompt services and native dispatcher.
// Web profiles supply these themselves.
export async function mountTestRuntime(ctx) {
  const { default: SystemPrompt } = await import('@deepseek-ai/dsh-system-prompt')
  if (SystemPrompt.inject?.includes('sessionProjections')) {
    const { default: SessionProjections } = await import('@deepseek-ai/dsh-session-projection')
    await ctx.plugin(SessionProjections)
  }
  await ctx.plugin(SystemPrompt)
  const { default: Tools } = await import('@deepseek-ai/dsh-tools')
  await ctx.plugin(Tools)
  if (typeof ctx.tools.setRoot === 'function') {
    await ctx.plugin(await import('@deepseek-ai/dsh-tool-registry-native'))
  } else if (typeof ctx.tools.setExecutor === 'function') {
    await ctx.plugin(await import('@deepseek-ai/dsh-tool-executor-native'))
  }
}

export async function executeTool(ctx, input) {
  if (typeof ctx.tools.setRoot !== 'function' && typeof ctx.tools.setExecutor !== 'function') {
    return ctx.tools.execute(input)
  }

  const batch = await ctx.tools.execute({
    signal: input.signal,
    calls: [{
      type: 'tool-call',
      id: input.callId,
      name: input.name,
      arguments: JSON.stringify(input.arguments),
    }],
  })
  assert.equal(batch.results.length, 1)
  assert.equal(batch.results[0].callId, input.callId)
  return batch.results[0].result
}
