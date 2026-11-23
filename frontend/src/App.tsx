import { Routes, Route, Outlet } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import PublicLayout from "@/components/layout/PublicLayout";
import ClerkAuthProvider from "@/components/auth/ClerkAuthProvider";
import Home from "@/pages/Home";
import Services from "@/pages/Services";
import ServiceDetail from "@/pages/ServiceDetail";
import About from "@/pages/About";
import Industries from "@/pages/Industries";
import Contact from "@/pages/Contact";
import Quote from "@/pages/Quote";
import Demo from "@/pages/Demo";
import Confirmation from "@/pages/Confirmation";
import Privacy from "@/pages/Privacy";
import ReportDownload from "@/pages/ReportDownload";
import Status from "@/pages/Status";
import NotFound from "@/pages/NotFound";
import { SignInPage, SignUpPage } from "@/pages/AuthPages";
import AdminPage from "@/pages/admin/AdminPage";

// Clerk only wraps staff routes, so public pages never wait on auth config.
function AuthArea() {
  return (
    <ClerkAuthProvider>
      <Outlet />
    </ClerkAuthProvider>
  );
}

export default function App() {
  return (
    <>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:slug" element={<ServiceDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/industries" element={<Industries />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/quote" element={<Quote />} />
          <Route path="/demo" element={<Demo />} />
          <Route path="/confirmation" element={<Confirmation />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/report/:token" element={<ReportDownload />} />
          <Route path="/status" element={<Status />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route element={<AuthArea />}>
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/sign-in/*" element={<SignInPage />} />
          <Route path="/sign-up/*" element={<SignUpPage />} />
        </Route>
      </Routes>
      <Toaster richColors />
    </>
  );
}
