import { describe, expect, it } from 'vitest'
import { allLessons, modules, totalLessons } from './curriculum'
import { evaluateTasks } from './checks'
import { runCommand } from './git'

const flags = { 'pr:merged': true, 'conflict:resolved': true }

describe('curriculum', () => {
  it('has six modules and unique lesson ids', () => {
    expect(modules).toHaveLength(6)
    expect(totalLessons).toBeGreaterThanOrEqual(20)
    const ids = allLessons.map((l) => l.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  for (const lesson of allLessons) {
    it(`${lesson.id} can be completed with its solution`, () => {
      let state = lesson.lab.scenario()
      const met = new Set<string>()
      const collect = () => {
        for (const result of evaluateTasks(state, lesson.lab.tasks, flags)) {
          if (result.done) met.add(result.label)
        }
      }
      for (const command of lesson.lab.solution) {
        state = runCommand(state, command).state
        collect()
      }
      collect()
      const failed = lesson.lab.tasks.filter((t) => !met.has(t.label)).map((t) => t.label)
      expect(failed, `${lesson.id} failed: ${failed.join(' | ')}`).toEqual([])
    })
  }
})
