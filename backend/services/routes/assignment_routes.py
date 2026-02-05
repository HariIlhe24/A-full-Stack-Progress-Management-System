from flask import Blueprint, request, jsonify
from services.excel_service import init_excel, insert_row, fetch_all

assignment_bp = Blueprint("assignments", __name__)

FILE = "assignments.xlsx"
HEADERS = ["reg_id", "name", "assignment_no", "completed"]

init_excel(FILE, HEADERS)

@assignment_bp.route("/assignments", methods=["POST", "GET"])
def assignments():
    if request.method == "POST":
        d = request.json
        insert_row(FILE, [
            d["reg_id"], d["name"],
            d["assignment_no"], d["completed"]
        ])
        return jsonify({"success": True, "message": "Assignment Saved"})
    return jsonify(fetch_all(FILE))
