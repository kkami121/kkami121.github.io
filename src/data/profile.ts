// 언어와 무관한 기본 정보. 여기만 고치면 전체 사이트에 반영됩니다.
// ⚠️ 전화번호·생년월일·주소 등은 공개 사이트에 넣지 않습니다.

export const profile = {
  email: 'coderstudio404@gmail.com',
  github: 'https://github.com/kkami121',
  githubLabel: 'github.com/kkami121',
  blog: 'https://kkami121.tistory.com',
  blogLabel: 'kkami121.tistory.com',
  /**
   * 이력서 PDF 경로. 비워 두면 Hero·Contact 의 이력서 버튼이 숨겨집니다.
   * ⚠️ 공개 사이트에 올리므로 연락처·생년월일·주소·사진을 뺀 공개용 PDF만 넣을 것.
   *    (예: public/resume.pdf 에 넣고 '/resume.pdf')
   */
  resume: '' as string,
  site: 'https://kkami121.github.io',
};
