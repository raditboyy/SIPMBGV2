import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { ThemeProps, BLUE } from "../data/constants";
import { Eye, EyeOff, Loader2 } from "lucide-react";

export function LoginPage({ theme }: { theme: ThemeProps }) {
  const [tab, setTab] = useState<"login" | "register">("login");

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Register state
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirm, setRegConfirm] = useState("");
  const [showRegPw, setShowRegPw] = useState(false);
  const [regError, setRegError] = useState("");
  const [regLoading, setRegLoading] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    if (!loginEmail || !loginPassword) {
      setLoginError("Email dan password tidak boleh kosong.");
      return;
    }
    setLoginLoading(true);
    const result = await login(loginEmail, loginPassword);
    if (result.success) {
      // Admin diarahkan ke panel admin, user ke dashboard
      if (result.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } else {
      setLoginError(result.error || "Gagal masuk.");
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError("");
    if (!regName || !regEmail || !regPassword || !regConfirm) {
      setRegError("Semua field wajib diisi.");
      return;
    }
    if (regPassword !== regConfirm) {
      setRegError("Konfirmasi password tidak cocok.");
      return;
    }
    if (regPassword.length < 6) {
      setRegError("Password minimal 6 karakter.");
      return;
    }
    setRegLoading(true);
    const result = await register(regName, regEmail, regPassword);
    if (result.success) {
      navigate("/");
    } else {
      setRegError(result.error || "Gagal mendaftar.");
      setRegLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 transition-colors duration-300"
      style={{ background: theme.bg, color: theme.textMain }}
    >
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-10" style={{ background: `radial-gradient(circle, ${BLUE}, transparent)` }} />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-10" style={{ background: `radial-gradient(circle, #7C3AED, transparent)` }} />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo & Title */}
        <div className="text-center mb-8">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center font-black text-white text-2xl shadow-2xl mx-auto mb-4"
            style={{ background: `linear-gradient(135deg, ${BLUE} 0%, #1D4ED8 100%)` }}
          >
            S
          </div>
          <h1 className="text-2xl font-bold mb-1" style={{ color: theme.textMain }}>SIPMBG</h1>
          <p className="text-sm" style={{ color: theme.textMuted }}>Sistem Informasi Program Makan Bergizi Gratis</p>
        </div>

        {/* Card */}
        <div
          className="rounded-2xl border shadow-2xl overflow-hidden"
          style={{ background: theme.cardBg, borderColor: theme.borderColor }}
        >
          {/* Tabs */}
          <div className="flex border-b" style={{ borderColor: theme.borderColor }}>
            <button
              onClick={() => { setTab("login"); setLoginError(""); }}
              className="flex-1 py-4 text-sm font-semibold transition-colors"
              style={{
                color: tab === "login" ? BLUE : theme.textMuted,
                borderBottom: tab === "login" ? `2px solid ${BLUE}` : "2px solid transparent",
                background: "transparent",
              }}
            >
              Masuk
            </button>
            <button
              onClick={() => { setTab("register"); setRegError(""); }}
              className="flex-1 py-4 text-sm font-semibold transition-colors"
              style={{
                color: tab === "register" ? BLUE : theme.textMuted,
                borderBottom: tab === "register" ? `2px solid ${BLUE}` : "2px solid transparent",
                background: "transparent",
              }}
            >
              Daftar
            </button>
          </div>

          <div className="p-6 sm:p-8">
            {/* LOGIN FORM */}
            {tab === "login" && (
              <form onSubmit={handleLogin} className="space-y-4 animate-in fade-in duration-200">
                <div>
                  <label className="block text-sm font-semibold mb-1.5" style={{ color: theme.textMain }}>Email</label>
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                    placeholder="contoh@email.com"
                    disabled={loginLoading}
                    className="w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-transparent"
                    style={{ borderColor: theme.borderColor, color: theme.textMain }}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1.5" style={{ color: theme.textMain }}>Password</label>
                  <div className="relative">
                    <input
                      type={showLoginPw ? "text" : "password"}
                      value={loginPassword}
                      onChange={e => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      disabled={loginLoading}
                      className="w-full px-4 py-3 pr-11 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-transparent"
                      style={{ borderColor: theme.borderColor, color: theme.textMain }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPw(!showLoginPw)}
                      className="absolute right-3 top-3.5 opacity-50 hover:opacity-100 transition-opacity"
                      style={{ color: theme.textMuted }}
                    >
                      {showLoginPw ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <div className="p-3 rounded-xl text-sm font-medium bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800">
                    {loginError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full py-3.5 rounded-xl font-bold text-white shadow-md hover:shadow-lg hover:opacity-90 transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-70"
                  style={{ background: `linear-gradient(135deg, ${BLUE}, #1D4ED8)` }}
                >
                  {loginLoading ? <><Loader2 size={18} className="animate-spin" /><span>Memverifikasi...</span></> : <span>Masuk Sekarang</span>}
                </button>

                <div className="text-center pt-2">
                  <p className="text-xs" style={{ color: theme.textMuted }}>
                    Belum punya akun?{" "}
                    <button type="button" onClick={() => setTab("register")} className="font-semibold hover:underline" style={{ color: BLUE }}>
                      Daftar di sini
                    </button>
                  </p>
                </div>

                {/* Info hint */}
                <div className="mt-4 p-3 rounded-xl text-xs text-center border" style={{ borderColor: theme.borderColor, color: theme.textMuted }}>
                  Admin: <span className="font-mono font-semibold">admin@kemdikbud.go.id</span> / <span className="font-mono font-semibold">admin123</span>
                </div>
              </form>
            )}

            {/* REGISTER FORM */}
            {tab === "register" && (
              <form onSubmit={handleRegister} className="space-y-4 animate-in fade-in duration-200">
                <div>
                  <label className="block text-sm font-semibold mb-1.5" style={{ color: theme.textMain }}>Nama Lengkap</label>
                  <input
                    type="text"
                    value={regName}
                    onChange={e => setRegName(e.target.value)}
                    placeholder="Nama Lengkap Anda"
                    disabled={regLoading}
                    className="w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-transparent"
                    style={{ borderColor: theme.borderColor, color: theme.textMain }}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1.5" style={{ color: theme.textMain }}>Email</label>
                  <input
                    type="email"
                    value={regEmail}
                    onChange={e => setRegEmail(e.target.value)}
                    placeholder="contoh@email.com"
                    disabled={regLoading}
                    className="w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-transparent"
                    style={{ borderColor: theme.borderColor, color: theme.textMain }}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1.5" style={{ color: theme.textMain }}>Password</label>
                  <div className="relative">
                    <input
                      type={showRegPw ? "text" : "password"}
                      value={regPassword}
                      onChange={e => setRegPassword(e.target.value)}
                      placeholder="Min. 6 karakter"
                      disabled={regLoading}
                      className="w-full px-4 py-3 pr-11 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-transparent"
                      style={{ borderColor: theme.borderColor, color: theme.textMain }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPw(!showRegPw)}
                      className="absolute right-3 top-3.5 opacity-50 hover:opacity-100 transition-opacity"
                      style={{ color: theme.textMuted }}
                    >
                      {showRegPw ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1.5" style={{ color: theme.textMain }}>Konfirmasi Password</label>
                  <input
                    type="password"
                    value={regConfirm}
                    onChange={e => setRegConfirm(e.target.value)}
                    placeholder="Ulangi password"
                    disabled={regLoading}
                    className="w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-transparent"
                    style={{ borderColor: theme.borderColor, color: theme.textMain }}
                  />
                </div>

                {regError && (
                  <div className="p-3 rounded-xl text-sm font-medium bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800">
                    {regError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={regLoading}
                  className="w-full py-3.5 rounded-xl font-bold text-white shadow-md hover:shadow-lg hover:opacity-90 transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-70"
                  style={{ background: `linear-gradient(135deg, ${BLUE}, #1D4ED8)` }}
                >
                  {regLoading ? <><Loader2 size={18} className="animate-spin" /><span>Mendaftarkan...</span></> : <span>Buat Akun</span>}
                </button>

                <div className="text-center pt-2">
                  <p className="text-xs" style={{ color: theme.textMuted }}>
                    Sudah punya akun?{" "}
                    <button type="button" onClick={() => setTab("login")} className="font-semibold hover:underline" style={{ color: BLUE }}>
                      Masuk di sini
                    </button>
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>

        <p className="text-center text-xs mt-6" style={{ color: theme.textMuted }}>
          © 2025 SIPMBG · Kemdikbud Ristek RI
        </p>
      </div>
    </div>
  );
}
