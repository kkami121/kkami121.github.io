// 기술 이름 → 아이콘.
//  1) 원래 컬러 로고 (stackLogos.ts, Iconify 에서 추출)
//  2) 컬러 로고가 없는 것은 Simple Icons 단색 (글자색을 따름)
//  3) 둘 다 없으면 글자 모노그램
import { siAnimedotjs, siGithub, siGitlab, siNotion } from 'simple-icons';
import mybatisLogo from '../../assets/stack/mybatis.png';
import { STACK_LOGOS, type StackLogo } from './stackLogos';

export type StackIcon =
  | { kind: 'logo'; logo: StackLogo }
  | { kind: 'image'; src: string; darkBackdrop?: boolean }
  | { kind: 'mono'; path: string };

const IMAGES: Record<string, { src: string; darkBackdrop?: boolean }> = {
  // MyBatis 공식 로고의 새 (검은 새라 다크 모드에서는 밝은 바탕을 깔아 줌)
  MyBatis: { src: mybatisLogo, darkBackdrop: true },
};

const MONO: Record<string, { path: string }> = {
  'anime.js': siAnimedotjs,
  GitHub: siGithub,
  GitLab: siGitlab,
  Notion: siNotion,
};

export function getStackIcon(name: string): StackIcon | null {
  if (STACK_LOGOS[name]) return { kind: 'logo', logo: STACK_LOGOS[name] };
  if (IMAGES[name]) return { kind: 'image', ...IMAGES[name] };
  if (MONO[name]) return { kind: 'mono', path: MONO[name].path };
  // 'AWS (S3 · EC2)'처럼 괄호로 세부 항목을 붙인 이름은 괄호 앞 이름의 아이콘을 씀
  const base = name.replace(/\s*\(.*\)$/, '');
  return base !== name ? getStackIcon(base) : null;
}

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
