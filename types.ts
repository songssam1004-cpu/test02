export interface Contact {
  id: string;
  name: string;
  phone: string;
  email: string;
  category: Category;
  avatarColor: string;
}

export enum Category {
  FAMILY = 'Family',
  WORK = 'Work',
  FRIEND = 'Friend',
  OTHER = 'Other'
}

export type NewContactData = Omit<Contact, 'id' | 'avatarColor'>;

export interface ParsedContactResult {
  name: string;
  phone: string;
  email: string;
  category: string;
}