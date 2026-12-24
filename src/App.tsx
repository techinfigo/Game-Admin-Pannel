/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from './components/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Toaster from './components/Toaster';
import { AuthProvider } from './context/AuthContext';

const Login = React.lazy(() => import('./pages/Login'));

// Lazy load pages for better performance
const Dashboard = React.lazy(() => import('./admin/Dashboard'));
const SiteSettings = React.lazy(() => import('./admin/SiteSettings'));
const FreeResources = React.lazy(() => import('./admin/FreeResources'));
const JobUpdates = React.lazy(() => import('./admin/JobUpdates'));
const Courses = React.lazy(() => import('./admin/Courses'));
const Offers = React.lazy(() => import('./admin/Offers'));
const Achievers = React.lazy(() => import('./admin/Achievers'));
const Announcements = React.lazy(() => import('./admin/Announcements'));
const Reviews = React.lazy(() => import('./admin/Reviews'));
const Blog = React.lazy(() => import('./admin/Blog'));
const Faculty = React.lazy(() => import('./admin/Faculty'));
const VideoLectures = React.lazy(() => import('./admin/VideoLectures'));
const StrategyVideos = React.lazy(() => import('./admin/StrategyVideos'));
const FeedbackScreenshots = React.lazy(() => import('./admin/FeedbackScreenshots'));
const HeroSlides = React.lazy(() => import('./admin/HeroSlides'));
const ExamPages = React.lazy(() => import('./admin/ExamPages'));
const TestSeriesPageEditor = React.lazy(() => import('./admin/TestSeriesPageEditor'));
const BundleTiers = React.lazy(() => import('./admin/BundleTiers'));
const Webinars = React.lazy(() => import('./admin/Webinars'));
const WebinarLeads = React.lazy(() => import('./admin/WebinarLeads'));
const CourseBanners = React.lazy(() => import('./admin/CourseBanners'));
const PdfStore = React.lazy(() => import('./admin/PdfStore'));
const Students = React.lazy(() => import('./admin/Students'));
const Transactions = React.lazy(() => import('./admin/Transactions'));
const MentorshipLeads = React.lazy(() => import('./admin/MentorshipLeads'));
const CallRequests = React.lazy(() => import('./admin/CallRequests'));
const Coupons = React.lazy(() => import('./admin/Coupons'));
const Referrals = React.lazy(() => import('./admin/Referrals'));
const PageContent = React.lazy(() => import('./admin/PageContent'));
const SchoolInterests = React.lazy(() => import('./admin/SchoolInterests'));

const Loading = () => (
  <div className="flex items-center justify-center min-h-[400px]">
    <div className="w-8 h-8 border-4 border-game-teal border-t-transparent rounded-full animate-spin"></div>
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster />
        <Routes>
          <Route path="/" element={<Navigate to="/admin" replace />} />
          <Route
            path="/login"
            element={
              <React.Suspense fallback={<Loading />}>
                <Login />
              </React.Suspense>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={
              <React.Suspense fallback={<Loading />}>
                <Dashboard />
              </React.Suspense>
            } />
            <Route path="settings" element={
              <React.Suspense fallback={<Loading />}>
                <SiteSettings />
              </React.Suspense>
            } />
            <Route path="resources" element={
              <React.Suspense fallback={<Loading />}>
                <FreeResources />
              </React.Suspense>
            } />
            <Route path="jobs" element={
              <React.Suspense fallback={<Loading />}>
                <JobUpdates />
              </React.Suspense>
            } />
            <Route path="courses" element={
              <React.Suspense fallback={<Loading />}>
                <CoursePage />
              </React.Suspense>
            } />
            <Route path="course-banners" element={
              <React.Suspense fallback={<Loading />}>
                <CourseBanners />
              </React.Suspense>
            } />
            <Route path="offers" element={
              <React.Suspense fallback={<Loading />}>
                <Offers />
              </React.Suspense>
            } />
            <Route path="achievers" element={
              <React.Suspense fallback={<Loading />}>
                <Achievers />
              </React.Suspense>
            } />
            <Route path="announcements" element={
              <React.Suspense fallback={<Loading />}>
                <Announcements />
              </React.Suspense>
            } />
            <Route path="reviews" element={
              <React.Suspense fallback={<Loading />}>
                <Reviews />
              </React.Suspense>
            } />
            <Route path="blog" element={
              <React.Suspense fallback={<Loading />}>
                <Blog />
              </React.Suspense>
            } />
            <Route path="faculty" element={
              <React.Suspense fallback={<Loading />}>
                <Faculty />
              </React.Suspense>
            } />
            <Route path="lectures" element={
              <React.Suspense fallback={<Loading />}>
                <VideoLectures />
              </React.Suspense>
            } />
            <Route path="strategy-videos" element={
              <React.Suspense fallback={<Loading />}>
                <StrategyVideos />
              </React.Suspense>
            } />
            <Route path="feedback-screenshots" element={
              <React.Suspense fallback={<Loading />}>
                <FeedbackScreenshots />
              </React.Suspense>
            } />
            <Route path="hero" element={
              <React.Suspense fallback={<Loading />}>
                <HeroSlides />
              </React.Suspense>
            } />
            <Route path="exam-pages" element={
              <React.Suspense fallback={<Loading />}>
                <ExamPages />
              </React.Suspense>
            } />
            <Route path="test-series-page" element={
              <React.Suspense fallback={<Loading />}>
                <TestSeriesPageEditor />
              </React.Suspense>
            } />
            <Route path="bundle-tiers" element={
              <React.Suspense fallback={<Loading />}>
                <BundleTiers />
              </React.Suspense>
            } />
            <Route path="webinars" element={
              <React.Suspense fallback={<Loading />}>
                <Webinars />
              </React.Suspense>
            } />
            <Route path="webinar-leads" element={
              <React.Suspense fallback={<Loading />}>
                <WebinarLeads />
              </React.Suspense>
            } />
            <Route path="pdf-store" element={
              <React.Suspense fallback={<Loading />}>
                <PdfStore />
              </React.Suspense>
            } />
            <Route path="students" element={
              <React.Suspense fallback={<Loading />}>
                <Students />
              </React.Suspense>
            } />
            <Route path="transactions" element={
              <React.Suspense fallback={<Loading />}>
                <Transactions />
              </React.Suspense>
            } />
            <Route path="mentorship-leads" element={
              <React.Suspense fallback={<Loading />}>
                <MentorshipLeads />
              </React.Suspense>
            } />
            <Route path="call-requests" element={
              <React.Suspense fallback={<Loading />}>
                <CallRequests />
              </React.Suspense>
            } />
            <Route path="school-interests" element={
              <React.Suspense fallback={<Loading />}>
                <SchoolInterests />
              </React.Suspense>
            } />
            <Route path="coupons" element={
              <React.Suspense fallback={<Loading />}>
                <Coupons />
              </React.Suspense>
            } />
            <Route path="referrals" element={
              <React.Suspense fallback={<Loading />}>
                <Referrals />
              </React.Suspense>
            } />
            <Route path="page-content" element={
              <React.Suspense fallback={<Loading />}>
                <PageContent />
              </React.Suspense>
            } />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

// Quick fix for Courses import name clash
const CoursePage = Courses;
