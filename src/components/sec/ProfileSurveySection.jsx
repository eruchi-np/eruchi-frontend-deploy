import React, { useEffect, useState } from 'react';
import {
  SHOP_HEAD, SHOP_TITLE_ROW, SHOP_DOTS, SHOP_DOT, SHOP_H2, SHOP_HEAD_COPY, SURVEYS_LIST,
  SURVEY_ROW, SURVEY_ROW_ICON, SURVEY_ROW_GLYPH, SURVEY_ROW_COPY, SURVEY_ROW_H3, SURVEY_ROW_P,
  SURVEY_ROW_META, SURVEY_ROW_TIME, SURVEY_ROW_CREDITS, SURVEY_ROW_VIEW,
} from '../shop/shopShellStyles';
import { useNavigate } from 'react-router-dom';
import { secAPI } from '../../services/api';
import profileNoteIcon from '../../assets/goal-icons/profile-note-person.svg';

function openSecPath(item) {
  if (item?.state === 'refresh') return '/sec-profile/refresh';
  return '/sec-profile';
}

function ProfileRowIcon() {
  return (
    <span className={SURVEY_ROW_ICON} aria-hidden="true">
      <span
        className={SURVEY_ROW_GLYPH}
        style={{
          WebkitMaskImage: `url(${profileNoteIcon})`,
          maskImage: `url(${profileNoteIcon})`,
        }}
      />
    </span>
  );
}

/** Pinned "Add to your profile" / refresh section for the surveys list. */
export default function ProfileSurveySection({
  hideHeading = false,
  prepend = null,
  includeApiItems = true,
}) {
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!includeApiItems) {
      setData(null);
      return undefined;
    }
    let cancel = false;
    secAPI.getProfileSurveys({ skipErrorToast: true })
      .then((res) => {
        if (!cancel) setData(res.data);
      })
      .catch(() => {
        if (!cancel) setData(null);
      });
    return () => { cancel = true; };
  }, [includeApiItems]);

  const items = includeApiItems ? (data?.items || []) : [];
  const hasItems = Boolean(items.length);
  if (!hasItems && !prepend) return null;

  return (
    <div className="mb-12">
      {!hideHeading ? (
        <div className={`${SHOP_HEAD} mb-6`}>
          <div>
            <div className={SHOP_TITLE_ROW}>
              <span className={SHOP_DOTS} aria-hidden="true">
                {Array.from({ length: 16 }, (_, i) => (
                  <i key={i} className={SHOP_DOT} style={{ '--i': i }} />
                ))}
              </span>
              <h2 className={SHOP_H2}>{data?.section?.heading || 'Add to your profile'}</h2>
            </div>
            {data?.section?.subheading ? (
              <p className={SHOP_HEAD_COPY}>{data.section.subheading}</p>
            ) : null}
          </div>
        </div>
      ) : null}
      <div className={SURVEYS_LIST}>
        {prepend}
        {items.map((item) => (
          <article
            key={item.code}
            className={SURVEY_ROW}
            onClick={() => item.code === 'PC2' && navigate(openSecPath(item))}
          >
            <ProfileRowIcon />
            <div className={SURVEY_ROW_COPY}>
              <h3 className={SURVEY_ROW_H3}>{item.title}</h3>
              <p className={SURVEY_ROW_P}>{item.description}</p>
            </div>
            <div className={SURVEY_ROW_META}>
              <span className={SURVEY_ROW_TIME}>{item.minutes}Min</span>
              <span className={SURVEY_ROW_CREDITS}>{item.credits} Ruchi Credits</span>
            </div>
            <button
              type="button"
              className={SURVEY_ROW_VIEW}
              onClick={(event) => {
                event.stopPropagation();
                if (item.code === 'PC2') navigate(openSecPath(item));
              }}
            >
              view
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}

/** Single prompt for the profile page (same copy as the surveys section). */
export function ProfileSurveyPrompt() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  useEffect(() => {
    let cancel = false;
    secAPI.getProfileSurveys({ skipErrorToast: true })
      .then((res) => {
        if (!cancel) setData(res.data);
      })
      .catch(() => {
        if (!cancel) setData(null);
      });
    return () => { cancel = true; };
  }, []);

  if (!data?.section || !data.prompt_target) return null;

  const item = data.items?.find((i) => i.code === data.prompt_target);

  return (
    <button
      type="button"
      className="profile-add-prompt mb-[4px] mt-[8px] flex w-full cursor-pointer items-center gap-[14px] rounded-[18px] border border-solid border-[#d7e7ff] bg-[#f3f8ff] px-[16px] py-[14px] text-left text-[#0c1520] [font:inherit] hover:bg-[#eaf3ff]"
      onClick={() => {
        if (data.prompt_target === 'PC2') navigate(openSecPath(item));
      }}
    >
      <span className="min-w-0 flex-1">
        <strong className="mb-[2px] block text-[15px] font-bold tracking-[-0.01em]">{data.section.heading}</strong>
        <span className="block text-[14px] leading-[1.45] text-[#5b6168]">{data.section.subheading}</span>
      </span>
      <span className="profile-add-prompt-btn ml-auto inline-flex min-h-[42px] shrink-0 items-center justify-center whitespace-nowrap rounded-[999px] bg-[#0c1520] px-[18px] text-[12px] font-bold uppercase tracking-[0.08em] text-white no-underline">Continue</span>
    </button>
  );
}
