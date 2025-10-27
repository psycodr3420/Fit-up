# Black Tower Fit Up Calculator

엑셀 파일 기반의 Fit Up 가능 여부 계산 웹 애플리케이션입니다.

## 프로젝트 개요

- **이름**: Black Tower Fit Up Calculator
- **목표**: Shell 1과 Shell 2의 두께를 입력하여 Fit Up 가능 여부와 POSSIBLE INNER DIFFERENCE의 Min/Max 값을 계산
- **기술 스택**: Hono + TypeScript + Cloudflare Pages + Tailwind CSS

## 주요 기능

✅ **현재 완료된 기능**:
1. ✨ Shell 1, Shell 2의 Perimeter와 Thickness 입력 폼
2. 🧮 엑셀 수식 기반 자동 계산 (API 엔드포인트)
3. ✅ Fit Up 가능 여부 판단 (YES/NO)
4. 📊 POSSIBLE INNER DIFFERENCE의 Min/Max 값 표시
5. 📈 상세 계산 결과 표시 (Outer Dia, Inner Dia, Radius 등)
6. 🎨 반응형 디자인 (모바일/태블릿/데스크톱 지원)
7. 🔄 입력값 초기화 기능

## URLs

### 개발 서버
- **샌드박스**: https://3000-if6dv6yix7lws16km8ayu-dfc00ec5.sandbox.novita.ai

### API 엔드포인트
- **POST /api/calculate**: Fit Up 계산 API

## 계산 로직

엑셀 파일 `BT_Fit Up_TR.xlsx`의 수식을 기반으로 구현되었습니다:

### 입력값
- Shell 1: Perimeter (C4), Thickness (D4)
- Shell 2: Perimeter (K4), Thickness (L4)

### 계산 과정

**Shell 1 계산**:
- OUTER DIA (E4) = C4 / π
- OUTER RADIUS (G4) = E4 / 2
- INNER DIA (F4) = G4 - D4
- CENTER DIA (H4) = E4 - D4
- CENTER RADIUS (I4) = H4 / 2

**Shell 2 계산**:
- OUTER DIA (M4) = K4 / π
- OUTER RADIUS (O4) = M4 / 2
- INNER DIA (N4) = O4 - L4
- CENTER DIA (P4) = M4 - L4
- CENTER RADIUS (Q4) = P4 / 2

**허용 오차 계산**:
- Average Thickness × 0.2 (R3) = ((D4 + L4) / 2) × 0.2
- Max Tolerance (S3) = IF(R3 > 3, 3, R3)

**정렬 불량 계산**:
- Neutral Axis Misalignment (A10) = ABS(I4 - Q4)

**중심축 이동**:
- Center Axis Move Min (A14) = -(S3 - A10)
- Center Axis Move Max (D14) = S3 - A10

**내부 표면 차이**:
- Ideal Inner Surface Difference (A17) = ABS(N4 - F4)

**Fit Up 가능 여부**:
- CAN IT BE FITTED UP? (A7) = IF(A10 <= S3, "YES", "NO")

**가능한 내부 차이**:
- **Min (A24)** = A17 + A14
- **Max (D24)** = A17 + D14

## 사용 방법

1. **Shell 1 정보 입력**:
   - Perimeter (둘레) 입력
   - Thickness (두께) 입력

2. **Shell 2 정보 입력**:
   - Perimeter (둘레) 입력
   - Thickness (두께) 입력

3. **Calculate Fit Up 버튼 클릭**

4. **결과 확인**:
   - ✅ Fit Up 가능 여부 (YES/NO)
   - 📊 POSSIBLE INNER DIFFERENCE (Min/Max)
   - 📈 상세 계산 결과

## API 사용법

```bash
# POST /api/calculate
curl -X POST http://localhost:3000/api/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "shell1Perimeter": 1350,
    "shell1Thickness": 25,
    "shell2Perimeter": 1360,
    "shell2Thickness": 24.5
  }'
```

### 응답 예시

```json
{
  "canFitUp": "YES",
  "possibleInnerDifference": {
    "min": 0.9331,
    "max": 3.25
  },
  "details": {
    "shell1": {
      "perimeter": 1350,
      "thickness": 25,
      "outerDia": 429.7184,
      "innerDia": 189.8592,
      "outerRadius": 214.8592,
      "centerDia": 404.7184,
      "centerRadius": 202.3592
    },
    "shell2": {
      "perimeter": 1360,
      "thickness": 24.5,
      "outerDia": 432.9015,
      "innerDia": 191.9508,
      "outerRadius": 216.4508,
      "centerDia": 408.4015,
      "centerRadius": 204.2008
    },
    "tolerance": {
      "averageThickness": 4.95,
      "maxTolerance": 3
    },
    "misalignment": {
      "neutralAxis": 1.8415,
      "centerAxisMoveMin": -1.1585,
      "centerAxisMoveMax": 1.1585
    },
    "innerSurfaceDifference": 2.0915,
    "whichShellCloser": "SHELL1 IS ABOVE"
  }
}
```

## 로컬 개발

### 필수 요구사항
- Node.js 18+
- npm

### 설치 및 실행

```bash
# 의존성 설치
npm install

# 빌드
npm run build

# 개발 서버 시작 (PM2 사용)
pm2 start ecosystem.config.cjs

# 로그 확인
pm2 logs webapp --nostream

# 서비스 중지
pm2 delete webapp
```

## 프로젝트 구조

```
webapp/
├── src/
│   ├── index.tsx          # Hono 애플리케이션 메인 파일
│   └── renderer.tsx       # HTML 렌더러
├── public/
│   └── static/
│       ├── app.js         # 프론트엔드 JavaScript
│       └── style.css      # 커스텀 CSS
├── ecosystem.config.cjs   # PM2 설정
├── wrangler.jsonc        # Cloudflare 설정
├── package.json          # 의존성 및 스크립트
└── README.md             # 프로젝트 문서
```

## Cloudflare Pages 배포

```bash
# 빌드
npm run build

# Cloudflare Pages에 배포
npx wrangler pages deploy dist --project-name webapp
```

## 다음 개발 단계

🔲 **미구현 기능**:
1. 입력값 유효성 검사 강화 (최소/최대값 제한)
2. 계산 히스토리 저장 기능
3. 결과 PDF 다운로드 기능
4. 다국어 지원 (영어/한국어 전환)
5. 다크 모드 지원

🎯 **권장 개선사항**:
1. 단위 변환 기능 추가 (mm ↔ inch)
2. 여러 Shell 비교 기능
3. 엑셀 파일 업로드 기능
4. 계산 결과 차트 시각화

## 배포 상태

- **플랫폼**: Cloudflare Pages (준비 완료)
- **상태**: ✅ 로컬 개발 완료, 배포 대기
- **마지막 업데이트**: 2025-10-27

## 라이선스

MIT License

---

**개발자 노트**: 이 프로젝트는 엑셀 파일의 모든 수식을 TypeScript로 정확하게 재구현했습니다. 계산 정확도는 엑셀과 동일합니다.
