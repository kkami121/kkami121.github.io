// 기술 이름 → Simple Icons (CC0). 목록에 없는 기술은 글자 모노그램으로 표시합니다.
import {
  siOpenjdk, siSpringboot, siSpring, siJavascript, siPostgresql, siHibernate, siHtml5, siPython,
  siFastapi, siTypescript, siReact, siLinux, siDocker, siGit, siJenkins, siApachetomcat, siNginx,
  siJsonwebtokens, siClaude, siThreedotjs, siFigma, siSap, siOpencv, siFfmpeg, siApache,
} from 'simple-icons';

type SimpleIcon = { path: string; title: string };

export const STACK_ICONS: Record<string, SimpleIcon> = {
  Java: siOpenjdk,
  'Spring Boot': siSpringboot,
  'Spring MVC': siSpring,
  JavaScript: siJavascript,
  PostgreSQL: siPostgresql,
  JPA: siHibernate,
  'HTML/CSS': siHtml5,
  'Python (FastAPI)': siPython,
  TypeScript: siTypescript,
  React: siReact,
  Linux: siLinux,
  'Docker / Compose': siDocker,
  Git: siGit,
  Jenkins: siJenkins,
  Tomcat: siApachetomcat,
  Nginx: siNginx,
  'SSO / JWT': siJsonwebtokens,
  'Claude Agent SDK': siClaude,
  'Three.js': siThreedotjs,
  Figma: siFigma,
  'SAP 연동': siSap,
  'SAP integration': siSap,
  OpenCV: siOpencv,
  FFmpeg: siFfmpeg,
  'Apache POI': siApache,
  PDFBox: siApache,
  FastAPI: siFastapi,
};

/** 아이콘이 없을 때 쓸 2글자 모노그램 */
export const monogram = (name: string) =>
  name
    .replace(/\(.*?\)/g, '')
    .split(/[\s/.-]+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
