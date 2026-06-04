export type DamageType = 'pothole' | 'crack' | 'rutting' | 'alligator_crack' | 'shoving' | 'other';
export type ComplaintStatus = 'pending' | 'verified' | 'assigned' | 'in_progress' | 'repaired' | 'rejected';

export interface BoundingBox {
  x: number; // percentage from left, 0..100
  y: number; // percentage from top, 0..100
  w: number; // width percentage, 0..100
  h: number; // height percentage, 0..100
  label: string;
}

export interface AIAnalysis {
  damageType: DamageType;
  severity: number; // 1 to 10
  priority: 'low' | 'medium' | 'high';
  confidence: number; // 0 to 1
  details: string;
  detectedCount: number;
  boundingBoxes: BoundingBox[];
}

export interface Comment {
  id: string;
  userName: string;
  role: 'citizen' | 'official' | 'contractor';
  text: string;
  createdAt: string;
}

export interface ProgressPhoto {
  id: string;
  url: string;
  stage: 'initial' | 'verified' | 'in_progress' | 'repaired';
  label: string;
  description: string;
  createdAt: string;
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  damageType: DamageType;
  imageUrl: string; // Base64 or mock URL
  repairedImageUrl?: string; // Optional after repair image
  repairNotes?: string;
  reporterName: string;
  reporterEmail: string;
  location: {
    lat: number;
    lng: number;
    address: string;
    city: string;
  };
  severity: number; // 1 to 10
  priority: 'low' | 'medium' | 'high';
  status: ComplaintStatus;
  upvotes: number;
  createdAt: string;
  verifiedAt?: string;
  assignedAt?: string;
  repairedAt?: string;
  contractorId?: string;
  contractorName?: string;
  aiAnalysis?: AIAnalysis;
  comments: Comment[];
  progressPhotos?: ProgressPhoto[];
}

export interface Contractor {
  id: string;
  name: string;
  company: string;
  phone: string;
  rating: number;
  completedCount: number;
  activeCount: number;
  specialization: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  createdAt: string;
  audioUrl?: string; // If audio response is generated
}
