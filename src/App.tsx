import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { UserProfileProvider } from "@/contexts/UserProfileContext";
import { GroupProvider } from "@/contexts/GroupContext";
import { ThemeInitializer } from "@/components/ThemeInitializer";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import Groups from "./pages/Groups";
import GroupDetail from "./pages/GroupDetail";
import Trending from "./pages/Trending";
import Activity from "./pages/Activity";
import Ranking from "./pages/Ranking";
import Saved from "./pages/Saved";
import UserSaved from "./pages/UserSaved";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import Admin from "./pages/Admin";
import Notifications from "./pages/Notifications";
import Achievements from "./pages/Achievements";
import Destaque from "./pages/Destaque";
import Learning from "./pages/Learning";
import HerbTradeMap from "./pages/HerbTradeMap";
import MemberArea from "./pages/MemberArea";
import CourseDetail from "./pages/CourseDetail";
import NotFound from "./pages/NotFound";
import Auth from "./pages/Auth";
import InviteRedirect from "./pages/InviteRedirect";
import AdminHub from "./pages/AdminHub";
import MinhaHorta from "./pages/MinhaHorta";

const queryClient = new QueryClient();

const App = () => (
  <ThemeInitializer>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BrowserRouter>
          <AuthProvider>
            <UserProfileProvider>
              <GroupProvider>
                <Toaster />
                <Sonner />
                <Routes>
                  <Route path="/auth" element={<Auth />} />
                  <Route path="/" element={
                    <ProtectedRoute>
                      <Index />
                    </ProtectedRoute>
                  } />
                  <Route path="/member-area" element={
                    <ProtectedRoute>
                      <MemberArea />
                    </ProtectedRoute>
                  } />
                  <Route path="/course/:courseId" element={
                    <ProtectedRoute>
                      <CourseDetail />
                    </ProtectedRoute>
                  } />
                  <Route path="/groups" element={
                    <ProtectedRoute>
                      <Groups />
                    </ProtectedRoute>
                  } />
                  <Route path="/groups/:id" element={
                    <ProtectedRoute>
                      <GroupDetail />
                    </ProtectedRoute>
                  } />
                  <Route path="/trending" element={
                    <ProtectedRoute>
                      <Trending />
                    </ProtectedRoute>
                  } />
                  <Route path="/activity" element={
                    <ProtectedRoute>
                      <Activity />
                    </ProtectedRoute>
                  } />
                  <Route path="/ranking" element={
                    <ProtectedRoute>
                      <Ranking />
                    </ProtectedRoute>
                  } />
                  <Route path="/saved" element={
                    <ProtectedRoute>
                      <Saved />
                    </ProtectedRoute>
                  } />
                  <Route path="/profile" element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  } />
                  <Route path="/profile/:userId" element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  } />
                  <Route path="/settings" element={
                    <ProtectedRoute>
                      <Settings />
                    </ProtectedRoute>
                  } />
                  <Route path="/admin" element={
                    <ProtectedRoute>
                      <Admin />
                    </ProtectedRoute>
                  } />
                  <Route path="/notifications" element={
                    <ProtectedRoute>
                      <Notifications />
                    </ProtectedRoute>
                  } />
                  <Route path="/user-saved" element={
                    <ProtectedRoute>
                      <UserSaved />
                    </ProtectedRoute>
                  } />
                  <Route path="/achievements" element={
                    <ProtectedRoute>
                      <Achievements />
                    </ProtectedRoute>
                  } />
                  <Route path="/destaque/:slug" element={
                    <ProtectedRoute>
                      <Destaque />
                    </ProtectedRoute>
                  } />
                  <Route path="/learning" element={
                    <ProtectedRoute>
                      <Learning />
                    </ProtectedRoute>
                  } />
                  <Route path="/herb-trade-map" element={
                    <ProtectedRoute>
                      <HerbTradeMap />
                    </ProtectedRoute>
                  } />
                  <Route path="/admin-hub" element={
                    <ProtectedRoute>
                      <AdminHub />
                    </ProtectedRoute>
                  } />
                  <Route path="/minha-horta" element={
                    <ProtectedRoute>
                      <MinhaHorta />
                    </ProtectedRoute>
                  } />
                  <Route path="/convite/:slug" element={<InviteRedirect />} />
                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </GroupProvider>
            </UserProfileProvider>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ThemeInitializer>
);

export default App;
