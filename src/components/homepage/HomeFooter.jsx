import React from "react";
import { Link } from "react-router-dom";
import { Instagram, Linkedin } from "lucide-react";
import { INSTAGRAM_URL, LINKEDIN_JOBS_URL, LINKEDIN_URL, SUPPORT_EMAIL } from "../../utils/siteConfig";

const FOOTER_LINK =
  "text-[13px] text-[#8a8f96] transition-colors duration-200 [transition-timing-function:ease] hover:text-[#0c1520]";

function FooterCol({ title, links }) {
  return (
    <div>
      <h4 className="mb-[14px] mt-0 text-[13px] font-bold">{title}</h4>
      <ul className="m-0 flex list-none flex-col gap-[10px] p-0">
        {links.map((item) => (
          <li key={item.label}>
            {item.href ? (
              <a
                href={item.href}
                className={FOOTER_LINK}
                {...(item.href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noreferrer" })}
              >
                {item.label}
              </a>
            ) : (
              <Link to={item.to} className={FOOTER_LINK}>
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function HomeFooter() {
  return (
    <footer className="relative z-[3] mx-auto max-w-[1180px] border-t border-[#eceff2] bg-white px-[28px] pb-[28px] pt-[56px]">
      <div className="grid grid-cols-[1.4fr_0.8fr_0.8fr_0.8fr] gap-[40px] pb-[40px] max-[1024px]:grid-cols-1">
        <div>
          <img src="/logo-mark.png" alt="eRuchi" className="h-8 w-auto" />
          <p className="mb-[12px] mt-[14px] max-w-[240px] text-[13px] leading-[1.65] text-[#8a8f96]">
            Earn rewards by sharing your opinions. Nepal&apos;s community-powered survey platform.
          </p>
          <a href={`mailto:${SUPPORT_EMAIL}`} className="text-[13px] text-[#6b7280]">
            {SUPPORT_EMAIL}
          </a>
          <div className="mt-4 flex gap-[10px]">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="inline-flex h-[28px] w-[28px] items-center justify-center text-[#0c1520]"
            >
              <Instagram size={18} />
            </a>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="inline-flex h-[28px] w-[28px] items-center justify-center text-[#0c1520]"
            >
              <Linkedin size={18} />
            </a>
          </div>
        </div>

        <FooterCol
          title="Product"
          links={[
            { label: "Surveys", to: "/standalone-surveys" },
            { label: "Rewards", to: "/shop" },
            { label: "How it Works", to: "/faqs" },
          ]}
        />
        <FooterCol
          title="Company"
          links={[
            { label: "About", to: "/faqs" },
            { label: "Careers", href: LINKEDIN_JOBS_URL },
            { label: "Contact", to: "/faqs#contact" },
          ]}
        />
        <FooterCol
          title="Support"
          links={[
            { label: "FAQs", to: "/faqs" },
            { label: "Help Center", to: "/faqs" },
            { label: "Report an Issue", href: `mailto:${SUPPORT_EMAIL}?subject=Report an Issue` },
          ]}
        />
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-t border-[#eceff2] pt-[18px] text-[11px] text-[#b0b4b8] max-[1024px]:grid-cols-1">
        <p className="max-[1024px]:text-left">© {new Date().getFullYear()} E. Ruchi Pvt. Ltd. All rights reserved.</p>
        <nav className="flex justify-center gap-[18px] max-[1024px]:justify-start">
          <Link to="/terms" className="text-inherit">
            Terms of Service
          </Link>
          <Link to="/privacy-policy" className="text-inherit">
            Privacy Policy
          </Link>
        </nav>
        <p className="text-right max-[1024px]:text-left">Kathmandu, Nepal</p>
      </div>
      <div className="h-[calc(5.25rem+env(safe-area-inset-bottom))] md:hidden" />
    </footer>
  );
}
