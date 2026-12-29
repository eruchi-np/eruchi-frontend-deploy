import { Link, useLocation } from 'react-router-dom';
import eruchiLogo from '../../assets/eruchi-logo-horizontal.png';

export default function TestSurveyThanks() {
  const location = useLocation();
  const credits = Number(location.state?.wouldEarnCredits) || 0;
  const gold = Number(location.state?.wouldEarnGold) || 0;
  const title = location.state?.surveyTitle || 'Test survey';

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <img src={eruchiLogo} alt="eRuchi" className="h-8 w-auto mb-5" />
        <p className="text-xs font-semibold uppercase tracking-wide text-amber-700 mb-2">
          Test survey
        </p>
        <h1 className="text-xl font-bold text-slate-900 mb-2">Thanks — response saved</h1>
        <p className="text-sm text-slate-600 mb-4">
          Your answers and timings for “{title}” were stored for review only. No credits or
          Ruchi Gold were awarded.
        </p>
        {(credits > 0 || gold > 0) && (
          <p className="text-sm text-slate-700 mb-5 rounded-xl bg-slate-100 px-3 py-2">
            Would have earned
            {credits > 0 ? ` ${credits} credits` : ''}
            {credits > 0 && gold > 0 ? ' and' : ''}
            {gold > 0 ? ` ${gold} Ruchi Gold` : ''}
            .
          </p>
        )}
        <Link
          to="/"
          className="inline-flex items-center justify-center w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white hover:bg-slate-800"
        >
          Back to eRuchi
        </Link>
      </div>
    </div>
  );
}
