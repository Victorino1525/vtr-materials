import { Link } from "react-router-dom";
import Seo from "@/components/Seo";

export default function NotFound() {
  return (
    <section className="bg-vtr-black text-white min-h-[60vh] flex items-center" data-testid="not-found">
      <Seo title="Page not found | VTR NDT" description="The page you requested could not be found." noindex />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <p className="eyebrow text-sm text-vtr-bright">404</p>
        <h1 className="mt-3 font-heading text-4xl sm:text-5xl font-bold uppercase">Page not found</h1>
        <p className="mt-4 text-gray-400">The page you're looking for doesn't exist or has moved.</p>
        <div className="mt-8 flex gap-3">
          <Link to="/" className="gold-gradient rounded-md px-6 py-3 font-heading font-semibold text-vtr-black" data-testid="not-found-home-link">Go Home</Link>
          <Link to="/quote" className="rounded-md border-2 border-vtr-gold px-6 py-3 font-heading font-semibold" data-testid="not-found-quote-link">Request a Quote</Link>
        </div>
      </div>
    </section>
  );
}
