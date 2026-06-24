# US · KR Market Terminal

키 없는 공개 API만으로 동작하는 미국·한국 주식 실시간 대시보드 (Next.js).

## 특징

- **API 키 불필요**: Yahoo Finance 공개 chart 엔드포인트로 시세·차트, Google News RSS로 뉴스 근거 — 모두 서버 라우트에서 중계(CORS 우회).
- 미국 3대 지수 + 한국 지수(코스피·코스닥) + 미국·한국 대표 종목 + 원/달러 환율.
- 30초 자동 갱신, 마지막 갱신 시각 표시, 실패 항목은 "데이터 없음" 처리(더미 데이터 없음).
- 상단 요약 티커 바, 카드 클릭 시 가격 추이 SVG 차트.
- 마켓 인사이트, 종목 기술 신호, ±3% 급등락 종목의 뉴스 근거 + 워런 버핏식 전략(공개 원칙 기반 해석).

## 로컬 실행

```bash
npm install
npm run dev      # http://localhost:3000
```

프로덕션 빌드 확인:

```bash
npm run build
npm run start
```

## 기술 스택

- Next.js 15 (App Router, JavaScript), React 19
- 외부 차트/상태 라이브러리 없음 (의존성: next / react / react-dom)

## API 라우트 (서버리스 함수)

| 경로 | 설명 |
| --- | --- |
| `/api/quote?symbols=...` | 심볼별 현재가·등락·52주/일중 고저 |
| `/api/history?symbol=...&range=&interval=` | 가격 추이(차트용) |
| `/api/news?q=...` | 종목 관련 뉴스 헤드라인(Google News RSS) |

## 배포 (Vercel)

이 저장소를 GitHub에 올린 뒤 [vercel.com](https://vercel.com)에서 import 하면
프레임워크(Next.js)가 자동 감지되어 추가 설정 없이 배포됩니다.
환경 변수 등록은 필요 없습니다(키 없는 API만 사용).

> ⚠️ 면책: 화면의 인사이트·기술 신호·"워런 버핏식 전략"은 실데이터에 공개 투자
> 원칙을 적용한 참고용 해석이며, 투자 권유가 아닙니다.
