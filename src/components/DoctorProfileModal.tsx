import React, { useState, useEffect } from 'react';
import { DoctorProfile } from '../types';
import {
  User,
  Stethoscope,
  Building2,
  Mail,
  Phone,
  Calendar,
  Award,
  Edit3,
  Save,
  X,
  CheckCircle2,
  Camera,
  ShieldCheck,
  Sparkles,
  Layers,
  KeyRound
} from 'lucide-react';

interface DoctorProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  doctor: DoctorProfile | null;
  onDoctorUpdated: (updatedDoc: DoctorProfile) => void;
  onOpenResetPassword?: () => void;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=240&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1594824813589-3c35b0d06126?w=240&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=240&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=240&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=240&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=240&auto=format&fit=crop&q=80'
];

export const DoctorProfileModal: React.FC<DoctorProfileModalProps> = ({
  isOpen,
  onClose,
  doctor,
  onDoctorUpdated,
  onOpenResetPassword
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [experienceYears, setExperienceYears] = useState<number>(5);

  useEffect(() => {
    if (doctor) {
      setName(doctor.name || '');
      setTitle(doctor.title || '');
      setDepartment(doctor.department || 'Department of Radiology & DXA Analysis');
      setEmail(doctor.email || `${doctor.doctorId.toLowerCase()}@hospital.org`);
      setPhone(doctor.phone || '+1 (555) 019-2834');
      setImageUrl(doctor.imageUrl || '');
      setExperienceYears(doctor.experienceYears || 5);
      setStatusMessage(null);
      setIsEditing(false);
    }
  }, [doctor, isOpen]);

  if (!isOpen || !doctor) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !title.trim()) {
      setStatusMessage({ type: 'error', text: 'Doctor name and professional title are required.' });
      return;
    }

    try {
      setIsSaving(true);
      setStatusMessage(null);

      const payload = {
        name: name.trim(),
        title: title.trim(),
        department: department.trim(),
        email: email.trim(),
        phone: phone.trim(),
        imageUrl: imageUrl.trim(),
        experienceYears: Number(experienceYears) || 1
      };

      const res = await fetch(`/api/v1/doctors/${encodeURIComponent(doctor.doctorId)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to update doctor profile');
      }

      const data = await res.json();
      const updatedDoctor: DoctorProfile = data.doctor || {
        ...doctor,
        ...payload
      };

      // Persist in local storage
      localStorage.setItem('osteo_doctor_session', JSON.stringify(updatedDoctor));

      onDoctorUpdated(updatedDoctor);
      setStatusMessage({ type: 'success', text: 'Your doctor profile details have been successfully saved!' });
      setIsEditing(false);
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Error updating profile details' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-gray-100 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="p-6 bg-gradient-to-r from-blue-700 via-[#2563EB] to-indigo-700 text-white relative flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-blue-200 font-bold block">
                Verified Medical Registry
              </span>
              <h3 className="text-lg font-bold text-white leading-tight">Doctor Profile &amp; Clinical Details</h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-2xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Toast Banner */}
        {statusMessage && (
          <div className={`p-4 text-xs font-semibold flex items-center justify-between border-b ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}>
            <div className="flex items-center space-x-2">
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <X className="w-4 h-4 text-red-600 shrink-0" />
              )}
              <span>{statusMessage.text}</span>
            </div>
            <button
              onClick={() => setStatusMessage(null)}
              className="text-xs font-bold underline opacity-70 hover:opacity-100"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Modal Content Scroll Area */}
        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* Top Profile Card Summary */}
          <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-gray-200 flex flex-col sm:flex-row items-center sm:items-start gap-5">
            {/* Avatar container */}
            <div className="relative shrink-0">
              <div className="w-20 h-20 rounded-2xl bg-blue-100 overflow-hidden border-2 border-blue-600 shadow-md flex items-center justify-center text-blue-700 font-bold text-xl">
                {imageUrl ? (
                  <img src={imageUrl} alt={name} className="w-full h-full object-cover" />
                ) : (
                  <span>{name.replace('Dr. ', '').charAt(0) || 'D'}</span>
                )}
              </div>
              <span className="absolute -bottom-1 -right-1 p-1 bg-emerald-500 rounded-full ring-2 ring-white" title="Active Verified Staff" />
            </div>

            {/* Doctor Info Highlights */}
            <div className="flex-1 text-center sm:text-left space-y-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h4 className="text-base font-bold text-gray-900">{name || doctor.name}</h4>
                <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                  ID: {doctor.doctorId}
                </span>
              </div>
              <p className="text-xs font-medium text-gray-600">{title || doctor.title}</p>
              <p className="text-xs text-gray-400 flex items-center justify-center sm:justify-start space-x-1">
                <Building2 className="w-3.5 h-3.5" />
                <span>{department || doctor.department}</span>
              </p>
              
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-2 text-[11px] text-gray-500 font-mono">
                <span>⭐ {experienceYears} yrs Experience</span>
                <span>•</span>
                <span>🩺 {doctor.patientCount || 0} Patients Evaluated</span>
              </div>
            </div>

            {/* Action to Toggle Edit */}
            <div>
              {!isEditing ? (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs flex items-center space-x-1.5 transition-all shadow-sm cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Details</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs flex items-center space-x-1.5 transition-all cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Cancel Edit</span>
                </button>
              )}
            </div>
          </div>

          {/* EDIT FORM OR VIEW DETAILS */}
          {isEditing ? (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="border-b border-gray-100 pb-2 flex items-center justify-between">
                <span className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono flex items-center space-x-1.5">
                  <Edit3 className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>Update Profile Information</span>
                </span>
                <span className="text-[10px] text-gray-400">All changes saved securely</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Name */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block">
                    Full Name &amp; Degree *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="e.g. Dr. Chaitali Sengupta, MD"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-medium focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Professional Title */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block">
                    Designation / Title *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    placeholder="e.g. Lead Radiologist & DXA Specialist"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-medium focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Department */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block">
                    Hospital Department
                  </label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="e.g. Department of Radiology & DXA Analysis"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-medium focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Experience Years */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block">
                    Years of Clinical Experience
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-medium focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Email Address */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block">
                    Hospital Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="doctor@hospital.org"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-medium focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Phone Number */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block">
                    Clinical Contact Phone
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 234-5678"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-medium focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              {/* Avatar Selector */}
              <div className="space-y-2 pt-2 border-t border-gray-100">
                <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block">
                  Profile Photo URL or Select Preset Avatar
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-medium focus:outline-none focus:border-[#2563EB]"
                  />
                </div>

                <div className="flex items-center space-x-2 pt-1 overflow-x-auto">
                  <span className="text-[10px] text-gray-400 font-bold uppercase shrink-0">Presets:</span>
                  {PRESET_AVATARS.map((av, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setImageUrl(av)}
                      className={`w-9 h-9 rounded-xl overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                        imageUrl === av ? 'border-blue-600 ring-2 ring-blue-300 scale-105' : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <img src={av} alt="Preset" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Save / Cancel buttons */}
              <div className="flex items-center justify-end space-x-2 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-bold text-xs hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs flex items-center space-x-2 transition-all shadow-md cursor-pointer disabled:opacity-50"
                >
                  <Save className={`w-4 h-4 ${isSaving ? 'animate-spin' : ''}`} />
                  <span>{isSaving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
                </button>
              </div>
            </form>
          ) : (
            /* READ-ONLY CLINICAL DETAILS OVERVIEW */
            <div className="space-y-4">
              <div className="border-b border-gray-100 pb-2 flex items-center justify-between">
                <span className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono">
                  Clinical Credentials &amp; Contact Info
                </span>
                <span className="text-[10px] text-emerald-600 font-bold flex items-center space-x-1">
                  <ShieldCheck className="w-3 h-3" />
                  <span>HIPAA &amp; Hospital Registry Verified</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center space-x-1">
                    <Mail className="w-3 h-3 text-blue-600" />
                    <span>Hospital Email</span>
                  </span>
                  <p className="font-semibold text-gray-800 break-all">{doctor.email || `${doctor.doctorId.toLowerCase()}@hospital.org`}</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center space-x-1">
                    <Phone className="w-3 h-3 text-blue-600" />
                    <span>Direct Phone</span>
                  </span>
                  <p className="font-semibold text-gray-800">{doctor.phone || '+1 (555) 019-2834'}</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center space-x-1">
                    <Building2 className="w-3 h-3 text-blue-600" />
                    <span>Department</span>
                  </span>
                  <p className="font-semibold text-gray-800">{doctor.department || 'Department of Radiology & DXA Analysis'}</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center space-x-1">
                    <Calendar className="w-3 h-3 text-blue-600" />
                    <span>Registration Date</span>
                  </span>
                  <p className="font-semibold text-gray-800">
                    {doctor.createdAt ? new Date(doctor.createdAt).toLocaleDateString() : 'Active Staff'}
                  </p>
                </div>
              </div>

              {/* Password Management Shortcut */}
              {onOpenResetPassword && (
                <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    <KeyRound className="w-4 h-4 text-blue-600" />
                    <div>
                      <h5 className="text-xs font-bold text-gray-800">Security Passcode</h5>
                      <p className="text-[10px] text-gray-500">Update your access credential for signing clinical evaluations</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenResetPassword();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white text-blue-700 font-bold text-xs border border-blue-200 hover:bg-blue-100 transition-colors cursor-pointer shadow-xs"
                  >
                    Change Passcode
                  </button>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500 shrink-0">
          <span className="font-mono text-[10px]">Medical Staff Registry • OsteoScan DXA Cloud</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-100 text-gray-800 font-bold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
