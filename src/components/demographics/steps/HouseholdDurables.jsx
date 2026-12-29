import React, { useState } from 'react';
import { ONBOARD_CARD, ONBOARD_KICKER, ONBOARD_COPY, ONBOARD_STEP_COPY, ONBOARD_STEP_H2, ONBOARD_ERROR, ONBOARD_ACTIONS, ONBOARD_FORM, ONBOARD_LABEL, ONBOARD_INPUT, ONBOARD_INPUT_ERR, ONBOARD_STEP_META, ONBOARD_PROGRESS, ONBOARD_PILLS, ONBOARD_PILL_OFF, ONBOARD_PILL_ON, ONBOARD_CHECK_OFF, ONBOARD_CHECK_ON, ONBOARD_FOLLOWUP, TITLE, TAB_ON, TAB_OFF } from "../../onboarding/onboardingStyles";
import { HelpCircle, Check } from 'lucide-react';
import EnhancedSelect from '../ui/EnhancedSelect';
import ConfirmSame from '../ConfirmSame';

const earnerEducationLabel = (earner) => {
  if (earner === "Other guardian or relative") {
    return "What is the highest level of completed education completed by this guardian or relative?";
  }
  return `What is the highest level of completed education completed by your ${earner}?`;
};

const HouseholdDurables = ({ formData, updateFormData, errors = {}, saved = null, confirmed = {}, onConfirm }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const durableGoodsOptions = [
    'Electricity Connection',
    'Ceiling Fan',
    'Gas Stove',
    'Refrigerator',
    'Land in Rural Area',
    'Television',
    'Computer / Laptop',
    'Two-wheeler Vehicle',
    'Four-wheeler Vehicle',
    'Air Conditioner'
  ];

const mainEarnerOptions = [
  { value: 'Me', label: 'Me' },
  { value: 'Father', label: 'Father' },
  { value: 'Mother', label: 'Mother' },
  { value: 'Spouse/partner', label: 'Spouse/partner' },
  { value: 'Sibling', label: 'Sibling' },
  { value: 'Other guardian or relative', label: 'Other guardian or relative' }
];

const educationOptions = [
  { value: 'Illiterate', label: 'Illiterate' },
  { value: 'Literate without formal schooling / Grade 4', label: 'Literate without formal schooling / Grade 4' },
  { value: 'Grade 9', label: 'Grade 9' },
  { value: 'Grade 12', label: 'Grade 12' },
  { value: 'Bachelors / Diploma', label: 'Bachelors / Diploma' },
  { value: 'Masters', label: 'Masters' },
  { value: 'PhD', label: 'PhD' }
];

  const handleDurableGoodToggle = (good) => {
    const currentGoods = formData.durableGoods || [];
    let newGoods;

    if (currentGoods.includes(good)) {
      newGoods = currentGoods.filter(item => item !== good);
    } else {
      newGoods = [...currentGoods, good];
    }

    updateFormData('durableGoods', newGoods);
  };

  const handleMainEarnerChange = (earner) => {
    updateFormData('mainHouseholdEarner', earner);
    // Clear earner education if user selects "Me"
    if (earner === 'Me') {
      updateFormData('earnerEducation', '');
    }
  };

  const showEarnerEducation = formData.mainHouseholdEarner && formData.mainHouseholdEarner !== 'Me';

  return (
    <div className="onboard-step">
      <h2 className="onboard-step-lead mb-[12px] mt-0 text-[22px] font-bold tracking-[-0.03em] text-[#0c1520]">Household and Durables</h2>

      <div className="space-y-8">
        {/* Durable Goods Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-4">
            Which of the following durable goods are owned or used regularly in your household 
            (including you and your immediate family)? Select all that apply:
          </label>
          
          <div className={ONBOARD_PILLS}>
            {durableGoodsOptions.map((good) => {
              const isSelected = formData.durableGoods?.includes(good) || false;
              
              return (
                <button
                  type="button"
                  key={good}
                  className={isSelected ? ONBOARD_PILL_ON : ONBOARD_PILL_OFF}
                  onClick={() => handleDurableGoodToggle(good)}
                >
                  <span className={isSelected ? ONBOARD_CHECK_ON : ONBOARD_CHECK_OFF}>
                    {isSelected && <Check className="w-3 h-3" />}
                  </span>
                  {good}
                </button>
              );
            })}
          </div>

          {/* Selected Count */}
          {formData.durableGoods && formData.durableGoods.length > 0 && (
            <p className="mt-3 text-sm font-medium text-[var(--navy)]">
              {formData.durableGoods.length} item{formData.durableGoods.length !== 1 ? 's' : ''} selected
            </p>
          )}
          {errors.durableGoods && <p className={ONBOARD_ERROR}>{errors.durableGoods}</p>}
          <ConfirmSame saved={saved?.durableGoods} value={formData.durableGoods} confirmed={confirmed.durableGoods} onConfirm={() => onConfirm?.('durableGoods')} />
        </div>

        {/* Main Household Earner */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Whose income is the main source of household earnings?
            </label>
            <div className="relative">
              <button
                type="button"
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <HelpCircle className="h-4 w-4" />
              </button>
              
              {showTooltip && (
                <div className="absolute z-10 w-64 p-3 bg-gray-900 text-white text-sm rounded-lg shadow-lg bottom-full left-1/2 transform -translate-x-1/2 mb-2">
                  <div className="text-center">
                    Households can have multiple earners. Choose the person whose income mostly 
                    supports the household's living costs — like food, housing, education, and daily expenses.
                  </div>
                  <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                </div>
              )}
            </div>
          </div>

          <EnhancedSelect
            options={mainEarnerOptions}
            value={formData.mainHouseholdEarner}
            onChange={handleMainEarnerChange}
            placeholder="Select main household earner"
            label=""
          />
          {errors.mainHouseholdEarner && (
            <p className={ONBOARD_ERROR}>{errors.mainHouseholdEarner}</p>
          )}
          <ConfirmSame saved={saved?.mainHouseholdEarner} value={formData.mainHouseholdEarner} confirmed={confirmed.mainHouseholdEarner} onConfirm={() => onConfirm?.('mainHouseholdEarner')} />
        </div>

        {/* Conditional Education Field */}
        {showEarnerEducation && (
          <div className={ONBOARD_FOLLOWUP}>
            <EnhancedSelect
              options={educationOptions}
              value={formData.earnerEducation}
              onChange={(value) => updateFormData('earnerEducation', value)}
              placeholder="Select education level"
              label={earnerEducationLabel(formData.mainHouseholdEarner)}
            />

            {formData.earnerEducation && (
              <div className="mt-3 p-2 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center">
                  <Check className="h-4 w-4 text-green-600 mr-2" />
                  <span className="text-green-800 text-sm">
                    Education level recorded for {formData.mainHouseholdEarner}
                  </span>
                </div>
              </div>
            )}
            {errors.earnerEducation && <p className={ONBOARD_ERROR}>{errors.earnerEducation}</p>}
            <ConfirmSame saved={saved?.earnerEducation} value={formData.earnerEducation} confirmed={confirmed.earnerEducation} onConfirm={() => onConfirm?.('earnerEducation')} />
          </div>
        )}
      </div>

      <div className={ONBOARD_STEP_META}>
        <span>Step 3 of 3</span>
        <strong>Household & Durables</strong>
      </div>
      <div className={ONBOARD_PROGRESS}>
        <span style={{ width: "100%" }} />
      </div>
    </div>
  );
};

export default HouseholdDurables;