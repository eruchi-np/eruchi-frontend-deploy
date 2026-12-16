import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { CheckCircle2, Download, Loader2 } from "lucide-react";
import { businessAPI } from "../../services/api";
import { discountLabel } from "../../utils/billMath";

const cardShadow = "shadow-[0_12px_30px_rgba(37,99,235,0.08)]";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const squash = (value) => String(value ?? "").replace(/\s+/g, " ").trim();

function fillAgreement(body, values) {
  let out = body;
  for (const [key, value] of Object.entries(values)) {
    out = out.split(`{{${key}}}`).join(squash(value) || "________");
  }
  return out;
}

function AgreementText({ text }) {
  const [heading, ...lines] = text.split("\n");
  return (
    <div className="text-sm leading-relaxed text-gray-800">
      <h2 className="text-lg font-bold text-gray-900">{heading}</h2>
      {lines.map((line, i) => {
        if (line.startsWith("## ")) {
          return <h3 key={i} className="mt-5 mb-1 font-bold text-gray-900">{line.slice(3)}</h3>;
        }
        if (line.startsWith("• ")) {
          return <p key={i} className="pl-4 -indent-3 my-1">•&nbsp; {line.slice(2)}</p>;
        }
        if (!line.trim()) return <div key={i} className="h-2" />;
        return <p key={i} className="my-1">{line}</p>;
      })}
    </div>
  );
}

function Field({ label, children, hint }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      <div className="mt-1">{children}</div>
      {hint && <span className="text-xs text-gray-400 mt-1 block">{hint}</span>}
    </label>
  );
}

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#2f6fed]/40 disabled:bg-gray-50 disabled:text-gray-500";

