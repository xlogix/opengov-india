
import { TenderNotice, TenderStatus, RiskSeverity } from '../types';

export const MOCK_TENDERS: TenderNotice[] = [
  {
    id: 'T-2024-NIC-10293',
    referenceNumber: 'AIIMS/BBSR/S&P/2024/01',
    title: 'Procurement of High-End Dialysis Machines for Nephrology Dept',
    description: 'Supply, installation and commissioning of 10 units of high-end dialysis machines with online HDF capability.',
    org: {
      id: 'ORG-AIIMS-BBSR',
      name: 'AIIMS Bhubaneswar',
      ministry: 'Ministry of Health and Family Welfare',
      department: 'Procurement Cell',
      location: 'Bhubaneswar, Odisha'
    },
    category: 'Medical Equipments',
    tenderType: 'Open Tender',
    estimatedValue: 45000000,
    tenderFee: 5000,
    emd: 900000,
    publishedAt: '2024-01-15T10:00:00Z',
    submissionEndAt: '2024-02-10T15:00:00Z',
    openingAt: '2024-02-11T11:00:00Z',
    status: TenderStatus.AOC_PUBLISHED,
    location: { state: 'Odisha', district: 'Khordha', pincode: '751019' },
    documents: [
      { id: 'D1', title: 'Tender Document', url: '#', type: 'PDF', checksum: 'e3b0c442', publishedAt: '2024-01-15' },
      { id: 'D2', title: 'Technical Specs', url: '#', type: 'PDF', checksum: 'a1b2c3d4', publishedAt: '2024-01-15' }
    ],
    corrigenda: [
      {
        id: 'C1',
        publishedAt: '2024-02-08T16:45:00Z',
        url: '#',
        summary: 'Deadline extension and minor technical spec revision (Pump flow rate).',
        affectsDates: true,
        affectsSpecs: true,
        affectsFinancials: false
      }
    ],
    aoc: {
      id: 'AOC-101',
      publishedAt: '2024-03-01T12:00:00Z',
      awardedValue: 52000000,
      currency: 'INR',
      supplierName: 'MediLife Solutions Pvt Ltd',
      numberOfBidders: 1,
      documentUrl: '#'
    },
    indicators: [
      {
        id: 'R1',
        ruleId: 4,
        title: 'Single bidder detected',
        description: 'Only one bidder participated in this high-value medical procurement.',
        severity: RiskSeverity.HIGH,
        supportingText: 'See AOC document section 4.1'
      },
      {
        id: 'R2',
        ruleId: 7,
        title: 'Last-minute deadline extension',
        description: 'Deadline extended just 2 days before original closing date.',
        severity: RiskSeverity.MEDIUM,
        supportingText: 'Corrigendum 1 published on Feb 8th'
      },
      {
        id: 'R3',
        ruleId: 2,
        title: 'Awarded value > ECV',
        description: 'Award value (5.2 Cr) is 15.5% higher than Estimated Contract Value (4.5 Cr).',
        severity: RiskSeverity.MEDIUM
      }
    ]
  },
  {
    id: 'T-2024-PWD-8821',
    referenceNumber: 'PWD/NH/O/2024/RW-12',
    title: 'Routine Maintenance of NH-16 (Cuttack-Bhadrak Section)',
    description: 'Patch work, bitumen overlay and shoulder maintenance for 45km stretch.',
    org: {
      id: 'ORG-PWD-ODISHA',
      name: 'Public Works Department (Odisha)',
      ministry: 'Works Department',
      location: 'Cuttack, Odisha'
    },
    category: 'Civil Works',
    tenderType: 'Limited Tender',
    estimatedValue: 12000000,
    tenderFee: 1000,
    emd: 240000,
    publishedAt: '2024-02-01T09:00:00Z',
    submissionEndAt: '2024-02-15T17:00:00Z',
    openingAt: '2024-02-16T10:00:00Z',
    status: TenderStatus.ACTIVE,
    location: { state: 'Odisha', district: 'Cuttack' },
    documents: [
      { id: 'D3', title: 'NIT Copy', url: '#', type: 'PDF', checksum: 'ff22ee11', publishedAt: '2024-02-01' }
    ],
    corrigenda: [],
    indicators: [
      {
        id: 'R4',
        ruleId: 10,
        title: 'Unusually short bidding window',
        description: 'Only 14 days allowed for submission of a complex civil works tender.',
        severity: RiskSeverity.MEDIUM
      }
    ]
  },
  {
    id: 'T-2024-EDU-5501',
    referenceNumber: 'DPI/STR/2024/TAB-500',
    title: 'Supply of 5000 Tablet PCs for Government Secondary Schools',
    description: 'Tablets with pre-loaded educational content and MDM software.',
    org: {
      id: 'ORG-DPI-KAR',
      name: 'Dept of Public Instruction (Karnataka)',
      ministry: 'Education Department',
      location: 'Bengaluru, Karnataka'
    },
    category: 'IT Equipments',
    tenderType: 'Open Tender',
    estimatedValue: 75000000,
    tenderFee: 10000,
    emd: 1500000,
    publishedAt: '2024-01-20T11:00:00Z',
    submissionEndAt: '2024-02-25T14:00:00Z',
    openingAt: '2024-02-26T15:00:00Z',
    status: TenderStatus.CONCLUDED,
    location: { state: 'Karnataka', district: 'Bengaluru Urban' },
    documents: [
      { id: 'D4', title: 'Main RFP', url: '#', type: 'PDF', checksum: 'dd99aa33', publishedAt: '2024-01-20' }
    ],
    corrigenda: [
      {
        id: 'C2',
        publishedAt: '2024-02-15T10:00:00Z',
        url: '#',
        summary: 'Revision of processor speed requirement and RAM capacity.',
        affectsDates: false,
        affectsSpecs: true,
        affectsFinancials: false
      }
    ],
    indicators: [
      {
        id: 'R5',
        ruleId: 12,
        title: 'Restrictive language detected',
        description: 'Specifications match exactly with a specific flagship tablet model.',
        severity: RiskSeverity.HIGH,
        supportingText: 'See Section 5.2 (Processor & OS requirement)'
      }
    ]
  }
];
