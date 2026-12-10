export type Platform = 'Instagram' | 'TikTok' | 'YouTube';

export type Category =
  | 'Fashion' | 'Beauty' | 'Fitness' | 'Technology' | 'Travel'
  | 'Lifestyle' | 'Food' | 'Gaming' | 'Finance';

export type ExperienceCategory = 'Beginner' | 'Emerging' | 'Experienced' | 'Professional' | 'Expert';

export type ComplianceClass = 'Excellent' | 'Reliable' | 'Moderate risk' | 'High risk' | 'Not yet rated';

export interface Influencer {
  id: string;
  name: string;
  username: string;
  biography: string;
  category: Category;
  platform: Platform;
  followers: number;
  engagementRate: number; // percent, e.g. 4.8
  location: string;
  createdAt: string;
  /** Set for creators who joined through "Apply as influencer". */
  application?: {
    status: 'verified' | 'self-reported';
    checkedAt: string;
    /** Real public channel data captured at application time (YouTube only). */
    youtube?: { channelId: string; title: string; subscribers: number | null; videos: number | null; views: number | null };
  };
}

export interface Brand {
  id: string;
  name: string;
  industry: string;
  createdAt: string;
}

export interface Collaboration {
  id: string;
  influencerId: string;
  brandId: string;
  campaignName: string;
  platform: Platform;
  totalSponsoredVideos: number;
  correctlyDisclosedVideos: number;
  collaborationDate: string; // YYYY-MM-DD
  createdAt: string;
}

export interface Ratings {
  brandGuidelines: number;
  contentQuality: number;
  communication: number;
  timeliness: number;
  satisfaction: number;
}

export interface Review {
  id: string;
  collaborationId: string;
  ratings: Ratings;
  writtenFeedback: string;
  evidenceUrl?: string;
  /** Prototype only: verification of the reviewing company is simulated. */
  verification: 'simulated' | 'demo-seed';
  createdAt: string;
}

export interface DataSet {
  influencers: Influencer[];
  brands: Brand[];
  collaborations: Collaboration[];
  reviews: Review[];
}

export interface PerformanceScores {
  brandGuidelines: number | null;
  contentQuality: number | null;
  communication: number | null;
  timeliness: number | null;
  satisfaction: number | null;
  overall: number | null;
}

export interface InfluencerStats {
  reviewedVideos: number;
  disclosedVideos: number;
  undisclosedVideos: number;
  compliance: number | null; // null = not yet rated
  complianceClass: ComplianceClass;
  experience: ExperienceCategory;
  collaborationCount: number;
  reviewCount: number;
  performance: PerformanceScores;
}

export interface ReviewInput {
  companyName: string;
  influencerId: string;
  campaignName: string;
  platform: Platform;
  collaborationDate: string;
  totalSponsoredVideos: number;
  correctlyDisclosedVideos: number;
  ratings: Ratings;
  writtenFeedback: string;
  evidenceUrl?: string;
}

export interface NewInfluencerInput {
  name: string;
  username: string;
  biography: string;
  category: Category;
  platform: Platform;
  followers: number;
  engagementRate: number;
  location: string;
  application: NonNullable<Influencer['application']>;
}
