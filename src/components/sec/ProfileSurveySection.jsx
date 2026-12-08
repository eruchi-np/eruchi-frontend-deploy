import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { secAPI } from '../../services/api';
import profileNoteIcon from '../../assets/goal-icons/profile-note-person.svg';

function openSecPath(item) {
  if (item?.state === 'refresh') return '/sec-profile/refresh';
  return '/sec-profile';
}

function ProfileRowIcon() {
  return (
    <span className="surveys-row-icon" aria-hidden="true">
      <span
        className="surveys-row-icon-glyph"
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
        <div className="shop-head mb-6">
          <div>
            <div className="shop-title-row">
              <span className="shop-dots" aria-hidden="true">
                {Array.from({ length: 16 }, (_, i) => (
                  <i key={i} style={{ '--i': i }} />
                ))}
              </span>
              <h2>{data?.section?.heading || 'Add to your profile'}</h2>
            </div>
            {data?.section?.subheading ? (
              <p className="shop-head-copy">{data.section.subheading}</p>
            ) : null}
          </div>
        </div>
      ) : null}
      <div className="surveys-list">
        {prepend}
        {items.map((item) => (
          <article
            key={item.code}
            className="surveys-row"
            onClick={() => item.code === 'PC2' && navigate(openSecPath(item))}
          >
            <ProfileRowIcon />
            <div className="surveys-row-copy">
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
            <div className="surveys-row-meta">
              <span className="surveys-row-time">{item.minutes}Min</span>
              <span className="surveys-row-credits">{item.credits} Ruchi Credits</span>
            </div>
            <button
              type="button"
              className="surveys-row-view"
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
      className="profile-add-prompt"
      onClick={() => {
        if (data.prompt_target === 'PC2') navigate(openSecPath(item));
      }}
    >
      <span>
        <strong>{data.section.heading}</strong>
        <span>{data.section.subheading}</span>
      </span>
      <span className="profile-add-prompt-btn">Continue</span>
    </button>
  );
}
