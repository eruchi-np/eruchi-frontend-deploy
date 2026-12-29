// Create or edit a voucher offer, including feedback and public surveys.

import { MessageSquarePlus, Plus, ShieldAlert, X } from 'lucide-react';
import {
  DAYS_OF_WEEK,
  NAVY,
  SPLIT_PURCHASE_COOLDOWN_DAYS,
  TRIGGER_OPTIONS,
  prefillEruchiShare,
  sharesSumOk,
} from './businessShared.js';

export default function VoucherOfferModal({
  addFeedbackSurveyRow,
  addPriceListRow,
  addPublicSurveyRow,
  availableSurveys,
  closeVoucherModal,
  editingOffer,
  handleVoucherSubmit,
  inputCls,
  removeFeedbackSurveyRow,
  removePriceListRow,
  removePublicSurveyRow,
  selectedBusinessForModal,
  setVoucherForm,
  surveysLoading,
  toggleAvailableDay,
  updateFeedbackSurveyRow,
  updatePriceListRow,
  updatePublicSurveyRow,
  vField,
  voucherForm,
  voucherModalError,
  voucherSubmitLoading,
}) {
  const isSplit = Boolean(voucherForm.isSplitCost);
  const shareMismatch = isSplit
    && voucherForm.discountValue !== ''
    && voucherForm.merchantShareOfPrice !== ''
    && voucherForm.eruchiShareOfPrice !== ''
    && !sharesSumOk(
      voucherForm.merchantShareOfPrice,
      voucherForm.eruchiShareOfPrice,
      voucherForm.discountValue,
    );

  const setVoucherType = (split) => {
    setVoucherForm((f) => {
      if (split) {
        const discountValue = f.discountValue;
        const merchant = f.merchantShareOfPrice;
        return {
          ...f,
          isSplitCost: true,
          discountType: 'percentage',
          approxValue: '',
          perUserMonthlyLimit: '',
          totalStock: '',
          currency: f.currency || 'ruchi_credits',
          eruchiShareOfPrice:
            f.eruchiShareOfPrice !== ''
              ? f.eruchiShareOfPrice
              : prefillEruchiShare(discountValue, merchant),
        };
      }
      return {
        ...f,
        isSplitCost: false,
        voucherPrice: '',
        merchantShareOfPrice: '',
        eruchiShareOfPrice: '',
        currency: 'ruchi_credits',
        monthlyStock: '',
        perUserMonthlyLimit: f.perUserMonthlyLimit || '5',
      };
    });
  };

  const onDiscountOrMerchantChange = (key, value) => {
    setVoucherForm((f) => {
      const next = { ...f, [key]: value };
      if (!f.isSplitCost) return next;
      const discount = key === 'discountValue' ? value : f.discountValue;
      const merchant = key === 'merchantShareOfPrice' ? value : f.merchantShareOfPrice;
      next.eruchiShareOfPrice = prefillEruchiShare(discount, merchant);
      return next;
    });
  };

  return (
    <>
      {selectedBusinessForModal && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/40 px-4 pt-16 pb-4 sm:py-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl max-h-[calc(100vh-5.5rem)] sm:max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-lg font-bold text-gray-900">{editingOffer ? 'Edit Voucher Offer' : 'Add Voucher Offer'}</h3>
                <p className="text-xs text-gray-500 mt-0.5">for {selectedBusinessForModal.name}</p>
              </div>
              <button onClick={closeVoucherModal} className="text-gray-400 hover:text-gray-700 font-medium text-lg leading-none">✕</button>
            </div>

            <form onSubmit={handleVoucherSubmit} className="flex flex-col gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1.5">Voucher Type *</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setVoucherType(false)}
                    className={`px-3 py-2.5 rounded-lg text-xs font-medium border transition-colors text-left sm:text-center ${
                      !isSplit
                        ? 'text-white border-transparent'
                        : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                    }`}
                    style={!isSplit ? { backgroundColor: NAVY } : {}}
                  >
                    Standard Merchant&apos;s Discount
                  </button>
                  <button
                    type="button"
                    onClick={() => setVoucherType(true)}
                    className={`px-3 py-2.5 rounded-lg text-xs font-medium border transition-colors text-left sm:text-center ${
                      isSplit
                        ? 'text-white border-transparent'
                        : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                    }`}
                    style={isSplit ? { backgroundColor: NAVY } : {}}
                  >
                    Split Cost
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Title *</label>
                <input
                  type="text"
                  placeholder="e.g., 20% Off Main Course"
                  required
                  {...vField('title')}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Description</label>
                <input
                  type="text"
                  placeholder="Optional context details"
                  {...vField('description')}
                  className={inputCls}
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="block text-xs font-semibold text-gray-600 uppercase">
                    Price list
                  </label>
                  <button
                    type="button"
                    onClick={addPriceListRow}
                    className="inline-flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-gray-900"
                  >
                    <Plus size={14} />
                    Add item
                  </button>
                </div>
                <p className="text-[10px] text-gray-500 mb-2">
                  Optional. Shown on the claim card under Location so buyers see before and after NPR (e.g. Blue Thunder · NPR 800 → NPR 400).
                </p>
                {(voucherForm.priceList || []).length > 0 && (
                  <div className="flex flex-col gap-2.5">
                    {(voucherForm.priceList || []).map((row, index) => (
                      <div
                        key={`price-${index}`}
                        className="rounded-xl border border-gray-200 bg-gray-50/60 p-3 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <input
                            type="text"
                            placeholder="Item name (e.g. Day Pass)"
                            value={row.name}
                            onChange={(e) => updatePriceListRow(index, 'name', e.target.value)}
                            className={inputCls}
                          />
                          <button
                            type="button"
                            onClick={() => removePriceListRow(index)}
                            className="flex-none text-gray-400 hover:text-red-600 p-1"
                            aria-label="Remove price list item"
                          >
                            <X size={16} />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-medium text-gray-500 mb-1">
                              Original price
                            </label>
                            <input
                              type="text"
                              placeholder="NPR 800"
                              value={row.originalPrice}
                              onChange={(e) => updatePriceListRow(index, 'originalPrice', e.target.value)}
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-medium text-gray-500 mb-1">
                              After discount
                            </label>
                            <input
                              type="text"
                              placeholder="NPR 480"
                              value={row.afterDiscount}
                              onChange={(e) => updatePriceListRow(index, 'afterDiscount', e.target.value)}
                              className={inputCls}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Discount Type *</label>
                  {isSplit ? (
                    <select
                      value="percentage"
                      disabled
                      className={`${inputCls} bg-gray-50 text-gray-700 cursor-not-allowed`}
                    >
                      <option value="percentage">Percentage (%)</option>
                    </select>
                  ) : (
                    <select {...vField('discountType')} className={`${inputCls} bg-white`}>
                      <option value="percentage">Percentage (%)</option>
                      <option value="flat">Flat (Rs.)</option>
                      <option value="free_item">Free Item</option>
                      <option value="value_combo">Value Combo</option>
                    </select>
                  )}
                </div>
                {voucherForm.discountType !== 'value_combo' && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                      Discount Value {voucherForm.discountType === 'free_item' ? '' : '*'}
                    </label>
                    {voucherForm.discountType === 'free_item' ? (
                      <input
                        type="text"
                        placeholder="Item name (optional)"
                        {...vField('discountValue')}
                        className={inputCls}
                      />
                    ) : (
                      <input
                        type="number"
                        placeholder="Value"
                        required
                        min="0"
                        value={voucherForm.discountValue}
                        onChange={(e) => (
                          isSplit
                            ? onDiscountOrMerchantChange('discountValue', e.target.value)
                            : setVoucherForm((f) => ({ ...f, discountValue: e.target.value }))
                        )}
                        className={inputCls}
                      />
                    )}
                  </div>
                )}
              </div>

              {isSplit ? (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                      Item Price (Rs.) *
                    </label>
                    <input
                      type="number"
                      placeholder="Face price shares apply to"
                      required
                      min="0"
                      step="0.01"
                      {...vField('voucherPrice')}
                      className={inputCls}
                    />
                    <p className="text-[10px] text-gray-500 mt-1">Not shown to user</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                        Merchant Share (% of price) *
                      </label>
                      <input
                        type="number"
                        placeholder="e.g. 30"
                        required
                        min="0"
                        step="0.01"
                        value={voucherForm.merchantShareOfPrice}
                        onChange={(e) => onDiscountOrMerchantChange('merchantShareOfPrice', e.target.value)}
                        className={inputCls}
                      />
                      <p className="text-[10px] text-gray-500 mt-1">Not shown to user</p>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                        eRuchi Share (% of price) *
                      </label>
                      <input
                        type="number"
                        placeholder="Auto from discount − merchant"
                        required
                        min="0"
                        step="0.01"
                        {...vField('eruchiShareOfPrice')}
                        className={inputCls}
                      />
                      <p className="text-[10px] text-gray-500 mt-1">Not shown to user</p>
                    </div>
                  </div>
                  {shareMismatch && (
                    <p className="text-[11px] text-red-600 -mt-2">
                      Merchant Share + eRuchi Share must equal Discount Value.
                    </p>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Currency *</label>
                    <select {...vField('currency')} className={`${inputCls} bg-white`}>
                      <option value="ruchi_credits">Ruchi Credits</option>
                      <option value="ruchi_gold">Ruchi Gold</option>
                    </select>
                    {voucherForm.currency === 'ruchi_gold' && (
                      <p className="text-[11px] text-amber-700 mt-1">
                        Ruchi Gold is not available yet — choose Ruchi Credits to submit.
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Approx. Value (Rs.)</label>
                  <input
                    type="number"
                    placeholder="Estimated savings shown to users"
                    min="0"
                    {...vField('approxValue')}
                    className={inputCls}
                  />
                </div>
              )}

              {!isSplit && (
                <div className="space-y-3 rounded-xl border border-slate-200 p-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Currency *</label>
                    <select {...vField('currency')} className={`${inputCls} bg-white`}>
                      <option value="ruchi_credits">Ruchi Credits</option>
                      <option value="ruchi_gold">Ruchi Gold</option>
                    </select>
                  </div>
                  {voucherForm.currency === 'ruchi_gold' && (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Gold kind *</label>
                        <select {...vField('goldKind')} className={`${inputCls} bg-white`}>
                          <option value="cashout">Cashout (Khalti)</option>
                          <option value="topup">Mobile top-up (Khalti)</option>
                          <option value="credits">Credits swap</option>
                          <option value="voucher">Merchant voucher</option>
                        </select>
                      </div>
                      {(voucherForm.goldKind === 'cashout' || voucherForm.goldKind === 'topup') && (
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                            Payout amount (Rs.) *
                          </label>
                          <input
                            type="number"
                            placeholder="Integer rupees sent to Khalti"
                            min="1"
                            step="1"
                            required
                            {...vField('payoutRupees')}
                            className={inputCls}
                          />
                          <p className="text-[10px] text-gray-500 mt-1">
                            Sent as paisa (×100). Not a fixed Gold→Rs rate — set per offer.
                          </p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                    {isSplit || voucherForm.currency === 'ruchi_gold' ? 'Credit/Gold Cost *' : 'Credits Cost *'}
                  </label>
                  <input
                    type="number"
                    placeholder="e.g., 100"
                    required
                    min="0"
                    {...vField('creditsRequired')}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Expiry (Days) *</label>
                  <input
                    type="number"
                    placeholder="Days valid once claimed"
                    required
                    min="1"
                    {...vField('expiryDays')}
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-red-600 uppercase mb-1">
                  Calendar Offer Deadline *
                </label>
                <input
                  type="date"
                  required
                  {...vField('validUntil')}
                  className={`${inputCls} border-red-200 bg-amber-50/20`}
                />
                <p className="text-[10px] text-gray-500 mt-1">Absolute expiration date</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-2">Available Days</label>
                <div className="flex flex-wrap gap-1.5">
                  {DAYS_OF_WEEK.map((day) => {
                    const active = voucherForm.availableDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleAvailableDay(day)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
                          active
                            ? 'text-white border-transparent'
                            : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'
                        }`}
                        style={active ? { backgroundColor: NAVY } : {}}
                      >
                        {day.slice(0, 3)}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() =>
                      setVoucherForm((f) => ({
                        ...f,
                        availableDays: f.availableDays.length === 7 ? [] : [...DAYS_OF_WEEK],
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg text-xs font-medium border border-dashed border-gray-300 bg-gray-50 text-gray-500 hover:border-gray-400 transition-colors"
                  >
                    {voucherForm.availableDays.length === 7 ? 'Clear all' : 'All days'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Available From</label>
                  <input type="time" {...vField('availableOpeningTime')} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Available Until</label>
                  <input type="time" {...vField('availableClosingTime')} className={inputCls} />
                </div>
              </div>

              {isSplit ? (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                      Purchase Cooldown *
                    </label>
                    <input
                      type="text"
                      value={`${SPLIT_PURCHASE_COOLDOWN_DAYS} days after redeem or expiry`}
                      disabled
                      className={`${inputCls} bg-gray-50 text-gray-500 cursor-not-allowed`}
                    />
                    <p className="text-[10px] text-gray-500 mt-1">
                      Not shown to user. After purchase: wait until redeem + 15 days, or until expiry + 15 days, before buying again.
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                      Total Stock per Calendar Month *
                    </label>
                    <input
                      type="number"
                      placeholder="Shown to users as X left this month"
                      required
                      min="1"
                      {...vField('monthlyStock')}
                      className={inputCls}
                    />
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-600 uppercase mb-1">Limit / User / Mo</label>
                    <input
                      type="number"
                      placeholder="Unlimited"
                      min="1"
                      {...vField('perUserMonthlyLimit')}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-600 uppercase mb-1">Total Stock</label>
                    <input
                      type="number"
                      placeholder="Unlimited"
                      min="1"
                      {...vField('totalStock')}
                      className={inputCls}
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Image URL</label>
                <input
                  type="text"
                  placeholder="Optional asset path"
                  {...vField('imageUrl')}
                  className={inputCls}
                />
              </div>

              {/* ── Feedback Surveys section ── */}
              <div className="pt-1">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-gray-600 uppercase flex items-center gap-1.5">
                    <MessageSquarePlus size={13} className="text-amber-600" />
                    Merchant Feedback Surveys
                  </label>
                  <button
                    type="button"
                    onClick={addFeedbackSurveyRow}
                    className="flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-gray-900 transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add trigger
                  </button>
                </div>

                {voucherForm.feedbackSurveys.length === 0 ? (
                  <p className="text-[11px] text-gray-400 bg-gray-50 border border-gray-100 rounded-lg p-2.5">
                    None configured. Users who redeem this voucher won't be asked for feedback.
                    Click "Add trigger" to send a survey automatically after redemption.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {voucherForm.feedbackSurveys.map((row, index) => (
                      <div key={index} className="p-2.5 bg-amber-50/40 border border-amber-100 rounded-lg flex flex-col gap-2">
                        <div className="flex items-center gap-2">
                          <select
                            value={row.survey}
                            onChange={(e) => updateFeedbackSurveyRow(index, 'survey', e.target.value)}
                            className={`${inputCls} bg-white text-xs flex-1`}
                            disabled={surveysLoading}
                          >
                            <option value="">
                              {surveysLoading ? 'Loading surveys…' : 'Select a survey'}
                            </option>
                            {availableSurveys.map((s) => (
                              <option key={s._id} value={s._id}>
                                {s.title}{s.visibility === 'targeted' ? '' : ' (public)'}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => removeFeedbackSurveyRow(index)}
                            className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-white transition-colors shrink-0"
                            title="Remove trigger"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            value={row.trigger}
                            onChange={(e) => updateFeedbackSurveyRow(index, 'trigger', e.target.value)}
                            className={`${inputCls} bg-white text-xs flex-1`}
                          >
                            {TRIGGER_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                          </select>

                          {(row.trigger === 'nth_redemption' || row.trigger === 'days_after_redemption') && (
                            <input
                              type="number"
                              min="1"
                              placeholder={row.trigger === 'nth_redemption' ? 'e.g. 2' : 'e.g. 7 days'}
                              value={row.triggerValue}
                              onChange={(e) => updateFeedbackSurveyRow(index, 'triggerValue', e.target.value)}
                              className={`${inputCls} text-xs w-24 shrink-0`}
                            />
                          )}
                        </div>

                        {!surveysLoading && availableSurveys.find(s => s._id === row.survey)?.visibility !== 'targeted' && row.survey && (
                          <p className="text-[10px] text-amber-700">
                            Heads up: this survey is <strong>public</strong> — it already shows to everyone.
                            Consider using a "targeted" survey for merchant feedback so it stays private to
                            the person who redeemed it.
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* ── Public Surveys section ── */}
               <div className="pt-2">
                 <div className="flex items-center justify-between mb-2">
                   <label className="text-xs font-semibold text-gray-600 uppercase flex items-center gap-1.5">
                     <MessageSquarePlus size={13} className="text-blue-600" />
                     Public Surveys
                   </label>
                   <button
                     type="button"
                     onClick={addPublicSurveyRow}
                     className="flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-gray-900 transition-colors"
                   >
                     <Plus className="h-3.5 w-3.5" />
                     Add public survey
                   </button>
                 </div>

                 {(!voucherForm.publicSurveys || voucherForm.publicSurveys.length === 0) ? (
                   <p className="text-[11px] text-gray-400 bg-gray-50 border border-gray-100 rounded-lg p-2.5">
                     No public surveys attached. Click "Add public survey" to link feedback forms to this voucher.
                   </p>
                 ) : (
                   <div className="flex flex-col gap-2">
                     {voucherForm.publicSurveys.map((surveyId, index) => (
                       <div key={index} className="p-2.5 bg-blue-50/30 border border-blue-100 rounded-lg flex items-center gap-2">
                         <select
                           value={surveyId}
                           onChange={(e) => updatePublicSurveyRow(index, e.target.value)}
                           className={`${inputCls} bg-white text-xs flex-1`}
                           disabled={surveysLoading}
                         >
                           <option value="">
                             {surveysLoading ? 'Loading surveys…' : 'Select a public survey'}
                           </option>
                           {availableSurveys
                             .filter((s) => s.visibility !== 'targeted')
                             .map((s) => (
                               <option key={s._id} value={s._id}>
                                 {s.title}
                               </option>
                             ))}
                         </select>
                         <button
                           type="button"
                           onClick={() => removePublicSurveyRow(index)}
                           className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-white transition-colors shrink-0"
                           title="Remove survey"
                         >
                           <X className="h-3.5 w-3.5" />
                         </button>
                       </div>
                     ))}
                   </div>
                 )}
               </div>

              {voucherModalError && (
                <div className="p-2.5 bg-red-50 rounded-xl flex items-start gap-1.5 border border-red-100">
                  <ShieldAlert className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-red-600 font-medium leading-normal">{voucherModalError}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={voucherSubmitLoading}
                className="w-full py-2.5 rounded-xl text-white text-sm font-medium transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed mt-2 shadow-sm"
                style={{ backgroundColor: NAVY }}
              >
                {voucherSubmitLoading
                  ? (editingOffer ? 'Saving…' : 'Creating…')
                  : (editingOffer ? 'Save changes' : 'Create Voucher Offer')}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
