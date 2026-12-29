import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { secAPI } from '../../services/api';
import ProfileShell from '../../components/layout/ProfileShell';
const EditProfiles = () => {
  const navigate = useNavigate();
  const [editList, setEditList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancel = false;
    secAPI.getProfileSurveys({ skipErrorToast: true })
      .then((res) => {
        if (!cancel) setEditList(res.data?.edit_list || []);
      })
      .catch(() => {
        if (!cancel) setEditList([]);
      })
      .finally(() => {
        if (!cancel) setLoading(false);
      });
    return () => { cancel = true; };
  }, []);

  const openSec = (item) => {
    if (item.added) navigate('/sec-profile/edit');
    else navigate('/sec-profile');
  };

  return (
    <ProfileShell>
      <main className="profile-main mx-auto max-w-[1180px] px-[28px] pb-[72px] pt-[12px] max-[720px]:px-[20px] max-[720px]:pb-[56px] max-[720px]:pt-[8px]">
        <section className="profile-hero grid grid-cols-[minmax(0,1fr)_auto] items-center gap-[48px] pb-[56px] pt-[28px] max-[1024px]:grid-cols-1 max-[1024px]:gap-[32px]">
          <h1 className="m-0 text-[clamp(36px,5vw,58px)] font-bold leading-[1.08] tracking-[-0.038em] text-[#0c1520]">Edit profiles</h1>
          <p className="profile-hero-copy mb-[28px] mt-0 max-w-[420px] text-[15px] font-normal leading-[1.65] text-[#8a8f96]">Choose which profile you want to update.</p>
        </section>

        <div className="profile-surveys flex flex-col" style={{ marginTop: 24 }}>
          <div className="profile-survey grid grid-cols-[48px_minmax(0,1.4fr)_minmax(160px,auto)_auto] items-center gap-[16px] border-b border-solid border-[#eef1f4] py-[18px] last:border-b-0 max-[720px]:grid-cols-[44px_minmax(0,1fr)_auto] max-[720px]:items-start max-[720px]:gap-x-[12px] max-[720px]:gap-y-[8px] max-[720px]:[grid-template-areas:'icon_copy_view'_'icon_meta_view']">
            <div className="profile-survey-copy max-[720px]:[grid-area:copy]">
              <h3 className="mb-[4px] mt-0 overflow-hidden text-ellipsis whitespace-nowrap text-[15px] font-bold text-[#0c1520]">Basic profile</h3>
              <p className="m-0 line-clamp-2 text-[12.5px] leading-[1.45] text-[#8a8f96]">Your demographics and household durables.</p>
            </div>
            <button
              type="button"
              className="profile-btn profile-btn-outline profile-survey-view inline-flex h-[34px] cursor-pointer items-center justify-center rounded-[999px] border-[1.5px] border-solid border-[#d8dde3] bg-white px-[16px] text-[12px] font-bold uppercase tracking-[0.12em] text-[#0c1520] transition-[transform,box-shadow,background-color] duration-200 [transition-timing-function:ease] hover:-translate-y-px max-[720px]:[grid-area:view] max-[720px]:[align-self:center]"
              onClick={() => navigate('/edit-profile')}
            >
              Edit
            </button>
          </div>

          {loading ? <p>Loading…</p> : null}

          {editList.map((item) => (
            <div className="profile-survey grid grid-cols-[48px_minmax(0,1.4fr)_minmax(160px,auto)_auto] items-center gap-[16px] border-b border-solid border-[#eef1f4] py-[18px] last:border-b-0 max-[720px]:grid-cols-[44px_minmax(0,1fr)_auto] max-[720px]:items-start max-[720px]:gap-x-[12px] max-[720px]:gap-y-[8px] max-[720px]:[grid-template-areas:'icon_copy_view'_'icon_meta_view']" key={item.code}>
              <div className="profile-survey-copy max-[720px]:[grid-area:copy]">
                <h3 className="mb-[4px] mt-0 overflow-hidden text-ellipsis whitespace-nowrap text-[15px] font-bold text-[#0c1520]">{item.name}</h3>
                <p className="m-0 line-clamp-2 text-[12.5px] leading-[1.45] text-[#8a8f96]">{item.added ? 'Saved on your profile.' : 'Not added yet.'}</p>
              </div>
              <button
                type="button"
                className="profile-btn profile-btn-outline profile-survey-view inline-flex h-[34px] cursor-pointer items-center justify-center rounded-[999px] border-[1.5px] border-solid border-[#d8dde3] bg-white px-[16px] text-[12px] font-bold uppercase tracking-[0.12em] text-[#0c1520] transition-[transform,box-shadow,background-color] duration-200 [transition-timing-function:ease] hover:-translate-y-px max-[720px]:[grid-area:view] max-[720px]:[align-self:center]"
                onClick={() => openSec(item)}
              >
                {item.added ? 'Edit' : 'Add'}
              </button>
            </div>
          ))}
        </div>
      </main>
    </ProfileShell>
  );
};

export default EditProfiles;
