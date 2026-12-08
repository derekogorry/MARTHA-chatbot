import { Link } from "react-router-dom";
import { Bus } from "lucide-react";

export default function AtalantaPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-navy-950 px-4 text-center text-white">
      <Bus className="h-12 w-12 text-orange-300" />
      <h1 className="text-2xl font-bold">ATALANTA</h1>
      <p className="max-w-md text-slate-200">
        A bus route assistant for routes 85, 87 and 185. Coming soon.
      </p>
      <Link to="/" className="text-sm text-orange-300 hover:text-orange-200">
        Back to MARTHA
      </Link>
    </main>
  );
}
