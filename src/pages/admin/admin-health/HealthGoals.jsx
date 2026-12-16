// Goals tab. Prompt start rate, goal size, completion, achievement, popularity, active days.

import { useMemo } from 'react';
import {
  WeekChecklist,
  useDefaultWeekSelection,
} from './HealthChartKit.jsx';
import {
  Card,
  int,
  latestFirst,
  Mini,
  Missing,
  num,
  Pct,
  shareText,
} from './healthUi.jsx';

function PopularList({ rows, empty }) {
  if (!rows?.length) return <p className="text-sm text-gray-500">{empty}</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {rows.map((row) => (
        <span key={row.name} className="bg-gray-50 rounded-lg px-3 py-2 text-sm">
          {row.name} · {int(row.count)}
        </span>
      ))}
    </div>
  );
}

function mergeActiveWeeks(weeks) {
  let goals = 0;
  let enough = 0;
  for (const week of weeks || []) {
    goals += Number(week.goals) || 0;
    enough += Number(week.activeEnough?.numerator) || 0;
  }
  return {
    goals,
    activeEnough: {
      numerator: enough,
      denominator: goals,
      rate: goals ? enough / goals : null,
    },
  };
}

function ActiveDaysCard({ metric }) {
  const weeks = metric?.weeks || [];
  const select = useDefaultWeekSelection(weeks);
  const picked = useMemo(
    () => weeks.filter((week) => select.selected.has(week.week)),
    [weeks, select.selected]
  );
  const view = useMemo(() => {
    if (!metric) return null;
    if (!picked.length) {
      return { goals: metric.goals, activeEnough: metric.activeEnough };
    }
    return mergeActiveWeeks(picked);
  }, [picked, metric]);

  if (!metric) return null;
  if (metric.available === false) return <Missing metric={metric} />;

  return (
    <Card
      metricId={metric.id}
      title={metric.title}
      summary="Of started goals (window ended), how many had survey activity on at least 10 of the 14 goal days. One row per goal instance."
      note={metric.note}
    >
      {weeks.length ? (
        <WeekChecklist
          weeks={latestFirst(weeks)}
          selected={select.selected}
          onChange={select.setSelected}
          defaultWeek={select.defaultWeek}
          label="Signup cohort weeks"
        />
      ) : null}
      <div className="grid sm:grid-cols-2 gap-4">
        <Mini label="Goals in selection" value={int(view?.goals)} />
        <Mini label="Active 10+ of 14 days" value={shareText(view?.activeEnough)} />
      </div>
    </Card>
  );
}

export function Goals({ data }) {
  const g1 = data?.G1;
  const g2 = data?.G2;
  const g3 = data?.G3;
  const g4 = data?.G4;
  const g5 = data?.G5;
  const g6 = data?.G6;
  const g7 = data?.G7;
  const g8 = data?.G8;

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        Goals are voucher targets for 14 days. Returning prompts exclude the first-time signup goal flow.
        Active days count survey completions inside the goal window.
      </p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {g1?.available === false ? (
          <Mini label="Start after prompt" value="–" sub="Prompt tracking not started" />
        ) : (
          <Mini label="Start after prompt" value={shareText(g1?.started)} sub={`${int(g1?.prompts)} prompts`} />
        )}
        <Mini
          label="Goal credits · median"
          value={num(g2?.median)}
          sub={g2 ? `Q1 ${num(g2.p25)} · Q3 ${num(g2.p75)} · n ${int(g2.n)}` : null}
        />
        <Mini label="Completion (ended)" value={shareText(g3?.completed)} sub={`${int(g3?.goals)} goals`} />
        <Mini label="First onboarding completion" value={shareText(g4?.completed)} sub={`${int(g4?.goals)} first goals`} />
      </div>

      {g1?.available === false ? <Missing metric={g1} /> : (
        <Card
          metricId="G1"
          title={g1?.title || 'Goal start after prompt'}
          summary="Among returning goal prompts (not signup onboarding), how often a goal was started within 7 days — including 2nd/3rd/nth prompts after prior goals."
          note={g1?.note}
        >
          <p className="text-sm text-gray-700">Prompts shown: {int(g1?.prompts)}</p>
          <p className="text-sm text-gray-700">Started a returning goal: {shareText(g1?.started)}</p>
        </Card>
      )}

      <Card
        metricId="G2"
        title={g2?.title || 'Goal size in credits'}
        summary="How many credits people need to earn to unlock their goal price."
        note={g2?.note}
      >
        <div className="grid sm:grid-cols-3 gap-4">
          <Mini label="1st quartile" value={num(g2?.p25)} />
          <Mini label="Median" value={num(g2?.median)} />
          <Mini label="3rd quartile" value={num(g2?.p75)} />
        </div>
        <p className="text-sm text-gray-500 mt-2">{int(g2?.n)} goals</p>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card
          metricId="G3"
          title={g3?.title || 'Goal completion'}
          summary="Among all users who started a goal whose window has ended, how many unlocked it."
          note={g3?.note}
        >
          <p className="text-sm text-gray-700">Completed: {shareText(g3?.completed)}</p>
          {g3?.openStill ? (
            <p className="text-sm text-gray-500 mt-1">{int(g3.openStill)} goals still in an open window</p>
          ) : null}
        </Card>
        <Card
          metricId="G4"
          title={g4?.title || 'First onboarding goal completion'}
          summary="Among new users who set a goal in onboarding, how many completed that first goal."
          note={g4?.note}
        >
          <p className="text-sm text-gray-700">Completed: {shareText(g4?.completed)}</p>
          {g4?.openStill ? (
            <p className="text-sm text-gray-500 mt-1">{int(g4.openStill)} first goals still open</p>
          ) : null}
        </Card>
      </div>

      <Card
        metricId="G5"
        title={g5?.title || 'Median % of goal achieved'}
        summary="Median share of the goal price earned within 14 days, including full completions."
        note={g5?.note}
      >
        <div className="grid sm:grid-cols-3 gap-4">
          <Mini label="Median achieved" value={<Pct rate={g5?.median} plain />} />
          <Mini label="1st quartile" value={<Pct rate={g5?.p25} plain />} />
          <Mini label="3rd quartile" value={<Pct rate={g5?.p75} plain />} />
        </div>
        <p className="text-sm text-gray-500 mt-2">
          {int(g5?.n)} goals with an end reading
          {g5?.missingEndedLog ? ` · ${int(g5.missingEndedLog)} ended without a % log` : ''}
        </p>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card
          metricId="G6"
          title={g6?.title || 'Popular goal categories'}
          summary="Merchant categories chosen as goals, split by new vs returning."
          note={g6?.note}
        >
          <p className="text-sm font-medium text-gray-800 mb-2">New users</p>
          <PopularList rows={g6?.newUsers} empty="No onboarding goals yet." />
          <p className="text-sm font-medium text-gray-800 mt-4 mb-2">Returning</p>
          <PopularList rows={g6?.returning} empty="No returning goals yet." />
        </Card>
        <Card
          metricId="G7"
          title={g7?.title || 'Popular goal vouchers'}
          summary="Vouchers chosen as goals, split by new vs returning."
          note={g7?.note}
        >
          <p className="text-sm font-medium text-gray-800 mb-2">New users</p>
          <PopularList rows={g7?.newUsers} empty="No onboarding goals yet." />
          <p className="text-sm font-medium text-gray-800 mt-4 mb-2">Returning</p>
          <PopularList rows={g7?.returning} empty="No returning goals yet." />
        </Card>
      </div>

      <ActiveDaysCard metric={g8} />
    </div>
  );
}
