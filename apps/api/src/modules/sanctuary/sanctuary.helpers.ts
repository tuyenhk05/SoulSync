import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import {
  AmbientSoundId,
  BioRhythmCompass,
  BioRhythmHourPoint,
  ChronotypeConfidence,
  ChronotypeGroup,
  MoodTag,
} from '@soulsync/shared';

export const VALID_MOOD_TAGS: MoodTag[] = [
  'chill',
  'deadline',
  'healing',
  'creative',
  'nostalgic',
  'focused',
];

export class UpdateEnergyMapDto {
  @IsOptional()
  @IsString()
  @MaxLength(20)
  auraColor?: string;

  @IsOptional()
  @IsIn(VALID_MOOD_TAGS)
  currentMood?: MoodTag;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  ambientSound?: AmbientSoundId;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  interestTags?: string[];

  @IsOptional()
  @IsBoolean()
  isRadarActive?: boolean;
}

export class UpdateChronotypeDto {
  @IsInt()
  @Min(0)
  @Max(7)
  workDaysPerWeek!: number;

  @IsInt()
  @Min(0)
  @Max(1439)
  workSleepOnsetMin!: number;

  @IsInt()
  @Min(0)
  @Max(1439)
  workSleepEndMin!: number;

  @IsInt()
  @Min(0)
  @Max(1439)
  freeSleepOnsetMin!: number;

  @IsInt()
  @Min(0)
  @Max(1439)
  freeSleepEndMin!: number;

  @IsOptional()
  @IsBoolean()
  usesAlarmOnFreeDays?: boolean;
}

export class CreateMoodEntryDto {
  @IsString()
  @MaxLength(600)
  content!: string;

  @IsIn(VALID_MOOD_TAGS)
  moodTag!: MoodTag;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  voiceUrl?: string;

  @IsOptional()
  @IsBoolean()
  isSharedToCircle?: boolean;
}

export class EphemeralReleaseDto {
  @IsString()
  @MaxLength(600)
  content!: string;

  @IsIn(VALID_MOOD_TAGS)
  moodTag!: MoodTag;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  energyLevel?: number;
}

export const EPHEMERAL_EMPATHY_BY_MOOD: Record<MoodTag, { message: string; tip: string }> = {
  deadline: {
    message:
      'Áp lực deadline vừa được thả trôi một phần. Bạn không cần giải quyết mọi thứ ngay lúc này — chỉ cần một bước nhỏ 25 phút thôi.',
    tip: 'Hít vào 4 giây → giữ 4 giây → thở ra chậm 6 giây (lặp 4 nhịp).',
  },
  healing: {
    message:
      'Thật tốt khi bạn dành khoảng lặng lắng nghe chính mình. Mọi vết xước đều cần thời gian dịu lại.',
    tip: 'Đặt tay lên ngực, cảm nhận nhịp tim chậm dần qua 3 hơi thở sâu.',
  },
  nostalgic: {
    message:
      'Nỗi hoài niệm vừa được gói lại thật nhẹ nhàng. Cảm xúc này cho thấy bạn đã từng trân trọng những điều rất thật.',
    tip: 'Nhắm mắt 30 giây, thở chậm và để ký ức trôi qua như mây.',
  },
  chill: {
    message: 'Khoảng tĩnh này là của riêng bạn. Tận hưởng sự bình yên không vội vã nhé.',
    tip: 'Thả lỏng hai vai và hít thở đều theo nhịp 4-6.',
  },
  creative: {
    message: 'Dòng suy nghĩ hỗn độn đã được xả bớt để nhường chỗ cho cảm hứng mới.',
    tip: 'Uống một ngụm nước ấm và để đầu óc trống 60 giây trước khi quay lại.',
  },
  focused: {
    message: 'Trạng thái tĩnh tâm và tập trung này rất đáng quý. Giữ nhịp đều và đừng quên nghỉ mắt.',
    tip: 'Thả lỏng ánh nhìn ra xa 20 giây để giữ sự bền bỉ cho mắt.',
  },
};

function formatHourRange(start: number, end: number): string {
  const pad = (h: number) => `${String(((h % 24) + 24) % 24).padStart(2, '0')}:00`;
  return `${pad(start)} - ${pad(end)}`;
}

/**
 * Tính La bàn Nhịp Sinh học 24 giờ dựa trên MSF_sc & Social Jetlag (µMCTQ).
 */
export function buildBioRhythmCompass(params: {
  msfSc: number;
  socialJetlag: number;
  group: ChronotypeGroup;
  confidence: ChronotypeConfidence;
}): BioRhythmCompass {
  const { msfSc, socialJetlag, group, confidence } = params;
  const deepStart = Math.round(msfSc + 6) % 24;
  const deepEnd = (deepStart + 4) % 24;
  const recStart = Math.round(msfSc + 11) % 24;
  const recEnd = (recStart + 2) % 24;

  const energyCurve24h: BioRhythmHourPoint[] = Array.from({ length: 24 }, (_, hour) => {
    const sinceMidSleep = (((hour - msfSc) % 24) + 24) % 24;
    if (sinceMidSleep < 4 || sinceMidSleep >= 20) return { hour, energy: 18, phase: 'SLEEP' };
    if (sinceMidSleep >= 6 && sinceMidSleep < 10) return { hour, energy: 92, phase: 'DEEP_WORK' };
    if (sinceMidSleep >= 11 && sinceMidSleep < 13) return { hour, energy: 52, phase: 'RECOVERY' };
    const wave = Math.round(68 + 14 * Math.sin(((sinceMidSleep - 4) / 16) * Math.PI));
    return { hour, energy: Math.max(30, Math.min(86, wave)), phase: 'FLOW' };
  });

  const socialJetlagStatus =
    socialJetlag < 1.0 ? 'BALANCED' : socialJetlag < 2.0 ? 'MILD_SHIFT' : 'HIGH_JETLAG';
  const recommendedFocusMinutes = socialJetlagStatus === 'BALANCED' ? 50 : 25;
  const guidance =
    socialJetlagStatus === 'HIGH_JETLAG'
      ? 'Lệch nhịp sinh học cuối tuần cao (≥ 2 giờ). Ưu tiên phiên tập trung ngắn 25 phút và ngủ sớm hơn 30 phút tối nay.'
      : socialJetlagStatus === 'MILD_SHIFT'
        ? 'Nhịp sinh học hơi lệch nhẹ. Tận dụng khung giờ Vàng cho việc khó và nghỉ ngắn vào khung hồi phục.'
        : 'Nhịp sinh học đang cân bằng rất tốt. Bạn có thể chạy phiên Deep Work 50 phút trong khung giờ Vàng.';

  return {
    chronotypeGroup: group,
    chronotypeConfidence: confidence,
    socialJetlagHours: Number(socialJetlag.toFixed(2)),
    socialJetlagStatus,
    deepWorkWindow: { startHour: deepStart, endHour: deepEnd, label: formatHourRange(deepStart, deepEnd) },
    recoveryWindow: { startHour: recStart, endHour: recEnd, label: formatHourRange(recStart, recEnd) },
    recommendedFocusMinutes,
    guidance,
    energyCurve24h,
  };
}
