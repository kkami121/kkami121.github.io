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

## 보드 모드 (`/board/`)

사이트 내용을 3D 수사 보드 위의 "종이"로 보여주는 별도 페이지입니다. three.js 는 이 페이지에서만 불러오므로 일반 사이트 속도에는 영향이 없습니다.

- **내용**: 종이에 적힌 글은 모두 `src/data/ko.ts`·`en.ts` 에서 가져옵니다. 사이트 문구를 고치면 보드도 같이 바뀝니다.
- **사진**: `public/images/profile.jpg` 를 넣으면 가운데 포스터 사진이 바뀝니다 (흑백 처리는 자동). 없으면 실루엣이 나옵니다. 정면, 단색 배경, 세로 사진 권장.
- **종이 배치·디자인**: `src/board/papers.ts` (위치 `x, y`, 크기 `w, h`, 기울기 `rot`, 압정 `pins`, 연결 실 `links`)
- **보드·조명·카메라**: `src/board/Scene.tsx` / 질감 그리기: `src/board/canvas.ts` (종이·나무 질감은 코드로 생성, 외부 에셋 없음)
- **조작**: 드래그로 이동, 휠·핀치로 확대, 종이 클릭으로 가까이 보기, Esc 로 전체 보기, "자료 목록"으로 키보드 이동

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

- 참고 1 — poulo.site: 다크 기본 톤, 상단 빛 번짐, 가운데 떠 있는 알약 내비 + 흰 알약 CTA, 왼쪽 섹션 위치 표시기, 3단 Hero, 둥근(24px) 2칸 프로젝트 카드, 3열 Lab 카드, 아이콘 스택 그리드, 본문 좌우 세로 가이드선
- 참고 2 — bratiiev.com: `/001` 번호, `YEAR ::: CATEGORY` 모노 라벨, 섹션 번호
- 색: 흑백 기반, teal 은 성과 수치·현재 위치·하이라이트에만
- 폰트: Pretendard(본문), Geist Mono(라벨·수치), Instrument Serif(번호 장식)
- 기본 테마는 다크. 사용자가 전환하면 localStorage 에 저장
- 기술 아이콘: [Simple Icons](https://simpleicons.org) (CC0). 매핑은 `src/components/ui/stackIcons.ts`, 없는 기술은 글자 모노그램
- Lab 카드에 실제 화면을 넣으려면 항목에 `media: '/images/projects/xxx.mp4'`(또는 .png) 지정
- 접근성: 스킵 링크, 네이티브 `<dialog>` 모달, 모션 최소화 설정 시 애니메이션 끔
