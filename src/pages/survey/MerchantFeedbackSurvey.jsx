import { useParams } from 'react-router-dom';
import StandaloneSurvey from './StandaloneSurvey.jsx';

/** Public QR fill page — no login required. */
export default function MerchantFeedbackSurvey() {
  const { token } = useParams();
  return <StandaloneSurvey merchantToken={token} />;
}
