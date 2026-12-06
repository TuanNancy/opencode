import { expect, test } from "bun:test"
import { EventEmitter } from "node:events"
import { createComputed, createRoot, getListener } from "solid-js"
import type { CliRenderer } from "@opentui/core"
import { untrackedPluginRenderer } from "../src/plugin/api"

function fakeRenderer() {
  const emitter = new EventEmitter()
  // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: the wrapper reads only the emitter methods used here.
  return { emitter, renderer: emitter as unknown as CliRenderer }
}

test("plugin renderer listeners run outside the host reactive scope", () => {
  const { emitter, renderer } = fakeRenderer()
  const plugin = untrackedPluginRenderer(renderer)
  let seen: unknown = "not run"
  createRoot((dispose) => {
    createComputed(() => {
      plugin.on("focused_editor", () => {
        seen = getListener()
      })
      emitter.emit("focused_editor")
    })
    dispose()
  })
  expect(seen).toBeNull()
})

test("off removes the wrapped listener", () => {
  const { emitter, renderer } = fakeRenderer()
  const plugin = untrackedPluginRenderer(renderer)
  let calls = 0
  const listener = () => {
    calls += 1
  }
  plugin.on("focused_editor", listener)
  emitter.emit("focused_editor")
  plugin.off("focused_editor", listener)
  emitter.emit("focused_editor")
  expect(calls).toBe(1)
})
