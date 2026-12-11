import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input, Button, Avatar, Tabs, App as AntdApp } from 'antd';
import {
  Gamepad2,
  Mail,
  Lock,
  User,
  Upload,
  KeyRound,
  Sparkles,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { useAuthStore, PRESET_AVATARS } from '../store/useAuthStore';

type AuthMode = 'login' | 'register' | 'forgot';

export const AuthPage: React.FC = () => {
  const { message } = AntdApp.useApp();
  const navigate = useNavigate();
  const { login, loginDemo, register, requestPasswordReset, resetPassword } = useAuthStore();

  const [mode, setMode] = useState<AuthMode>('login');

  // Login state
  const [loginId, setLoginId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register state
  const [regUsername, setRegUsername] = useState('');
  const [regDisplayName, setRegDisplayName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [regAvatar, setRegAvatar] = useState(PRESET_AVATARS[1]);

  // Forgot password state
  const [resetEmail, setResetEmail] = useState('');
  const [resetCodeSent, setResetCodeSent] = useState<string | null>(null);
  const [resetCodeInput, setResetCodeInput] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      message.warning('Image must be smaller than 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRegAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginId.trim() || !loginPassword) {
      message.warning('Please enter your email/username and password.');
      return;
    }
    const res = login(loginId, loginPassword);
    if (!res.ok) {
      message.error(res.error);
      return;
    }
    message.success('Welcome back to GameVerse!');
    navigate('/profile');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regUsername.trim() || !regEmail.trim() || !regPassword) {
      message.warning('Please fill in all required fields.');
      return;
    }
    if (regPassword.length < 6) {
      message.warning('Password must be at least 6 characters.');
      return;
    }
    if (regPassword !== regConfirm) {
      message.error('Passwords do not match.');
      return;
    }

    const res = register({
      username: regUsername,
      displayName: regDisplayName || regUsername,
      email: regEmail,
      password: regPassword,
      avatar: regAvatar,
    });

    if (!res.ok) {
      message.error(res.error);
      return;
    }
    message.success('Account created! Welcome to GameVerse.');
    navigate('/profile');
  };

  const handleRequestReset = (e: React.FormEvent) => {
    e.preventDefault();
    const res = requestPasswordReset(resetEmail);
    if (!res.ok) {
      message.error(res.error);
      return;
    }
    setResetCodeSent(res.resetCode || 'GV-4092');
    message.success(`Verification code generated: ${res.resetCode}`);
  };

  const handleCompleteReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (resetCodeInput.trim().toUpperCase() !== resetCodeSent) {
      message.error('Verification code does not match.');
      return;
    }
    if (newPassword.length < 6) {
      message.warning('New password must be at least 6 characters.');
      return;
    }
    const res = resetPassword(resetEmail, newPassword);
    if (!res.ok) {
      message.error(res.error);
      return;
    }
    message.success('Password updated! You can now sign in.');
    setResetCodeSent(null);
    setResetCodeInput('');
    setNewPassword('');
    setMode('login');
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-5xl items-center justify-center px-4 py-12 sm:px-6">
      <div className="gv-glass grid w-full grid-cols-1 overflow-hidden rounded-3xl md:grid-cols-12">
        {/* Left Branding Panel */}
        <div className="relative flex flex-col justify-between bg-gradient-to-br from-violet-900/50 via-[#12162b] to-blue-950/50 p-8 md:col-span-5">
          <div>
            <div className="mb-6 flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-500 shadow-neon-sm">
                <Gamepad2 className="h-5 w-5 text-white" />
              </div>
              <span className="font-display text-2xl font-bold text-white">
                Game<span className="text-violet-400">Verse</span>
              </span>
            </div>

            <h2 className="mb-3 font-display text-2xl font-bold leading-snug text-white">
              Level Up Your Gaming Identity
            </h2>
            <p className="text-sm leading-relaxed text-slate-300">
              Curate your personal library, track every beaten masterpiece, upload your avatar, and
              publish trusted community reviews.
            </p>
          </div>

          <div className="mt-8 space-y-3 rounded-2xl border border-white/10 bg-black/35 p-4 text-xs text-slate-300">
            <div className="flex items-center gap-2 font-semibold text-violet-300">
              <Sparkles className="h-4 w-4" />
              <span>Instant Demo Access</span>
            </div>
            <p className="text-slate-400">
              Demo credentials: <code className="text-slate-200">nova@gameverse.io</code> /{' '}
              <code className="text-slate-200">password123</code>
            </p>
            <Button
              block
              onClick={() => {
                loginDemo();
                message.success('Signed in as Nova Striker!');
                navigate('/profile');
              }}
            >
              Sign In as Demo Gamer
            </Button>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-6 sm:p-8 md:col-span-7">
          <Tabs
            activeKey={mode}
            onChange={(k) => setMode(k as AuthMode)}
            items={[
              {
                key: 'login',
                label: 'Sign In',
                children: (
                  <form onSubmit={handleLogin} className="space-y-4 pt-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                        Email or Username
                      </label>
                      <Input
                        size="large"
                        prefix={<Mail className="h-4 w-4 text-slate-400" />}
                        value={loginId}
                        onChange={(e) => setLoginId(e.target.value)}
                        placeholder="nova@gameverse.io or nova_striker"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                        Password
                      </label>
                      <Input.Password
                        size="large"
                        prefix={<Lock className="h-4 w-4 text-slate-400" />}
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Enter your password"
                      />
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setMode('forgot')}
                        className="cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-violet-400 hover:text-violet-300"
                      >
                        Forgot Password?
                      </button>
                    </div>

                    <Button
                      type="primary"
                      htmlType="submit"
                      size="large"
                      block
                      icon={<ArrowRight className="h-4 w-4" />}
                    >
                      Sign In
                    </Button>
                  </form>
                ),
              },
              {
                key: 'register',
                label: 'Create Account',
                children: (
                  <form onSubmit={handleRegister} className="space-y-3.5 pt-2">
                    {/* Avatar chooser */}
                    <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-3">
                      <Avatar src={regAvatar} size={56} className="shrink-0 border border-violet-400" />
                      <div className="flex-1">
                        <div className="mb-1.5 flex flex-wrap gap-1.5">
                          {PRESET_AVATARS.slice(0, 5).map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setRegAvatar(preset)}
                              className={`cursor-pointer rounded-full border-0 bg-transparent p-0.5 ${
                                regAvatar === preset ? 'ring-2 ring-violet-400' : 'opacity-70'
                              }`}
                            >
                              <Avatar src={preset} size={26} />
                            </button>
                          ))}
                        </div>
                        <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300">
                          <Upload className="h-3.5 w-3.5" />
                          <span>Upload custom avatar</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleAvatarUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-400">
                          Username
                        </label>
                        <Input
                          size="large"
                          prefix={<User className="h-4 w-4 text-slate-400" />}
                          value={regUsername}
                          onChange={(e) => setRegUsername(e.target.value)}
                          placeholder="cyber_knight"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-400">
                          Display Name
                        </label>
                        <Input
                          size="large"
                          value={regDisplayName}
                          onChange={(e) => setRegDisplayName(e.target.value)}
                          placeholder="Alex Mercer"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-400">
                        Email Address
                      </label>
                      <Input
                        size="large"
                        type="email"
                        prefix={<Mail className="h-4 w-4 text-slate-400" />}
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="you@example.com"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-400">
                          Password
                        </label>
                        <Input.Password
                          size="large"
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          placeholder="Min 6 characters"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-400">
                          Confirm Password
                        </label>
                        <Input.Password
                          size="large"
                          value={regConfirm}
                          onChange={(e) => setRegConfirm(e.target.value)}
                          placeholder="Repeat password"
                        />
                      </div>
                    </div>

                    <Button type="primary" htmlType="submit" size="large" block>
                      Create GameVerse Account
                    </Button>
                  </form>
                ),
              },
              {
                key: 'forgot',
                label: 'Forgot Password',
                children: !resetCodeSent ? (
                  <form onSubmit={handleRequestReset} className="space-y-4 pt-2">
                    <p className="text-xs leading-relaxed text-slate-400">
                      Enter the email associated with your GameVerse account to receive a reset
                      verification code.
                    </p>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                        Account Email
                      </label>
                      <Input
                        size="large"
                        type="email"
                        prefix={<Mail className="h-4 w-4 text-slate-400" />}
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        placeholder="nova@gameverse.io"
                      />
                    </div>
                    <Button
                      type="primary"
                      htmlType="submit"
                      size="large"
                      block
                      icon={<KeyRound className="h-4 w-4" />}
                    >
                      Send Reset Code
                    </Button>
                  </form>
                ) : (
                  <form onSubmit={handleCompleteReset} className="space-y-4 pt-2">
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>
                        Reset code dispatched for demo testing: <strong>{resetCodeSent}</strong>
                      </span>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-400">
                        Verification Code
                      </label>
                      <Input
                        size="large"
                        value={resetCodeInput}
                        onChange={(e) => setResetCodeInput(e.target.value)}
                        placeholder="GV-4092"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-400">
                        New Password
                      </label>
                      <Input.Password
                        size="large"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Min 6 characters"
                      />
                    </div>

                    <Button type="primary" htmlType="submit" size="large" block>
                      Update Password
                    </Button>
                  </form>
                ),
              },
            ]}
          />
        </div>
      </div>
    </div>
  );
};
