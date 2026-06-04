import { Complaint, Contractor } from './types';

export const initialContractors: Contractor[] = [
  {
    id: 'c1',
    name: 'Rajesh Kumar',
    company: 'Apex Infra & Paving Co.',
    phone: '+1 (555) 019-2834',
    rating: 4.8,
    completedCount: 34,
    activeCount: 1,
    specialization: 'Asphalt Repair & Potholes'
  },
  {
    id: 'c2',
    name: 'Sarah Jenkins',
    company: 'Bay Area Roadworks',
    phone: '+1 (555) 012-9843',
    rating: 4.6,
    completedCount: 22,
    activeCount: 2,
    specialization: 'Structural Cracks & Concrete'
  },
  {
    id: 'c3',
    name: 'Carlos Mendez',
    company: 'Civic Paving Contractors',
    phone: '+1 (555) 014-7712',
    rating: 4.9,
    completedCount: 51,
    activeCount: 0,
    specialization: 'Highways & Resurfacing'
  }
];

export const initialComplaints: Complaint[] = [
  {
    id: 'rep-001',
    title: 'Severe Deep Pothole near Shivaji Chowk',
    description: 'A very deep pothole has opened up on Station Road in Lane 2. It is about 0.8 meters wide and has already caused two minor scooter skid accidents. Needs immediate continuous hot-mix asphalt patching before monsoon heavy spells.',
    damageType: 'pothole',
    imageUrl: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=600',
    reporterName: 'Aniket Deshmukh',
    reporterEmail: 'aniket@example.co.in',
    location: {
      lat: 19.2655,
      lng: 76.7725,
      address: 'Station Road, near Shivaji Chowk crossing',
      city: 'Parbhani'
    },
    severity: 9,
    priority: 'high',
    status: 'pending',
    upvotes: 42,
    createdAt: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(), // 4 days ago
    aiAnalysis: {
      damageType: 'pothole',
      severity: 9,
      priority: 'high',
      confidence: 0.94,
      detectedCount: 1,
      details: 'Critical pothole identified in high-velocity driving sector. High hazard exposure. Recommending priority dispatch within 24 hours.',
      boundingBoxes: [
        { x: 25, y: 35, w: 50, h: 40, label: 'Pothole (94%)' }
      ]
    },
    comments: [
      {
        id: 'comm-1',
        userName: 'Officer Marcus',
        role: 'official',
        text: 'Noting citizens feedback. We are dispatching a surveyor before confirming contractor budget.',
        createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString()
      },
      {
        id: 'comm-2',
        userName: 'Aisha Vance',
        role: 'citizen',
        text: 'Blew out my rear tire here last night! Please fix this soon, it is incredibly dangerous.',
        createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
      }
    ]
  },
  {
    id: 'rep-002',
    title: 'Alligator Cracks on Kalyan Road shoulder',
    description: 'Extensive alligator cracking on Kalyan Road near Krishi Vidyapeeth. Heavy rain runoff seems to be pooling here, degrading the asphalt sub-grade and accelerating stone loss. Will turn into critical blowouts soon.',
    damageType: 'alligator_crack',
    imageUrl: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=600',
    reporterName: 'Shruti Kulkarni',
    reporterEmail: 'shruti@example.co.in',
    location: {
      lat: 19.2730,
      lng: 76.7790,
      address: 'Kalyan Road, near Krishi Vidyapeeth main gate',
      city: 'Parbhani'
    },
    severity: 6,
    priority: 'medium',
    status: 'verified',
    upvotes: 18,
    createdAt: new Date(Date.now() - 6 * 24 * 3600 * 1000).toISOString(),
    verifiedAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
    aiAnalysis: {
      damageType: 'alligator_crack',
      severity: 6,
      priority: 'medium',
      confidence: 0.82,
      detectedCount: 3,
      details: 'Fatigue cracking array detected. Sub-base moisture failure indicated. Medium-term repair schedule advised to prevent pothole formation.',
      boundingBoxes: [
        { x: 10, y: 20, w: 30, h: 45, label: 'Fatigue Crack (85%)' },
        { x: 45, y: 15, w: 40, h: 50, label: 'Alligator Crack (79%)' }
      ]
    },
    comments: []
  },
  {
    id: 'rep-003',
    title: 'Transverse Joint Splitting on Basmat Road',
    description: 'Long structural splits running perpendicular to traffic flow across Basmat Road. They are wide enough to catch motorcycle wheels and cause dangerous slips. Needs urgent cold pouring seal.',
    damageType: 'crack',
    imageUrl: 'https://images.unsplash.com/photo-1533240332313-0db49b439ad3?auto=format&fit=crop&q=80&w=600',
    reporterName: 'David Lee',
    reporterEmail: 'david@example.com',
    location: {
      lat: 19.2550,
      lng: 76.7610,
      address: 'Basmat Road, near Zilla Parishad circle',
      city: 'Parbhani'
    },
    severity: 5,
    priority: 'medium',
    status: 'assigned',
    upvotes: 11,
    createdAt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
    verifiedAt: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString(),
    assignedAt: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString(),
    contractorId: 'c2',
    contractorName: 'Sarah Jenkins',
    aiAnalysis: {
      damageType: 'crack',
      severity: 5,
      priority: 'medium',
      confidence: 0.88,
      detectedCount: 1,
      details: 'Transverse thermal fracture. Crack spacing suggests joint contraction stress. Safe to seal via bitumen filling.',
      boundingBoxes: [
        { x: 5, y: 40, w: 90, h: 15, label: 'Longitudinal Crack (88%)' }
      ]
    },
    comments: [
      {
        id: 'comm-3',
        userName: 'Sarah Jenkins (Contractor)',
        role: 'contractor',
        text: 'Material is being prepped. We are aiming to execute the seal joint on Friday evening to minimize traffic interruption.',
        createdAt: new Date(Date.now() - 6 * 24 * 3600 * 1000).toISOString()
      }
    ],
    progressPhotos: [
      {
        id: 'photo-3-1',
        url: 'https://images.unsplash.com/photo-1533240332313-0db49b439ad3?auto=format&fit=crop&q=80&w=600',
        stage: 'initial',
        label: 'Initial Report',
        description: 'Transverse joint split perpendicular to traffic flow reported by passenger.',
        createdAt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString()
      },
      {
        id: 'photo-3-2',
        url: 'https://images.unsplash.com/photo-1533240332313-0db49b439ad3?auto=format&fit=crop&q=80&w=600',
        stage: 'verified',
        label: 'Official Verification',
        description: 'Inspectors review confirms fatigue fracture. Asphalt contractor Sarah Jenkins dispatched.',
        createdAt: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString()
      }
    ]
  },
  {
    id: 'rep-004',
    title: 'Severe Rutting near Jintur Road Transit Stop',
    description: 'The roadbed is severely rutted and depressed due to heavy truck and state transport bus deceleration on Jintur Road. Two-wheelers lose equilibrium inside these ruts when transitioning lanes.',
    damageType: 'rutting',
    imageUrl: 'https://images.unsplash.com/photo-1598214813590-c971159bcaa1?auto=format&fit=crop&q=80&w=600',
    reporterName: 'Aisha Vance',
    reporterEmail: 'aisha@example.com',
    location: {
      lat: 19.2790,
      lng: 76.7860,
      address: 'Jintur Road, near Railway Overbridge',
      city: 'Parbhani'
    },
    severity: 8,
    priority: 'high',
    status: 'in_progress',
    upvotes: 29,
    createdAt: new Date(Date.now() - 12 * 24 * 3600 * 1000).toISOString(),
    verifiedAt: new Date(Date.now() - 11 * 24 * 3600 * 1000).toISOString(),
    assignedAt: new Date(Date.now() - 9 * 24 * 3600 * 1000).toISOString(),
    contractorId: 'c1',
    contractorName: 'Rajesh Kumar',
    aiAnalysis: {
      damageType: 'rutting',
      severity: 8,
      priority: 'high',
      confidence: 0.91,
      detectedCount: 2,
      details: 'Severe structural wheel track rutting observed in high-stress bus dwelling zones. Deep subgrade consolidation detected.',
      boundingBoxes: [
        { x: 15, y: 30, w: 30, h: 50, label: 'Rutting Path A (91%)' },
        { x: 55, y: 30, w: 30, h: 50, label: 'Rutting Path B (89%)' }
      ]
    },
    comments: [
      {
        id: 'comm-4',
        userName: 'Officer Shaw',
        role: 'official',
        text: 'Verified on-site. Approved full excavation and structural pavement replacement.',
        createdAt: new Date(Date.now() - 11 * 24 * 3600 * 1000).toISOString()
      },
      {
        id: 'comm-5',
        userName: 'Rajesh Kumar (Contractor)',
        role: 'contractor',
        text: 'Excavation started. We have closed Lane 1 and are laying down a high-modulus structural asphalt layer.',
        createdAt: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString()
      }
    ],
    progressPhotos: [
      {
        id: 'photo-4-1',
        url: 'https://images.unsplash.com/photo-1598214813590-c971159bcaa1?auto=format&fit=crop&q=80&w=600',
        stage: 'initial',
        label: 'Initial Rutting Report',
        description: 'Tire track settlement grooves registered inside standard bus lane.',
        createdAt: new Date(Date.now() - 12 * 24 * 3600 * 1000).toISOString()
      },
      {
        id: 'photo-4-2',
        url: 'https://images.unsplash.com/photo-1598214813590-c971159bcaa1?auto=format&fit=crop&q=80&w=600',
        stage: 'verified',
        label: 'Laser Survey & Audit',
        description: 'Level depth measurement shows 4.5" indentation. Direct structural sub-base remediation ordered.',
        createdAt: new Date(Date.now() - 11 * 24 * 3600 * 1000).toISOString()
      },
      {
        id: 'photo-4-3',
        url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=600',
        stage: 'in_progress',
        label: 'Asphalt Milling Work',
        description: 'Cold surface asphalt layer milled of ruts. Structural reinforcement being rolled out by Rajesh Kumar.',
        createdAt: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString()
      }
    ]
  },
  {
    id: 'rep-005',
    title: 'Repaired Pothole on Subhash Road',
    description: 'A persistent pothole was causing traffic jams near the Gandhi Park market margin. Gladly reported and successfully repaired last week by public crew.',
    damageType: 'pothole',
    imageUrl: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=600',
    repairedImageUrl: 'https://images.unsplash.com/photo-1473163928189-364b2c4e1135?auto=format&fit=crop&q=80&w=600', // repaved asphalt look
    repairNotes: 'Pothole excavated to solid base, loose gravel removed, primed with tack coat, filled with continuous hot asphalt mix, and compacted using a heavy roll press.',
    reporterName: 'Carlos Santon',
    reporterEmail: 'carlos.s@example.com',
    location: {
      lat: 19.2480,
      lng: 76.7680,
      address: 'Subhash Road, near Gandhi Park crossroad',
      city: 'Parbhani'
    },
    severity: 7,
    priority: 'high',
    status: 'repaired',
    upvotes: 35,
    createdAt: new Date(Date.now() - 20 * 24 * 3600 * 1000).toISOString(),
    verifiedAt: new Date(Date.now() - 19 * 24 * 3600 * 1000).toISOString(),
    assignedAt: new Date(Date.now() - 17 * 24 * 3600 * 1000).toISOString(),
    repairedAt: new Date(Date.now() - 14 * 24 * 3600 * 1000).toISOString(),
    contractorId: 'c3',
    contractorName: 'Carlos Mendez',
    aiAnalysis: {
      damageType: 'pothole',
      severity: 7,
      priority: 'high',
      confidence: 0.89,
      detectedCount: 1,
      details: 'Identified classic edge breakdown pothole inside cycle routing corridor.',
      boundingBoxes: [
        { x: 30, y: 40, w: 40, h: 35, label: 'Pothole (89%)' }
      ]
    },
    comments: [
      {
        id: 'comm-6',
        userName: 'Carlos Santon',
        role: 'citizen',
        text: 'Awesome job! Passed by today and verified that it is perfectly level. Safe for cyclists again!',
        createdAt: new Date(Date.now() - 13 * 24 * 3600 * 1000).toISOString()
      }
    ],
    progressPhotos: [
      {
        id: 'photo-5-1',
        url: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=600',
        stage: 'initial',
        label: 'Initial Pothole Report',
        description: 'Reported deep edge pothole with high blowout threat near cycle margin.',
        createdAt: new Date(Date.now() - 20 * 24 * 3600 * 1000).toISOString()
      },
      {
        id: 'photo-5-2',
        url: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=600',
        stage: 'verified',
        label: 'Inspectors Assessment',
        description: 'Official verified. Relayed work order contract to Carlos Mendez.',
        createdAt: new Date(Date.now() - 19 * 24 * 3600 * 1000).toISOString()
      },
      {
        id: 'photo-5-3',
        url: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=600',
        stage: 'in_progress',
        label: 'Milling & Cleaning Pavement',
        description: 'Prepped pothole margins to level edges and swept away rubble. Asphalt tack coat applied.',
        createdAt: new Date(Date.now() - 17 * 24 * 3600 * 1000).toISOString()
      },
      {
        id: 'photo-5-4',
        url: 'https://images.unsplash.com/photo-1473163928189-364b2c4e1135?auto=format&fit=crop&q=80&w=600',
        stage: 'repaired',
        label: 'Asphalt Compaction Over',
        description: 'Finished repaving with hot dense bituminous overlays. Safe for vehicle traffic reopened.',
        createdAt: new Date(Date.now() - 14 * 24 * 3600 * 1000).toISOString()
      }
    ]
  }
];
