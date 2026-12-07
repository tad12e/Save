import {
  DestinationConfig,
  ClipItem,
  JobCard,
  ConnectionSyncLog,
  SharedBoard,
  CustomPageConfig,
  CustomCategoryConfig,
} from '../types';
import { INITIAL_DESTINATIONS } from '../data/mockData';

const DESTINATIONS_KEY = 'clipper_destinations_v1';
const CLIPS_KEY = 'clipper_clips_v1';
const JOBS_KEY = 'clipper_jobs_v1';
const LOGS_KEY = 'clipper_logs_v1';
const BOARDS_KEY = 'clipper_boards_v1';
const PAGES_KEY = 'clipper_pages_v1';
const CUSTOM_CATEGORIES_KEY = 'clipper_custom_categories_v1';
const PRIVACY_MODE_KEY = 'clipper_privacy_mode_v1';

const accountStorageKey = (key: string, accountKey: string) =>
  `${key}:${encodeURIComponent(accountKey)}`;

function readStored<T>(key: string, accountKey: string, fallback: T): T {
  try {
    const item = localStorage.getItem(accountStorageKey(key, accountKey));
    return item ? JSON.parse(item) as T : fallback;
  } catch (error) {
    console.error(`Error loading ${key}`, error);
    return fallback;
  }
}

function writeStored<T>(key: string, accountKey: string, value: T): void {
  try {
    localStorage.setItem(accountStorageKey(key, accountKey), JSON.stringify(value));
  } catch (error) {
    console.error(`Error saving ${key}`, error);
  }
}

export const getStoredPrivacyMode = (): boolean => {
  try {
    const item = localStorage.getItem(PRIVACY_MODE_KEY);
    return item !== null ? JSON.parse(item) : true;
  } catch {
    return true;
  }
};

export const saveStoredPrivacyMode = (enabled: boolean): void => {
  try {
    localStorage.setItem(PRIVACY_MODE_KEY, JSON.stringify(enabled));
  } catch (error) {
    console.error('Error saving privacy mode', error);
  }
};

export const getStoredCustomPages = (accountKey: string): CustomPageConfig[] =>
  readStored<CustomPageConfig[]>(PAGES_KEY, accountKey, []);

export const saveStoredCustomPages = (pages: CustomPageConfig[], accountKey: string): void =>
  writeStored(PAGES_KEY, accountKey, pages);

export const getStoredDestinations = (accountKey: string): DestinationConfig[] => {
  const stored = readStored<DestinationConfig[] | null>(DESTINATIONS_KEY, accountKey, null);
  if (stored) return stored;

  // These are integration choices, not pre-connected user accounts.
  return INITIAL_DESTINATIONS.map((destination) => ({
    ...destination,
    connected: false,
    isDefault: false,
    status: 'disconnected',
    lastSync: 'Never',
    itemsSyncedCount: 0,
    targetResourceName: `Connect ${destination.name}...`,
    targetResourceId: undefined,
    accountEmail: undefined,
    authKeyMasked: undefined,
    webhookSecret: undefined,
    config: {},
  }));
};

export const saveStoredDestinations = (
  destinations: DestinationConfig[],
  accountKey: string,
): void => writeStored(DESTINATIONS_KEY, accountKey, destinations);

export const getStoredClips = (accountKey: string): ClipItem[] =>
  readStored<ClipItem[]>(CLIPS_KEY, accountKey, []);

export const saveStoredClips = (clips: ClipItem[], accountKey: string): void =>
  writeStored(CLIPS_KEY, accountKey, clips);

export const getStoredJobs = (accountKey: string): JobCard[] =>
  readStored<JobCard[]>(JOBS_KEY, accountKey, []);

export const saveStoredJobs = (jobs: JobCard[], accountKey: string): void =>
  writeStored(JOBS_KEY, accountKey, jobs);

export const getStoredLogs = (accountKey: string): ConnectionSyncLog[] =>
  readStored<ConnectionSyncLog[]>(LOGS_KEY, accountKey, []);

export const saveStoredLogs = (logs: ConnectionSyncLog[], accountKey: string): void =>
  writeStored(LOGS_KEY, accountKey, logs);

export const getStoredBoards = (accountKey: string): SharedBoard[] =>
  readStored<SharedBoard[]>(BOARDS_KEY, accountKey, []);

export const saveStoredBoards = (boards: SharedBoard[], accountKey: string): void =>
  writeStored(BOARDS_KEY, accountKey, boards);

export const getStoredCustomCategories = (accountKey: string): CustomCategoryConfig[] =>
  readStored<CustomCategoryConfig[]>(CUSTOM_CATEGORIES_KEY, accountKey, []);

export const saveStoredCustomCategories = (
  categories: CustomCategoryConfig[],
  accountKey: string,
): void => writeStored(CUSTOM_CATEGORIES_KEY, accountKey, categories);
