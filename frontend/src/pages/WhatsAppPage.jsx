import { useAuth } from '../context/AuthContext';
import { MessageCircle, Phone, FileText, BellRing, BarChart3, HandCoins, Lock } from 'lucide-react';

// The BrickManager admin, who connects a business's WhatsApp number. Set VITE_ADMIN_WHATSAPP
// (country code + number, digits only) to change it.
const ADMIN_WHATSAPP = (import.meta.env.VITE_ADMIN_WHATSAPP || '917747052331').replace(/\D/g, '');
const ADMIN_PHONE = `+${ADMIN_WHATSAPP}`;

const FEATURES = [
  { icon: FileText, title: 'Invoice on WhatsApp', text: 'Every sale’s invoice PDF goes to the party on WhatsApp as soon as you save it.' },
  { icon: HandCoins, title: 'Payment receipts', text: 'Parties get a message with the amount and their new balance when you receive money.' },
  { icon: BellRing, title: 'Due reminders', text: 'Parties who owe you get a polite reminder with their pending balance.' },
  { icon: BarChart3, title: 'Daily summary', text: 'Get the day’s production, sales and cash received on your own WhatsApp every evening.' },
];

export default function WhatsAppPage() {
  const { user } = useAuth();
  const business = user?.organization?.name;
  const message = `Hello, I want to connect WhatsApp to my BrickManager account.${business ? `\nBusiness: ${business}` : ''}${user?.mobile ? `\nMobile: ${user.mobile}` : ''}`;
  const chatLink = `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(message)}`;

  return (
    <div className="space-y-4 fade-in md:space-y-5">
      {/* Connect */}
      <section className="card flex flex-col items-center gap-4 px-5 py-8 text-center md:py-10">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/25">
          <MessageCircle size={32} />
        </span>
        <div>
          <h1 className="text-xl font-bold text-slate-900 md:text-2xl">WhatsApp</h1>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">Send invoices, receipts and reminders to your parties on WhatsApp, straight from BrickManager.</p>
        </div>
        <span className="badge-gray inline-flex items-center gap-1.5"><Lock size={12} /> Not connected</span>
        <div className="w-full max-w-md rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900 ring-1 ring-inset ring-emerald-200">
          To connect your WhatsApp number, <span className="font-bold">contact the admin</span>. They will set it up for your business.
        </div>
        <div className="flex w-full max-w-md flex-col gap-2 sm:flex-row">
          <a href={chatLink} target="_blank" rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/20">
            <MessageCircle size={18} /> Contact Admin on WhatsApp
          </a>
          <a href={`tel:${ADMIN_PHONE}`} className="btn-secondary flex-1 justify-center">
            <Phone size={18} /> Call {ADMIN_PHONE.replace(/^\+91(\d{5})(\d{5})$/, '+91 $1 $2')}
          </a>
        </div>
      </section>

      {/* What it does once connected */}
      <section>
        <h2 className="mb-2.5 px-1 text-sm font-bold uppercase tracking-wide text-slate-500">After connecting</h2>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:gap-4">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="card flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><Icon size={20} /></span>
              <div>
                <p className="text-sm font-bold text-slate-900">{title}</p>
                <p className="mt-0.5 text-xs text-slate-500">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
