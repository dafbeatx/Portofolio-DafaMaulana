import { useState } from 'react';
import { profileData } from '../data/profile';
import { ScrollReveal } from '../components/LiveEditMotion';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Produksi Video & Photography');
  const [message, setMessage] = useState('');
  const [feedback, setFeedback] = useState(null);

  const validate = () => {
    if (!name.trim() || !email.trim() || !message.trim()) {
      setFeedback({
        type: 'error',
        text: 'Mohon lengkapi nama, email, dan pesan Anda terlebih dahulu.',
      });
      return false;
    }
    return true;
  };

  const handleEmailSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const subject = encodeURIComponent(`[Portofolio] ${topic} - ${name.trim()}`);
    const body = encodeURIComponent(
      `Nama: ${name.trim()}\nEmail: ${email.trim()}\nTopik: ${topic}\n\nPesan:\n${message.trim()}`
    );

    setFeedback({
      type: 'info',
      text: 'Membuka aplikasi email Anda dengan pesan yang sudah terisi.',
    });
    window.location.href = `mailto:${profileData.contacts.email}?subject=${subject}&body=${body}`;
  };

  const handleWhatsAppSend = () => {
    if (!validate()) return;

    const text = encodeURIComponent(
      `Halo Dafa, saya ${name.trim()} (${email.trim()}).\nTopik: ${topic}\n\n${message.trim()}`
    );
    setFeedback({
      type: 'success',
      text: 'Membuka WhatsApp dengan pesan yang sudah disiapkan.',
    });
    window.open(
      `https://wa.me/${profileData.contacts.whatsappNumber}?text=${text}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const waDirectUrl = `https://wa.me/${profileData.contacts.whatsappNumber}?text=${encodeURIComponent(
    profileData.contacts.whatsappDefaultText
  )}`;

  const feedbackStyle =
    feedback?.type === 'error'
      ? 'bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-200 border-red-200 dark:border-red-800'
      : feedback?.type === 'success'
      ? 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-200 border-green-200 dark:border-green-800'
      : 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-800 dark:text-indigo-200 border-indigo-200 dark:border-indigo-800';

  return (
    <div className="pt-20">
      <section className="py-12 md:py-16 bg-stone-50 dark:bg-transparent transition-colors duration-500">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10 pb-6 border-b border-stone-200 dark:border-stone-800">
            <h1 className="text-3xl md:text-4xl font-bold text-stone-900 dark:text-white mb-2">
              Mari Berkolaborasi
            </h1>
            <p className="text-stone-600 dark:text-stone-400 max-w-xl text-sm sm:text-base">
              Terbuka untuk kerja sama produksi video, fotografi, desain visual, atau pengembangan aplikasi web pendidikan.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <ScrollReveal className="lg:col-span-5 space-y-6">
              <div className="divide-y divide-stone-200 dark:divide-stone-800 border-y border-stone-200 dark:border-stone-800">
                <a
                  href={`mailto:${profileData.contacts.email}`}
                  className="py-4 flex flex-col hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  <span className="text-xs font-medium text-stone-500 dark:text-stone-400">
                    Email
                  </span>
                  <span className="text-base font-semibold text-stone-900 dark:text-white break-all mt-0.5">
                    {profileData.contacts.email}
                  </span>
                </a>

                <a
                  href={waDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-4 flex flex-col hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  <span className="text-xs font-medium text-stone-500 dark:text-stone-400">
                    WhatsApp
                  </span>
                  <span className="text-base font-semibold text-stone-900 dark:text-white mt-0.5">
                    {profileData.contacts.whatsappDisplay}
                  </span>
                </a>

                <div className="py-4">
                  <span className="text-xs font-medium text-stone-500 dark:text-stone-400 block mb-2">
                    Media Sosial
                  </span>
                  <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
                    {profileData.contacts.socials.map((s) => (
                      <a
                        key={s.label}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center min-h-11 text-stone-700 dark:text-stone-300 hover:text-indigo-600 dark:hover:text-indigo-400"
                      >
                        {s.label}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={100} className="lg:col-span-7">
              <form
                onSubmit={handleEmailSubmit}
                noValidate
                className="p-6 sm:p-8 rounded-2xl bg-white/95 dark:bg-stone-900/85 border border-stone-200 dark:border-stone-800 space-y-4"
              >
                <h2 className="text-lg font-bold text-stone-900 dark:text-white">Kirim Pesan</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="sender-name"
                      className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5"
                    >
                      Nama Anda
                    </label>
                    <input
                      type="text"
                      id="sender-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="Nama lengkap"
                      className="w-full min-h-11 px-3.5 py-2 rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="sender-email"
                      className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5"
                    >
                      Email Anda
                    </label>
                    <input
                      type="email"
                      id="sender-email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="nama@email.com"
                      className="w-full min-h-11 px-3.5 py-2 rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="message-topic"
                    className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5"
                  >
                    Topik Kolaborasi
                  </label>
                  <select
                    id="message-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full min-h-11 px-3.5 py-2 rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 text-sm"
                  >
                    <option value="Produksi Video & Photography">Produksi Video &amp; Photography</option>
                    <option value="Desain Visual">Desain Visual</option>
                    <option value="Pengembangan Web Pendidikan">Pengembangan Web Pendidikan</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="sender-message"
                    className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5"
                  >
                    Detail Pesan
                  </label>
                  <textarea
                    id="sender-message"
                    rows="4"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    placeholder="Ceritakan singkat kebutuhan atau proyek Anda..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 text-sm"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <button
                    type="submit"
                    className="px-6 py-3 min-h-12 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-colors"
                  >
                    Kirim via Email
                  </button>
                  <button
                    type="button"
                    onClick={handleWhatsAppSend}
                    className="px-6 py-3 min-h-12 rounded-lg bg-green-600 hover:bg-green-700 text-white font-semibold text-sm transition-colors"
                  >
                    Kirim via WhatsApp
                  </button>
                </div>

                {feedback && (
                  <div
                    role="status"
                    aria-live="polite"
                    className={`p-3 rounded-lg text-sm border ${feedbackStyle}`}
                  >
                    {feedback.text}
                  </div>
                )}
              </form>
            </ScrollReveal>
          </div>
        </div>
      </section>
    </div>
  );
}
