import { useState } from "react";
import { Chrome, Eye, EyeOff, Heart, ArrowRight } from "lucide-react";

export function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [tab, setTab] = useState<"signin" | "signup">("signin");

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 flex items-center justify-center p-4 font-['Plus_Jakarta_Sans']">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-orange-100 opacity-60" />
        <div className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full bg-amber-100 opacity-60" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-1 mb-2">
            <span className="text-3xl font-['Clash_Display'] font-bold text-orange-600">SILVR</span>
            <Heart className="w-6 h-6 text-orange-600 fill-orange-600 mx-0.5" />
            <span className="text-3xl font-['Clash_Display'] font-bold text-gray-900">heart</span>
          </div>
          <p className="text-gray-500 text-sm">Connect with African youth near you</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-gray-100">
            <button
              onClick={() => setTab("signin")}
              className={`flex-1 py-4 text-sm font-semibold transition-colors ${
                tab === "signin"
                  ? "text-orange-600 border-b-2 border-orange-600"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setTab("signup")}
              className={`flex-1 py-4 text-sm font-semibold transition-colors ${
                tab === "signup"
                  ? "text-orange-600 border-b-2 border-orange-600"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              Create Account
            </button>
          </div>

          <div className="p-8">
            {tab === "signin" ? (
              <>
                <h2 className="text-xl font-bold text-gray-900 mb-1">Welcome back</h2>
                <p className="text-gray-500 text-sm mb-6">Sign in to your account</p>
              </>
            ) : (
              <>
                <h2 className="text-xl font-bold text-gray-900 mb-1">Join SILVRheart</h2>
                <p className="text-gray-500 text-sm mb-6">Start connecting today</p>
              </>
            )}

            {/* Google Button */}
            <button className="w-full flex items-center justify-center gap-3 border border-gray-200 rounded-xl py-3 px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all mb-4">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </button>

            {/* Divider */}
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-gray-100" />
              <span className="text-xs text-gray-400 font-medium">or</span>
              <div className="flex-1 h-px bg-gray-100" />
            </div>

            {/* Email field */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email address</label>
              <input
                type="email"
                placeholder="you@example.com"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 bg-gray-50 placeholder-gray-400 focus:outline-none focus:border-orange-400 focus:bg-white transition-colors"
              />
            </div>

            {/* Password field */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-sm font-medium text-gray-700">Password</label>
                {tab === "signin" && (
                  <a href="#" className="text-xs text-orange-600 hover:text-orange-700 font-medium">Forgot password?</a>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-10 text-sm text-gray-900 bg-gray-50 placeholder-gray-400 focus:outline-none focus:border-orange-400 focus:bg-white transition-colors"
                />
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit button */}
            <button className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-xl py-3 px-4 text-sm flex items-center justify-center gap-2 transition-colors">
              {tab === "signin" ? "Sign in" : "Create account"}
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Footer link */}
            <p className="text-center text-sm text-gray-500 mt-4">
              {tab === "signin" ? (
                <>Don't have an account?{" "}
                  <button onClick={() => setTab("signup")} className="text-orange-600 font-medium hover:text-orange-700">Sign up</button>
                </>
              ) : (
                <>Already have an account?{" "}
                  <button onClick={() => setTab("signin")} className="text-orange-600 font-medium hover:text-orange-700">Sign in</button>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Social proof */}
        <div className="flex items-center justify-center gap-6 mt-6">
          <div className="flex -space-x-2">
            {["#F97316", "#FBBF24", "#34D399", "#60A5FA", "#A78BFA"].map((color, i) => (
              <div key={i} className="w-7 h-7 rounded-full border-2 border-white" style={{ backgroundColor: color }} />
            ))}
          </div>
          <p className="text-sm text-gray-500">
            <span className="font-semibold text-gray-900">12,000+</span> youth connected
          </p>
        </div>
      </div>
    </div>
  );
}
