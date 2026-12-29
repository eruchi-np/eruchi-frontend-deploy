import { HOME_PILL_LG, HOME_PILL_BLUE } from "../../components/homepage/homeShellStyles";
import React, { useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { sepSurveyAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { rememberReturnPath } from "../../utils/auth";

/**
 * Meta direct survey link: /ds/:code
 * Resolves the code, then sends the visitor to that survey with ?l=code.
 * The survey page and onboarding only treat a visit as the direct path when ?l= is present.
 */
export default function DirectSurveyEntry() {
  const { code } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [target, setTarget] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    sepSurveyAPI
      .resolveDirectLink(code, { skipErrorToast: true })
      .then((res) => {
        const surveyId = res.data?.data?.surveyId;
        if (cancelled) return;
        if (!surveyId) {
          setFailed(true);
          return;
        }
        setTarget(`/standalone-survey/${surveyId}?l=${encodeURIComponent(code)}`);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [code]);

  useEffect(() => {
    if (!target || authLoading) return;
    if (!user) {
      rememberReturnPath(target);
      navigate("/login", { replace: true, state: { from: target } });
    }
  }, [target, authLoading, user, navigate]);

  if (failed) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-6 text-center">
        <h1 className="text-xl font-bold text-[#0c1520]">This link is not active</h1>
        <p className="max-w-sm text-sm text-[#5b6470]">
          The survey link you opened has ended or was turned off. You can still find surveys on eRuchi.
        </p>
        <button
          type="button"
          className={`${HOME_PILL_LG} ${HOME_PILL_BLUE}`}
          onClick={() => navigate("/")}
        >
          Go to eRuchi
        </button>
      </div>
    );
  }

  if (target && !authLoading && user) {
    return <Navigate to={target} replace />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-white">
      <Loader2 className="h-8 w-8 animate-spin text-[#0c1520]" />
    </div>
  );
}
