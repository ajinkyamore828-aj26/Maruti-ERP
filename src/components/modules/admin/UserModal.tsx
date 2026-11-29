import React, { useState, useEffect } from 'react';
import { X, Upload, User as UserIcon, AlertCircle, CheckCircle2 } from 'lucide-react';
import { User } from '../../../types/erp';
import { addUser, updateUser } from '../../../api/client';

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message?: string) => void;
  userToEdit?: User | null;
  availableRoles: { id: string; name: string }[];
}

export const UserModal: React.FC<UserModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  userToEdit,
  availableRoles
}) => {
  const [fullName, setFullName] = useState(userToEdit?.fullName || '');
  const [email, setEmail] = useState(userToEdit?.email || '');
  const [username, setUsername] = useState(userToEdit?.username || '');
  const [phone, setPhone] = useState(userToEdit?.phone || '');
  const [role, setRole] = useState(userToEdit?.role || availableRoles[0]?.name || 'Sales Manager');
  const [department, setDepartment] = useState(userToEdit?.department || 'Sales');
  const [status, setStatus] = useState<'Active' | 'Inactive'>(
    userToEdit?.isActive === 1 || userToEdit?.isActive === true ? 'Active' : (userToEdit ? 'Inactive' : 'Active')
  );
  const [imagePreview, setImagePreview] = useState<string | null>(userToEdit?.avatarUrl || null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const departments = [
    'IT',
    'Management',
    'Sales',
    'Production',
    'Quality',
    'Store',
    'Finance',
    'Purchase'
  ];

  useEffect(() => {
    if (userToEdit) {
      setFullName(userToEdit.fullName || '');
      setEmail(userToEdit.email || '');
      setUsername(userToEdit.username || '');
      setPhone(userToEdit.phone || '');
      setRole(userToEdit.role || '');
      setDepartment(userToEdit.department || 'IT');
      setStatus(userToEdit.isActive === 1 || userToEdit.isActive === true ? 'Active' : 'Inactive');
      setImagePreview(userToEdit.avatarUrl || null);
    } else {
      setFullName('');
      setEmail('');
      setUsername('');
      setPhone('');
      setRole(availableRoles[0]?.name || 'Sales Manager');
      setDepartment('Sales');
      setStatus('Active');
      setImagePreview(null);
    }
    setError(null);
  }, [userToEdit, isOpen, availableRoles]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setError('Image file size must be less than 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!fullName.trim()) {
      setError('Full name is required.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('A valid work email address is required.');
      return;
    }
    if (!userToEdit && !username.trim()) {
      setError('Username is required.');
      return;
    }
    if (!role) {
      setError('Please assign an operational role.');
      return;
    }

    try {
      setLoading(true);
      if (userToEdit) {
        await updateUser(userToEdit.id, {
          full_name: fullName.trim(),
          email: email.trim().toLowerCase(),
          role,
          department,
          phone: phone.trim(),
          is_active: status === 'Active' ? 1 : 0
        });
        onSuccess(`User ${fullName} updated successfully.`);
      } else {
        await addUser({
          full_name: fullName.trim(),
          email: email.trim().toLowerCase(),
          username: username.trim().toLowerCase(),
          phone: phone.trim(),
          role,
          department,
          is_active: status === 'Active' ? 1 : 0
        });
        onSuccess(`New user ${fullName} created successfully.`);
      }
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to save user.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-neutral-900/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-lg shadow-xl max-w-2xl w-full border border-[#E5E5E3] overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-neutral-100 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-base font-bold text-neutral-900">
              {userToEdit ? 'Edit User Details' : 'Add New User'}
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              {userToEdit 
                ? 'Update employee account details and assigned permissions.' 
                : 'Create a new user and assign role and permissions.'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
            title="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error notification banner */}
        {error && (
          <div className="mx-4 sm:mx-6 mt-3 sm:mt-4 p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-center gap-2 text-xs text-rose-800 shrink-0">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Form Body - 2 Columns */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto flex flex-col justify-between">
          <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 text-xs">
            {/* Left Column */}
            <div className="space-y-4">
              <div>
                <label className="block text-neutral-700 font-semibold mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full px-3 py-2 bg-white border border-[#E5E5E3] rounded-md text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#181B1F] focus:border-[#181B1F] transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-semibold mb-1">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@marutipolymers.in"
                  className="w-full px-3 py-2 bg-white border border-[#E5E5E3] rounded-md text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#181B1F] focus:border-[#181B1F] transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-semibold mb-1">
                  Username <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  disabled={!!userToEdit}
                  className={`w-full px-3 py-2 border rounded-md font-mono text-xs ${
                    userToEdit 
                      ? 'bg-neutral-100 text-neutral-500 border-[#E5E5E3] cursor-not-allowed' 
                      : 'bg-white text-neutral-800 border-[#E5E5E3] focus:outline-none focus:ring-1 focus:ring-[#181B1F]'
                  }`}
                  required
                />
                {userToEdit && (
                  <span className="text-[10px] text-neutral-400 mt-0.5 block">Username cannot be changed after creation.</span>
                )}
              </div>

              <div>
                <label className="block text-neutral-700 font-semibold mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter phone number"
                  className="w-full px-3 py-2 bg-white border border-[#E5E5E3] rounded-md text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#181B1F] focus:border-[#181B1F] transition-all"
                />
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              <div>
                <label className="block text-neutral-700 font-semibold mb-1">
                  Role <span className="text-rose-500">*</span>
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#E5E5E3] rounded-md text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#181B1F] focus:border-[#181B1F] cursor-pointer"
                  required
                >
                  <option value="">Select role</option>
                  {availableRoles.map((r) => (
                    <option key={r.id || r.name} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-neutral-700 font-semibold mb-1">
                  Department
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#E5E5E3] rounded-md text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#181B1F] focus:border-[#181B1F] cursor-pointer"
                >
                  <option value="">Select department</option>
                  {departments.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Radio Buttons */}
              <div>
                <label className="block text-neutral-700 font-semibold mb-1.5">
                  Status
                </label>
                <div className="flex items-center gap-6 mt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-neutral-800 font-medium">
                    <input
                      type="radio"
                      name="status"
                      checked={status === 'Active'}
                      onChange={() => setStatus('Active')}
                      className="text-[#181B1F] focus:ring-[#181B1F] w-4 h-4 cursor-pointer"
                    />
                    <span>Active</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-neutral-800 font-medium">
                    <input
                      type="radio"
                      name="status"
                      checked={status === 'Inactive'}
                      onChange={() => setStatus('Inactive')}
                      className="text-[#181B1F] focus:ring-[#181B1F] w-4 h-4 cursor-pointer"
                    />
                    <span>Inactive</span>
                  </label>
                </div>
              </div>

              {/* Profile Image */}
              <div>
                <label className="block text-neutral-700 font-semibold mb-1.5">
                  Profile Image
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-[#FAFAF9] border border-[#E5E5E3] flex items-center justify-center overflow-hidden shrink-0">
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <UserIcon className="w-6 h-6 text-neutral-400" />
                    )}
                  </div>
                  <div>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-neutral-700 bg-white border border-[#E5E5E3] rounded-md hover:bg-[#FAFAF9] cursor-pointer transition-colors shadow-2xs">
                      <Upload className="w-3.5 h-3.5 text-neutral-500" />
                      <span>Choose Image</span>
                      <input
                        type="file"
                        accept="image/png, image/jpeg, image/jpg"
                        onChange={handleImageSelect}
                        className="hidden"
                      />
                    </label>
                    <p className="text-[10px] text-neutral-400 mt-1">JPG, PNG (max 2MB)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="px-4 py-3 sm:px-6 sm:py-4 bg-[#FAFAF9] border-t border-[#E5E5E3] flex items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-xs font-semibold text-neutral-700 bg-white border border-[#E5E5E3] rounded-md hover:bg-[#FAFAF9] transition-colors shadow-2xs disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 text-xs font-semibold text-white bg-[#181B1F] hover:bg-[#2C3138] rounded-md transition-colors shadow-2xs flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {loading && <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              <span>{userToEdit ? 'Save Changes' : 'Create User'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
