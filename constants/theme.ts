import { Platform } from 'react-native';

export const Colors = {
  // 배경 레이어
  background:   '#FAF7F2', // 웜 아이보리 — 앱 전체 배경
  surface:      '#FFFFFF', // 순백 — 카드 배경
  surfaceAlt:   '#EFEDE8', // 클라우드 그레이 — 서브 배경, 스켈레톤
  border:       '#E8E3DC', // 카드·구분선 테두리

  // 텍스트 (웜톤)
  text:          '#1C1915', // 헤드라인, 숫자값
  textSecondary: '#5C5750', // 지표 이름, 서브 라벨
  textMuted:     '#9B948C', // 타임스탬프, 힌트, 단위

  // 브랜드 — 미스티 민트
  accent:      '#A8D8C8', // 탭 활성, 버튼, 게이지 채움
  accentDark:  '#7BBFAD', // 버튼 프레스 / 진한 강조
  accentSoft:  '#EAF6F2', // 섹션 헤더 배경, 민트 틴트

  // 시장 컬러
  positive:    '#FF8E72', // 코랄 — 상승
  positiveBg:  '#FFF0EC', // 코랄 틴트 — 상승 카드 배경
  negative:    '#7BA7C4', // 더스티 블루 — 하락
  negativeBg:  '#EEF4F9', // 더스티 블루 틴트 — 하락 카드 배경
  neutral:     '#9B948C', // 보합

  // 기타
  warning:   '#E8A838',
  warningBg: '#FFF8EC',
} as const;

export const Font = {
  regular:       'Pretendard-Regular',
  medium:        'Pretendard-Medium',
  semiBold:      'Pretendard-SemiBold',
  bold:          'Pretendard-Bold',
  extraBold:     'Pretendard-ExtraBold',
  gmarketMedium: 'GmarketSansMedium',
  gmarketBold:   'GmarketSansBold',
} as const;

export const FontSize = {
  xs:   11, // 타임스탬프, 단위, 배지
  sm:   13, // 설명 텍스트, 캡션
  md:   15, // 본문, 지표 이름
  lg:   17, // 서브헤딩, 섹션 제목
  xl:   22, // 컴팩트 카드 숫자
  xxl:  28, // 풀너비 카드 숫자
  xxxl: 36, // 홈 히어로 숫자
  hero: 52, // 공포탐욕 점수
} as const;

export const Spacing = {
  xs:  4,
  sm:  8,
  md:  12,
  lg:  16,
  xl:  24,
  xxl: 32,
} as const;

export const Radius = {
  sm:   8,
  md:   16,
  lg:   20,
  xl:   24,
  full: 999,
} as const;

export const Shadow = {
  card: Platform.select({
    ios: {
      shadowColor: '#1C1915',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 16,
    },
    android: { elevation: 3 },
    default: {
      shadowColor: '#1C1915',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 16,
    },
  }) ?? {},

  strong: Platform.select({
    ios: {
      shadowColor: '#1C1915',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.10,
      shadowRadius: 24,
    },
    android: { elevation: 8 },
    default: {
      shadowColor: '#1C1915',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.10,
      shadowRadius: 24,
    },
  }) ?? {},
} as const;
