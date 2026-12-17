import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Copy, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { adminAPI, userAPI } from "../../services/api";
import { hasPermission } from "../../utils/adminRoles";
import { getSiteOrigin } from "../../utils/siteOrigin";

const NAVY = "#1B2A4A";
const EMPTY = {
  label: "",
  utmSource: "",
  utmMedium: "",
  utmCampaign: "",
  utmContent: "",
  utmTerm: "",
};

const UTM_FIELDS = [
  ["utmSource", "Source"],
  ["utmMedium", "Medium"],
  ["utmCampaign", "Campaign"],
  ["utmContent", "Content"],
  ["utmTerm", "Term"],
];

export const leadPageUrl = (link) => {
  const params = new URLSearchParams();
  params.set("l", link.code);
  if (link.utmSource) params.set("utm_source", link.utmSource);
  if (link.utmMedium) params.set("utm_medium", link.utmMedium);
  if (link.utmCampaign) params.set("utm_campaign", link.utmCampaign);
  if (link.utmContent) params.set("utm_content", link.utmContent);
  if (link.utmTerm) params.set("utm_term", link.utmTerm);
  return `${getSiteOrigin()}/for-business?${params.toString()}`;
};

const when = (value) => {
  if (!value) return "";
  return new Date(value).toLocaleString("en-NP", {
    timeZone: "Asia/Kathmandu",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export default function AdminLeads() {
  const navigate = useNavigate();
  const [links, setLinks] = useState([]);
  const [leads, setLeads] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    const [linkRes, leadRes] = await Promise.all([
      adminAPI.getLeadLinks({ skipErrorToast: true }),
      adminAPI.getLeads({ skipErrorToast: true }),
    ]);
    setLinks(linkRes.data?.data || []);
    setLeads(leadRes.data?.data || []);
  };

  useEffect(() => {
    const start = async () => {
      try {
        const userResponse = await userAPI.getProfile({ skipErrorToast: true });
        const role = userResponse.data?.data?.user?.role;
        if (!hasPermission(role, "leads")) {
          navigate("/profile");
          return;
        }
        await load();
      } catch (err) {
        if (err.response?.status === 401 || err.response?.status === 403) navigate("/profile");
        else setError("Could not load leads.");
      } finally {
        setLoading(false);
      }
    };
    start();
  }, [navigate]);

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const addLink = async (event) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      await adminAPI.createLeadLink(form);
      setForm(EMPTY);
      await load();
      toast.success("Link added");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add that link.");
    } finally {
      setSaving(false);
    }
  };

  const copyLink = async (link) => {
    try {
      await navigator.clipboard.writeText(leadPageUrl(link));
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy. Select the link and copy it.");
    }
  };

  const removeLink = async (link) => {
    if (!window.confirm(`Remove “${link.label}”? Leads already saved keep their source.`)) return;
    try {
      await adminAPI.deleteLeadLink(link.id);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not remove that link.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-3">
          <button type="button" onClick={() => navigate("/admin")} className="p-2 hover:bg-gray-100 rounded-lg" aria-label="Back to dashboard">
            <ArrowLeft className="h-5 w-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Leads</h1>
            <p className="text-sm text-gray-500">Add a link, then share it. Each form entry keeps that link&apos;s UTMs.</p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 pb-28 space-y-8">
        <form onSubmit={addLink} className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6">
          <h2 className="text-lg font-semibold text-gray-900">Add a link</h2>
          <div className="mt-4 grid sm:grid-cols-2 gap-3">
            <label className="block sm:col-span-2 text-sm font-medium text-gray-700">
              Name
              <input
                name="label"
                value={form.label}
                onChange={onChange}
                required
                maxLength={80}
                placeholder="Kathmandu poster"
                className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"
              />
            </label>
            {UTM_FIELDS.map(([name, label]) => (
              <label key={name} className="block text-sm font-medium text-gray-700">
                {label}
                <input
                  name={name}
                  value={form[name]}
                  onChange={onChange}
                  maxLength={80}
                  placeholder={name === "utmSource" ? "poster" : ""}
                  className="mt-1 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"
                />
              </label>
            ))}
          </div>
          <button
            type="submit"
            disabled={saving}
            className="mt-4 rounded-xl px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60"
            style={{ backgroundColor: NAVY }}
          >
            {saving ? "Adding..." : "Add link"}
          </button>
        </form>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        {loading ? <p className="text-sm text-gray-500">Loading...</p> : null}

        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Links</h2>
          {links.length === 0 && !loading ? (
            <p className="text-sm text-gray-500">No links yet.</p>
          ) : (
            <div className="overflow-x-auto bg-white border border-gray-200 rounded-2xl">
              <table className="min-w-full text-sm">
                <thead className="text-left text-gray-500 border-b">
                  <tr>
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">UTMs</th>
                    <th className="px-4 py-3 font-medium">Link</th>
                    <th className="px-4 py-3 font-medium" />
                  </tr>
                </thead>
                <tbody>
                  {links.map((link) => (
                    <tr key={link.id} className="border-b last:border-0 align-top">
                      <td className="px-4 py-3 font-medium text-gray-900">{link.label}</td>
                      <td className="px-4 py-3 text-gray-600">
                        {[link.utmSource, link.utmMedium, link.utmCampaign, link.utmContent, link.utmTerm]
                          .filter(Boolean)
                          .join(" · ")}
                      </td>
                      <td className="px-4 py-3">
                        <button type="button" onClick={() => copyLink(link)} className="inline-flex items-center gap-1 text-sm font-medium" style={{ color: NAVY }}>
                          <Copy className="h-4 w-4" /> Copy
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button type="button" onClick={() => removeLink(link)} className="text-gray-400 hover:text-red-600" aria-label={`Remove ${link.label}`}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Entries</h2>
          {leads.length === 0 && !loading ? (
            <p className="text-sm text-gray-500">No leads yet.</p>
          ) : (
            <div className="overflow-x-auto bg-white border border-gray-200 rounded-2xl">
              <table className="min-w-[980px] w-full text-sm">
                <thead className="text-left text-gray-500 border-b">
                  <tr>
                    {["When", "Name", "Company", "Email", "Phone", "Interested in", "Link", "Source", "Medium", "Campaign", "Content", "Term"].map((heading) => (
                      <th key={heading} className="px-4 py-3 font-medium whitespace-nowrap">{heading}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead) => (
                    <tr key={lead.id} className="border-b last:border-0 align-top">
                      <td className="px-4 py-3 whitespace-nowrap text-gray-500">{when(lead.createdAt)}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{lead.name}</td>
                      <td className="px-4 py-3">{lead.company}</td>
                      <td className="px-4 py-3">{lead.email}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{lead.phone}</td>
                      <td className="px-4 py-3 max-w-xs whitespace-pre-wrap">{lead.interest}</td>
                      <td className="px-4 py-3">{lead.linkLabel}</td>
                      <td className="px-4 py-3">{lead.utmSource}</td>
                      <td className="px-4 py-3">{lead.utmMedium}</td>
                      <td className="px-4 py-3">{lead.utmCampaign}</td>
                      <td className="px-4 py-3">{lead.utmContent}</td>
                      <td className="px-4 py-3">{lead.utmTerm}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
