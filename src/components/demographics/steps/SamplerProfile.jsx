import React from 'react';
import { ONBOARD_CARD, ONBOARD_KICKER, ONBOARD_COPY, ONBOARD_STEP_COPY, ONBOARD_STEP_H2, ONBOARD_ERROR, ONBOARD_ACTIONS, ONBOARD_FORM, ONBOARD_LABEL, ONBOARD_INPUT, ONBOARD_INPUT_ERR, ONBOARD_STEP_META, ONBOARD_PROGRESS, ONBOARD_PILLS, ONBOARD_PILL_OFF, ONBOARD_PILL_ON, ONBOARD_CHECK_OFF, ONBOARD_CHECK_ON, ONBOARD_FOLLOWUP, TITLE, TAB_ON, TAB_OFF } from "../../onboarding/onboardingStyles";
import SearchableSelect from '../ui/SearchableSelect';
import EnhancedSelect from '../ui/EnhancedSelect';
import ConfirmSame from '../ConfirmSame';
import { occupationOptions } from '../../../utils/occupation-data';

const SamplerProfile = ({ formData, updateFormData, errors = {}, saved = null, confirmed = {}, onConfirm }) => {
const educationOptions = [
  { value: 'Illiterate', label: 'Illiterate' },
  { value: 'Literate without formal schooling / Grade 4', label: 'Literate without formal schooling / Grade 4' },
  { value: 'Grade 9', label: 'Grade 9' },
  { value: 'Grade 12', label: 'Grade 12' },
  { value: 'Bachelors / Diploma', label: 'Bachelors / Diploma' },
  { value: 'Masters', label: 'Masters' },
  { value: 'PhD', label: 'PhD' }
];

const maritalStatusOptions = [
  { value: 'Unmarried', label: 'Unmarried' },
  { value: 'Married', label: 'Married' },
  { value: 'Divorced', label: 'Divorced' },
  { value: 'Widowed', label: 'Widowed' },
  { value: 'Separated', label: 'Separated' }
];

const languageOptions = [
  { value: 'nepali', label: 'Nepali' },        
  { value: 'english', label: 'English' },
  { value: 'hindi', label: 'Hindi' },
  { value: 'maithili', label: 'Maithili' },
  { value: 'bhojpuri', label: 'Bhojpuri' },
  { value: 'newari', label: 'Newari' },
  { value: 'tamang', label: 'Tamang' },
  { value: null, label: 'Other' }
];

  return (
    <div className="onboard-step">
      <h2 className={ONBOARD_STEP_H2}>About You</h2>
      
      <div className="space-y-6">
        {/* First Language */}
        <div>
          <EnhancedSelect
            options={languageOptions}
            value={formData.firstLanguage}
            onChange={(value) => updateFormData('firstLanguage', value)}
            placeholder="Select your first language"
            label="First Language"
          />
          {errors.firstLanguage && <p className={ONBOARD_ERROR}>{errors.firstLanguage}</p>}
          <ConfirmSame saved={saved?.firstLanguage} value={formData.firstLanguage} confirmed={confirmed.firstLanguage} onConfirm={() => onConfirm?.('firstLanguage')} />
        </div>

        {/* Highest Level of Completed Education */}
        <div>
          <EnhancedSelect
            options={educationOptions}
            value={formData.education}
            onChange={(value) => updateFormData('education', value)}
            placeholder="Select education level"
            label="Highest Level of Completed Education"
          />
          {errors.education && <p className={ONBOARD_ERROR}>{errors.education}</p>}
          <ConfirmSame saved={saved?.education} value={formData.education} confirmed={confirmed.education} onConfirm={() => onConfirm?.('education')} />
        </div>

        {/* Marital Status */}
        <div>
          <EnhancedSelect
            options={maritalStatusOptions}
            value={formData.maritalStatus}
            onChange={(value) => updateFormData('maritalStatus', value)}
            placeholder="Select marital status"
            label="Marital Status"
          />
          {errors.maritalStatus && <p className={ONBOARD_ERROR}>{errors.maritalStatus}</p>}
          <ConfirmSame saved={saved?.maritalStatus} value={formData.maritalStatus} confirmed={confirmed.maritalStatus} onConfirm={() => onConfirm?.('maritalStatus')} />
        </div>

        {/* Occupation - Searchable Select */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Occupation
          </label>
          <SearchableSelect
            options={occupationOptions}
            value={formData.occupation}
            onChange={(value) => updateFormData('occupation', value)}
            placeholder="Search or select your occupation..."
            searchPlaceholder="Search occupations..."
          />
          {errors.occupation && <p className={ONBOARD_ERROR}>{errors.occupation}</p>}
          <ConfirmSame saved={saved?.occupation} value={formData.occupation} confirmed={confirmed.occupation} onConfirm={() => onConfirm?.('occupation')} />
        </div>
      </div>

      <div className={ONBOARD_STEP_META}>
        <span>Step 1 of 3</span>
        <strong>About You</strong>
      </div>
      <div className={ONBOARD_PROGRESS}>
        <span style={{ width: "33%" }} />
      </div>
    </div>
  );
};

export default SamplerProfile;