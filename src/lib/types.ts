export type SchoolStatus =
  | "not_visited"
  | "new"
  | "interested"
  | "follow_up"
  | "not_interested"
  | "converted";

export interface Visit {
  id: string;
  date: string;
  person: string;
  event: string;
  lead: string;
  followUp: string;
  followUpCompleted: boolean;
  notes: string;
}

export interface School {
  id: string;
  name: string;
  town: string;
  district: string;
  type: string;
  person: string;
  phone: string;
  alt: string;
  address: string;
  status: SchoolStatus;
  visits: Visit[];
}

export interface Filters {
  district: string;
  town: string;
  types: string[];
  status: string[];
}