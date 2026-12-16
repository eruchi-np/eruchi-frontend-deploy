import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const SUPPORT_EMAIL = 'support@eruchi.com.np';

const Step = ({ number, children }) => (
  <div className="flex gap-3">
    <span className="text-[10px] font-bold text-[#3399FF] w-5 shrink-0 pt-[3px]">{number}</span>
    <p>{children}</p>
  </div>
);

const Bullet = ({ children }) => (
  <div className="flex gap-2">
    <span className="text-gray-300 mt-[3px] shrink-0">•</span>
    <p>{children}</p>
  </div>
);

const DeleteAccount = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white font-['Inter']">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 pb-28 md:pb-16">
        <div className="flex items-center gap-3 mb-8">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-lg border border-gray-100 bg-gray-50 text-gray-400 hover:text-gray-700 transition-colors"
            aria-label="Go back"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <span className="text-[10px] uppercase tracking-widest font-bold text-[#3399FF] block">Account</span>
            <h1 className="text-xl font-light text-gray-900 tracking-tight">Delete your eRuchi account</h1>
          </div>
        </div>

        <div className="space-y-8 text-[13px] text-gray-600 leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-gray-800">Delete it in the eRuchi app</h2>
            <Step number="1">Open the eRuchi app and sign in.</Step>
            <Step number="2">Go to Profile and tap Delete account.</Step>
            <Step number="3">Enter your password to confirm. If you signed up with Google or Apple, just confirm.</Step>
            <p>Your account is deleted straight away and you are signed out on every device.</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-gray-800">Can't use the app?</h2>
            <p>
              Email{' '}
              <a href={`mailto:${SUPPORT_EMAIL}?subject=Delete%20my%20eRuchi%20account`} className="text-[#3399FF] font-medium">
                {SUPPORT_EMAIL}
              </a>{' '}
              from the email address on your account, with the subject “Delete my eRuchi account”. We will reply to
              confirm before we delete it.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-gray-800">What happens when you delete</h2>
            <Bullet>Your name, email address, phone number, profile picture and Google or Apple sign-in are removed from your account.</Bullet>
            <Bullet>You are signed out everywhere, and you can no longer sign in to that account.</Bullet>
            <Bullet>We stop all emails, WhatsApp messages and push notifications to you.</Bullet>
            <Bullet>Unused Ruchi Credits and vouchers are lost and cannot be restored.</Bullet>
            <Bullet>
              Survey answers you already gave are kept without your name or contact details, so results that already
              included them stay accurate. Records we must keep by law, such as voucher redemption records, are kept in
              the same anonymous form.
            </Bullet>
          </section>
        </div>
      </div>
    </div>
  );
};

export default DeleteAccount;
