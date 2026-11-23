// Hand-written mirrors of backend/models/submissions.py — keep in sync.

export type QuoteStatus = "new" | "reviewing" | "quoted" | "approved" | "closed";
export type DemoStatus = "pending" | "approved" | "declined" | "proposed";
export type MessageStatus = "new" | "read" | "resolved";
export type EmailStatus = "sent" | "not_configured" | "paused" | "failed" | "pending" | "not_applicable";

export interface Attachment {
  id: string;
  filename: string;
  size: number;
  content_type: string;
}

export interface Notifications {
  business: EmailStatus | string;
  customer: EmailStatus | string;
}

export interface Note {
  id: string;
  text: string;
  created_at: string;
  author: string | null;
}

export interface QuoteCreate {
  full_name: string;
  company: string;
  email: string;
  phone: string;
  services: string[];
  project_location: string;
  project_description: string;
  preferred_date: string | null;
  estimated_quantity: string | null;
  specifications: string | null;
  urgency: "standard" | "soon" | "urgent" | null;
  website: string | null;
}

export interface Report {
  id: string;
  filename: string;
  size: number;
  created_at: string;
  expires_at: string;
  revoked: boolean;
  email_status: string;
  download_count: number;
  send_count?: number;
  last_sent_at?: string | null;
}

export interface StatusLookupIn {
  reference: string;
  email: string;
}

export interface CustomerReport {
  id: string;
  filename: string;
  sent_at: string;
  link_active: boolean;
}

export interface StatusLookup {
  kind: "quote" | "demo";
  reference: string;
  company: string;
  status: string;
  submitted_at: string;
  updated_at: string;
  services: string[];
  preferred_date: string | null;
  preferred_time: string | null;
  confirmed_date: string | null;
  confirmed_time: string | null;
  proposed_date: string | null;
  proposed_time: string | null;
  mode: string | null;
  reports: CustomerReport[];
}

export interface ReportLinkResult {
  email_status: string;
}

export interface PublicReport {
  filename: string;
  size: number;
  expires_at: string;
  reference: string;
  company: string;
}

export interface Quote {
  id: string;
  reference: string;
  full_name: string;
  company: string;
  email: string;
  phone: string;
  services: string[];
  project_location: string;
  project_description: string;
  preferred_date: string | null;
  estimated_quantity: string | null;
  specifications: string | null;
  urgency: string | null;
  attachments: Attachment[];
  reports: Report[];
  status: QuoteStatus;
  notes: Note[];
  notifications: Notifications;
  created_at: string;
  updated_at: string;
}

export interface DemoCreate {
  full_name: string;
  company: string;
  email: string;
  phone: string;
  services: string[];
  preferred_date: string;
  preferred_time: string;
  location: string;
  mode: "onsite" | "virtual";
  comments: string | null;
  website: string | null;
}

export interface Demo {
  id: string;
  reference: string;
  full_name: string;
  company: string;
  email: string;
  phone: string;
  services: string[];
  preferred_date: string;
  preferred_time: string;
  location: string;
  mode: string;
  comments: string | null;
  attachments: Attachment[];
  status: DemoStatus;
  confirmed_date: string | null;
  confirmed_time: string | null;
  proposed_date: string | null;
  proposed_time: string | null;
  admin_message: string | null;
  last_update_email: string | null;
  notes: Note[];
  notifications: Notifications;
  created_at: string;
  updated_at: string;
}

export interface DemoAction {
  action: "approve" | "decline" | "propose";
  proposed_date?: string | null;
  proposed_time?: string | null;
  message?: string | null;
}

export interface ContactCreate {
  name: string;
  company: string | null;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  website: string | null;
}

export interface ContactMessage {
  id: string;
  reference: string;
  name: string;
  company: string | null;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: MessageStatus;
  notifications: Notifications;
  created_at: string;
  updated_at: string;
}

export interface SubmissionReceipt {
  reference: string;
  kind: "quote" | "demo" | "contact";
  business_email_status: string;
  customer_email_status: string;
}

export interface SiteConfig {
  business_name: string;
  brand: string;
  email: string;
  phone: string | null;
  website: string;
  service_area: string;
  email_configured: boolean;
  today: string;
}

export interface Overview {
  total_quotes: number;
  new_quotes: number;
  pending_demos: number;
  total_demos: number;
  new_messages: number;
  total_messages: number;
  email_configured: boolean;
  recent_quotes: Quote[];
  recent_messages: ContactMessage[];
}

export interface Me {
  user_id: string;
  email: string | null;
  role: string;
}

export interface TeamUser {
  user_id: string;
  email: string | null;
  role: string;
}

export interface TeamList {
  roles: string[];
  users: TeamUser[];
}
