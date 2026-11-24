# kkami121.github.io

박귀열 개발자 포트폴리오 — https://kkami121.github.io

Vite + React + TypeScript + Tailwind CSS v4 + anime.js v4 로 만든 정적 1페이지 사이트입니다. 서버가 필요 없습니다.

## 실행

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # 타입 검사 + dist/ 생성
npm run preview   # 빌드 결과 미리보기
```

Node.js 20 이상 권장.

## 콘텐츠 수정 — 코드 대신 데이터 파일만 고치면 됩니다

| 파일 | 내용 |
|---|---|
| `src/data/profile.ts` | 이메일, GitHub, 블로그, 이력서 경로 (언어 무관) |
| `src/data/ko.ts` | 한국어 문구 전체: Hero 수치, 소개, Lessons, 역량, 대표 프로젝트, 아카이브, 기술, 경력 |
| `src/data/en.ts` | 영어 문구 (ko.ts 와 같은 구조) |
| `src/data/types.ts` | 데이터 구조 정의. 필드가 빠지면 빌드에서 타입 오류로 알려 줍니다 |

- **아카이브 항목 추가**: `archive.items` 에 객체 하나 추가. `category` 는 `work`(실무) / `business`(사업) / `outsource`(외주 샘플) / `personal`(개인) / `oss`(오픈소스), `status` 는 `done` / `wip` / `planned`(준비 중 배지).
- **데모·GitHub 링크**: 항목에 `links: [{ label: 'Demo', href: 'https://...' }]`.
- **이력서 PDF**: `public/resume.pdf` 로 넣으면 Hero·Contact 버튼이 동작합니다.
- **대표 프로젝트 화면 이미지**: `public/images/projects/` 에 넣고 해당 프로젝트에 `image: '/images/projects/itsm.png'` 를 지정하면 다이어그램 대신 이미지가 표시됩니다.
- **다이어그램 수정**: `src/components/diagrams/Diagram.tsx` (SVG, 색은 CSS 변수 사용).

> ⚠️ 공개 범위: 사내 도메인·내부 IP·DB 이름·토큰·사번·동료 이름, 전화번호·생년월일·주소는 넣지 않습니다.

## 구조

```
src/
├─ data/                 # 콘텐츠 (ko/en/profile/types)
├─ hooks/
│  ├─ usePrefs.tsx       # 언어·테마 상태 (localStorage 저장)
│  └─ motion.ts          # anime.js 스크롤 진입 애니메이션, prefers-reduced-motion 처리
├─ components/
│  ├─ layout/            # Header, Footer
│  ├─ sections/          # Hero, About, Lessons, Strengths, Featured, Archive, Stack, Timeline, Contact
│  ├─ ui/                # SectionHeader, Tag, CountUp, ProjectModal
│  └─ diagrams/          # 대표 프로젝트 아키텍처 SVG
├─ App.tsx, main.tsx
└─ index.css             # 디자인 토큰(라이트/다크), Tailwind 설정
```

## 배포

### GitHub Pages (기본 설정)

1. GitHub 저장소 **Settings → Pages → Build and deployment → Source** 를 **GitHub Actions** 로 변경
2. `master` 브랜치에 push 하면 `.github/workflows/deploy.yml` 이 빌드 후 자동 배포
3. 저장소 이름이 `kkami121.github.io` 이므로 `vite.config.ts` 의 `base: '/'` 그대로 사용

### Vercel (대안)

1. vercel.com 에서 저장소 Import
2. Framework Preset: **Vite** (Build `npm run build`, Output `dist`) — 자동 인식됨
3. 별도 설정 없이 배포

## 디자인 메모

- 참고: bratiiev.com — 번호 인덱스(`/001`), `YEAR ::: CATEGORY` 형식의 모노 라벨, 도트 그리드, 대문자 시스템 라벨 구조를 차용
- 톤: 차분한 미니멀, 포인트 컬러 teal 1개, 얇은 테두리, 4~6px 라운드
- 폰트: Pretendard(본문), Geist Mono(라벨·수치), Instrument Serif(번호 장식)
- 접근성: 스킵 링크, 네이티브 `<dialog>` 모달(포커스 가두기·Esc), 모션 최소화 설정 시 애니메이션 끔, 라이트/다크 모두 대비 AA
