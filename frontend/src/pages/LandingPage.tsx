import { useNavigate, Link } from "react-router-dom";
import { Briefcase, Users, ArrowRight } from "lucide-react";
import MarthaAvatar from "../components/avatar/MarthaAvatar";
import { useAuth } from "../context/AuthContext";

export default function LandingPage() {
  const navigate = useNavigate();
  const { continueAsGuest } = useAuth();

  const cards = [
    {
      title: "Sign in",
      text: "MARTA employees: use your work email to reach internal policies and procedures. New here? You can create an account too.",
      icon: Briefcase,
      onClick: () => navigate("/login"),
    },
    {
      title: "Guest",
      text: "Ask about riding MARTA: routes, fares, accessibility and more. No account needed.",
      icon: Users,
      onClick: () => {
        continueAsGuest();
        navigate("/chat");
      },
    },
  ];

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-navy-950 px-4 py-10 text-white">
      <MarthaAvatar
        state="greeting"
        size={200}
        className="drop-shadow-[0_0_14px_rgba(255,255,255,0.35)]"
      />
      <h1 className="mt-4 text-3xl font-bold [text-shadow:0_2px_8px_rgba(0,0,0,0.45)]">
        Hi, I'm MARTHA
      </h1>
      <p className="mt-1 text-center text-sm text-slate-300">
        Metropolitan Atlanta Rapid Transit Human Assistant
      </p>

      <p className="mb-3 mt-8 font-medium text-slate-100">How would you like to continue?</p>
      <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
        {cards.map(({ title, text, icon: Icon, onClick }) => (
          <button
            key={title}
            onClick={onClick}
            className="group rounded-2xl border-2 border-orange-300/80 bg-navy-900/80 p-5 text-left transition hover:border-orange-200 hover:bg-navy-800 hover:shadow-[0_0_24px_rgba(253,186,116,0.25)] focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-200"
          >
            <Icon className="h-7 w-7 text-orange-300" />
            <h2 className="mt-3 text-lg font-semibold text-white">{title}</h2>
            <p className="mt-1 text-sm text-slate-200">{text}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-orange-300">
              Continue{" "}
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
          </button>
        ))}
      </div>

      <Link to="/atalanta" className="mt-8 text-sm text-slate-300 hover:text-orange-300">
        ATALANTA bus route assistant: coming soon
      </Link>
      <p className="mt-6 max-w-md text-center text-xs text-slate-400">
        Prototype: employee verification is simulated and uses no confidential MARTA data.
      </p>
    </main>
  );
}
