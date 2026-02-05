from openpyxl import Workbook, load_workbook
import os
from config import DATA_DIR

def init_excel(file_name, headers):
    path = os.path.join(DATA_DIR, file_name)
    if not os.path.exists(path):
        wb = Workbook()
        ws = wb.active
        ws.append(headers)
        wb.save(path)

def insert_row(file_name, row):
    path = os.path.join(DATA_DIR, file_name)
    wb = load_workbook(path)
    ws = wb.active
    ws.append(row)
    wb.save(path)

def fetch_all(file_name):
    path = os.path.join(DATA_DIR, file_name)
    wb = load_workbook(path)
    ws = wb.active
    headers = [c.value for c in ws[1]]

    data = []
    for row in ws.iter_rows(min_row=2, values_only=True):
        data.append(dict(zip(headers, row)))
    return data
