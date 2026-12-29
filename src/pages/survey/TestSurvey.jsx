import { useParams } from 'react-router-dom';
import StandaloneSurvey from './StandaloneSurvey.jsx';

/** Public test fill page — no login. Saves to test collections only. */
export default function TestSurvey() {
  const { code } = useParams();
  return <StandaloneSurvey testCode={code} />;
}
