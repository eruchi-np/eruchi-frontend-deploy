import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import RuchiLogo from "../brand/RuchiLogo";
import { clearCsrfToken, ensureCsrfToken } from "../../utils/csrf";
import { API_BASE_URL } from "../../utils/apiBase";

const EMPTY = { name: "", company: "", email: "", phone: "", interest: "" };

const rules = {
  name: (v) => (v.trim() ? "" : "Enter your name."),
  company: (v) => (v.trim() ? "" : "Enter your company."),
  email: (v) => {
    const value = v.trim();
    if (!value) return "Enter your email.";
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)
      ? ""
      : "That email looks incomplete.";
  },
  phone: (v) => {
    const value = v.trim();
    if (!value) return "Enter a phone number.";
    const digits = value.replace(/[\s().-]/g, "").replace(/^\+/, "");
    return /^\d{7,15}$/.test(digits) ? "" : "Use digits only, like 98XXXXXXXX.";
  },
  interest: (v) => (v.trim() ? "" : "Tell us what you are interested in."),
};

const utmFromSearch = (params) => ({
  utmSource: params.get("utm_source") || "",
  utmMedium: params.get("utm_medium") || "",
  utmCampaign: params.get("utm_campaign") || "",
  utmContent: params.get("utm_content") || "",
  utmTerm: params.get("utm_term") || "",
});

