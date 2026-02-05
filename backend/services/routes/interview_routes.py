from flask import Blueprint, request, jsonify
from services.excel_service import init_excel, insert_row, fetch_all

interview_bp = Blueprint("interviews", __name__)

FILE = "interviews.xlsx"
HEADERS = [
    "reg_id","name","mock_no","date",
    "expert","type","technical","coding","total"
]

init_excel(FILE, HEADERS)

@interview_bp.route("/interviews", methods=["POST", "GET"])
def interviews():
    if request.method == "POST":
        d = request.json
        total = int(d["technical"]) + int(d["coding"])
        insert_row(FILE, [
            d["reg_id"], d["name"], d["mock_no"],
            d["date"], d["expert"], d["type"],
            d["technical"], d["coding"], total
        ])
        return jsonify({"success": True, "message": "Interview Saved"})
    return jsonify(fetch_all(FILE))
