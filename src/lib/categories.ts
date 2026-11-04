import {
  HeartPulse,
  GraduationCap,
  Flower2,
  Siren,
  Users,
  Baby,
  Church,
  PawPrint,
  Leaf,
  Briefcase,
  Sparkles,
  MoreHorizontal,
  type LucideIcon,
} from 'lucide-react';

export interface CategoryMeta {
  slug: string;
  name: string;
  icon: LucideIcon;
  description: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { slug: 'medical-healthcare', name: 'Medical & Healthcare', icon: HeartPulse, description: 'Help cover medical bills, surgeries, and treatments.' },
  { slug: 'education-school-fees', name: 'Education & School Fees', icon: GraduationCap, description: 'Support students and schools with fees and supplies.' },
  { slug: 'funeral-bereavement', name: 'Funeral & Bereavement', icon: Flower2, description: 'Help families lay their loved ones to rest.' },
  { slug: 'emergency-disaster-relief', name: 'Emergency & Disaster Relief', icon: Siren, description: 'Rapid response for families affected by disasters.' },
  { slug: 'community-development', name: 'Community Development', icon: Users, description: 'Build stronger communities through collective action.' },
  { slug: 'children-family-support', name: 'Children & Family Support', icon: Baby, description: 'Support vulnerable children and families in need.' },
  { slug: 'religious-church-projects', name: 'Religious & Church Projects', icon: Church, description: 'Fund places of worship and faith-based initiatives.' },
  { slug: 'animal-welfare', name: 'Animal Welfare', icon: PawPrint, description: 'Care for animals and support rescue efforts.' },
  { slug: 'environmental-conservation', name: 'Environmental Conservation', icon: Leaf, description: 'Protect and restore the natural world.' },
  { slug: 'business-entrepreneurship', name: 'Business & Entrepreneurship', icon: Briefcase, description: 'Back small businesses and local entrepreneurs.' },
  { slug: 'personal-causes', name: 'Personal Causes', icon: Sparkles, description: 'Support individuals through personal hardships.' },
  { slug: 'other', name: 'Other', icon: MoreHorizontal, description: 'Causes that do not fit elsewhere.' },
];

export function categoryBySlug(slug: string): CategoryMeta | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function categoryIcon(slug: string): LucideIcon {
  return categoryBySlug(slug)?.icon ?? MoreHorizontal;
}
