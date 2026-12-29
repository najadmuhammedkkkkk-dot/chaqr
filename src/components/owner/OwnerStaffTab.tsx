import React, { useState } from 'react';
import { UserPlus, Pencil, X } from 'lucide-react';
import { StaffAccount } from '../../types';

interface OwnerStaffTabProps {
  staffList: StaffAccount[];
  onAddStaff: (staff: Omit<StaffAccount, 'id'>) => void;
  onUpdateStaff: (id: string, updates: Partial<StaffAccount>) => void;
}

export const OwnerStaffTab: React.FC<OwnerStaffTabProps> = ({
  staffList,
  onAddStaff,
  onUpdateStaff,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<StaffAccount | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<StaffAccount['role']>('Counter Staff');
  const [shift, setShift] =
    useState<StaffAccount['shift']>('Morning (7am–3pm)');
  const [phone, setPhone] = useState('');

  const openAdd = () => {
    setEditing(null);
    setName('');
    setEmail('');
    setRole('Counter Staff');
    setShift('Morning (7am–3pm)');
    setPhone('');
    setIsModalOpen(true);
  };

  const openEdit = (member: StaffAccount) => {
    setEditing(member);
    setName(member.name);
    setEmail(member.email);
    setRole(member.role);
    setShift(member.shift);
    setPhone(member.phone);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    if (editing) {
      onUpdateStaff(editing.id, {
        name: name.trim(),
        email: email.trim(),
        role,
        shift,
        phone: phone.trim() || '+91 98470 00000',
      });
    } else {
      onAddStaff({
        name: name.trim(),
        email: email.trim(),
        role,
        shift,
        phone: phone.trim() || '+91 98470 00000',
        active: true,
      });
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#3B2418]">
            Staff Management
          </h2>
          <p className="text-xs text-[#6B4226]/85">
            Add team members, update shift details, and activate or deactivate staff accounts.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[#3B2418] text-[#FAF4E8] text-xs font-semibold hover:bg-[#6B4226] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <UserPlus className="w-4 h-4" aria-hidden="true" />
          <span>Add Staff</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#3B2418]/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-[#FAF4E8] border-b border-[#3B2418]/10 text-xs text-[#6B4226]">
                <th className="py-3 px-4 font-semibold">Name</th>
                <th className="py-3 px-4 font-semibold">Email / Login</th>
                <th className="py-3 px-4 font-semibold">Role</th>
                <th className="py-3 px-4 font-semibold">Shift</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3B2418]/8">
              {staffList.map((member) => (
                <tr key={member.id} className="hover:bg-[#FAF4E8]/40">
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-[#222222]">{member.name}</p>
                    <p className="text-xs text-[#6B4226]/80 tabular-nums">
                      {member.phone}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#3B2418] whitespace-nowrap">
                    {member.email}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#222222] whitespace-nowrap">
                    {member.role}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#6B4226] whitespace-nowrap">
                    {member.shift}
                  </td>
                  <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                    <span
                      className={`font-semibold ${
                        member.active ? 'text-[#6F8F45]' : 'text-[#6B7280]'
                      }`}
                    >
                      {member.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(member)}
                        className="inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1 rounded-lg bg-[#FAF4E8] text-xs font-semibold text-[#3B2418] hover:bg-[#F5E9D0] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onUpdateStaff(member.id, { active: !member.active })
                        }
                        className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          member.active
                            ? 'border-[#3B2418]/20 text-[#3B2418] hover:bg-[#FEF2F2] hover:text-[#B91C1C]'
                            : 'border-[#6F8F45] bg-[#6F8F45] text-white hover:bg-[#5f7c3a]'
                        }`}
                      >
                        {member.active ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#222222]/55 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="staff-form-title"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl border border-[#3B2418]/10 shadow-xl p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3
                id="staff-form-title"
                className="font-display text-xl font-semibold text-[#3B2418]"
              >
                {editing ? 'Edit Staff Member' : 'Add Staff Member'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close staff modal"
                className="min-w-[38px] min-h-[38px] rounded-full flex items-center justify-center text-[#3B2418] hover:bg-[#F5E9D0] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#3B2418]">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Arjun Menon"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAF4E8]/70 border border-[#3B2418]/15 text-sm focus:outline-none focus:border-[#6F8F45]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#3B2418]">
                  Email / Username
                </label>
                <input
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="staff@chaqr.in"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAF4E8]/70 border border-[#3B2418]/15 text-sm focus:outline-none focus:border-[#6F8F45]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#3B2418]">
                    Role
                  </label>
                  <select
                    value={role}
                    onChange={(e) =>
                      setRole(e.target.value as StaffAccount['role'])
                    }
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FAF4E8]/70 border border-[#3B2418]/15 text-sm focus:outline-none focus:border-[#6F8F45]"
                  >
                    <option value="Counter Staff">Counter Staff</option>
                    <option value="Tea Maker">Tea Maker</option>
                    <option value="Kitchen Prep">Kitchen Prep</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#3B2418]">
                    Shift
                  </label>
                  <select
                    value={shift}
                    onChange={(e) =>
                      setShift(e.target.value as StaffAccount['shift'])
                    }
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FAF4E8]/70 border border-[#3B2418]/15 text-sm focus:outline-none focus:border-[#6F8F45]"
                  >
                    <option value="Morning (7am–3pm)">Morning (7am–3pm)</option>
                    <option value="Evening (3pm–11pm)">Evening (3pm–11pm)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#3B2418]">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98470 00000"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAF4E8]/70 border border-[#3B2418]/15 text-sm tabular-nums focus:outline-none focus:border-[#6F8F45]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="min-h-[42px] px-4 py-2 rounded-xl border border-[#3B2418]/20 text-xs font-semibold text-[#3B2418] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-[#3B2418] text-[#FAF4E8] text-xs font-semibold hover:bg-[#6B4226] cursor-pointer"
                >
                  {editing ? 'Save Details' : 'Create Staff'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
