import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Gem, Mail, Lock, ArrowRight, Shield } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { authApi } from '../api/authApi';
import { isDemoMode } from '../api/axiosInstance';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, loginWithTokens } = useApp();

  const [step, setStep] = useState('email'); // 'email' | 'otp'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showDemo, setShowDemo] = useState(false);

  // ── E-posta gönder ────────────────────────────────────────────────────────
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    if (!email.includes('@')) { setError('Geçerli bir e-posta adresi girin.'); return; }
    setError('');
    setLoading(true);
    try {
      await authApi.sendOtp(email);
      setStep('otp');
    } catch (err) {
      const msg = err.response?.data?.message || 'OTP gönderilemedi. Lütfen tekrar deneyin.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // ── OTP kutusu ────────────────────────────────────────────────────────────
  const handleOtpChange = (index, val) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp];
    next[index] = val.slice(-1);
    setOtp(next);
    if (val && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  // ── OTP doğrula ───────────────────────────────────────────────────────────
  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 6) { setError('6 haneli kodu eksiksiz girin.'); return; }
    setError('');
    setLoading(true);
    try {
      const res = await authApi.verifyOtp(email, code);
      const { accessToken, refreshToken, user } = res.data;

      // Backend rolü: ADMIN → admin, JEWELER → jeweler
      const normalizedUser = {
        ...user,
        role: user.role?.toLowerCase() === 'admin' ? 'admin' : 'jeweler',
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'User')}&background=D4AF37&color=0D0D0D&bold=true`,
      };

      loginWithTokens(accessToken, refreshToken, normalizedUser);
      navigate(normalizedUser.role === 'admin' ? '/admin' : '/marketplace');
    } catch (err) {
      const msg = err.response?.data?.message || 'Kod hatalı veya süresi dolmuş.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // ── Tekrar gönder ─────────────────────────────────────────────────────────
  const handleResend = async () => {
    setOtp(['', '', '', '', '', '']);
    setError('');
    setLoading(true);
    try {
      await authApi.sendOtp(email);
    } catch (_) {}
    finally {
      setLoading(false);
    }
  };

  // ── Demo hızlı giriş ──────────────────────────────────────────────────────
  const quickLogin = (role) => {
    login(role);
    navigate(role === 'admin' ? '/admin' : '/marketplace');
  };

  return (
    <div className="min-h-screen flex">
      {/* Sol panel */}
      <div
        className="hidden lg:flex w-1/2 relative overflow-hidden flex-col justify-between p-12"
        style={{ background: 'linear-gradient(145deg, #0D0D0D 0%, #1A1A0A 60%, #0A0A00 100%)' }}
      >
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl opacity-10"
             style={{ background: 'radial-gradient(circle, #D4AF37, transparent)' }} />
        <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full blur-3xl opacity-10"
             style={{ background: 'radial-gradient(circle, #D4AF37, transparent)' }} />

        {/* Logo */}
        <div className="flex items-center gap-3 relative">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
               style={{ background: 'linear-gradient(135deg, #D4AF37, #E8C84A)' }}>
            <Gem size={22} className="text-dark-900" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">
              <span className="gold-text">Gold</span>
              <span className="text-white">B2B</span>
            </h1>
            <p className="text-dark-400 text-xs">Kuyumcu B2B Platform</p>
          </div>
        </div>

        {/* Merkez içerik */}
        <div className="relative">
          <h2 className="text-4xl font-bold text-white leading-tight mb-4">
            Kuyumcu Toptan<br />
            <span className="gold-text">Sipariş Platformu</span>
          </h2>
          <p className="text-dark-300 text-lg leading-relaxed mb-8">
            Kuyumcular için geliştirilmiş merkezi sipariş ve operasyon platformu.
          </p>
          <div className="space-y-4">
            {[
              { icon: '🏭', title: 'Üreticiden Kuyumcuya', desc: 'Vitrine yüklenmiş yeni ürünlere hızlıca göz at, doğrudan sipariş ver' },
              { icon: '🔍', title: 'Görsel Arama', desc: 'Fotoğraf yükleyerek benzer ürün bul' },
              { icon: '🔮', title: 'Milyem Bazlı Sipariş', desc: 'Gram ve milyem üzerinden şeffaf sipariş süreci' },
            ].map((f, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-dark-800/50 border border-dark-600/30">
                <span className="text-2xl">{f.icon}</span>
                <div>
                  <p className="font-semibold text-white text-sm">{f.title}</p>
                  <p className="text-dark-400 text-xs">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-dark-500 text-xs relative">© 2026 GoldB2B. Tüm hakları saklıdır.</p>
      </div>

      {/* Sağ panel — giriş formu */}
      <div className="flex-1 flex items-center justify-center p-6 bg-dark-900">
        <div className="w-full max-w-sm animate-slide-up">

          {/* Mobil logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                 style={{ background: 'linear-gradient(135deg, #D4AF37, #E8C84A)' }}>
              <Gem size={18} className="text-dark-900" />
            </div>
            <h1 className="text-xl font-bold">
              <span className="gold-text">Gold</span>
              <span className="text-white">B2B</span>
            </h1>
          </div>

          {/* Kapalı devre uyarısı */}
          <div className="flex items-start gap-2 p-3 rounded-xl bg-gold-500/5 border border-gold-500/20 mb-6">
            <Shield size={14} className="text-gold-400 mt-0.5 shrink-0" />
            <p className="text-xs text-dark-300">
              Bu platform sadece <strong className="text-gold-400">onaylı kuyumculara</strong> özeldir.
              Üyelik için bizimle iletişime geçin.
            </p>
          </div>

          {step === 'email' ? (
            <>
              <h2 className="text-2xl font-bold text-white mb-1">Giriş Yap</h2>
              <p className="text-dark-400 text-sm mb-6">
                E-posta adresinize doğrulama kodu göndereceğiz
              </p>

              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-dark-300 mb-2">
                    E-posta Adresi
                  </label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
                    <input
                      type="email"
                      autoComplete="email"
                      className="input-dark pl-9"
                      placeholder="ornek@kuyumcu.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
                </div>

                <button type="submit" className="btn-gold w-full" disabled={loading}>
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full border-2 border-dark-900 border-t-transparent animate-spin" />
                      Gönderiliyor...
                    </span>
                  ) : (
                    <><Mail size={16} /> Kod Gönder <ArrowRight size={16} /></>
                  )}
                </button>
              </form>
            </>
          ) : (
            <>
              <button
                className="text-dark-400 text-sm mb-4 hover:text-white transition-colors flex items-center gap-1"
                onClick={() => { setStep('email'); setError(''); }}
              >
                ← Geri
              </button>
              <h2 className="text-2xl font-bold text-white mb-1">E-posta Doğrulama</h2>
              <p className="text-dark-400 text-sm mb-6">
                <span className="text-gold-400">{email}</span> adresine gönderilen kodu girin
              </p>

              <form onSubmit={handleOtpSubmit} className="space-y-6">
                <div className="flex gap-2 justify-between">
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      id={`otp-${i}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(i, e)}
                      className="w-12 h-12 text-center text-xl font-bold input-dark rounded-xl"
                    />
                  ))}
                </div>
                {error && <p className="text-red-400 text-xs text-center">{error}</p>}

                <button type="submit" className="btn-gold w-full" disabled={loading}>
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full border-2 border-dark-900 border-t-transparent animate-spin" />
                      Doğrulanıyor...
                    </span>
                  ) : (
                    <><Lock size={16} /> Giriş Yap</>
                  )}
                </button>

                <p className="text-xs text-dark-400 text-center">
                  Kodu almadınız mı?{' '}
                  <button
                    type="button"
                    className="text-gold-400 hover:underline"
                    onClick={handleResend}
                  >
                    Tekrar gönder
                  </button>
                </p>
              </form>
            </>
          )}

          {/* Demo hızlı erişim */}
          <div className="mt-8 pt-6 border-t border-dark-700">
            <button
              className="text-xs text-dark-500 hover:text-dark-300 transition-colors w-full text-center"
              onClick={() => setShowDemo(!showDemo)}
            >
              Demo Erişim {showDemo ? '▲' : '▼'}
            </button>
            {showDemo && (
              <div className="mt-3 flex gap-2 animate-fade-in">
                <button
                  className="flex-1 py-2 text-xs font-medium rounded-lg border border-gold-500/30
                             text-gold-400 hover:bg-gold-500/10 transition-all"
                  onClick={() => quickLogin('jeweler')}
                >
                  Kuyumcu Girişi
                </button>
                <button
                  className="flex-1 py-2 text-xs font-medium rounded-lg border border-dark-600
                             text-dark-300 hover:bg-dark-700 transition-all"
                  onClick={() => quickLogin('admin')}
                >
                  Admin Girişi
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
