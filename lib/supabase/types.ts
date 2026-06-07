export type SiteRow = {
  id: string;
  owner_id: string;
  name: string;
  subdomain: string;
  template_id: string;
  content: Record<string, unknown>;
  custom_domain: string | null;
  custom_domain_verified: boolean;
  published: boolean;
  created_at: string;
  updated_at: string;
};

export type ProfileRow = {
  id: string;
  display_name: string | null;
  plan: string;
  created_at: string;
};
