import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { Award, BarChart3, Clock, EyeOff, Link2, Pencil, Pin, PinOff, ShieldAlert, Ticket, Trash2, User, Upload, X } from "lucide-react";
import { sepSurveyAPI } from "../../../services/api";
import toast from "react-hot-toast";
import { formatCreatedAt, isScheduled } from "./surveyListUtils";

function isActiveForPin(survey, status) {
  if (status !== "published") return false;
  if (survey.isPoll || survey.kind === "daily") return false;
  if (survey.visibility === "targeted" && !survey.alsoPublishToOthers) return false;
  const now = Date.now();
  if (survey.startDate && new Date(survey.startDate).getTime() > now) return false;
  if (survey.endDate && new Date(survey.endDate).getTime() < now) return false;
  return true;
}

export default function SurveyDetailBody({ survey, NAVY, refetchSurveys, onDeleted }) {
  const navigate = useNavigate();
  const [deletingId, setDeletingId] = useState(null);
  const [statusSaving, setStatusSaving] = useState(false);
  const [pinSaving, setPinSaving] = useState(false);
  const [testLinkBusy, setTestLinkBusy] = useState(false);
  const [status, setStatus] = useState(survey.status);
  const [pinnedToTop, setPinnedToTop] = useState(Boolean(survey.pinnedToTop));

  useEffect(() => {
    setStatus(survey.status);
    setPinnedToTop(Boolean(survey.pinnedToTop));
  }, [survey.status, survey.pinnedToTop]);

  const handleStatus = async (nextStatus) => {
    setStatusSaving(true);
    try {
      const res = await sepSurveyAPI.updateStatus(survey._id, nextStatus, { skipErrorToast: true });
      toast.success(res.data?.message || (nextStatus === "published" ? "Survey published" : "Survey unpublished"));
      const failedSends = (res.data?.sends || []).filter((send) => !send.ok);
      if (failedSends.length) {
        toast.error(
          `Could not schedule ${failedSends.length} cluster${failedSends.length === 1 ? "" : "s"}: ${
            failedSends.map((send) => send.message).join("; ")
          }`
        );
      }
      setStatus(nextStatus);
      if (nextStatus !== "published") setPinnedToTop(false);
      refetchSurveys?.();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update status");
    } finally {
      setStatusSaving(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(`Delete "${survey.title}"? This cannot be undone.`);
    if (!confirmed) return;
    setDeletingId(survey._id);
    try {
      await sepSurveyAPI.delete(survey._id, { skipErrorToast: true });
      toast.success("Survey deleted");
      refetchSurveys?.();
      onDeleted?.();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete survey");
    } finally {
      setDeletingId(null);
    }
  };

  const handlePin = async () => {
    const nextPinned = !pinnedToTop;
    setPinSaving(true);
    try {
      const res = await sepSurveyAPI.setPinnedToTop(survey._id, nextPinned, { skipErrorToast: true });
      toast.success(res.data?.message || (nextPinned ? "Survey pinned" : "Survey unpinned"));
      setPinnedToTop(Boolean(res.data?.data?.pinnedToTop));
      refetchSurveys?.();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update pin");
    } finally {
      setPinSaving(false);
    }
  };

  const canPin = isActiveForPin(survey, status);

  const handleCopyTestLink = async () => {
    if (survey.isPoll || survey.kind === "merchant_feedback") {
      toast.error("Test links are for full surveys");
      return;
    }
    setTestLinkBusy(true);
    try {
      const res = await sepSurveyAPI.createTestLink(survey._id, {}, { skipErrorToast: true });
      const url = res.data?.data?.url;
      if (!url) {
        toast.error("Test link was not returned");
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success(res.data?.message || "Test link copied (14 days)");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create test link");
    } finally {
      setTestLinkBusy(false);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-semibold text-gray-900">{survey.title}</h3>
          <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 border border-gray-200">
            {status}
          </span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 border border-gray-200">
            {survey.visibility === "targeted" ? "Targeted" : "Public"}
          </span>
          {survey.kind === "daily" && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              Daily
            </span>
          )}
          {survey.kind === "merchant_feedback" && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200">
              Merchant feedback
            </span>
          )}
          {survey.hasLogic && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-green-50 text-green-800 border border-green-200">
              Logic
            </span>
          )}
          {survey.visibility === "targeted" && survey.targetMode === "filters" && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-200">
              Filters
            </span>
          )}
          {survey.visibility === "targeted" && survey.alsoPublishToOthers && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
              Also public
            </span>
          )}
          {status !== "draft" && isScheduled(survey.startDate) && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              Scheduled
            </span>
          )}
          {pinnedToTop && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200">
              Pinned
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-4 mt-1.5 text-xs text-gray-500">
          <span className="flex items-center gap-1"><Award className="h-3.5 w-3.5" /> {survey.credits} credits</span>
          <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Created {formatCreatedAt(survey.createdAt)}</span>
          {survey.createdByName && (
            <span className="flex items-center gap-1"><User className="h-3.5 w-3.5" /> {survey.createdByName}</span>
          )}
          {typeof survey.responseCount === "number" && (
            <span className="flex items-center gap-1"><BarChart3 className="h-3.5 w-3.5" /> {survey.responseCount} response{survey.responseCount !== 1 ? "s" : ""}</span>
          )}
          {typeof survey.flaggedCount === "number" && survey.flaggedCount > 0 && (
            <span className="flex items-center gap-1 text-amber-700">
              <ShieldAlert className="h-3.5 w-3.5" /> {survey.flaggedCount} attention flag{survey.flaggedCount !== 1 ? "s" : ""}
            </span>
          )}
          {survey.linkedVoucherTitles?.length > 0 && (
            <span className="flex items-center gap-1"><Ticket className="h-3.5 w-3.5" /> {survey.linkedVoucherTitles.join(", ")}</span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0 flex-wrap">
        {status === "published" ? (
          <button
            type="button"
            onClick={() => handleStatus("archived")}
            disabled={statusSaving}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border border-gray-200 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <EyeOff className="h-3.5 w-3.5" /> Unpublish
          </button>
        ) : survey.kind === "merchant_feedback" ? null : (
          <button
            type="button"
            onClick={() => handleStatus("published")}
            disabled={statusSaving}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border disabled:opacity-50"
            style={{ borderColor: NAVY, color: NAVY }}
          >
            <Upload className="h-3.5 w-3.5" /> Publish
          </button>
        )}
        {(canPin || pinnedToTop) && (
          <button
            type="button"
            onClick={handlePin}
            disabled={pinSaving || (!canPin && !pinnedToTop)}
            title={
              pinnedToTop
                ? "Unpin from top of Available Surveys"
                : "Pin to top of Available Surveys (replaces any current pin)"
            }
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border border-gray-200 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            {pinnedToTop ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
            {pinnedToTop ? "Unpin" : "Pin to top"}
          </button>
        )}
        {!survey.isPoll && survey.kind !== "merchant_feedback" ? (
          <button
            type="button"
            onClick={handleCopyTestLink}
            disabled={testLinkBusy}
            title="Copy a 14-day public test link (responses saved separately)"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border border-amber-200 text-amber-900 hover:bg-amber-50 disabled:opacity-50"
          >
            <Link2 className="h-3.5 w-3.5" /> {testLinkBusy ? "…" : "Test link"}
          </button>
        ) : null}
        {survey.kind === "merchant_feedback" ? (
          <button
            type="button"
            onClick={() => navigate(`/admin/merchant-feedback/${survey._id}/responses`)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border border-gray-200 text-gray-700 hover:bg-gray-50"
          >
            <BarChart3 className="h-3.5 w-3.5" /> Responses
          </button>
        ) : null}
        <button
          onClick={() => navigate(`/admin/edit-sep-survey/${survey._id}`)}
          title="Edit survey, including matrix rows and scale labels"
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border transition-colors"
          style={{ borderColor: NAVY, color: NAVY }}
        >
          <Pencil className="h-3.5 w-3.5" /> Edit
        </button>
        <button
          onClick={handleDelete}
          disabled={deletingId === survey._id}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50"
        >
          <Trash2 className="h-3.5 w-3.5" /> Delete
        </button>
      </div>
    </div>
  );
}

export function SurveyDetailModal({ survey, NAVY, refetchSurveys, onClose }) {
  useEffect(() => {
    if (!survey) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [survey, onClose]);

  if (!survey) return null;
  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/40" onClick={onClose}>
      <div
        className="bg-white w-full max-w-2xl rounded-2xl shadow-xl p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <h2 className="text-lg font-bold text-gray-900">Survey details</h2>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100" aria-label="Close">
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>
        <SurveyDetailBody
          survey={survey}
          NAVY={NAVY}
          refetchSurveys={refetchSurveys}
          onDeleted={onClose}
        />
      </div>
    </div>,
    document.body
  );
}
