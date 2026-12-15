import type {
  AmbientSoundId,
  BioRhythmCompass,
  ChronotypeInput,
  EphemeralReleaseResponse,
  MoodEntry,
  MoodTag,
  UserProfile,
} from '@soulsync/shared';
import { clientFetch } from '../http';

export interface SanctuaryStateResponse {
  profile: UserProfile;
  entries: MoodEntry[];
  dynamicIdentityCard: {
    topMood: MoodTag;
    totalEntries: number;
    activeTraits: string[];
  };
}

export const clientSanctuaryService = {
  getState(): Promise<SanctuaryStateResponse> {
    return clientFetch<SanctuaryStateResponse>('/sanctuary');
  },

  updateEnergyMap(payload: {
    auraColor?: string;
    currentMood?: MoodTag;
    ambientSound?: AmbientSoundId;
    interestTags?: string[];
    isRadarActive?: boolean;
  }): Promise<{ profile: UserProfile; resonanceReady: boolean }> {
    return clientFetch('/sanctuary/energy-map', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  updateChronotype(payload: ChronotypeInput): Promise<{
    profile: UserProfile;
    chronotype: { group: string; confidence: string; socialJetlag: number };
  }> {
    return clientFetch('/sanctuary/chronotype', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  getBioRhythm(): Promise<BioRhythmCompass> {
    return clientFetch<BioRhythmCompass>('/sanctuary/bio-rhythm');
  },

  createMoodEntry(payload: {
    content: string;
    moodTag: MoodTag;
    voiceUrl?: string;
    isSharedToCircle?: boolean;
  }): Promise<MoodEntry> {
    return clientFetch<MoodEntry>('/sanctuary/entries', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  ephemeralRelease(payload: {
    content: string;
    moodTag: MoodTag;
    energyLevel?: number;
  }): Promise<EphemeralReleaseResponse> {
    return clientFetch<EphemeralReleaseResponse>('/sanctuary/ephemeral-release', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
