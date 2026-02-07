# Desktop (PyQt5) — 학교 급식 조회

간단한 PyQt5 데스크탑 앱입니다. NEIS Open API를 사용하여 교육청, 학교명, 조회기간으로 급식을 조회합니다.

사용법:

1. 가상환경 생성 및 의존성 설치

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

2. 실행

```bash
python main.py
```

3. (선택) 환경변수로 API 키 지정

기본값으로 코드에 포함된 키를 사용하지만, 안전하게 사용하려면 환경변수 `NEIS_API_KEY`를 설정할 수 있습니다.

```powershell
$env:NEIS_API_KEY = '여기에_키'
python main.py
```
