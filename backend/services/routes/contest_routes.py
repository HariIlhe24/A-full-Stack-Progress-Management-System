from flask import Blueprint, request, jsonify
from services.excel_service import init_excel, insert_row, fetch_all

contest_bp = Blueprint("contests", __name__)

FILE = "contests.xlsx"
HEADERS = ["reg_id","name","contest_no","date","status","score"]

init_excel(FILE, HEADERS)

@contest_bp.route("/contests", methods=["POST", "GET"])
def contests():
    if request.method == "POST":
        d = request.json
        insert_row(FILE, [
            d["reg_id"], d["name"],
            d["contest_no"], d["date"],
            d["status"], d["score"]
        ])
        return jsonify({"success": True, "message": "Contest Saved"})
    return jsonify(fetch_all(FILE))
