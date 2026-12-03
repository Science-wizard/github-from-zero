import type { Lesson, Module } from './lesson-types'
import { module1 } from './lessons/module1'
import { module2 } from './lessons/module2'
import { module3 } from './lessons/module3'
import { module4 } from './lessons/module4'
import { module5 } from './lessons/module5'
import { module6 } from './lessons/module6'

export const modules: Module[] = [module1, module2, module3, module4, module5, module6]

export const allLessons: Lesson[] = modules.flatMap((m) => m.lessons)

export const totalXp = allLessons.reduce((sum, lesson) => sum + lesson.xp, 0)
export const totalMinutes = allLessons.reduce((sum, lesson) => sum + lesson.minutes, 0)
export const totalLessons = allLessons.length

export function getLesson(id: string): Lesson | undefined {
  return allLessons.find((lesson) => lesson.id === id)
}

export function getModule(id: number): Module | undefined {
  return modules.find((m) => m.id === id)
}

export function getModuleOfLesson(id: string): Module | undefined {
  return modules.find((m) => m.lessons.some((l) => l.id === id))
}

export function getLessonIndex(id: string): number {
  return allLessons.findIndex((l) => l.id === id)
}

export function nextLesson(id: string): Lesson | null {
  const index = getLessonIndex(id)
  if (index === -1 || index === allLessons.length - 1) return null
  return allLessons[index + 1]
}

export function prevLesson(id: string): Lesson | null {
  const index = getLessonIndex(id)
  if (index <= 0) return null
  return allLessons[index - 1]
}

export function lessonsInModule(moduleId: number): Lesson[] {
  return getModule(moduleId)?.lessons ?? []
}
