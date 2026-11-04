import type { ComponentType, ReactNode } from 'react';
import type { Campaign, CampaignStatus, VerificationStatus, WithdrawalStatus, DonationStatus, PublicCampaign } from '@/lib/types';
import { Link } from '@/lib/router';
import { formatMoney, formatMoneyShort, progressPct, daysRemaining, initials } from '@/lib/utils';
import { categoryIcon } from '@/lib/categories';
import { MapPin, BadgeCheck, Users, Clock } from 'lucide-react';

export function ProgressBar({ raised, target, className = '' }: { raised: number; target: number; className?: string }) {
  const pct = progressPct(raised, target);
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-ivory-300 ${className}`}>
      <div
        className="h-full rounded-full bg-emerald-500 transition-all duration-700"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function StatusBadge({ status }: { status: CampaignStatus }) {
  const styles: Record<CampaignStatus, string> = {
    draft: 'bg-charcoal-100 text-charcoal-400',
    pending_review: 'bg-gold-50 text-gold-600',
    approved: 'bg-emerald-50 text-emerald-600',
    rejected: 'bg-red-50 text-red-600',
    suspended: 'bg-red-100 text-red-700',
    completed: 'bg-midnight-50 text-midnight-500',
    expired: 'bg-charcoal-100 text-charcoal-300',
  };
  const labels: Record<CampaignStatus, string> = {
    draft: 'Draft',
    pending_review: 'Pending Review',
    approved: 'Live',
    rejected: 'Rejected',
    suspended: 'Suspended',
    completed: 'Completed',
    expired: 'Expired',
  };
  return <span className={`badge ${styles[status]}`}>{labels[status]}</span>;
}

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  if (status !== 'approved') return null;
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
      <BadgeCheck className="h-4 w-4" /> Verified
    </span>
  );
}

export function DonationStatusBadge({ status }: { status: DonationStatus }) {
  const styles: Record<DonationStatus, string> = {
    pending: 'bg-gold-50 text-gold-600',
    completed: 'bg-emerald-50 text-emerald-600',
    failed: 'bg-red-50 text-red-600',
    refunded: 'bg-midnight-50 text-midnight-500',
    chargeback: 'bg-red-100 text-red-700',
  };
  const labels: Record<DonationStatus, string> = {
    pending: 'Pending',
    completed: 'Completed',
    failed: 'Failed',
    refunded: 'Refunded',
    chargeback: 'Chargeback',
  };
  return <span className={`badge ${styles[status]}`}>{labels[status]}</span>;
}

export function WithdrawalStatusBadge({ status }: { status: WithdrawalStatus }) {
  const styles: Record<WithdrawalStatus, string> = {
    pending: 'bg-gold-50 text-gold-600',
    under_review: 'bg-gold-100 text-gold-700',
    approved: 'bg-emerald-50 text-emerald-600',
    processing: 'bg-midnight-50 text-midnight-500',
    paid: 'bg-emerald-100 text-emerald-700',
    rejected: 'bg-red-50 text-red-600',
    failed: 'bg-red-100 text-red-700',
  };
  const labels: Record<WithdrawalStatus, string> = {
    pending: 'Pending',
    under_review: 'Under Review',
    approved: 'Approved',
    processing: 'Processing',
    paid: 'Paid',
    rejected: 'Rejected',
    failed: 'Failed',
  };
  return <span className={`badge ${styles[status]}`}>{labels[status]}</span>;
}

/** Display data extracted from either a Campaign or a public_campaigns view row. */
export interface CardCampaignData {
  slug: string;
  title: string;
  county: string;
  cover_image_url: string;
  target_amount: number;
  ends_at: string;
  organiser_name: string | null;
  organiser_verification: string | null;
  category_name: string | null;
  category_slug: string | null;
  total_raised: number;
  donation_count: number;
}

export function campaignCardData(c: Campaign | PublicCampaign): CardCampaignData {
  if ('organiser_name' in c) {
    const p = c as PublicCampaign;
    return {
      slug: p.slug,
      title: p.title,
      county: p.county,
      cover_image_url: p.cover_image_url,
      target_amount: Number(p.target_amount),
      ends_at: p.ends_at,
      organiser_name: p.organiser_name,
      organiser_verification: p.organiser_verification,
      category_name: p.category_name,
      category_slug: p.category_slug,
      total_raised: Number(p.total_raised ?? 0),
      donation_count: p.donation_count ?? 0,
    };
  }
  const c2 = c as Campaign;
  return {
    slug: c2.slug,
    title: c2.title,
    county: c2.county,
    cover_image_url: c2.cover_image_url,
    target_amount: Number(c2.target_amount),
    ends_at: c2.ends_at,
    organiser_name: c2.profile?.full_name ?? null,
    organiser_verification: c2.profile?.verification_status ?? null,
    category_name: c2.category?.name ?? null,
    category_slug: c2.category?.slug ?? null,
    total_raised: Number(c2.total_raised ?? 0),
    donation_count: c2.donation_count ?? 0,
  };
}

export function CampaignCard({ campaign }: { campaign: Campaign | PublicCampaign }) {
  const d = campaignCardData(campaign);
  const Icon = categoryIcon(d.category_slug ?? '');
  const raised = d.total_raised;
  const pct = progressPct(raised, d.target_amount);
  const remaining = daysRemaining(d.ends_at);
  const donors = d.donation_count;

  return (
    <Link to={`/campaign/${d.slug}`} className="group block">
      <article className="card overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
        <div className="relative h-52 overflow-hidden bg-ivory-200">
          <img
            src={d.cover_image_url}
            alt={d.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute left-3 top-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-midnight-700/90 px-3 py-1 text-xs font-medium text-ivory-100 backdrop-blur-sm">
              <Icon className="h-3.5 w-3.5 text-emerald-300" />
              {d.category_name ?? 'Other'}
            </span>
          </div>
          {remaining > 0 && remaining <= 7 && (
            <div className="absolute right-3 top-3">
              <span className="badge bg-gold-300 text-midnight-700">{remaining} days left</span>
            </div>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-serif text-base font-semibold leading-snug text-midnight-700 line-clamp-2 group-hover:text-emerald-600">
            {d.title}
          </h3>
          <div className="mt-2 flex items-center gap-2 text-xs text-charcoal-300">
            <MapPin className="h-3.5 w-3.5" />
            {d.county}, Kenya
          </div>
          <div className="mt-2 flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-600">
              {initials(d.organiser_name ?? 'Anonymous')}
            </div>
            <span className="text-xs text-charcoal-400">
              {d.organiser_name ?? 'Anonymous'}
            </span>
            {d.organiser_verification === 'approved' && (
              <BadgeCheck className="h-3.5 w-3.5 text-emerald-500" />
            )}
          </div>
          <div className="mt-4">
            <div className="mb-1.5 flex items-end justify-between">
              <span className="font-serif text-lg font-semibold text-midnight-700">{formatMoneyShort(raised)}</span>
              <span className="text-xs text-charcoal-300">of {formatMoney(d.target_amount)}</span>
            </div>
            <ProgressBar raised={raised} target={d.target_amount} />
            <div className="mt-2 flex items-center justify-between text-xs text-charcoal-300">
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" /> {donors} supporters
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {remaining > 0 ? `${remaining} days left` : 'Ended'}
              </span>
            </div>
          </div>
        </div>
        <div className="border-t border-ivory-300 px-4 py-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-emerald-600">{pct}% funded</span>
            <span className="text-sm font-medium text-charcoal-400 group-hover:text-emerald-600">Donate →</span>
          </div>
        </div>
      </article>
    </Link>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-ivory-400 bg-ivory-50 px-6 py-16 text-center">
      <Icon className="h-12 w-12 text-charcoal-200" />
      <h3 className="mt-4 font-serif text-lg font-semibold text-midnight-700">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-charcoal-300">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
