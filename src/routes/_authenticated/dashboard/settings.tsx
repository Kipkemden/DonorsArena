import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { DashboardShell } from '@/components/DashboardShell';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/lib/auth';
import { Loader2 } from 'lucide-react';

export const Route = createFileRoute('/_authenticated/dashboard/settings')({
  head: () => ({ meta: [{ title: 'Settings — Donors Arena' }, { name: 'description', content: 'Manage your account settings.' }] }),
  component: SettingsPage,
});

const KENYAN_COUNTIES = [
  'Baringo', 'Bomet', 'Bungoma', 'Busia', 'Elgeyo-Marakwet', 'Embu', 'Garissa',
  'Homa Bay', 'Isiolo', 'Kajiado', 'Kakamega', 'Kericho', 'Kiambu', 'Kilifi',
  'Kirinyaga', 'Kisii', 'Kisumu', 'Kitui', 'Kwale', 'Laikipia', 'Lamu', 'Machakos',
  'Makueni', 'Mandera', 'Marsabit', 'Meru', 'Migori', 'Mombasa', 'Murang\'a',
  'Nairobi', 'Nakuru', 'Nandi', 'Narok', 'Nyamira', 'Nyandarua', 'Nyeri',
  'Samburu', 'Siaya', 'Taita-Taveta', 'Tana River', 'Tharaka-Nithi', 'Trans Nzoia',
  'Turkana', 'Uasin Gishu', 'Vihiga', 'Wajir', 'West Pokot',
];

function SettingsPage() {
  const { user, profile, refreshProfile } = useAuth();
  const { show } = useToast();

  // Profile form state
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [county, setCounty] = useState(profile?.county ?? '');
  const [town, setTown] = useState(profile?.town ?? '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Password form state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: fullName.trim(),
        phone: phone.trim(),
        county: county || null,
        town: town.trim() || null,
      })
      .eq('id', user.id);
    setSavingProfile(false);
    if (error) {
      show(error.message, 'error');
    } else {
      await refreshProfile();
      show('Profile updated successfully', 'success');
    }
  }

  async function handlePasswordSave(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword.length < 8) {
      show('Password must be at least 8 characters', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      show('Passwords do not match', 'error');
      return;
    }
    setSavingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setSavingPassword(false);
    if (error) {
      show(error.message, 'error');
    } else {
      setNewPassword('');
      setConfirmPassword('');
      show('Password updated successfully', 'success');
    }
  }

  return (
    <DashboardShell title="Settings">
      <div className="max-w-2xl space-y-8">
        {/* Edit Profile */}
        <div className="card p-6">
          <h2 className="mb-5 font-serif text-base font-semibold text-midnight-700">Edit Profile</h2>
          <form onSubmit={handleProfileSave} className="space-y-4">
            <div>
              <label className="label">Full name</label>
              <input
                className="input"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">Phone number</label>
              <input
                className="input"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div>
              <label className="label">County</label>
              <select
                className="input"
                value={county}
                onChange={(e) => setCounty(e.target.value)}
              >
                <option value="">Select county…</option>
                {KENYAN_COUNTIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Town / City</label>
              <input
                className="input"
                type="text"
                value={town}
                onChange={(e) => setTown(e.target.value)}
                placeholder="e.g. Nairobi"
              />
            </div>
            <div className="flex justify-end">
              <button className="btn-primary !px-6" type="submit" disabled={savingProfile}>
                {savingProfile ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</>
                ) : (
                  'Save Profile'
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Change Password */}
        <div className="card p-6">
          <h2 className="mb-5 font-serif text-base font-semibold text-midnight-700">Change Password</h2>
          <form onSubmit={handlePasswordSave} className="space-y-4">
            <div>
              <label className="label">New password</label>
              <input
                className="input"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min. 8 characters"
                autoComplete="new-password"
                required
              />
            </div>
            <div>
              <label className="label">Confirm new password</label>
              <input
                className="input"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                autoComplete="new-password"
                required
              />
            </div>
            <div className="flex justify-end">
              <button className="btn-primary !px-6" type="submit" disabled={savingPassword}>
                {savingPassword ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Updating…</>
                ) : (
                  'Update Password'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardShell>
  );
}