const ForBusiness = () => {
  const [params] = useSearchParams();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState("");
  const [sending, setSending] = useState(false);
  const [doneName, setDoneName] = useState("");
  const [website, setWebsite] = useState("");

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: rules[name](value) }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (sending) return;
    const next = {};
    for (const key of Object.keys(rules)) next[key] = rules[key](form[key]);
    setErrors(next);
    const firstBad = Object.keys(rules).find((key) => next[key]);
    if (firstBad) {
      document.getElementById(firstBad)?.focus();
      return;
    }

    setBanner("");
    setSending(true);
    const payload = {
      ...form,
      link: params.get("l") || "",
      website,
      ...utmFromSearch(params),
    };

    try {
      const post = async (force) => {
        const csrfToken = await ensureCsrfToken(force);
        return fetch(`${API_BASE_URL}/inquiries`, {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-CSRF-Token": csrfToken,
          },
          body: JSON.stringify(payload),
        });
      };
      let res = await post(false);
      if (res.status === 403) {
        clearCsrfToken();
        res = await post(true);
      }
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message || "That didn't send.");
      }
      setDoneName(form.name.trim().split(/\s+/)[0]);
    } catch (error) {
      setBanner(error.message || "Check your connection and try again. Your answers are still here.");
    } finally {
      setSending(false);
    }
  };

  return (
    <main className={FB_ROOT}>
      <section className={FB_HERO} aria-labelledby="page-h">
        <div className={FB_IN}>
          <span className={FB_BRAND}>
            <RuchiLogo onDark alt="Ruchi Insights" className={FB_LOGO} />
          </span>
          <div className={FB_GRID}>
            <div className={FB_COPY}>
              <h1 id="page-h" className={FB_H1}>Tell us what you want to know about your consumers.</h1>
              <p className={FB_HERO_P}>Leave your details and we&apos;ll reach out to talk it through.</p>
            </div>

            <div className={FB_CARD} id="contact">
              {doneName ? (
                <div className="done motion-safe:[animation:ri-lead-rise_0.28s_cubic-bezier(0.16,1,0.3,1)_both]">
                  <div className={FB_DONE_MARK} aria-hidden="true" />
                  <h2 tabIndex={-1} className={`${FB_H2} !mt-[20px]`}>Thanks, {doneName}. We have your details.</h2>
                  <p className="mb-0 mt-[12px] text-[17px] leading-[1.55]">We&apos;ll reach out soon. It starts with a short conversation about what you need.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <h2 className={FB_H2}>Leave your details</h2>
                  <p className={FB_SUB}>Takes about a minute.</p>
                  {banner ? (
                    <div className={FB_BANNER} role="alert">
                      <strong className="mb-[2px] block text-[#b84a27]">That didn&apos;t send.</strong>
                      <span>{banner}</span>
                    </div>
                  ) : null}

                            <div className={`${FB_FIELDS} two min-[600px]:grid-cols-2`}>
                    <div className={FB_FIELD}>
                      <label className={FB_LABEL} htmlFor="name">Your name</label>
                      <div className={FB_CTL}>
                        <input
                          className={FB_INPUT}
                          id="name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          value={form.name}
                          aria-invalid={errors.name ? "true" : undefined}
                          onChange={(e) => setField("name", e.target.value)}
                        />
                      </div>
                      <span className={FB_ERR}>{errors.name}</span>
                    </div>
                    <div className={FB_FIELD}>
                      <label className={FB_LABEL} htmlFor="company">Company</label>
                      <div className={FB_CTL}>
                        <input
                          className={FB_INPUT}
                          id="company"
                          name="company"
                          type="text"
                          autoComplete="organization"
                          value={form.company}
                          aria-invalid={errors.company ? "true" : undefined}
                          onChange={(e) => setField("company", e.target.value)}
                        />
                      </div>
                      <span className={FB_ERR}>{errors.company}</span>
                    </div>
                  </div>

                  <div className={FB_FIELDS}>
                    <div className={FB_FIELD}>
                      <label className={FB_LABEL} htmlFor="email">Email</label>
                      <div className={FB_CTL}>
                        <input
                          className={FB_INPUT}
                          id="email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          inputMode="email"
                          value={form.email}
                          aria-invalid={errors.email ? "true" : undefined}
                          onChange={(e) => setField("email", e.target.value)}
                        />
                      </div>
                      <span className={FB_ERR}>{errors.email}</span>
                    </div>
                    <div className={FB_FIELD}>
                      <label className={FB_LABEL} htmlFor="phone">Phone number</label>
                      <div className={FB_CTL}>
                        <input
                          className={FB_INPUT}
                          id="phone"
                          name="phone"
                          type="tel"
                          autoComplete="tel"
                          inputMode="tel"
                          placeholder="98XXXXXXXX"
                          value={form.phone}
                          aria-invalid={errors.phone ? "true" : undefined}
                          onChange={(e) => setField("phone", e.target.value)}
                        />
                      </div>
                      <span className={FB_ERR}>{errors.phone}</span>
                    </div>
                    <div className={FB_FIELD}>
                      <label className={FB_LABEL} htmlFor="interest">Interested in</label>
                      <div className={FB_CTL}>
                        <textarea
                          className={FB_AREA}
                          id="interest"
                          name="interest"
                          rows={4}
                          maxLength={2000}
                          placeholder="For example: why customers switch brands."
                          value={form.interest}
                          aria-invalid={errors.interest ? "true" : undefined}
                          onChange={(e) => setField("interest", e.target.value)}
                        />
                      </div>
                      <span className={FB_ERR}>{errors.interest}</span>
                    </div>
                  </div>

                  <div className="trap absolute left-[-9999px] h-[1px] w-[1px] overflow-hidden" aria-hidden="true">
                    <label>
                      Website
                      <input
                        className={FB_INPUT}
                        type="text"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                      />
                    </label>
                  </div>

                  <div className="actions mt-[18px]">
                    <button className={FB_BTN} type="submit" disabled={sending}>
                      {sending ? "Sending..." : "Send my details"}
                    </button>
                    <p className="fine mb-0 mt-[10px] text-[13.5px] leading-[1.5] text-[#3b586d]">
                      We&apos;ll call or WhatsApp you on this number. Your details go only to the Ruchi Insights team.
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

const FB_ROOT = "ri-lead m-0 min-h-screen bg-[#003153] text-[17px] leading-[1.5] text-[#001b2e] [--accent:#b84a27] [--accent-ink:#9d3d1d] [--bg:#f0f7ff] [--card:#fbfdff] [--err:#b84a27] [--field:#f0f7ff] [--focus:#1d567d] [--ink:#001b2e] [--ink-soft:#3b586d] [--light:#f0f7ff] [--line:#6b8aa1] [--on-sel:#fbfdff] [--ph:#587388] [--pill:999px] [--r-lg:32px] [--r-md:22px] [--r-sm:14px] [--sel:#003153] [font-family:Inter,system-ui,-apple-system,'Segoe_UI',Roboto,sans-serif] [-webkit-font-smoothing:antialiased] [&_*]:box-border";
const FB_HERO = "hero relative m-0 min-h-screen overflow-hidden rounded-none text-[#f0f7ff] [background:radial-gradient(60%_80%_at_100%_0%,rgba(29,86,125,0.85)_0%,rgba(29,86,125,0)_70%),linear-gradient(160deg,#003153_0%,#003153_55%,#1d567d_150%)] before:pointer-events-none before:absolute before:bottom-[-210px] before:left-[-150px] before:h-[520px] before:w-[520px] before:rounded-[50%] before:bg-[rgba(29,86,125,0.35)] before:content-['']";
const FB_IN = "hero-in relative mx-auto my-0 max-w-[1200px] px-[20px] pb-[40px] pt-[26px] min-[960px]:px-[44px] min-[960px]:pb-[56px] min-[960px]:pt-[32px]";
const FB_BRAND = "brand inline-block";
const FB_LOGO = "ri-lead-logo block !h-auto !w-[168px] max-w-[168px]";
const FB_GRID = "hero-grid mt-[30px] grid [align-items:start] gap-[26px] min-[960px]:mt-[22px] min-[960px]:grid-cols-[1fr_minmax(0,500px)] min-[960px]:gap-[72px]";
const FB_COPY = "hero-copy min-[960px]:pt-[44px]";
const FB_H1 = "m-0 text-[clamp(2.1rem,8.2vw,2.6rem)] font-extrabold leading-[1.06] tracking-[-0.03em] [text-wrap:balance] min-[960px]:max-w-[13ch] min-[960px]:text-[clamp(2.8rem,4.4vw,3.9rem)]";
const FB_HERO_P = "mb-0 mt-[14px] max-w-[30ch] text-[18px] leading-[1.5] text-[#d3e4f3] min-[960px]:mt-[22px] min-[960px]:max-w-[24ch] min-[960px]:text-[20px]";
const FB_CARD = "form-card rounded-[32px] bg-[#fbfdff] px-[20px] pb-[22px] pt-[24px] text-[#001b2e] [box-shadow:0_24px_60px_rgba(0,17,30,0.35)] min-[600px]:px-[30px] min-[600px]:pb-[24px] min-[600px]:pt-[28px]";
const FB_H2 = "m-0 text-[25px] font-extrabold leading-[1.2] tracking-[-0.02em]";
const FB_SUB = "card-sub mb-0 mt-[2px] text-[15px] text-[#3b586d]";
const FB_FIELDS = "fields mt-[14px] grid grid-cols-1 gap-[14px]";
const FB_FIELD = "field block";
const FB_LABEL = "block text-[15px] font-semibold text-[#001b2e]";
const FB_CTL = "ctl mt-[6px]";
const FB_INPUT = "block h-[50px] w-full appearance-none rounded-[14px] border-[1.5px] border-solid border-[#6b8aa1] bg-[#f0f7ff] px-[14px] py-0 text-[#001b2e] [font-family:inherit] [font-size:16.5px] [font-weight:inherit] placeholder:text-[#587388] placeholder:opacity-100 focus-visible:!border-[#003153] focus-visible:[outline:3px_solid_#1d567d] focus-visible:[outline-offset:1px] aria-[invalid=true]:[box-shadow:inset_0_0_0_1px_#b84a27]";
const FB_AREA = "block h-auto min-h-[76px] w-full resize-y appearance-none rounded-[14px] border-[1.5px] border-solid border-[#6b8aa1] bg-[#f0f7ff] px-[14px] py-[11px] text-[#001b2e] [font-family:inherit] [font-size:16.5px] [font-weight:inherit] [line-height:1.5] placeholder:text-[#587388] placeholder:opacity-100 focus-visible:!border-[#003153] focus-visible:[outline:3px_solid_#1d567d] focus-visible:[outline-offset:1px] aria-[invalid=true]:border-[#b84a27] aria-[invalid=true]:[box-shadow:inset_0_0_0_1px_#b84a27]";
const FB_ERR = "err mt-[6px] block text-[14px] font-medium leading-[1.4] text-[#b84a27] empty:hidden";
const FB_BANNER = "banner mb-0 mt-[14px] rounded-[22px] border-[1.5px] border-[var(--err)] bg-[#f0f7ff] px-[15px] py-[12px] text-[15px] leading-[1.45] [border-style:solid]";
const FB_BTN = "btn inline-flex min-h-[54px] w-full cursor-pointer items-center justify-center rounded-[999px] border-0 bg-[#b84a27] px-[30px] py-0 font-bold tracking-[-0.005em] text-white [font-family:inherit] [font-size:17px] [font-weight:700] [line-height:1.5] [transition:background-color_0.15s_ease,transform_0.1s_ease] hover:bg-[#9d3d1d] active:translate-y-[1px] focus-visible:[outline:3px_solid_#1d567d] focus-visible:[outline-offset:3px] disabled:cursor-progress disabled:bg-[#6f7f8b] disabled:[transform:none]";
const FB_DONE_MARK = "done-mark relative h-[56px] w-[56px] rounded-[50%] bg-[#003153] after:absolute after:left-[21px] after:top-[12px] after:h-[22px] after:w-[12px] after:rotate-45 after:border-0 after:border-b-[4px] after:border-r-[4px] after:border-solid after:border-[#fbfdff] after:content-['']";

export default ForBusiness;
