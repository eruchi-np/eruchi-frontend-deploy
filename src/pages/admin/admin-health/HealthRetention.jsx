// Retention tab. Who comes back to survey or visit, and who is active, at risk, or dormant.

import { useMemo } from 'react';
import { afterRetentionCutoff, RETENTION_WEEK_CUTOFF } from './healthChartMath';
import { HybridPeopleShareChart, MultiSeriesHybridChart } from './HealthChartKit.jsx';
import {
  Card,
  int,
  KEY_LABELS,
  latestFirst,
  matrixCell,
  Mini,
  Missing,
  num,
  Pct,
  Share,
  shareText,
  STATE_DEFINITIONS,
  STATE_LABELS,
  STATE_TONE,
  PC2_COMPLETED_DEFINITION,
} from './healthUi.jsx';

function ReturnVisits({ data }) {
  if (!data.L5) return null;
  const latest = data.L3.latest;
  return (
    <>
      <div className="grid sm:grid-cols-3 gap-4">
        <Mini label="Core panel" value={int(data.L5.count)} sub={shareText(data.L5.ofAcquired)} />
        <Mini label="Still core from four weeks ago" value={shareText(data.L5.retained)} />
        <Mini label="Weekly stickiness" value={latest ? shareText(latest.weekly) : '–'} sub={latest ? <span>Daily ratio {latest.daily == null ? '–' : <Pct rate={latest.daily} />}</span> : ''} />
      </div>
      <Card metricId="L2" title="Cohort matrix" summary="Full signup-week by later-week grid. Same retention rule as L1, for every week 0–12." note={data.L2.note}>
        <p className="text-xs text-gray-500 mb-3">
          Unlike L1, this shows every later week, not only 1/2/4/8. Each cell is <span className="font-medium text-gray-600">answer % · median surveys</span> among those who answered. A week still open shows n= for the people whose own window has already closed. Hover a cell for the exact counts. Signup weeks on or before 2026-06-18 are left out.
        </p>
        <div className="overflow-x-auto">
          <table className="text-sm border-separate border-spacing-0 min-w-max">
            <thead>
              <tr className="text-left text-xs text-gray-500">
                <th className="py-2 pr-3 pl-0 font-medium sticky left-0 z-20 bg-white w-[7.5rem] min-w-[7.5rem]">Signup week</th>
                <th className="py-2 pr-3 font-medium sticky left-[7.5rem] z-20 bg-white w-14 min-w-14 shadow-[2px_0_0_0_#e5e7eb]">People</th>
                {Array.from({ length: 13 }, (_, week) => (
                  <th key={week} className="py-2 px-2 font-medium min-w-[4.25rem] text-center">{week}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {latestFirst(data.L2.cohorts.filter((cohort) => afterRetentionCutoff(cohort.week, data.retentionWeekCutoff || RETENTION_WEEK_CUTOFF))).map((cohort) => (
                <tr key={cohort.week} className="border-t border-gray-100">
                  <td className="py-2 pr-3 pl-0 whitespace-nowrap sticky left-0 z-10 bg-white w-[7.5rem] min-w-[7.5rem]">{cohort.week}</td>
                  <td className="py-2 pr-3 tabular-nums sticky left-[7.5rem] z-10 bg-white w-14 min-w-14 shadow-[2px_0_0_0_#e5e7eb]">{int(cohort.cohortSize)}</td>
                  {cohort.cells.map((cell) => (
                    <td key={cell.week} className="py-2 px-2 text-xs text-center align-middle">
                      {matrixCell(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Card metricId="L3" title="Survey stickiness" summary="Weekly survey-active people against the prior 28-day active set, with a daily-to-weekly ratio." note={data.L3.note}>
        <HybridPeopleShareChart
          rows={(data.L3.weeks || []).map((row) => ({
            week: row.week,
            users: row.weekUsers,
            rate: row.weekly?.rate ?? null,
          }))}
          xKey="week"
          peopleLabel="Weekly survey-active"
          rateLabel="Weekly stickiness"
        />
      </Card>
      <Card metricId="L5" title="Core panel by week" summary="People who finished a survey in at least 3 of the last 4 complete weeks." note={data.L5.note}>
        <HybridPeopleShareChart
          rows={(data.L5.series || []).map((row) => ({
            week: row.week,
            users: row.count,
            rate: row.ofAcquired?.rate ?? null,
          }))}
          xKey="week"
          peopleLabel="Core panel"
          rateLabel="Share of acquired"
        />
      </Card>
    </>
  );
}

function LastAction({ metric }) {
  if (!metric) return null;
  if (metric.available === false) return <Missing metric={metric} />;
  return (
    <Card metricId="L6" title="Last action" summary="The last thing recorded before someone churned." note={metric.note}>
      {metric.groups.map((row) => (
        <p key={row.id} className="text-sm text-gray-700 mb-1">{row.id}: {shareText(row)}</p>
      ))}
    </Card>
  );
}

function WhoLeft({ data }) {
  if (!data.L6) return null;
  return (
    <>
      <Card metricId="L6" title="Churn" summary="People who stopped, and how many days that took." note={data.L6.note}>
        <div className="grid sm:grid-cols-2 gap-3">
          <Mini label="Churned" value={int(data.L6.churned)} />
          <Mini label="Median days to churn" value={num(data.L6.timeToChurn.median)} sub={`Mean ${num(data.L6.timeToChurn.mean)} · ${int(data.L6.timeToChurn.n)} people`} />
        </div>
      </Card>
      <LastAction metric={data.L6.lastAction} />
      {data.L7 ? (
        <Card metricId="L7" title="Referral" summary="Accounts that signed up with a referral code, and how many of those people activated within 7 days." note={data.L7.note}>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
            <Mini label="Signups with a code" value={int(data.L7.signups)} />
            <Mini label="Completed" value={int(data.L7.completed)} />
            <Mini label="Still pending" value={int(data.L7.pending)} />
            <Mini label="Expired" value={int(data.L7.expired)} />
          </div>
          {data.L7.signups > 0 ? (
            <>
              <p className="text-sm text-gray-700 mb-3">Completed: {shareText(data.L7.conversion, false, 'referral signups')}</p>
              <p className="text-sm text-gray-700 mb-3">Survey within 7 days: {data.L7.surveyActivated ? shareText(data.L7.surveyActivated) : 'None of these signups are 7 days old yet'}</p>
              <p className="text-sm text-gray-700 mb-4">Activated within 7 days: {data.L7.activated ? shareText(data.L7.activated) : 'None of these signups are 7 days old yet'}</p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-gray-500">
                      <th className="py-2 pr-3 font-medium">Referrer signup week</th>
                      <th className="py-2 pr-3 font-medium">Signups</th>
                      <th className="py-2 pr-3 font-medium">Completed</th>
                      <th className="py-2 pr-3 font-medium">Pending</th>
                      <th className="py-2 pr-3 font-medium">Expired</th>
                      <th className="py-2 font-medium">Survey within 7 days</th>
                    </tr>
                  </thead>
                  <tbody>
                    {latestFirst(data.L7.cohorts.filter((row) => row.cohort !== '(unknown)'))
                      .concat(data.L7.cohorts.filter((row) => row.cohort === '(unknown)'))
                      .map((row) => (
                      <tr key={row.cohort} className="border-t border-gray-100">
                        <td className="py-2 pr-3">{row.cohort}</td>
                        <td className="py-2 pr-3">{int(row.signups)}</td>
                        <td className="py-2 pr-3">{int(row.completed)}</td>
                        <td className="py-2 pr-3">{int(row.pending)}</td>
                        <td className="py-2 pr-3">{int(row.expired)}</td>
                        <td className="py-2">{row.surveyActivated ? shareText(row.surveyActivated) : '–'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : null}
        </Card>
      ) : null}
    </>
  );
}

function LifecycleCard({ data }) {
  if (!data.L4) return null;
  return (
    <Card metricId="L4" title="Lifecycle" summary="How many people are onboarding, stalled, 3- or 7-day active, at risk, or dormant each complete week, and who changed since the earlier Sunday. Completed PC2 is shown separately and does not gate activated." note={`Change from ${data.L4.transition.from} to ${data.L4.transition.to}. Saved Sunday history. ${data.L4.gaps?.[0] || ''}`}>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {Object.entries(STATE_LABELS).map(([key, label]) => (
          <Mini key={key} label={label} value={int(data.L4.current.counts[key])} sub={STATE_DEFINITIONS[key]} tone={STATE_TONE[key]} />
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-3">
        <Mini
          label="Completed PC2"
          value={int(data.L4.current.pc2Completed)}
          sub={PC2_COMPLETED_DEFINITION}
          tone="info"
        />
      </div>
      <div className="grid sm:grid-cols-2 gap-2 mt-4">
        {Object.entries(KEY_LABELS).map(([key, label]) => (
          <p key={key} className="text-sm text-gray-700">{label}: {int(data.L4.transition.keyCells[key])}</p>
        ))}
        <p className="text-sm text-gray-700">New since the earlier Sunday: {int(data.L4.transition.newUsers)}</p>
      </div>
      {(data.L4.weeks || []).length ? (
        <>
          <MultiSeriesHybridChart
            rows={(data.L4.weeks || []).map((row) => ({
              week: row.week,
              onboarding: row.counts?.onboarding ?? 0,
              stalled: row.counts?.stalled ?? 0,
              active3: row.counts?.active3 ?? 0,
              active: row.counts?.active ?? 0,
              atRisk: row.counts?.atRisk ?? 0,
              dormant: row.counts?.dormant ?? 0,
            }))}
            xKey="week"
            yLabel="People"
            lines={[
              { key: 'onboarding', label: 'Onboarding', axis: 'left', color: '#0284C7' },
              { key: 'stalled', label: 'Stalled', axis: 'left', color: '#D97706' },
              { key: 'active3', label: '3-Day Active', axis: 'left', color: '#10B981' },
              { key: 'active', label: '7-Day Active', axis: 'left', color: '#059669' },
              { key: 'atRisk', label: 'At risk', axis: 'left', color: '#7C3AED' },
              { key: 'dormant', label: 'Dormant', axis: 'left', color: '#DC2626' },
            ]}
          />
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500">
                  <th className="py-2 pr-3 font-medium">Week</th>
                  {Object.entries(STATE_LABELS).map(([key, label]) => (
                    <th key={key} className="py-2 pr-3 font-medium text-right">{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {latestFirst(data.L4.weeks || []).map((row) => (
                  <tr key={row.week} className="border-t border-gray-100">
                    <td className="py-2 pr-3 whitespace-nowrap">{row.week}</td>
                    {Object.keys(STATE_LABELS).map((key) => (
                      <td key={key} className="py-2 pr-3 text-right tabular-nums">{int(row.counts?.[key])}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </Card>
  );
}

function SessionGapsCard({ data }) {
  const metric = data.L8;
  const cutoff = data.retentionWeekCutoff || RETENTION_WEEK_CUTOFF;
  const cohorts = useMemo(
    () => (metric?.cohorts || []).filter((row) => afterRetentionCutoff(row.week, cutoff)),
    [metric?.cohorts, cutoff]
  );
  const chartRows = useMemo(
    () => cohorts.map((row) => ({
      week: row.week,
      people: row.people,
      medianHours: row.medianHours == null ? null : row.medianHours,
    })),
    [cohorts]
  );
  if (!metric) return null;
  return (
    <Card
      metricId="L8"
      title="Time between survey sessions"
      summary="Median hours from the last survey of one session to the first survey of the next, by signup week."
      note={metric.note}
    >
      <div className="grid sm:grid-cols-3 gap-3 mb-4">
        <Mini
          label="Median hours"
          value={metric.medianHours == null ? '–' : num(metric.medianHours)}
          sub={metric.gaps ? `Mean ${num(metric.meanHours)} · ${int(metric.gaps)} gaps` : 'No gaps yet'}
        />
        <Mini label="People with 2+ sessions" value={int(metric.people)} />
        <Mini label="Session gap" value={`${num(metric.gapHours)} h`} sub="Completions closer than this stay one session" />
      </div>
      {cohorts.length ? (
        <>
          <MultiSeriesHybridChart
            rows={chartRows}
            xKey="week"
            yLabel="People"
            yRightLabel="Median hours"
            bars={[{ key: 'people', label: 'People with 2+ sessions', axis: 'left', opacity: 0.75 }]}
            lines={[
              { key: 'medianHours', label: 'Median hours', axis: 'right', color: '#1B2A4A' },
            ]}
            showWmaFor="medianHours"
          />
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500">
                  <th className="py-2 pr-3 font-medium">Signup week</th>
                  <th className="py-2 pr-3 font-medium">People</th>
                  <th className="py-2 pr-3 font-medium">Gaps</th>
                  <th className="py-2 pr-3 font-medium">Median hours</th>
                  <th className="py-2 font-medium">Mean hours</th>
                </tr>
              </thead>
              <tbody>
                {latestFirst(cohorts).map((row) => (
                  <tr key={row.week} className="border-t border-gray-100">
                    <td className="py-2 pr-3">{row.week}</td>
                    <td className="py-2 pr-3">{int(row.people)}</td>
                    <td className="py-2 pr-3">{int(row.gaps)}</td>
                    <td className="py-2 pr-3">{row.medianHours == null ? '–' : num(row.medianHours)}</td>
                    <td className="py-2">{row.meanHours == null ? '–' : num(row.meanHours)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p className="text-sm text-gray-500">No one with two survey-complete sessions yet.</p>
      )}
    </Card>
  );
}

export function Retention({ data }) {
  const cutoff = data.retentionWeekCutoff || RETENTION_WEEK_CUTOFF;
  const tiles = [
    ['week1', 'Week 1', 1],
    ['week2', 'Week 2', 2],
    ['week4', 'Week 4', 4],
    ['week8', 'Week 8', 8],
  ];
  const l1Chart = useMemo(() => (data.L1.cohorts || [])
    .filter((cohort) => afterRetentionCutoff(cohort.week, cutoff))
    .map((cohort) => {
      const point = (weekN) => cohort.points.find((row) => row.week === weekN);
      return {
        week: cohort.week,
        people: cohort.cohortSize,
        week1: point(1)?.complete && point(1).survey?.rate != null ? point(1).survey.rate * 100 : null,
        week2: point(2)?.complete && point(2).survey?.rate != null ? point(2).survey.rate * 100 : null,
        week4: point(4)?.complete && point(4).survey?.rate != null ? point(4).survey.rate * 100 : null,
        week8: point(8)?.complete && point(8).survey?.rate != null ? point(8).survey.rate * 100 : null,
      };
    }), [data.L1.cohorts, cutoff]);
  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">Who comes back to finish another survey, and who has gone quiet.</p>
      <LifecycleCard data={data} />
      <SessionGapsCard data={data} />
      <div className="grid sm:grid-cols-4 gap-4">
        {tiles.map(([key, label, weekN]) => {
          const tile = data.L1.tiles[key];
          const point = tile?.points?.find((row) => row.week === weekN);
          return (
            <Mini
              key={key}
              label={label}
              value={point?.survey ? shareText(point.survey, false, 'signups') : 'Not ready'}
              sub={tile ? `Week of ${tile.week} · ${point?.complete === false ? `n=${int(point.closed)}` : `${int(tile.cohortSize)} people`}` : 'No cohort is old enough'}
            />
          );
        })}
      </div>
      <Card metricId="L1" title="Survey retention by signup week" summary="Of each signup week, who finished a survey in week 1, week 2, week 4, and week 8." note={(data.L1.gaps || []).join(' ')}>
        <p className="text-xs text-gray-500 mb-3">
          Checkpoint view only. The cohort matrix below is the same rule for every later week 0–12. A week still open shows the people whose own window has already closed, marked n=. Signup weeks on or before {cutoff} are left out.
        </p>
        <MultiSeriesHybridChart
          rows={l1Chart}
          xKey="week"
          yLabel="People"
          yRightLabel="Share who answered"
          yRightUnit="%"
          bars={[{ key: 'people', label: 'People', axis: 'left', opacity: 0.75 }]}
          lines={[
            { key: 'week1', label: 'Week 1 %', axis: 'right', color: '#1B2A4A' },
            { key: 'week2', label: 'Week 2 %', axis: 'right', color: '#0284C7' },
            { key: 'week4', label: 'Week 4 %', axis: 'right', color: '#059669' },
            { key: 'week8', label: 'Week 8 %', axis: 'right', color: '#7C3AED' },
          ]}
          showWmaFor="week1"
        />
        <div className="overflow-x-auto mt-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-500">
                <th className="py-2 pr-3 font-medium">Week</th>
                <th className="py-2 pr-3 font-medium">People</th>
                {[1, 2, 4, 8].map((week) => <th key={week} className="py-2 pr-3 font-medium">Week {week}</th>)}
              </tr>
            </thead>
            <tbody>
              {latestFirst(data.L1.cohorts.filter((cohort) => afterRetentionCutoff(cohort.week, cutoff))).map((cohort) => (
                <tr key={cohort.week} className="border-t border-gray-100">
                  <td className="py-2 pr-3">{cohort.week}</td>
                  <td className="py-2 pr-3">{int(cohort.cohortSize)}</td>
                  {[1, 2, 4, 8].map((week) => {
                    const point = cohort.points.find((row) => row.week === week);
                    return (
                      <td key={week} className="py-2 pr-3">
                        {point?.ready ? (
                          point.complete === false ? (
                            <span className="inline-flex items-baseline gap-1.5">
                              <Pct rate={point.survey?.rate} />
                              <span className="text-xs text-gray-500">n={int(point.closed)}</span>
                            </span>
                          ) : shareText(point.survey, false, 'signups')
                        ) : '–'}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Card metricId="L4" title="Lifecycle" summary="How many people are onboarding, stalled, 3- or 7-day active, at risk, or dormant each complete week, and who changed since the earlier Sunday. Completed PC2 is shown separately and does not gate activated." note={`Change from ${data.L4.transition.from} to ${data.L4.transition.to}. Saved Sunday history. ${data.L4.gaps?.[0] || ''}`}>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {Object.entries(STATE_LABELS).map(([key, label]) => (
            <Mini key={key} label={label} value={int(data.L4.current.counts[key])} sub={STATE_DEFINITIONS[key]} tone={STATE_TONE[key]} />
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-3">
          <Mini
            label="Completed PC2"
            value={int(data.L4.current.pc2Completed)}
            sub={PC2_COMPLETED_DEFINITION}
            tone="info"
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-2 mt-4">
          {Object.entries(KEY_LABELS).map(([key, label]) => (
            <p key={key} className="text-sm text-gray-700">{label}: {int(data.L4.transition.keyCells[key])}</p>
          ))}
          <p className="text-sm text-gray-700">New since the earlier Sunday: {int(data.L4.transition.newUsers)}</p>
        </div>
        {(data.L4.weeks || []).length ? (
          <>
            <MultiSeriesHybridChart
              rows={(data.L4.weeks || []).map((row) => ({
                week: row.week,
                onboarding: row.counts?.onboarding ?? 0,
                stalled: row.counts?.stalled ?? 0,
                active3: row.counts?.active3 ?? 0,
                active: row.counts?.active ?? 0,
                atRisk: row.counts?.atRisk ?? 0,
                dormant: row.counts?.dormant ?? 0,
              }))}
              xKey="week"
              yLabel="People"
              lines={[
                { key: 'onboarding', label: 'Onboarding', axis: 'left', color: '#0284C7' },
                { key: 'stalled', label: 'Stalled', axis: 'left', color: '#D97706' },
                { key: 'active3', label: '3-Day Active', axis: 'left', color: '#10B981' },
                { key: 'active', label: '7-Day Active', axis: 'left', color: '#059669' },
                { key: 'atRisk', label: 'At risk', axis: 'left', color: '#7C3AED' },
                { key: 'dormant', label: 'Dormant', axis: 'left', color: '#DC2626' },
              ]}
            />
            <div className="overflow-x-auto mt-4">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-500">
                    <th className="py-2 pr-3 font-medium">Week</th>
                    {Object.entries(STATE_LABELS).map(([key, label]) => (
                      <th key={key} className="py-2 pr-3 font-medium text-right">{label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {latestFirst(data.L4.weeks || []).map((row) => (
                    <tr key={row.week} className="border-t border-gray-100">
                      <td className="py-2 pr-3 whitespace-nowrap">{row.week}</td>
                      {Object.keys(STATE_LABELS).map((key) => (
                        <td key={key} className="py-2 pr-3 text-right tabular-nums">{int(row.counts?.[key])}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : null}
      </Card>
      <ReturnVisits data={data} />
      <WhoLeft data={data} />
    </div>
  );
}
