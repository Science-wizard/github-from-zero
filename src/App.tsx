import { Navigate, Route, Routes } from 'react-router-dom'
import { Shell } from './components/Shell'
import { Landing } from './pages/Landing'
import { Learn } from './pages/Learn'
import { LessonPage } from './pages/Lesson'
import { Playground } from './pages/Playground'
import { PullRequestLab } from './pages/PullRequestLab'
import { ConflictLab } from './pages/ConflictLab'
import { Cheatsheet } from './pages/Cheatsheet'
import { ProgressPage } from './pages/Progress'

export default function App() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/learn" element={<Learn />} />
        <Route path="/learn/:lessonId" element={<LessonPage />} />
        <Route path="/playground" element={<Playground />} />
        <Route path="/github" element={<PullRequestLab />} />
        <Route path="/conflict" element={<ConflictLab />} />
        <Route path="/cheatsheet" element={<Cheatsheet />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="*" element={<Navigate to="/learn" replace />} />
      </Routes>
    </Shell>
  )
}
