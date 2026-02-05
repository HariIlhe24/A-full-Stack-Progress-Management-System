from flask import Blueprint, request, jsonify
from services.excel_service import init_excel, insert_row, fetch_all

student_bp = Blueprint("students", __name__)

FILE = "students.xlsx"
HEADERS = ["reg_id", "name", "email", "contact", "batch_id"]

init_excel(FILE, HEADERS)

@student_bp.route("/students", methods=["POST", "GET"])
def students():
    if request.method == "POST":
        d = request.json
        insert_row(FILE, [
            d["reg_id"], d["name"], d["email"],
            d["contact"], d["batch_id"]
        ])
        return jsonify({"success": True, "message": "Student Added"})
    return jsonify(fetch_all(FILE))