function StepBadge({ n, label, state }) {
  const tone =
    state === "done"
      ? "bg-emerald-500 text-white"
      : state === "current"
        ? "bg-[#2f6fed] text-white"
        : "bg-gray-200 text-gray-500";
  return (
    <div className="flex items-center gap-2">
      <span className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center ${tone}`}>
        {state === "done" ? <CheckCircle2 size={16} /> : n}
      </span>
      <span className={`text-sm font-medium ${state === "upcoming" ? "text-gray-400" : "text-gray-900"}`}>{label}</span>
    </div>
  );
}

function AgreementStep({ data, onSigned }) {
  const { agreement, prefill, agreementCheckboxLabel } = data;
  const scrollRef = useRef(null);
  const [scrolledToEnd, setScrolledToEnd] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    legalName: prefill.legalName || "",
    designation: prefill.designation || "",
    email: prefill.email || "",
    phone: prefill.phone || "",
    typedSignature: "",
  });

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const text = useMemo(
    () =>
      fillAgreement(agreement.body, {
        businessName: prefill.businessName,
        representativeName: form.legalName,
        designation: form.designation,
        merchantEmail: form.email,
        merchantPhone: form.phone,
      }),
    [agreement.body, prefill.businessName, form.legalName, form.designation, form.email, form.phone]
  );

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 12) setScrolledToEnd(true);
  }, []);

  useLayoutEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, [checkScroll]);

  const legalName = squash(form.legalName);
  const signatureMatches =
    squash(form.typedSignature).length > 0 &&
    squash(form.typedSignature).toLowerCase() === legalName.toLowerCase();
  const fieldsValid =
    legalName.length >= 3 &&
    squash(form.designation).length > 0 &&
    EMAIL_RE.test(squash(form.email)) &&
    form.phone.replace(/\D/g, "").length >= 7;
  const canSubmit = scrolledToEnd && agreed && fieldsValid && signatureMatches && !submitting;

  const submit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError("");
    try {
      await businessAPI.signAgreement(
        {
          version: agreement.version,
          legalName: form.legalName,
          designation: form.designation,
          email: form.email,
          phone: form.phone,
          typedSignature: form.typedSignature,
          agreed: true,
          scrolledToEnd: true,
        },
        { skipErrorToast: true }
      );
      toast.success("Agreement signed. A PDF copy is on its way to your email.");
      onSigned();
    } catch (err) {
      setError(err.response?.data?.message || "Could not sign the agreement. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className={`rounded-3xl bg-white ${cardShadow} overflow-hidden`}>
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between gap-3">
          <h2 className="font-bold text-gray-900">{agreement.title}</h2>
          <span className="text-xs font-medium text-gray-400">Version {agreement.version}</span>
        </div>
        <div
          ref={scrollRef}
          onScroll={checkScroll}
          tabIndex={0}
          aria-label="Merchant Partnership Agreement text"
          className="max-h-[55vh] overflow-y-auto px-6 py-5 focus:outline-none"
        >
          <AgreementText text={text} />
        </div>
        <div
          className={`px-6 py-3 text-xs font-medium border-t border-gray-100 ${
            scrolledToEnd ? "text-emerald-600" : "text-amber-600"
          }`}
        >
          {scrolledToEnd ? "You have reached the end of the agreement." : "Scroll to the end of the agreement to continue."}
        </div>
      </div>

      <div className={`rounded-3xl bg-white ${cardShadow} p-6 space-y-4`}>
        <h2 className="font-bold text-gray-900">Your details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Business">
            <input className={inputClass} value={prefill.businessName} disabled />
          </Field>
          <Field label="Full legal name">
            <input className={inputClass} value={form.legalName} onChange={set("legalName")} autoComplete="name" maxLength={120} required />
          </Field>
          <Field label="Designation">
            <input className={inputClass} value={form.designation} onChange={set("designation")} placeholder="e.g. Owner, Manager" maxLength={80} required />
          </Field>
          <Field label="Email address">
            <input className={inputClass} type="email" value={form.email} onChange={set("email")} autoComplete="email" maxLength={200} required />
          </Field>
          <Field label="Phone / WhatsApp">
            <input className={inputClass} type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" maxLength={30} required />
          </Field>
          <Field
            label="Signature"
            hint={
              form.typedSignature && !signatureMatches
                ? "Type your full legal name exactly as above."
                : "Type your full legal name to sign."
            }
          >
            <input
              className={`${inputClass} font-serif italic text-lg`}
              value={form.typedSignature}
              onChange={set("typedSignature")}
              maxLength={120}
              required
            />
          </Field>
        </div>

        <label
          className={`flex items-start gap-3 rounded-2xl border p-4 ${
            scrolledToEnd ? "border-gray-200 cursor-pointer" : "border-gray-100 bg-gray-50 cursor-not-allowed"
          }`}
        >
          <input
            type="checkbox"
            className="mt-0.5 h-5 w-5 accent-[#2f6fed]"
            checked={agreed}
            disabled={!scrolledToEnd}
            onChange={(e) => setAgreed(e.target.checked)}
          />
          <span className={`text-sm ${scrolledToEnd ? "text-gray-900" : "text-gray-400"}`}>{agreementCheckboxLabel}</span>
        </label>

        <p className="text-xs text-gray-500">
          When you sign, we record the date and time, your IP address and your browser details, and email a signed PDF
          copy to you and to eRuchi.
        </p>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={!canSubmit}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#2f6fed] px-6 py-3 text-sm font-semibold text-white disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {submitting && <Loader2 size={16} className="animate-spin" />}
          Sign agreement
        </button>
      </div>
    </form>
  );
}

function Row({ label, value }) {
  if (value == null || value === "" || (Array.isArray(value) && !value.length)) return null;
  return (
    <div className="grid grid-cols-3 gap-3 py-2 border-t border-gray-100 first:border-t-0">
      <dt className="text-sm text-gray-500">{label}</dt>
      <dd className="col-span-2 text-sm text-gray-900 break-words">{Array.isArray(value) ? value.join(", ") : value}</dd>
    </div>
  );
}

const hours = (h) => (h?.open && h?.close ? `${h.open} – ${h.close}` : "");
const dateLabel = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "");

function DetailsStep({ data, onConfirmed }) {
  const { business, offers, acceptance, detailsCheckboxLabel } = data;
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  const download = async () => {
    setDownloading(true);
    try {
      const res = await businessAPI.downloadAgreementReceipt({ skipErrorToast: true });
      const url = URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `eRuchi-Merchant-Agreement-${acceptance?.version || ""}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Could not download the PDF.");
    } finally {
      setDownloading(false);
    }
  };

  const submit = async () => {
    if (!confirmed || submitting) return;
    setSubmitting(true);
    setError("");
    try {
      await businessAPI.confirmDetails({ skipErrorToast: true });
      toast.success("You're all set. Welcome to eRuchi!");
      onConfirmed();
    } catch (err) {
      setError(err.response?.data?.message || "Could not confirm. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
        Confirm business and voucher details
      </h2>

      {acceptance && (
        <div className={`rounded-3xl bg-white ${cardShadow} p-5 flex flex-col sm:flex-row sm:items-center gap-3 justify-between`}>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" size={20} />
            <div>
              <p className="text-sm font-semibold text-gray-900">Agreement {acceptance.version} signed by {acceptance.legalName}</p>
              <p className="text-xs text-gray-500">{acceptance.acceptedAtNpt}. A signed PDF copy was emailed to you.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={download}
            disabled={downloading}
            className="inline-flex items-center gap-2 rounded-full border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            {downloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
            Download PDF
          </button>
        </div>
      )}

      <div className={`rounded-3xl bg-white ${cardShadow} p-6`}>
        <h2 className="font-bold text-gray-900 mb-1">Business details</h2>
        <p className="text-xs text-gray-500 mb-3">As set up by eRuchi.</p>
        <dl>
          <Row label="Business name" value={business.name} />
          <Row label="Brand name" value={business.brandName} />
          <Row label="Email" value={business.email} />
          <Row label="Phone" value={business.phone} />
          <Row label="Address" value={[business.address, business.municipality, business.wardNumber ? `Ward ${business.wardNumber}` : ""].filter(Boolean).join(", ")} />
          <Row label="Category" value={business.categories?.length ? business.categories : business.category} />
          <Row label="Description" value={business.description} />
          <Row label="Contact person" value={[business.contactPerson?.name, business.contactPerson?.designation, business.contactPerson?.phone].filter(Boolean).join(" · ")} />
          <Row label="Open days" value={business.operatingDays} />
          <Row label="Opening hours" value={hours(business.operatingHours)} />
          <Row label="Instagram" value={business.instagram} />
          <Row label="Website" value={business.website} />
          <Row label="Google Maps" value={business.googleMapsUrl} />
        </dl>
      </div>

      <div className={`rounded-3xl bg-white ${cardShadow} p-6`}>
        <h2 className="font-bold text-gray-900 mb-1">Voucher details</h2>
        <p className="text-xs text-gray-500 mb-3">The offers eRuchi will list for your store.</p>
        {offers.length === 0 ? (
          <p className="text-sm text-gray-500">No vouchers have been set up yet.</p>
        ) : (
          <div className="space-y-4">
            {offers.map((offer) => (
              <div key={offer.id} className="rounded-2xl border border-gray-100 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-gray-900">{offer.title}</p>
                    {offer.description && <p className="text-sm text-gray-500 mt-0.5">{offer.description}</p>}
                  </div>
                  <span className="shrink-0 rounded-full bg-[#2f6fed]/10 px-3 py-1 text-xs font-semibold text-[#2f6fed]">
                    {offer.isSplitCost ? "Cost-shared" : "Merchant-funded"}
                  </span>
                </div>
                <dl className="mt-3">
                  <Row label="Discount" value={discountLabel(offer)} />
                  <Row label="Approx. value" value={offer.approxValue != null ? `Rs. ${offer.approxValue}` : ""} />
                  {offer.isSplitCost && (
                    <>
                      <Row label="Item price" value={offer.voucherPrice != null ? `Rs. ${offer.voucherPrice}` : ""} />
                      <Row label="Your share" value={offer.merchantShareOfPrice != null ? `Rs. ${offer.merchantShareOfPrice}` : ""} />
                      <Row label="eRuchi's share" value={offer.eruchiShareOfPrice != null ? `Rs. ${offer.eruchiShareOfPrice}` : ""} />
                    </>
                  )}
                  <Row label="Items" value={(offer.priceList || []).map((p) => [p.name, p.originalPrice && `Rs. ${p.originalPrice}`, p.afterDiscount && `→ Rs. ${p.afterDiscount}`].filter(Boolean).join(" ")).join("; ")} />
                  <Row label="Monthly cap" value={offer.monthlyStock ?? ""} />
                  <Row label="Total cap" value={offer.totalStock ?? ""} />
                  <Row label="Per user / month" value={offer.perUserMonthlyLimit ?? ""} />
                  <Row label="Usable on" value={offer.availableDays} />
                  <Row label="Usable hours" value={hours(offer.availableHours)} />
                  <Row label="Voucher valid for" value={offer.expiryDays ? `${offer.expiryDays} days after purchase` : ""} />
                  <Row label="Offer ends" value={dateLabel(offer.validUntil)} />
                  <Row label="Status" value={offer.status === "active" ? "Live once verified" : "Paused"} />
                </dl>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={`rounded-3xl bg-white ${cardShadow} p-6 space-y-4`}>
        <p className="text-sm text-gray-600">
          Something not right? Email <a className="text-[#2f6fed] font-medium" href="mailto:merchant@eruchi.com.np">merchant@eruchi.com.np</a> before confirming.
        </p>
        <label className="flex items-start gap-3 rounded-2xl border border-gray-200 p-4 cursor-pointer">
          <input
            type="checkbox"
            className="mt-0.5 h-5 w-5 accent-[#2f6fed]"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
          />
          <span className="text-sm text-gray-900">{detailsCheckboxLabel}</span>
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="button"
          onClick={submit}
          disabled={!confirmed || submitting}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#2f6fed] px-6 py-3 text-sm font-semibold text-white disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {submitting && <Loader2 size={16} className="animate-spin" />}
          Confirm and continue
        </button>
      </div>
    </div>
  );
}

export default function BusinessOnboarding() {
  const navigate = useNavigate();
  const [state, setState] = useState({ status: "loading", data: null });

  const load = useCallback(async () => {
    try {
      const { data } = await businessAPI.getOnboarding({ skipErrorToast: true });
      setState({ status: "ready", data: data.data });
    } catch (err) {
      setState({ status: err.response?.status === 401 ? "unauthed" : "error", data: null });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const logout = async () => {
    try {
      await businessAPI.logout();
    } finally {
      localStorage.removeItem("is_business");
      localStorage.removeItem("business_name");
      window.dispatchEvent(new Event("authChange"));
      navigate("/login");
    }
  };

  if (state.status === "unauthed") return <Navigate to="/login" replace />;
  if (state.status === "ready" && state.data.step === "done") return <Navigate to="/business/scan" replace />;

  const step = state.data?.step;

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#d7eefc_0%,#eef6fb_28%,#f7fafc_100%)] pb-20">
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-[72px] flex items-center gap-4">
          <img src="/logo-mark.png" alt="eRuchi" className="h-8 w-auto" />
          <button type="button" onClick={logout} className="ml-auto text-xs font-medium text-gray-400 hover:text-gray-700">
            Log out
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Welcome to eRuchi</h1>
        <p className="text-sm text-gray-500 mt-2">Two quick steps before your store goes live.</p>

        <div className="mt-6 mb-6 flex items-center gap-4">
          <StepBadge n={1} label="Sign agreement" state={step === "agreement" ? "current" : step ? "done" : "upcoming"} />
          <div className="h-px flex-1 bg-gray-200" />
          <StepBadge n={2} label="Confirm details" state={step === "details" ? "current" : "upcoming"} />
        </div>

        {state.status === "loading" && (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
          </div>
        )}
        {state.status === "error" && (
          <div className={`rounded-3xl bg-white ${cardShadow} p-6 text-sm text-gray-600`}>
            Could not load this page.{" "}
            <button type="button" className="text-[#2f6fed] font-medium" onClick={load}>
              Try again
            </button>
          </div>
        )}
        {state.status === "ready" && step === "agreement" && <AgreementStep data={state.data} onSigned={() => { window.scrollTo(0, 0); load(); }} />}
        {state.status === "ready" && step === "details" && (
          <DetailsStep data={state.data} onConfirmed={() => navigate("/business/scan", { replace: true })} />
        )}
      </main>
    </div>
  );
}
