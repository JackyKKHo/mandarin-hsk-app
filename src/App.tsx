import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import AppHeader from './components/AppHeader'
import BrowserPage from './pages/BrowserPage'
import DetailPage from './pages/DetailPage'
import PracticePage from './pages/PracticePage'
import GrammarListPage from './pages/GrammarListPage'
import GrammarDetailPage from './pages/GrammarDetailPage'
import GrammarDrillPage from './pages/GrammarDrillPage'
import StopAudioOnNavigate from './components/StopAudioOnNavigate'
import FavouritesPage from './pages/FavouritesPage'
import SearchPage from './pages/SearchPage'
import StatsPage from './pages/StatsPage'
import TodayPage from './pages/TodayPage'
import WidgetPage from './pages/WidgetPage'
import PrivacyPage from './pages/PrivacyPage'
import TermsPage from './pages/TermsPage'
// Lazy: carries its own syllable data and pitch detector, which no other page needs
const ToneGymPage = lazy(() => import('./pages/ToneGymPage'))
const ReaderPage = lazy(() => import('./pages/ReaderPage'))
const DescribePage = lazy(() => import('./pages/DescribePage'))
import QuizPage from './pages/QuizPage'
import WritingPage from './pages/WritingPage'
import ListeningPage from './pages/ListeningPage'
import FillBlankPage from './pages/FillBlankPage'
import PronunciationPage from './pages/PronunciationPage'
import ReviewPage from './pages/ReviewPage'
import PinyinKeyboardPage from './pages/PinyinKeyboardPage'
import CoursePage from './pages/CoursePage'
import LessonPage from './pages/LessonPage'
import DialoguesPage from './pages/DialoguesPage'
import DialoguePage from './pages/DialoguePage'
import WelcomePage, { shouldShowWelcome } from './pages/WelcomePage'
import TonePage from './pages/TonePage'
import ScramblePage from './pages/ScramblePage'
import PicturePage from './pages/PicturePage'
import DailyChallengePage from './pages/DailyChallengePage'
import RadicalsPage from './pages/RadicalsPage'
import MeasureWordsPage from './pages/MeasureWordsPage'
import GuidesPage from './pages/GuidesPage'
import AssessmentPage from './pages/AssessmentPage'
import BottomNav from './components/BottomNav'
import FeedbackWidget from './components/FeedbackWidget'
import SongsPage from './pages/SongsPage'
import SongDetailPage from './pages/SongDetailPage'
import FrequencyPage from './pages/FrequencyPage'
import CantonesePage from './pages/CantonesePage'
import FlashcardsPage from './pages/FlashcardsPage'
import ReadingPage from './pages/ReadingPage'
import SentenceReviewPage from './pages/SentenceReviewPage'
import VerbFrameworksPage from './pages/VerbFrameworksPage'
import RecordPage from './pages/RecordPage'
import ProPage from './pages/ProPage'
import PWAInstallBanner from './components/PWAInstallBanner'
import ErrorBoundary from './components/ErrorBoundary'
import StreakRecoveryModal from './components/StreakRecoveryModal'

function WithHeader() {
  return <><AppHeader /><Outlet /></>
}

export default function App() {
  return (
    <ErrorBoundary>
    <AuthProvider>
    <BrowserRouter>
      <StopAudioOnNavigate />
      <PWAInstallBanner />
      <StreakRecoveryModal />
      <BottomNav />
      <FeedbackWidget />
      <Routes>
        {/* New visitors (and search engines) get the landing page at / itself, not a redirect */}
        <Route path="/" element={shouldShowWelcome() ? <WelcomePage /> : <Navigate to="/today" replace />} />
        <Route path="/welcome" element={<WelcomePage />} />
        <Route path="/hsk/:level" element={<BrowserPage />} />
        <Route path="/grammar/:level" element={<GrammarListPage />} />
        <Route path="/favourites" element={<FavouritesPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/today" element={<TodayPage />} />
        <Route path="/widget" element={<WidgetPage />} />
        <Route path="/stats" element={<StatsPage />} />
        <Route path="/keyboard" element={<PinyinKeyboardPage />} />
        <Route path="/course" element={<CoursePage />} />
        <Route path="/course/:lessonId" element={<LessonPage />} />
        <Route path="/dialogues" element={<DialoguesPage />} />
        <Route path="/dialogue/:id" element={<DialoguePage />} />
        <Route path="/radicals" element={<RadicalsPage />} />
        <Route path="/measure-words" element={<MeasureWordsPage />} />
        <Route path="/guides" element={<GuidesPage />} />
        <Route path="/songs" element={<SongsPage />} />
        <Route path="/songs/:songId" element={<SongDetailPage />} />
        <Route path="/frequency" element={<FrequencyPage />} />
        <Route path="/cantonese" element={<CantonesePage />} />
        <Route path="/reader" element={<Suspense fallback={null}><ReaderPage /></Suspense>} />
        <Route path="/describe" element={<Suspense fallback={null}><DescribePage /></Suspense>} />
        <Route path="/verb-frameworks" element={<VerbFrameworksPage />} />
        <Route path="/record" element={<RecordPage />} />
        <Route path="/tones" element={<Suspense fallback={null}><ToneGymPage /></Suspense>} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        {/* Pages that do not render their own AppHeader get it from this layout. */}
        <Route element={<WithHeader />}>
          <Route path="/word/:id" element={<DetailPage />} />
          <Route path="/practice/:level" element={<PracticePage />} />
          <Route path="/grammar/point/:id" element={<GrammarDetailPage />} />
          <Route path="/grammar/drill/:level" element={<GrammarDrillPage />} />
          <Route path="/quiz/:level" element={<QuizPage />} />
          <Route path="/write/:level" element={<WritingPage />} />
          <Route path="/listen/:level" element={<ListeningPage />} />
          <Route path="/fill/:level" element={<FillBlankPage />} />
          <Route path="/pronunciation" element={<PronunciationPage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/tone/:level" element={<TonePage />} />
          <Route path="/scramble/:level" element={<ScramblePage />} />
          <Route path="/picture/:level" element={<PicturePage />} />
          <Route path="/daily" element={<DailyChallengePage />} />
          <Route path="/assessment" element={<AssessmentPage />} />
          <Route path="/flashcards" element={<FlashcardsPage />} />
          <Route path="/reading" element={<ReadingPage />} />
          <Route path="/sentences/review" element={<SentenceReviewPage />} />
          <Route path="/pro" element={<ProPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
    </AuthProvider>
    </ErrorBoundary>
  )
}
