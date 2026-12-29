import { Type, FileText, CheckSquare, ListOrdered, Sliders, Users, Target, Table2, ShieldAlert, Hash } from 'lucide-react';
import { withStableQuestionIds } from '../../../utils/surveyVariables';

export const SATISFACTION_SCALE = [
  'Completely satisfied',
  'Very satisfied',
  'Moderately satisfied',
  'Slightly satisfied',
  'Not at all satisfied',
  'Not applicable',
];

export const DEFAULT_LIKERT_OPTIONS = [
  '1 – Strongly Disagree',
  '2 – Disagree',
  '3 – Neither Agree nor Disagree',
  '4 – Agree',
  '5 – Strongly Agree',
];

export const DEFAULT_MATRIX_ROWS = ['Sales process', 'Onboarding', 'Product support'];

export const DEFAULT_BREAKDOWN_ROWS = ['Row 1', 'Row 2', 'Row 3'];

export const EMPTY_QUESTION = {
  questionText: '',
  questionType: 'text_short',
  options: [],
  rows: [],
  maxSelections: 1,
  minValue: 0,
  maxValue: 5,
  requireTotal: true,
  totalTarget: 100,
  isRequired: true,
  metricTag: 'none',
  attentionCheck: false,
  attentionAnswer: '',
  randomizeOptions: false,
  show_if: null,
  end_after_if: null,
  options_from: null,
  variables: [],
};

export const createEmptyFormData = () => ({
  title: '',
  hiddenName: '',
  description: '',
  status: 'published',
  credits: 50,
  goldReward: 0,
  kind: 'normal',
  isPoll: false,
  merchantBusinessId: '',
  publishedAt: new Date().toISOString().slice(0, 16),
  // Extra publish dates on create only; each becomes its own survey.
  extraPublishedAts: [],
  availableDays: 7,
  estimatedMinutes: '',
  visibility: 'public',
  validityDays: 7,
  // Targeted only: 'clusters' (hand-built lists) or 'filters' (live profile rules).
  targetMode: 'clusters',
  targetFilters: {},
  alsoPublishToOthers: false,
  clusterSendAt: new Date().toISOString().slice(0, 16),
  clusterIds: [],
  draftCategoryId: '',
  utmSource: '',
  utmMedium: '',
  utmCampaign: '',
  utmContent: '',
  utmTerm: '',
  questions: withStableQuestionIds([{ ...EMPTY_QUESTION }])
});

export const EMPTY_POLL_QUESTION = {
  ...EMPTY_QUESTION,
  questionType: 'single_checkbox',
  options: ['Option 1', 'Option 2'],
};

export const questionTypes = [
  { value: 'text_short', label: 'Short Text', icon: Type, description: 'Brief text response' },
  { value: 'text_long', label: 'Long Text', icon: FileText, description: 'Detailed paragraph' },
  { value: 'single_checkbox', label: 'Single Choice', icon: CheckSquare, description: 'Pick one option' },
  { value: 'attention_check', label: 'Attention Check', icon: ShieldAlert, description: 'Pick one, with a correct answer' },
  { value: 'likert', label: 'Likert Scale', icon: ListOrdered, description: 'Pick one on a scale' },
  { value: 'multiple_checkbox', label: 'Multiple Choice', icon: CheckSquare, description: 'Pick multiple' },
  { value: 'slider', label: 'Slider', icon: Sliders, description: 'Range selection' },
  { value: 'matrix_radio', label: 'Matrix', icon: Table2, description: 'One choice per row' },
  { value: 'number_breakdown', label: 'Number Break Down', icon: Hash, description: 'A number on each row' }
];

export const metricTagOptions = [
  { value: 'none', label: 'None', description: 'Normal question' },
  { value: 'cep', label: 'CEP', description: 'Category entry point' },
  { value: 'nps', label: 'NPS', description: 'Net promoter score' }
];

export const statusOptions = [
  { value: 'draft', label: 'Draft', color: 'bg-gray-100 text-gray-700 border-gray-200' },
  { value: 'published', label: 'Published', color: 'bg-green-100 text-green-700 border-green-200' },
  { value: 'archived', label: 'Archived', color: 'bg-orange-100 text-orange-700 border-orange-200' }
];

export const visibilityOptions = [
  {
    value: 'public',
    label: 'Public',
    icon: Users,
    description: 'Shows up for every eligible user in the general survey list'
  },
  {
    value: 'targeted',
    label: 'Targeted',
    icon: Target,
    description: 'Sent to selected clusters, or shown to anyone who fits profile filters. Hidden from everyone else.'
  }
];

export const targetModeOptions = [
  {
    value: 'clusters',
    label: 'Clusters',
    description: 'Hand-built lists. Members are fixed at send time, so people added later miss it.',
  },
  {
    value: 'filters',
    label: 'Filters',
    description: 'Profile rules checked live. Anyone who fits while the survey is open sees it, including new sign-ups.',
  },
];

export const kindOptions = [
  {
    value: 'normal',
    label: 'Normal survey',
    description: 'Full survey — awards credits and counts toward streak'
  },
  {
    value: 'daily',
    label: 'Daily survey',
    description: 'Shorter bonus survey — awards credits only, no streak'
  },
  {
    value: 'merchant_feedback',
    label: 'Merchant feedback form',
    description: 'QR at a merchant — private walk-in feedback, not listed in Available Surveys'
  }
];
