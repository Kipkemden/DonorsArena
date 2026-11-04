export type UserRole = 'donor' | 'organiser' | 'admin';

export type VerificationStatus = 'unverified' | 'pending' | 'approved' | 'rejected' | 'info_requested';

export type ActivationStatus = 'inactive' | 'pending' | 'active' | 'waived';

export type AccountType = 'individual' | 'organisation' | 'community';

export type CampaignStatus = 'draft' | 'pending_review' | 'approved' | 'rejected' | 'suspended' | 'completed' | 'expired';

export type DonationStatus = 'pending' | 'completed' | 'failed' | 'refunded' | 'chargeback';

export type WithdrawalStatus = 'pending' | 'under_review' | 'approved' | 'processing' | 'paid' | 'rejected' | 'failed';

export type PaymentMethod = 'mpesa' | 'card' | 'bank_transfer';

export type Currency = 'KES' | 'USD' | 'EUR' | 'GBP';

export type NotificationType =
  | 'donation_received'
  | 'verification_approved'
  | 'verification_rejected'
  | 'campaign_approved'
  | 'campaign_rejected'
  | 'withdrawal_requested'
  | 'withdrawal_approved'
  | 'withdrawal_completed'
  | 'new_comment'
  | 'info_requested'
  | 'account_activated';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  country: string;
  county: string | null;
  town: string | null;
  date_of_birth: string | null;
  account_type: AccountType;
  id_number: string | null;
  organisation_name: string | null;
  registration_number: string | null;
  avatar_url: string | null;
  bio: string | null;
  verification_status: VerificationStatus;
  activation_status: ActivationStatus;
  is_suspended: boolean;
  created_at: string;
}

export interface CampaignCategory {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
}

export interface Campaign {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  category_id: string;
  organiser_id: string;
  beneficiary_name: string;
  beneficiary_relationship: string;
  county: string;
  location: string;
  target_amount: number;
  currency: Currency;
  cover_image_url: string;
  video_url: string | null;
  reason: string;
  fund_breakdown: string;
  duration_days: number;
  status: CampaignStatus;
  is_featured: boolean;
  created_at: string;
  approved_at: string | null;
  ends_at: string;
  profile?: Profile;
  category?: CampaignCategory;
  donation_count?: number;
  total_raised?: number;
}

/** Row shape of the public_campaigns database view. */
export interface PublicCampaign {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  category_id: string;
  organiser_id: string;
  beneficiary_name: string;
  beneficiary_relationship: string;
  county: string;
  location: string;
  target_amount: number;
  currency: Currency;
  cover_image_url: string;
  video_url: string | null;
  reason: string;
  fund_breakdown: string;
  duration_days: number;
  status: CampaignStatus;
  is_featured: boolean;
  created_at: string;
  approved_at: string | null;
  ends_at: string;
  organiser_name: string | null;
  organiser_verification: VerificationStatus | null;
  organiser_type: AccountType | null;
  category_name: string | null;
  category_slug: string | null;
  total_raised: number | null;
  donation_count: number | null;
}

export interface CampaignImage {
  id: string;
  campaign_id: string;
  image_url: string;
  caption: string | null;
  created_at: string;
}

export interface Donation {
  id: string;
  campaign_id: string;
  donor_id: string | null;
  donor_name: string;
  is_anonymous: boolean;
  donor_email: string | null;
  donor_phone: string | null;
  amount: number;
  currency: Currency;
  payment_method: PaymentMethod;
  payment_reference: string;
  status: DonationStatus;
  comment: string | null;
  transaction_request_id?: string | null;
  checkout_request_id?: string | null;
  mpesa_receipt?: string | null;
  created_at: string;
  campaign?: Campaign;
}

export interface ActivationPayment {
  id: string;
  user_id: string;
  amount: number;
  status: 'pending' | 'completed' | 'failed' | 'waived';
  transaction_request_id: string | null;
  checkout_request_id: string | null;
  phone_number: string | null;
  created_at: string;
}

/** Row shape of the public_donations database view. */
export interface PublicDonation {
  id: string;
  campaign_id: string;
  donor_name: string;
  is_anonymous: boolean;
  amount: number;
  currency: Currency;
  payment_method: PaymentMethod;
  payment_reference: string;
  status: DonationStatus;
  comment: string | null;
  created_at: string;
  campaign_slug: string | null;
  campaign_title: string | null;
}

export interface DonationReceipt {
  id: string;
  donation_id: string;
  receipt_number: string;
  issued_at: string;
}

export interface CampaignComment {
  id: string;
  campaign_id: string;
  author_name: string;
  author_id: string | null;
  content: string;
  is_organiser: boolean;
  created_at: string;
}

export interface CampaignUpdate {
  id: string;
  campaign_id: string;
  title: string;
  content: string;
  created_at: string;
}

export interface Withdrawal {
  id: string;
  organiser_id: string;
  campaign_id: string | null;
  gross_amount: number;
  fee_amount: number;
  net_amount: number;
  fee_rate: number;
  payment_destination: string;
  reference: string;
  payout_reference: string | null;
  status: WithdrawalStatus;
  admin_note: string | null;
  created_at: string;
  processed_at: string | null;
  profile?: Profile;
  campaign?: Campaign;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  is_read: boolean;
  link: string | null;
  created_at: string;
}

export interface AuditLog {
  id: string;
  admin_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  previous_value: unknown;
  new_value: unknown;
  created_at: string;
  admin_profile?: Profile;
}

export interface PlatformSettings {
  id: string;
  activation_fee: number;
  withdrawal_fee_rate: number;
  min_withdrawal: number;
  max_withdrawal: number;
  platform_name: string;
  support_email: string;
  support_phone: string;
}

export interface VerificationSubmission {
  id: string;
  user_id: string;
  id_number: string | null;
  id_front_url: string | null;
  id_back_url: string | null;
  selfie_url: string | null;
  proof_of_residence_url: string | null;
  supporting_docs_url: string | null;
  account_type: string | null;
  organisation_name: string | null;
  registration_number: string | null;
  status: 'pending' | 'approved' | 'rejected' | 'info_requested';
  admin_note: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  profile?: Profile;
}

export interface Report {
  id: string;
  reporter_id: string | null;
  campaign_id: string;
  reason: string;
  details: string;
  status: 'pending' | 'reviewed' | 'resolved';
  created_at: string;
  campaign?: Campaign;
}
