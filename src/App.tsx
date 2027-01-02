import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Index from "./pages/Index";
import FullStackAI from "./pages/FullStackAI";
import AIStarter10 from "./pages/AIStarter10";
import AIForEveryone from "./pages/AIForEveryone";
import { STARTER_10, STARTER_PRICE_TESTS } from "@/lib/checkout";
import ClaudeCodeWorkshop from "./pages/ClaudeCodeWorkshop";
import PythonSQL from "./pages/PythonSQL";
import CoursePage from "./pages/CoursePage";
import CoursesIndex from "./pages/CoursesIndex";
import NotFound from "./pages/NotFound";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import AIBootcampFreeLesson from "./pages/AIBootcampFreeLesson";
import AIFreeLesson from "./pages/AIFreeLesson";
import ThankYou from "./pages/ThankYou";
import LearnCoursePage from "./pages/LearnCoursePage";
import AIPromptsLibrary from "./pages/AIPromptsLibrary";
import TeachersAIGuide from "./pages/TeachersAIGuide";
import TeachersAIGuideRead from "./pages/TeachersAIGuideRead";
import TeacherMasterclassConfirmed from "./pages/TeacherMasterclassConfirmed";

const queryClient = new QueryClient();

// Dec 27 2026: one price everywhere — the New Year + Christmas ₾10 page. /ai, /ai-bootcamp and every older AI Starter page
// lead to it (pages/AIStarter.tsx is kept, unrouted, for when the ₾10 offer ends).
// Query string and hash are kept so UTMs / fbclid / ref / #preview survive the redirect.
const RedirectToStarter10 = () => {
  const location = useLocation();
  return <Navigate to={`${STARTER_10.path}${location.search}${location.hash}`} replace />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/fullstack-ai" element={<FullStackAI />} />
          <Route path="/ai" element={<RedirectToStarter10 />} />
          <Route path="/ai-starter" element={<RedirectToStarter10 />} />
          <Route path={STARTER_10.path} element={<AIStarter10 />} />
          <Route path="/ai-for-everyone" element={<AIForEveryone />} />
          {Object.values(STARTER_PRICE_TESTS).map(v => <Route key={v.path} path={v.path} element={<RedirectToStarter10 />} />)}
          <Route path="/claude-code-workshop" element={<ClaudeCodeWorkshop />} />
          <Route path="/python-sql" element={<PythonSQL />} />
          {/* Legal pages (Flitt compliance) */}
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          {/* Independence Day campaign */}
          <Route path="/ai/free-lesson" element={<AIFreeLesson />} />
          <Route path="/ai-bootcamp" element={<RedirectToStarter10 />} />
          {/* Public, ungated free-lesson retargeting funnel page */}
          <Route path="/ai-bootcamp/free-lesson" element={<AIBootcampFreeLesson />} />
          <Route path="/thank-you" element={<ThankYou />} />
          <Route path="/learn/:courseSlug" element={<LearnCoursePage />} />
          <Route path="/learn/:courseSlug/:topicSlug/:lessonSlug" element={<LearnCoursePage />} />
          {/* Courses routes */}
          <Route path="/courses" element={<CoursesIndex />} />
          <Route path="/courses/:courseSlug" element={<CoursePage />} />
          <Route path="/courses/:courseSlug/:topicSlug/:lessonSlug" element={<CoursePage />} />
          {/* Resources */}
          <Route path="/resources/ai-prompts-library" element={<AIPromptsLibrary />} />
          <Route path="/teachers-ai-guide" element={<TeachersAIGuide />} />
          <Route path="/teachers-ai-guide/read" element={<TeachersAIGuideRead />} />
          <Route path="/teachers-ai-guide/read/:sectionId" element={<TeachersAIGuideRead />} />
          <Route path="/teachers-ai-masterclass/confirmed" element={<TeacherMasterclassConfirmed />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
