# Daylog

할 일과 프로젝트를 한곳에서 관리하는 macOS 앱이에요. 무료로 쓸 수 있어요.

**[Mac용 다운로드](https://github.com/Central-Control-Center/daylog-release/releases/latest)** · [홈페이지](https://daylog.project-hh.com/) · [버그·의견 보내기](https://github.com/Central-Control-Center/daylog-release/issues/new)

[![Daylog의 오늘 할 일 화면](assets/og.png)](https://daylog.project-hh.com/)

## 할 수 있는 일

- **오늘 할 일**: "오늘 시작"을 누른 날만 일지가 생기고, 못 끝낸 일은 다음 근무일로 이어져요.
- **접수함**: 들어온 요청을 모아 두고 받기, 합치기, 거절 중에서 골라요.
- **프로젝트**: 일을 영역·프로젝트·기능으로 나누고 진행률을 한 화면에서 봐요.
- **GitHub 연결**: 할 일에 PR과 커밋을 붙이고 리뷰와 CI 상태를 봐요.
- **빠른 입력**: 어디서든 <kbd>⌃</kbd><kbd>⌥</kbd><kbd>Space</kbd>로 할 일을 적어요.
- **AI 도우미(선택)**: 내 API 키를 넣고 필요한 기능만 켜요.
- **동기화(선택)**: 로그인하면 여러 맥에서 같은 데이터를 봐요.

## 설치

macOS 27 이상이 필요해요.

1. [최신 릴리스](https://github.com/Central-Control-Center/daylog-release/releases/latest)에서 `.dmg` 파일을 내려받아 열어요.
2. Daylog를 응용 프로그램(Applications) 폴더로 옮겨요.
3. 처음 열 때 "인터넷에서 다운로드한 앱"이라는 확인 창이 뜨면 열기를 눌러요. Apple 공증을 받은 파일이에요.

## 데이터 저장

데이터는 기본으로 내 맥에만 저장돼요. 동기화를 켜면 기기끼리 맞추기 위해 동기화 서버에도 저장돼요.

## 버그·의견

[이슈](https://github.com/Central-Control-Center/daylog-release/issues/new)로 알려 주세요. 버그라면 macOS 버전, Daylog 버전, 문제가 생긴 순서를 함께 적어 주세요.

## 이 레포에 대해

앱 설치 파일(Releases)과 홈페이지 파일을 두는 공개 레포예요. 앱 소스 코드는 들어 있지 않아요.

- `main` 브랜치에 합치면 GitHub Pages로 [daylog.project-hh.com](https://daylog.project-hh.com/)에 바로 반영돼요.
- 홈페이지 파일은 소스 레포의 `landing/publish.sh`로 만들어 복사해요. 여기서 직접 고치면 다음 배포 때 덮어써져요.
- `CNAME`은 홈페이지 도메인 설정이라 지우면 안 돼요. `CNAME`과 `README.md`는 이 레포에서 관리해요.
