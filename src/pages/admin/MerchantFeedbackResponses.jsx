import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { sepSurveyAPI } from '../../services/api';

const PAGE_SIZE = 50;

const formatAnswer = (value) => {
  if (value == null) return '';
  if (Array.isArray(value)) return value.map(formatAnswer).join(', ');
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
};

const csvCell = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;

export default function MerchantFeedbackResponses() {
  const { surveyId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await sepSurveyAPI.listMerchantFeedbackResponses(
        surveyId,
        { page, limit: PAGE_SIZE },
        { skipErrorToast: true }
      );
      setData(res.data?.data || null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not load responses');
    } finally {
      setLoading(false);
    }
  }, [surveyId, page]);

  useEffect(() => {
    load();
  }, [load]);

  const questions = useMemo(() => {
    const seen = new Set();
    (data?.responses || []).forEach((row) => {
      Object.keys(row.responses || {}).forEach((key) => seen.add(key));
    });
    return [...seen];
  }, [data]);

  const downloadCsv = () => {
    if (!data?.responses?.length) return;
    const header = ['Submitted', 'Account', 'Credits', 'UTM source', 'UTM medium', 'UTM campaign', ...questions];
    const lines = [header.map(csvCell).join(',')];
    data.responses.forEach((row) => {
      const cells = [
        new Date(row.createdAt).toISOString(),
        row.claimed ? row.userName || 'Claimed' : 'Guest',
        row.creditsGranted ?? row.creditsPending ?? 0,
        row.utmSource,
        row.utmMedium,
        row.utmCampaign,
        ...questions.map((q) => formatAnswer(row.responses?.[q])),
      ];
      lines.push(cells.map(csvCell).join(','));
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `merchant-feedback-${surveyId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalPages = Math.max(1, Math.ceil((data?.total || 0) / PAGE_SIZE));

  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-4 flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">{data?.survey?.title || 'Merchant feedback'}</h1>
          <p className="text-sm text-gray-500">
            {data?.survey?.merchantName ? `${data.survey.merchantName} · ` : ''}
            {data?.total ?? 0} response{data?.total === 1 ? '' : 's'}
          </p>
        </div>
        <button
          type="button"
          onClick={downloadCsv}
          disabled={!data?.responses?.length}
          className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <Download className="h-4 w-4" /> Download CSV
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
        </div>
      ) : !data?.responses?.length ? (
        <p className="rounded-xl border border-dashed border-gray-200 p-10 text-center text-sm text-gray-500">
          No responses yet.
        </p>
      ) : (
        <div className="space-y-3">
          {data.responses.map((row) => (
            <article key={row._id} className="rounded-xl border border-gray-200 bg-white p-4">
              <header className="mb-3 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                <span>{new Date(row.createdAt).toLocaleString()}</span>
                <span className="rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5">
                  {row.claimed ? row.userName || 'Claimed account' : 'Guest, reward unclaimed'}
                </span>
                {row.utmSource ? (
                  <span className="rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5">
                    {row.utmSource}
                    {row.utmCampaign ? ` / ${row.utmCampaign}` : ''}
                  </span>
                ) : null}
              </header>
              <dl className="space-y-2">
                {Object.entries(row.responses || {}).map(([question, answer]) => (
                  <div key={question}>
                    <dt className="text-xs font-medium text-gray-500">{question}</dt>
                    <dd className="text-sm text-gray-900">{formatAnswer(answer) || '—'}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      )}

      {totalPages > 1 ? (
        <div className="mt-5 flex items-center justify-center gap-3 text-sm">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="rounded-lg border border-gray-200 px-3 py-1.5 disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-gray-500">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="rounded-lg border border-gray-200 px-3 py-1.5 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      ) : null}
    </div>
  );
}
