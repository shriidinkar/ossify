import React, { useState } from 'react';
import { 
  Stethoscope, 
  Lock, 
  KeyRound, 
  ArrowRight,
  AlertCircle,
  UserPlus,
  Building2,
  Award,
  Clock,
  CheckCircle2,
  Mail,
  Phone,
  ArrowLeft,
  ShieldCheck,
  Send,
  RefreshCw
} from 'lucide-react';
import { Logo } from './Logo';
import { DoctorProfile } from '../types';

interface DoctorLoginScreenProps {
  onLoginSuccess: (doctor: DoctorProfile, isBackendAdmin?: boolean) => void;
  onNavigateToManagement?: () => void;
  onContinueAsGuest?: () => void;
}

export const DoctorLoginScreen: React.FC<DoctorLoginScreenProps> = ({
  onLoginSuccess,
  onContinueAsGuest
}) => {
  const [activeTab, setActiveTab] = useState<'signin' | 'register' | 'forgot'>('signin');

  // Sign in state
  const [doctorId, setDoctorId] = useState('');
  const [passcode, setPasscode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Register doctor state
  const [regName, setRegName] = useState('');
  const [regDoctorId, setRegDoctorId] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regTitle, setRegTitle] = useState('Radiologist & DXA Specialist');
  const [regDepartment, setRegDepartment] = useState('Department of Radiology & DXA Analysis');
  const [regPasscode, setRegPasscode] = useState('');
  const [regExperience, setRegExperience] = useState<number>(8);
  const [regImageUrl, setRegImageUrl] = useState('');

  // Forgot password recovery state
  const [forgotDoctorId, setForgotDoctorId] = useState('');
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [maskedEmail, setMaskedEmail] = useState<string>('');
  const [maskedPhone, setMaskedPhone] = useState<string>('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [dispatchedInfo, setDispatchedInfo] = useState<{
    code?: string;
    email?: string;
    doctorName?: string;
  } | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorId.trim()) {
      setError('Please enter your Doctor ID.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const res = await fetch('/api/v1/auth/doctor-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          doctorId: doctorId.trim(),
          passcode: passcode.trim()
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed. Please check your credentials.');
      }

      if (data.doctor) {
        const isBackendAdmin = Boolean(
          data.isBackendAdmin || 
          doctorId.trim().toLowerCase() === 'shriya' || 
          doctorId.trim().toLowerCase() === 'tulip'
        );
        onLoginSuccess(data.doctor, isBackendAdmin);
      } else {
        throw new Error('Doctor profile could not be loaded.');
      }
    } catch (err: any) {
      setError(err.message || 'Authentication error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regDoctorId.trim() || !regTitle.trim()) {
      setError('Please fill in Name, Doctor ID, and Title.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const newDoc: DoctorProfile = {
        doctorId: regDoctorId.trim(),
        name: regName.trim(),
        title: regTitle.trim(),
        department: regDepartment.trim() || 'Department of Radiology & DXA Analysis',
        email: regEmail.trim() || `${regDoctorId.trim().toLowerCase()}@hospital.org`,
        phone: regPhone.trim() || '+1 (555) 019-2834',
        imageUrl: regImageUrl.trim() || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=240&auto=format&fit=crop&q=80',
        experienceYears: Number(regExperience) || 5,
        patientCount: 0,
        passcode: regPasscode.trim(),
        createdAt: new Date().toISOString()
      };

      const res = await fetch('/api/v1/doctors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDoc)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to register doctor profile.');
      }

      setSuccessMessage(`Doctor ${newDoc.name} successfully registered! Authenticating...`);

      // Auto sign in with the new doctor
      setTimeout(() => {
        onLoginSuccess(data.doctor || newDoc, false);
      }, 800);
    } catch (err: any) {
      setError(err.message || 'Failed to register doctor.');
    } finally {
      setLoading(false);
    }
  };

  // Step 1: Request recovery email / code
  const handleRequestRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotDoctorId.trim()) {
      setError('Please enter your Doctor ID or Username.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const res = await fetch('/api/v1/auth/forgot-password/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doctorId: forgotDoctorId.trim() })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Could not initiate password recovery.');
      }

      setMaskedEmail(data.maskedEmail);
      setMaskedPhone(data.maskedPhone);
      setDispatchedInfo({
        code: data.debugCode,
        email: data.targetEmail,
        doctorName: data.doctorName
      });
      setForgotStep(2);
      setSuccessMessage(`A 6-digit recovery code has been sent to your registered email (${data.maskedEmail}).`);
    } catch (err: any) {
      setError(err.message || 'Recovery request failed.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify code and set new password
  const handleResetPasswordWithCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!recoveryCode.trim()) {
      setError('Please enter the 6-digit verification code.');
      return;
    }

    if (newPassword.length < 4) {
      setError('New password must be at least 4 characters long.');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/v1/auth/forgot-password/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          doctorId: forgotDoctorId.trim(),
          code: recoveryCode.trim(),
          newPassword: newPassword.trim()
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to reset password.');
      }

      // Populate login fields and go back to sign in
      setDoctorId(forgotDoctorId.trim());
      setPasscode(newPassword.trim());
      setActiveTab('signin');
      setForgotStep(1);
      setForgotDoctorId('');
      setRecoveryCode('');
      setNewPassword('');
      setConfirmNewPassword('');
      setDispatchedInfo(null);
      setSuccessMessage('Password reset successfully! You may now sign in with your new credentials.');
    } catch (err: any) {
      setError(err.message || 'Password reset failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center justify-center py-6 px-4">
      {/* Brand Logo & Header */}
      <div className="flex flex-col items-center mb-6 text-center">
        <Logo size="lg" variant="blue" />
        <p className="text-xs text-gray-500 mt-2 font-medium">
          Clinical Osteoporosis &amp; Trabecular Bone Mineral Densitometry Portal
        </p>
      </div>

      {/* Main Authentication Card */}
      <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-gray-100/80 transition-all">
        
        {/* Toggle Mode: Sign In vs Register vs Forgot */}
        {activeTab !== 'forgot' ? (
          <div className="flex items-center p-1 bg-gray-100/80 rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => {
                setActiveTab('signin');
                setError(null);
                setSuccessMessage(null);
              }}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
                activeTab === 'signin'
                  ? 'bg-white text-[#2563EB] shadow-xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Stethoscope className="w-3.5 h-3.5" />
              <span>Doctor Sign-In</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('register');
                setError(null);
                setSuccessMessage(null);
              }}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
                activeTab === 'register'
                  ? 'bg-white text-[#2563EB] shadow-xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Register Doctor</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-100">
            <button
              type="button"
              onClick={() => {
                setActiveTab('signin');
                setError(null);
                setSuccessMessage(null);
                setForgotStep(1);
              }}
              className="text-xs font-semibold text-gray-500 hover:text-blue-600 flex items-center space-x-1 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign-In</span>
            </button>
            <span className="text-xs font-bold text-gray-800">Password Recovery</span>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="mb-5 p-3.5 rounded-2xl bg-red-50 text-red-700 text-xs flex items-start space-x-2.5 border border-red-200 animate-fadeIn">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-bold">Authentication Issue</p>
              <p className="text-red-600 leading-relaxed">{error}</p>
            </div>
          </div>
        )}

        {/* Success Alert */}
        {successMessage && (
          <div className="mb-5 p-3.5 rounded-2xl bg-emerald-50 text-emerald-800 text-xs flex items-start space-x-2.5 border border-emerald-200 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
            <p className="font-semibold text-emerald-800 leading-relaxed">{successMessage}</p>
          </div>
        )}

        {/* TAB 1: DOCTOR SIGN IN */}
        {activeTab === 'signin' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Doctor ID / Username
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={doctorId}
                  onChange={e => setDoctorId(e.target.value)}
                  placeholder="Enter Doctor ID or Username"
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-200 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                />
                <Stethoscope className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-gray-700">
                  Password / Passcode
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('forgot');
                    setForgotDoctorId(doctorId);
                    setError(null);
                    setSuccessMessage(null);
                  }}
                  className="text-xs text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <input
                  type="password"
                  value={passcode}
                  onChange={e => setPasscode(e.target.value)}
                  placeholder="Enter your password / passcode"
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-200 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                />
                <KeyRound className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-2xl bg-[#2563EB] hover:bg-blue-700 active:scale-[0.99] text-white font-bold text-sm shadow-md shadow-blue-500/20 flex items-center justify-center space-x-2 transition-all cursor-pointer disabled:opacity-50 mt-4"
            >
              {loading ? (
                <span>Authenticating Credentials...</span>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Sign In &amp; Continue</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </>
              )}
            </button>

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setActiveTab('register')}
                className="text-xs text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
              >
                Are you a new doctor? Register here &rarr;
              </button>
            </div>
          </form>
        )}

        {/* TAB 2: REGISTER NEW DOCTOR */}
        {activeTab === 'register' && (
          <form onSubmit={handleRegisterDoctor} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Doctor Full Name *
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={regName}
                  onChange={e => setRegName(e.target.value)}
                  placeholder="e.g. Dr. Jane Smith, MD"
                  required
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <Stethoscope className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Doctor ID *
                </label>
                <input
                  type="text"
                  value={regDoctorId}
                  onChange={e => setRegDoctorId(e.target.value)}
                  placeholder="e.g. janesmith"
                  required
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-xs font-mono focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Password *
                </label>
                <div className="relative">
                  <input
                    type="password"
                    value={regPasscode}
                    onChange={e => setRegPasscode(e.target.value)}
                    placeholder="Create a password / passcode"
                    required
                    className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-gray-200 text-xs font-mono focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                  <KeyRound className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-3" />
                </div>
              </div>
            </div>

            {/* Email & Phone for Password Recovery */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Email (For Recovery)
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={regEmail}
                    onChange={e => setRegEmail(e.target.value)}
                    placeholder="dr.smith@hospital.org"
                    className="w-full pl-8 pr-2.5 py-2 rounded-xl border border-gray-200 text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                  <Mail className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Mobile / Phone
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    value={regPhone}
                    onChange={e => setRegPhone(e.target.value)}
                    placeholder="+1 (555) 019-2834"
                    className="w-full pl-8 pr-2.5 py-2 rounded-xl border border-gray-200 text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                  <Phone className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Medical Title / Specialty *
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={regTitle}
                  onChange={e => setRegTitle(e.target.value)}
                  placeholder="e.g. Bone Mineral Density Specialist"
                  required
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <Award className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Department
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={regDepartment}
                  onChange={e => setRegDepartment(e.target.value)}
                  placeholder="e.g. Department of Radiology & DXA Analysis"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <Building2 className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Experience (Years)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={regExperience}
                    onChange={e => setRegExperience(parseInt(e.target.value) || 0)}
                    min={1}
                    max={50}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                  <Clock className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Photo URL (Optional)
                </label>
                <input
                  type="url"
                  value={regImageUrl}
                  onChange={e => setRegImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-2xl bg-[#2563EB] hover:bg-blue-700 active:scale-[0.99] text-white font-bold text-xs shadow-md shadow-blue-500/20 flex items-center justify-center space-x-2 transition-all cursor-pointer disabled:opacity-50 mt-2"
            >
              {loading ? (
                <span>Registering Doctor Profile...</span>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Register &amp; Access Clinical Studio</span>
                </>
              )}
            </button>

            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={() => setActiveTab('signin')}
                className="text-xs text-gray-500 hover:text-gray-800 font-semibold cursor-pointer"
              >
                Already registered? Sign in &rarr;
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: FORGOT PASSWORD FLOW */}
        {activeTab === 'forgot' && (
          <div className="space-y-4">
            {forgotStep === 1 ? (
              <form onSubmit={handleRequestRecovery} className="space-y-4">
                <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-2xl flex items-start space-x-2.5 text-xs text-blue-900">
                  <Mail className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Email Password Recovery</p>
                    <p className="text-[11px] text-blue-700 mt-0.5">
                      Provide your registered Doctor ID / Username. We will dispatch a 6-digit verification code to the email address on file.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Doctor ID / Username *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={forgotDoctorId}
                      onChange={e => setForgotDoctorId(e.target.value)}
                      placeholder="Enter Doctor ID or Username"
                      required
                      className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-200 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                    <Stethoscope className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-4 rounded-2xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 flex items-center justify-center space-x-2 transition-all cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <span>Sending Recovery Code...</span>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Recovery Code</span>
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPasswordWithCode} className="space-y-3.5 animate-fadeIn">
                {/* Simulated Email Dispatch Badge */}
                {dispatchedInfo && (
                  <div className="p-3.5 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl text-xs space-y-1.5">
                    <div className="flex items-center justify-between text-blue-900 font-bold">
                      <span className="flex items-center space-x-1.5">
                        <Mail className="w-3.5 h-3.5 text-blue-600" />
                        <span>Dispatched to {maskedEmail}</span>
                      </span>
                      <span className="px-2 py-0.5 bg-blue-600 text-white text-[10px] rounded-full font-mono font-bold">
                        Code: {dispatchedInfo.code}
                      </span>
                    </div>
                    <p className="text-[11px] text-blue-700">
                      Doctor Account: <span className="font-semibold text-blue-900">{dispatchedInfo.doctorName}</span> ({forgotDoctorId})
                    </p>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    6-Digit Verification Code *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      maxLength={6}
                      value={recoveryCode}
                      onChange={e => setRecoveryCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter 6-digit code"
                      required
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-sm font-mono tracking-widest font-bold text-blue-600 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                    <KeyRound className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    New Password *
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      placeholder="Enter new password (min. 4 characters)"
                      required
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-xs font-mono focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                    <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Confirm New Password *
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      value={confirmNewPassword}
                      onChange={e => setConfirmNewPassword(e.target.value)}
                      placeholder="Confirm new password"
                      required
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-xs font-mono focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                    <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 flex items-center justify-center space-x-2 transition-all cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <span>Verifying Code &amp; Updating...</span>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Verify &amp; Reset Password</span>
                    </>
                  )}
                </button>

                <div className="pt-1 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setForgotStep(1);
                      setError(null);
                      setSuccessMessage(null);
                    }}
                    className="text-xs text-gray-500 hover:text-blue-600 font-semibold cursor-pointer flex items-center justify-center space-x-1 mx-auto"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Request a new code or change username</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Guest Preview Link */}
        {onContinueAsGuest && (
          <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-center">
            <button
              type="button"
              onClick={onContinueAsGuest}
              className="text-xs text-gray-400 hover:text-blue-600 transition-colors cursor-pointer"
            >
              Preview workspace as guest
            </button>
          </div>
        )}
      </div>

      {/* Subtle Unnoticeable Footer */}
      <footer className="mt-8 text-center text-[10px] text-gray-400/80 select-none">
        Ossify.AI Clinical Densitometry System &bull; Medical Staff Access &bull; Secure Clinical Gateway
      </footer>
    </div>
  );
};
