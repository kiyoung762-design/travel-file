/* 여행파일 서비스 워커
 * - 앱 껍데기(index.html·manifest·아이콘)는 캐시해 두고 바로 띄운다.
 * - data/videos.json 은 네트워크 우선: 새 목록을 먼저 받고, 네트워크가 없을 때만 마지막 목록을 쓴다.
 * - 유튜브 영상(iframe)·썸네일은 캐시하지 않는다. 원본은 항상 유튜브에서 직접 재생된다.
 */
const CACHE_NAME = 'travel-file-v34'; // v34: 오늘의 새 영상 10편 추가(총 178편) — oEmbed 200·임베드 페이지 재생 가능 확인(신규 10·표본 5) // v33: 오늘의 새 영상 10편 추가(총 168편) — oEmbed 200·임베드 페이지 재생 가능 확인(신규 10·표본 5) // v32: 오늘의 새 영상 10편 추가(총 158편) — oEmbed 200·임베드 페이지 재생 가능 확인(신규 10·표본 5) // v31: 쿠팡 파트너스 링크를 공식 딥링크(link.coupang.com/re/AFFSRP?pageKey={q}&lptag=AF1925764)로 원상복구 · 오늘의 새 영상 10편 추가(총 148편) — oEmbed 200·임베드 페이지 재생 가능 확인 // v29: 오늘의 새 영상 10편 추가(총 138편) — oEmbed 200·임베드 페이지 재생 가능 확인 // v28: 중앙 house_ads 자사 정예 앱 7종(서식왕·세모판·운명·루미·모찌 캣 머지·별빛 용병단·스팟ON) + 쿠팡 카드 교차 배치(영상→쿠팡→서식왕→…)·카드 프레임 정리 · v27: 오늘의 새 영상 10편 추가(총 128편) — oEmbed 200·임베드 페이지 재생 가능 확인 // v26: 오늘의 새 영상 10편 추가(총 118편) — oEmbed 200·임베드 페이지 재생 가능 확인 // v25: 오늘의 새 영상 10편 추가(총 108편) — oEmbed 200·임베드 페이지 재생 가능 확인 // v24: 오늘의 새 영상 10편 추가(총 98편) — oEmbed 200·임베드 페이지 재생 가능 확인 // v23: 오늘의 새 영상 10편 추가(총 88편) — oEmbed 200·임베드 페이지 재생 가능 확인 // v22: 상단 구글 로그인 버튼 제거 · v21: 목록 아래 쿠팡 파트너스(AF1925764) 장르별 한 줄 배너 ·  // v20: 목록 머리줄에 👀 오늘 방문자 수 추가 ·  // v19: 오늘의 새 영상 10편 추가(총 78편) — oEmbed 200·임베드 페이지 재생 가능 확인 // v18: 표지 업그레이드 — 장르 일러스트 표지·새 스플래시(탭으로 닫기) · v17: 광고 링크를 중앙 스위치(ads.json)에서 읽어 스토어 출시 시 자동 전환 · 크로스 광고 6개 앱(서식왕·급똥·오늘도 심장ON·세모판·고기없소·자재SOS) 순환 //  // v15: 오늘의 새 영상 10편 추가(총 68편) — oEmbed 200·임베드 페이지 재생 가능 확인 // v14: 오늘의 새 영상 10편 추가(총 58편) // EBS 다큐 5편 채널·제목 표기 보완 // 오늘의 새 영상 15편 추가 // v11: 새 버전이 깔려도 보는 중에는 새로고침하지 않음(앱을 벗어날 때 조용히 적용) + 새로고침 뒤 보던 영상·보던 지점 이어보기 + 유튜브가 스스로 멈추면 다시 걸기 // v10: 영상 안 시간 시크 바(유튜브 빨간 타임라인) — 하단 줄을 영상 속 위치 바로 바꿈(끌거나 눌러 그 지점으로, 0:22 / 15:03), 분할은 영상 아래 띠·전체화면은 광고 '건너뛰기' 자리를 비움 // v9: 10초 뒤로·앞으로 버튼 + 유튜브식 두 번 탭 시크·전체화면 보던 영상 유지 // v8: 급똥 광고 문구를 새 긴급 모드에 맞춤 — 카드·배너·전체화면 한 줄에 화장실·편의점·약국·카페·로또판매점 // v7: 목록에서 영상으로 들어가면 처음부터 분할(위 영상·아래 목록) + 가로 전체화면 아래 급똥·서식왕 한 줄 광고  // v6: 역대 인기(조회수 상위) 영상 13편 추가 // v5: 스킵 구멍을 재생기 기준으로(살짝 잘린 가로 영상도 화면 가장자리 기준) // v4: 유튜브 광고 '건너뛰기' 탭 복구 — 스킵 구멍을 재생기(iframe) 기준으로 계산, 표지(poster)가 탭을 먹지 않게 // v3: 광고를 급똥·서식왕 두 앱으로 정리(다른 앱 항목·복사 아이콘 제거)
const SHELL = [
  './',
  './index.html',
  './manifest.json',
  './privacy.html',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './favicon-32.png',
  './splash.webp',
  './icons/ad-geupddong.png',
  './icons/ad-seosikwang.png',
  './icons/ad-simjangon.png',
  './icons/ad-semopan.png',
  './icons/ad-gogieopso.png',
  './icons/ad-jajaesos.png',
  './pkl-rate.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL).catch(() => undefined))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // 유튜브·카카오 등 다른 사이트는 그대로 둔다 (영상은 절대 캐시하지 않음)
  if (url.origin !== self.location.origin) return;

  // 페이지 이동: 네트워크 우선(브라우저 캐시도 건너뛰어 항상 최신 HTML), 실패하면 캐시된 앱 껍데기
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request, { cache: 'no-store' })
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // 영상 목록: 네트워크 우선, 실패 시 캐시
  if (url.pathname.endsWith('/data/videos.json')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // 그 밖의 같은 사이트 자원: 캐시 우선
  event.respondWith(
    caches.match(request).then((hit) => hit || fetch(request))
  );
});
