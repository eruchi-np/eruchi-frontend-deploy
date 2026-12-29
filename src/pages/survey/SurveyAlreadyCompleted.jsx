import { HOME_PILL_LG, HOME_PILL_BLUE, HOME_PILL_GHOST } from "../../components/homepage/homeShellStyles";
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import skyBg from "../../assets/home/sky.jpg";
import eruchiLogo from "../../assets/eruchi-logo-horizontal.png";

export default function SurveyAlreadyCompleted() {
  const navigate = useNavigate();
  const location = useLocation();
  const title =
    (typeof location.state?.title === "string" && location.state.title.trim()) ||
    "This survey";

  return (
    <div className="min-h-screen bg-white">
      <header className="relative overflow-hidden">
        <img className="absolute inset-0 h-full w-full object-cover" src={skyBg} alt="" />
        <div className="absolute inset-0 bg-[#0c1520]/55" />
        <div className="relative mx-auto max-w-3xl px-5 pb-10 pt-8 sm:px-8">
          <img src={eruchiLogo} alt="eRuchi" className="h-8 w-auto brightness-0 invert" />
          <h1 className="mt-8 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            You already completed this survey
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-white/85">
            {title} is already on your activity. Pick another survey to keep earning.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-8 sm:px-8">
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            className={`${HOME_PILL_LG} ${HOME_PILL_BLUE}`}
            onClick={() => navigate("/standalone-surveys")}
          >
            Browse surveys
          </button>
          <button
            type="button"
            className={`${HOME_PILL_LG} ${HOME_PILL_GHOST}`}
            onClick={() => navigate("/")}
          >
            Go home
          </button>
        </div>
      </main>
    </div>
  );
}
