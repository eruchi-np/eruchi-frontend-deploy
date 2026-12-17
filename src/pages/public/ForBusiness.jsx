import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import RuchiLogo from "../brand/RuchiLogo";
import { clearCsrfToken, ensureCsrfToken } from "../../utils/csrf";
import { API_BASE_URL } from "../../utils/apiBase";
import "./forBusiness.css";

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
    <main className="ri-lead">
      <section className="hero" aria-labelledby="page-h">
        <div className="hero-in">
          <span className="brand">
            <RuchiLogo onDark alt="Ruchi Insights" className="ri-lead-logo" />
          </span>
          <div className="hero-grid">
            <div className="hero-copy">
              <h1 id="page-h">Tell us what you want to know about your consumers.</h1>
              <p>Leave your details and we&apos;ll reach out to talk it through.</p>
            </div>

            <div className="form-card" id="contact">
              {doneName ? (
                <div className="done">
                  <div className="done-mark" aria-hidden="true" />
                  <h2 tabIndex={-1}>Thanks, {doneName}. We have your details.</h2>
                  <p>We&apos;ll reach out soon. It starts with a short conversation about what you need.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <h2>Leave your details</h2>
                  <p className="card-sub">Takes about a minute.</p>
                  {banner ? (
                    <div className="banner" role="alert">
                      <strong>That didn&apos;t send.</strong>
                      <span>{banner}</span>
                    </div>
                  ) : null}

                  <div className="fields two">
                    <div className="field">
                      <label htmlFor="name">Your name</label>
                      <div className="ctl">
                        <input
                          id="name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          value={form.name}
                          aria-invalid={errors.name ? "true" : undefined}
                          onChange={(e) => setField("name", e.target.value)}
                        />
                      </div>
                      <span className="err">{errors.name}</span>
                    </div>
                    <div className="field">
                      <label htmlFor="company">Company</label>
                      <div className="ctl">
                        <input
                          id="company"
                          name="company"
                          type="text"
                          autoComplete="organization"
                          value={form.company}
                          aria-invalid={errors.company ? "true" : undefined}
                          onChange={(e) => setField("company", e.target.value)}
                        />
                      </div>
                      <span className="err">{errors.company}</span>
                    </div>
                  </div>

                  <div className="fields">
                    <div className="field">
                      <label htmlFor="email">Email</label>
                      <div className="ctl">
                        <input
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
                      <span className="err">{errors.email}</span>
                    </div>
                    <div className="field">
                      <label htmlFor="phone">Phone number</label>
                      <div className="ctl">
                        <input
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
                      <span className="err">{errors.phone}</span>
                    </div>
                    <div className="field">
                      <label htmlFor="interest">Interested in</label>
                      <div className="ctl">
                        <textarea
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
                      <span className="err">{errors.interest}</span>
                    </div>
                  </div>

                  <div className="trap" aria-hidden="true">
                    <label>
                      Website
                      <input
                        type="text"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                      />
                    </label>
                  </div>

                  <div className="actions">
                    <button className="btn" type="submit" disabled={sending}>
                      {sending ? "Sending..." : "Send my details"}
                    </button>
                    <p className="fine">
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

export default ForBusiness;
