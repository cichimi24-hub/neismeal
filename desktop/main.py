import os
import sys
import threading
import requests
from datetime import datetime

from PyQt5.QtCore import pyqtSignal, QObject, QDate
from PyQt5.QtWidgets import (
    QApplication, QWidget, QVBoxLayout, QHBoxLayout, QLabel,
    QComboBox, QLineEdit, QPushButton, QDateEdit, QTextEdit, QMessageBox
)


EDUCATION_OFFICES = [
    ('B10', '서울특별시교육청'),
    ('E10', '인천광역시교육청'),
    ('C10', '부산광역시교육청'),
    ('D10', '대구광역시교육청'),
    ('F10', '광주광역시교육청'),
    ('G10', '대전광역시교육청'),
    ('H10', '울산광역시교육청'),
    ('I10', '세종특별자치시교육청'),
    ('J10', '경기도교육청'),
    ('K10', '강원도교육청'),
    ('L10', '충청북도교육청'),
    ('M10', '충청남도교육청'),
    ('N10', '전라북도교육청'),
    ('O10', '전라남도교육청'),
    ('P10', '경상북도교육청'),
    ('Q10', '경상남도교육청'),
    ('R10', '제주특별자치도교육청'),
]

NEIS_API_KEY = os.environ.get('NEIS_API_KEY', '3aeace82f952472ab2151a44cf0e736b')
NEIS_BASE_URL = 'https://open.neis.go.kr/hub'


class Worker(QObject):
    finished = pyqtSignal(list)
    error = pyqtSignal(str)

    def __init__(self, office_code: str, school_name: str, start_date: str, end_date: str):
        super().__init__()
        self.office_code = office_code
        self.school_name = school_name
        self.start_date = start_date
        self.end_date = end_date

    def run(self):
        try:
            school = self.fetch_school_info(self.office_code, self.school_name)
            if not school:
                self.error.emit('학교를 찾을 수 없습니다. 교육청과 학교명을 확인하세요.')
                return

            meals = self.fetch_meal_info(school['ATPT_OFCDC_SC_CODE'], school['SD_SCHUL_CODE'], self.start_date, self.end_date)
            if not meals:
                self.error.emit('해당 기간에 조회된 급식 정보가 없습니다.')
                return

            self.finished.emit(meals)
        except Exception as e:
            self.error.emit(str(e))

    def fetch_school_info(self, office_code: str, school_name: str):
        url = f"{NEIS_BASE_URL}/schoolInfo"
        params = {
            'KEY': NEIS_API_KEY,
            'Type': 'json',
            'ATPT_OFCDC_SC_CODE': office_code,
            'SCHUL_NM': school_name,
        }
        r = requests.get(url, params=params, timeout=10)
        r.raise_for_status()
        data = r.json()
        if 'schoolInfo' in data:
            try:
                info = data['schoolInfo'][1]['row'][0]
                return info
            except Exception:
                return None
        return None

    def fetch_meal_info(self, office_code: str, school_code: str, start_date: str, end_date: str):
        url = f"{NEIS_BASE_URL}/mealServiceDietInfo"
        params = {
            'KEY': NEIS_API_KEY,
            'Type': 'json',
            'ATPT_OFCDC_SC_CODE': office_code,
            'SD_SCHUL_CODE': school_code,
            'MLSV_FROM_YMD': start_date.replace('-', ''),
            'MLSV_TO_YMD': end_date.replace('-', ''),
        }
        r = requests.get(url, params=params, timeout=10)
        r.raise_for_status()
        data = r.json()
        if 'mealServiceDietInfo' in data:
            try:
                rows = data['mealServiceDietInfo'][1]['row']
                return rows
            except Exception:
                return []
        return []


class MealApp(QWidget):
    def __init__(self):
        super().__init__()
        self.setWindowTitle('학교 급식 조회 (NEIS)')
        self.resize(720, 520)

        layout = QVBoxLayout()

        # Controls
        controls = QHBoxLayout()

        self.office_combo = QComboBox()
        self.office_combo.addItem('교육청을 선택하세요', '')
        for code, name in EDUCATION_OFFICES:
            self.office_combo.addItem(name, code)

        self.school_input = QLineEdit()
        self.school_input.setPlaceholderText('학교명 입력 (예: 양정중학교)')

        self.start_date = QDateEdit()
        self.start_date.setCalendarPopup(True)
        self.start_date.setDate(QDate.currentDate())

        self.end_date = QDateEdit()
        self.end_date.setCalendarPopup(True)
        self.end_date.setDate(QDate.currentDate())

        self.search_btn = QPushButton('조회')
        self.search_btn.clicked.connect(self.on_search)

        controls.addWidget(self.office_combo)
        controls.addWidget(self.school_input)
        controls.addWidget(self.start_date)
        controls.addWidget(self.end_date)
        controls.addWidget(self.search_btn)

        layout.addLayout(controls)

        # Results
        self.results = QTextEdit()
        self.results.setReadOnly(True)
        layout.addWidget(self.results)

        self.setLayout(layout)

    def on_search(self):
        office_code = self.office_combo.currentData()
        if not office_code:
            QMessageBox.warning(self, '입력 오류', '교육청을 선택해주세요.')
            return

        school_name = self.school_input.text().strip()
        if not school_name:
            QMessageBox.warning(self, '입력 오류', '학교명을 입력해주세요.')
            return

        start = self.start_date.date().toString('yyyy-MM-dd')
        end = self.end_date.date().toString('yyyy-MM-dd')

        self.results.setPlainText('조회 중... 잠시만 기다려주세요.')
        self.search_btn.setEnabled(False)

        self.worker = Worker(office_code, school_name, start, end)
        self.worker.finished.connect(self.on_finished)
        self.worker.error.connect(self.on_error)

        thread = threading.Thread(target=self.worker.run, daemon=True)
        thread.start()

    def on_finished(self, meals):
        self.search_btn.setEnabled(True)
        out_lines = []
        for item in meals:
            date = item.get('MLSV_YMD')
            if date and len(date) == 8:
                date = datetime.strptime(date, '%Y%m%d').strftime('%Y-%m-%d')
            meal_type = item.get('MMEAL_SC_NM', '')
            dishes = item.get('DDISH_NM', '').replace('<br/>', '\n')
            kcal = item.get('CAL_INFO', '')
            out_lines.append(f"{date} [{meal_type}]\n{dishes}\n칼로리: {kcal}\n{'-'*48}")

        self.results.setPlainText('\n'.join(out_lines))

    def on_error(self, message):
        self.search_btn.setEnabled(True)
        QMessageBox.critical(self, '오류', message)
        self.results.setPlainText('')


def main():
    app = QApplication(sys.argv)
    win = MealApp()
    win.show()
    sys.exit(app.exec_())


if __name__ == '__main__':
    main()
