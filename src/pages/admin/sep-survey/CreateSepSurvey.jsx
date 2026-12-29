// Create or edit a standalone survey. Settings, questions, and publish.

import React, { useMemo, useState } from 'react';
import { ArrowLeft, Copy, Download, Eye, Link2, Save, Loader2, ClipboardList } from 'lucide-react';
import toast from 'react-hot-toast';
import SurveySettings from './SurveySettings.jsx';
import SurveyQuestions from './SurveyQuestions.jsx';
import SavedSurveyPicker from './SavedSurveyPicker.jsx';
import DraftFolderSelect from './DraftFolderSelect.jsx';
import useSepSurveyForm from './useSepSurveyForm.js';
import { countActiveTargetFilters } from './targetFilterUtils.js';
import StandaloneSurvey from '../../survey/StandaloneSurvey.jsx';
import { buildPreviewSurvey } from './previewSurvey.js';
import { merchantFeedbackAPI, sepSurveyAPI } from '../../../services/api';

export { SATISFACTION_SCALE } from './sepSurveyDefaults.js';

const EMPTY_UTMS = {
  utmSource: '',
  utmMedium: '',
  utmCampaign: '',
  utmContent: '',
  utmTerm: '',
};

const CreateSepSurvey = () => {
  const {
    loading,
    pendingAction,
    autosaveLabel,
    autosaveFailed,
    isDirty,
    clusters,
    clustersLoading,
    merchants,
    merchantsLoading,
    formData,
    activeSurveyId,
    isSprint,
    sprintDay,
    isEditMode,
    initialLoading,
    questionTypes,
    metricTagOptions,
    statusOptions,
    visibilityOptions,
    kindOptions,
    logicTextOnlyLocked,
    logicRewardSummary,
    handleInputChange,
    toggleCluster,
    needsPublicWindow,
    handleQuestionChange,
    patchQuestion,
    handleOptionChange,
    addOption,
    removeOption,
    handleRowChange,
    addRow,
    removeRow,
    moveRow,
    moveOption,
    applySatisfactionScale,
    addQuestion,
    removeQuestion,
    moveQuestion,
    handleSubmit,
    handleSave,
    lastSavedStatus,
    generateMerchantFeedbackLink,
    ensureSavedForDirectLink,
    createShareableTestLink,
    leaveWithoutSaving,
    getMinPublishedDate,
    getQuestionTypeData,
    savedDrafts,
    savedDraftsLoading,
    loadingSavedId,
    applySavedSurvey,
    deleteSavedSurvey,
    refreshSavedDrafts,
    canLoadSavedSurvey,
  } = useSepSurveyForm();

  const [leaveOpen, setLeaveOpen] = useState(false);
  const [selectedSavedId, setSelectedSavedId] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [utmForm, setUtmForm] = useState(EMPTY_UTMS);
  const [generatedLink, setGeneratedLink] = useState(null);
  const [testLinkModalOpen, setTestLinkModalOpen] = useState(false);
  const [testLink, setTestLink] = useState(null);
  const [testResultsOpen, setTestResultsOpen] = useState(false);
  const [testResponses, setTestResponses] = useState([]);
  const [testResponsesLoading, setTestResponsesLoading] = useState(false);

  const isMerchantFeedback = formData.kind === 'merchant_feedback';
  const canShareTestLink = !formData.isPoll && !isMerchantFeedback;

  const previewSurvey = useMemo(() => buildPreviewSurvey(formData), [formData]);

  const requestLeave = () => {
    if (!isDirty) {
      leaveWithoutSaving();
      return;
    }
    setLeaveOpen(true);
  };

  const kindLabel = kindOptions.find((o) => o.value === formData.kind)?.label || formData.kind;
  const visibilityLabel = visibilityOptions.find((o) => o.value === formData.visibility)?.label || formData.visibility;
  const statusLabel = statusOptions.find((o) => o.value === formData.status)?.label || formData.status;
  const selectedClusters = clusters.filter((c) => formData.clusterIds.includes(String(c._id)));
  const descriptionPreview = formData.description?.trim()
    ? (formData.description.trim().length > 120
      ? `${formData.description.trim().slice(0, 120)}…`
      : formData.description.trim())
    : '—';
  const formatDateTime = (value) => {
    if (!value) return '—';
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? value : d.toLocaleString();
  };

  const summaryItems = [
    { label: 'Survey ID', value: activeSurveyId || '—' },
    { label: 'Title', value: formData.title?.trim() || '—' },
    { label: 'Description', value: descriptionPreview },
    ...(!isSprint
      ? [{ label: 'Format', value: formData.isPoll ? 'Quick poll' : kindLabel }]
      : []),
    ...(!isSprint ? [{ label: 'Visibility', value: visibilityLabel }] : []),
    { label: 'Status', value: statusLabel },
    { label: 'Credits', value: formData.isPoll ? 'None' : String(formData.credits ?? 0) },
    ...(!formData.isPoll && Number(formData.goldReward) > 0
      ? [{ label: 'Ruchi Gold', value: String(formData.goldReward) }]
      : []),
    { label: 'Estimated time', value: formData.estimatedMinutes ? `${formData.estimatedMinutes} min` : '—' },
    ...(!isSprint && formData.visibility === 'targeted' && formData.targetMode === 'filters'
      ? [
          { label: 'Target by', value: 'Filters (checked live)' },
          {
            label: 'Filters',
            value: (() => {
              const active = countActiveTargetFilters(formData.targetFilters);
              return active ? `${active} filter${active === 1 ? '' : 's'} set` : 'None set yet';
            })(),
          },
        ]
      : []),
    ...(!isSprint && formData.visibility === 'targeted' && formData.targetMode !== 'filters'
      ? [
          { label: 'Validity after send', value: `${formData.validityDays} day${formData.validityDays !== 1 ? 's' : ''}` },
          {
            label: 'Clusters',
            value: selectedClusters.length
              ? selectedClusters.map((c) => c.name).join(', ')
              : 'None selected',
          },
          ...(formData.clusterIds.length > 0
            ? [{ label: 'Send to clusters on', value: formatDateTime(formData.clusterSendAt) }]
            : []),
          {
            label: 'Also publish to others',
            value: formData.alsoPublishToOthers ? 'Yes' : 'No',
          },
        ]
      : []),
    ...(needsPublicWindow
      ? [
          {
            label: formData.visibility === 'targeted'
              ? (formData.targetMode === 'filters' ? 'Opens on' : 'Publish to others on')
              : 'Published date',
            value: (() => {
              const dates = [
                formData.publishedAt,
                ...((!isEditMode && Array.isArray(formData.extraPublishedAts))
                  ? formData.extraPublishedAts
                  : []),
              ].filter(Boolean);
              if (!dates.length) return '—';
              return dates.map((value) => formatDateTime(value)).join(' · ');
            })(),
          },
          {
            label: 'Available for',
            value: `${formData.availableDays} day${formData.availableDays !== 1 ? 's' : ''}`,
          },
        ]
      : []),
  ];

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <button
              type="button"
              onClick={requestLeave}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors shrink-0"
            >
              <ArrowLeft className="h-5 w-5 text-gray-600" />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                {isSprint
                  ? `${isEditMode ? 'Edit' : 'Create'} 15-day survey · Day ${sprintDay}`
                  : (isEditMode ? 'Edit Standalone Survey' : 'Create Standalone Survey')}
              </h1>
              <p className="text-sm text-gray-500">
                {isSprint
                  ? 'This preset stays on Daily Sprint until the user finishes it'
                  : (isEditMode ? 'Admins and customer admins can edit questions, rows, and scale labels any time' : 'Independent survey (not tied to a campaign)')}
              </p>
              {autosaveLabel ? (
                <p className={`text-xs mt-1 ${autosaveFailed ? 'text-amber-700' : 'text-gray-400'}`}>{autosaveLabel}</p>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-28">
        <form onSubmit={handleSubmit} className="space-y-6">
          {canLoadSavedSurvey ? (
            <SavedSurveyPicker
              drafts={savedDrafts}
              loading={savedDraftsLoading}
              loadingId={loadingSavedId}
              disabled={loading}
              selectedId={selectedSavedId}
              draftCategoryId={formData.draftCategoryId || ''}
              onDraftCategoryChange={(value) => handleInputChange('draftCategoryId', value)}
              onSelect={async (id) => {
                setSelectedSavedId(id);
                if (id) await applySavedSurvey(id);
              }}
              onDelete={deleteSavedSurvey}
              onDraftMoved={refreshSavedDrafts}
            />
          ) : null}

          {isEditMode && !isSprint && formData.status === 'draft' ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5">
              <h2 className="text-sm font-medium text-gray-900">Draft folder</h2>
              <p className="text-sm text-gray-500 mt-1">
                Move this saved survey between shared folders. Save changes to apply.
              </p>
              <div className="mt-3">
                <DraftFolderSelect
                  id="edit-draft-folder"
                  label="Folder"
                  value={formData.draftCategoryId || ''}
                  onChange={(value) => handleInputChange('draftCategoryId', value)}
                  disabled={loading}
                />
              </div>
            </div>
          ) : null}

          <SurveySettings
            clusters={clusters}
            clustersLoading={clustersLoading}
            formData={formData}
            getMinPublishedDate={getMinPublishedDate}
            handleInputChange={handleInputChange}
            isEditMode={isEditMode}
            isSprint={isSprint}
            kindOptions={kindOptions}
            merchants={merchants}
            merchantsLoading={merchantsLoading}
            needsPublicWindow={needsPublicWindow}
            statusOptions={statusOptions}
            surveyId={activeSurveyId}
            onEnsureSavedForDirectLink={ensureSavedForDirectLink}
            toggleCluster={toggleCluster}
            visibilityOptions={visibilityOptions}
            structureLocked={logicTextOnlyLocked}
          />

          <SurveyQuestions
            addOption={addOption}
            addQuestion={addQuestion}
            addRow={addRow}
            applySatisfactionScale={applySatisfactionScale}
            formData={formData}
            getQuestionTypeData={getQuestionTypeData}
            handleOptionChange={handleOptionChange}
            handleQuestionChange={handleQuestionChange}
            patchQuestion={patchQuestion}
            handleRowChange={handleRowChange}
            metricTagOptions={metricTagOptions}
            moveOption={moveOption}
            moveRow={moveRow}
            questionTypes={questionTypes}
            removeOption={removeOption}
            removeQuestion={removeQuestion}
            moveQuestion={moveQuestion}
            removeRow={removeRow}
            logicTextOnlyLocked={logicTextOnlyLocked}
            logicRewardSummary={logicRewardSummary}
            onPreview={() => setPreviewOpen(true)}
          />

          {/* Submit Bar */}
          <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 sticky bottom-16 md:bottom-0 shadow-lg">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    {isMerchantFeedback ? 'Ready for the QR?' : 'Ready to Publish?'}
                  </h3>
                  <p className="text-sm text-gray-600">
                    Survey with {formData.questions.length} question{formData.questions.length !== 1 ? 's' : ''}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {isMerchantFeedback
                      ? lastSavedStatus === 'published'
                        ? 'Save keeps this form live, so its link and QR keep working. Use Unpublish in the survey list to take it offline.'
                        : 'Save keeps a reusable draft template. Generate link creates the public QR for this merchant — it never appears in Available Surveys.'
                      : lastSavedStatus === 'published'
                        ? 'Save keeps this survey published, including the clusters and send time. Set Status to Draft and use Save Changes to unpublish.'
                        : 'Save keeps a private draft, including the clusters and send time. The send is queued when you create or publish it. Drafts also autosave every 15 seconds when ready.'}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 shrink-0 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setPreviewOpen(true)}
                    className="flex items-center justify-center gap-2 px-8 py-3 border-2 border-gray-300 text-gray-800 rounded-xl font-medium hover:bg-gray-50 transition-all"
                  >
                    <Eye className="h-5 w-5" />
                    Preview
                  </button>

                  {canShareTestLink ? (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={async () => {
                        const result = await createShareableTestLink();
                        if (result.ok) {
                          setTestLink(result.link);
                          setTestLinkModalOpen(true);
                          try {
                            await navigator.clipboard.writeText(result.link.url);
                            toast.success('Test link copied');
                          } catch {
                            /* modal still shows the URL */
                          }
                        }
                      }}
                      className="flex items-center justify-center gap-2 px-8 py-3 border-2 border-amber-500 text-amber-900 rounded-xl font-medium hover:bg-amber-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      {pendingAction === 'testLink' ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          Creating link...
                        </>
                      ) : (
                        <>
                          <Link2 className="h-5 w-5" />
                          Copy test link
                        </>
                      )}
                    </button>
                  ) : null}

                  {canShareTestLink && activeSurveyId ? (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={async () => {
                        setTestResultsOpen(true);
                        setTestResponsesLoading(true);
                        try {
                          const res = await sepSurveyAPI.listTestResponses(activeSurveyId, {
                            skipErrorToast: true,
                          });
                          setTestResponses(res.data?.data || []);
                        } catch (err) {
                          toast.error(err.response?.data?.message || 'Could not load test responses');
                          setTestResponses([]);
                        } finally {
                          setTestResponsesLoading(false);
                        }
                      }}
                      className="flex items-center justify-center gap-2 px-8 py-3 border-2 border-gray-300 text-gray-800 rounded-xl font-medium hover:bg-gray-50 disabled:opacity-50 transition-all"
                    >
                      <ClipboardList className="h-5 w-5" />
                      Test results
                    </button>
                  ) : null}

                  <button
                    type="button"
                    onClick={requestLeave}
                    className="px-8 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-all"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 px-8 py-3 border-2 border-indigo-600 text-indigo-700 rounded-xl font-medium hover:bg-indigo-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    {pendingAction === 'save' ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-5 w-5" />
                        Save
                      </>
                    )}
                  </button>

                  {isMerchantFeedback ? (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => {
                        setUtmForm({
                          utmSource: formData.utmSource || '',
                          utmMedium: formData.utmMedium || '',
                          utmCampaign: formData.utmCampaign || '',
                          utmContent: formData.utmContent || '',
                          utmTerm: formData.utmTerm || '',
                        });
                        setGeneratedLink(null);
                        setLinkModalOpen(true);
                      }}
                      className="flex items-center justify-center gap-2 px-8 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md"
                    >
                      {pendingAction === 'generate' ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Link2 className="h-5 w-5" />
                          Generate link
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex items-center justify-center gap-2 px-8 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md"
                    >
                      {pendingAction === 'publish' ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          {isEditMode ? 'Saving...' : 'Creating...'}
                        </>
                      ) : (
                        <>
                          <Save className="h-5 w-5" />
                          {isEditMode ? 'Save Changes' : 'Create Survey'}
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-3">
                  Survey information
                </p>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                  {summaryItems.map((item) => (
                    <div key={item.label} className="min-w-0">
                      <dt className="text-xs text-gray-500">{item.label}</dt>
                      <dd className="text-sm text-gray-900 break-words">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </form>
      </div>

      {linkModalOpen ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/40">
          <div
            className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto"
            role="dialog"
            aria-labelledby="mf-link-title"
          >
            <h2 id="mf-link-title" className="text-lg font-bold text-gray-900">
              Generate merchant feedback link
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              Optional UTMs are baked into the QR URL (same rules as Insights lead links).
            </p>

            {!generatedLink ? (
              <div className="mt-4 space-y-3">
                {[
                  ['utmSource', 'Source'],
                  ['utmMedium', 'Medium'],
                  ['utmCampaign', 'Campaign'],
                  ['utmContent', 'Content'],
                  ['utmTerm', 'Term'],
                ].map(([key, label]) => (
                  <div key={key}>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">{label}</label>
                    <input
                      type="text"
                      value={utmForm[key]}
                      onChange={(e) => setUtmForm((prev) => ({ ...prev, [key]: e.target.value }))}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder={`utm_${label.toLowerCase()}`}
                    />
                  </div>
                ))}
                <div className="mt-5 flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setLinkModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-medium hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={async () => {
                      const result = await generateMerchantFeedbackLink(utmForm);
                      if (result.ok) setGeneratedLink(result.link);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {pendingAction === 'generate' ? 'Generating…' : 'Generate'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Public URL</p>
                  <p className="mt-1 text-sm text-gray-900 break-all bg-gray-50 border border-gray-200 rounded-xl px-3 py-2">
                    {generatedLink.url}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(generatedLink.url);
                        toast.success('Link copied');
                      } catch {
                        toast.error('Could not copy');
                      }
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-300 text-sm font-medium text-gray-800 hover:bg-gray-50"
                  >
                    <Copy className="h-4 w-4" />
                    Copy link
                  </button>
                  <a
                    href={merchantFeedbackAPI.qrUrl(generatedLink.token, { download: true })}
                    download={`merchant-feedback-${generatedLink.token}.png`}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-sm font-medium text-white hover:bg-indigo-700"
                  >
                    <Download className="h-4 w-4" />
                    Download QR
                  </a>
                </div>
                <div className="flex justify-center rounded-xl border border-gray-200 bg-white p-4">
                  <img
                    src={merchantFeedbackAPI.qrUrl(generatedLink.token)}
                    alt="Merchant feedback QR"
                    className="h-48 w-48"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setLinkModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-medium hover:bg-gray-50"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}

      {testLinkModalOpen && testLink ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/40">
          <div
            className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-5 sm:p-6"
            role="dialog"
            aria-labelledby="test-link-title"
          >
            <h2 id="test-link-title" className="text-lg font-bold text-gray-900">
              Shareable test link
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              Anyone with this link can take the survey. Responses and timings are stored separately
              from live survey data. No credits or Gold are awarded. Expires in 14 days.
            </p>
            <div className="mt-4">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">URL</p>
              <p className="mt-1 text-sm text-gray-900 break-all bg-gray-50 border border-gray-200 rounded-xl px-3 py-2">
                {testLink.url}
              </p>
              {testLink.expiresAt ? (
                <p className="mt-2 text-xs text-gray-500">
                  Expires {new Date(testLink.expiresAt).toLocaleString()}
                </p>
              ) : null}
            </div>
            <div className="mt-5 flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
              <button
                type="button"
                onClick={() => setTestLinkModalOpen(false)}
                className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-medium hover:bg-gray-50"
              >
                Done
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(testLink.url);
                    toast.success('Test link copied');
                  } catch {
                    toast.error('Could not copy');
                  }
                }}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 text-white font-medium hover:bg-amber-700"
              >
                <Copy className="h-4 w-4" />
                Copy again
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {testResultsOpen ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/40">
          <div
            className="bg-white w-full max-w-2xl rounded-2xl shadow-xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto"
            role="dialog"
            aria-labelledby="test-results-title"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="test-results-title" className="text-lg font-bold text-gray-900">
                  Test responses
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Separate from live website responses. Includes per-question timings.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTestResultsOpen(false)}
                className="px-3 py-1.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100"
              >
                Close
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!activeSurveyId || testResponsesLoading}
                onClick={async () => {
                  if (!activeSurveyId) return;
                  try {
                    const res = await sepSurveyAPI.exportTestResponsesCsv(activeSurveyId, {
                      skipErrorToast: true,
                    });
                    const url = window.URL.createObjectURL(new Blob([res.data]));
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `test-responses-${activeSurveyId}.csv`;
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    window.URL.revokeObjectURL(url);
                    toast.success('CSV downloaded');
                  } catch (err) {
                    toast.error(
                      err.response?.status === 404
                        ? 'No test responses yet'
                        : err.response?.data?.message || 'Failed to export'
                    );
                  }
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-300 text-sm font-medium text-gray-800 hover:bg-gray-50 disabled:opacity-50"
              >
                <Download className="h-4 w-4" />
                Download CSV
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {testResponsesLoading ? (
                <p className="text-sm text-gray-500">Loading…</p>
              ) : testResponses.length === 0 ? (
                <p className="text-sm text-gray-500">No test responses yet.</p>
              ) : (
                testResponses.map((row) => {
                  const seconds = row.timing?.totalDurationMs
                    ? (Number(row.timing.totalDurationMs) / 1000).toFixed(1)
                    : '—';
                  return (
                    <div
                      key={row.id}
                      className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-3 text-sm"
                    >
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-gray-800">
                        <span className="font-medium">
                          {row.participantLabel || 'Anonymous'}
                        </span>
                        <span className="text-gray-500">
                          {row.createdAt ? new Date(row.createdAt).toLocaleString() : ''}
                        </span>
                        <span className="text-gray-500">{seconds}s total</span>
                        {row.flagged ? (
                          <span className="text-amber-700">Attention flagged</span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                        Would earn {row.wouldEarnCredits || 0} credits
                        {row.wouldEarnGold > 0 ? ` + ${row.wouldEarnGold} Gold` : ''}
                        {row.endedEarly ? ' · ended early' : ''}
                      </p>
                      {(row.timing?.questions || []).some((q) => q.durationMs > 0) ? (
                        <ul className="mt-2 space-y-0.5 text-xs text-gray-600">
                          {row.timing.questions
                            .filter((q) => q.durationMs > 0)
                            .map((q) => (
                              <li key={q.questionText} className="flex justify-between gap-3">
                                <span className="truncate">{q.questionText}</span>
                                <span className="shrink-0 tabular-nums">
                                  {(Number(q.durationMs) / 1000).toFixed(1)}s
                                </span>
                              </li>
                            ))}
                        </ul>
                      ) : null}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      ) : null}

      {leaveOpen ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/40">
          <div
            className="bg-white w-full max-w-md rounded-2xl shadow-xl p-5 sm:p-6"
            role="dialog"
            aria-labelledby="leave-survey-title"
          >
            <h2 id="leave-survey-title" className="text-lg font-bold text-gray-900">
              Leave without saving?
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              Your questions stay in this browser so you can come back. A server draft only updates when the form is complete enough to autosave.
            </p>
            <div className="mt-5 flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
              <button
                type="button"
                onClick={() => setLeaveOpen(false)}
                className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-medium hover:bg-gray-50"
              >
                Stay
              </button>
              <button
                type="button"
                onClick={() => {
                  setLeaveOpen(false);
                  leaveWithoutSaving();
                }}
                className="px-5 py-2.5 rounded-xl bg-red-600 text-white font-medium hover:bg-red-700"
              >
                Leave
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {previewOpen ? (
        <div className="fixed inset-0 z-[90] bg-white overflow-auto">
          <StandaloneSurvey
            key="logic-preview"
            previewMode
            previewSurvey={previewSurvey}
            onExitPreview={() => setPreviewOpen(false)}
          />
        </div>
      ) : null}
    </div>
  );
};

export default CreateSepSurvey;
