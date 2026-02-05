from flask import Flask, jsonify, request, send_file
from flask_cors import CORS
import pandas as pd
import os
import io
import json
from datetime import datetime
from werkzeug.utils import secure_filename

app = Flask(__name__)
CORS(app)

# -------- CONFIGURATION --------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
ALLOWED_EXTENSIONS = {'xlsx', 'xls', 'csv'}

# Create upload folder if it doesn't exist
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

FILES = {
    "assignments": "Assignments.xlsx",
    "contests": "Coding_Contests.xlsx",
    "interviews": "Mock_Interviews.xlsx",
    "placements": "Placement_Status.xlsx"
}

# -------- UTILITY: JSON Serialization Handler --------
def convert_to_json_serializable(obj):
    """Convert pandas/numpy types to JSON-serializable types."""
    if pd.isna(obj):
        return None
    elif isinstance(obj, (pd.Timestamp, datetime)):
        return obj.isoformat()
    elif isinstance(obj, (int, float)):
        return obj
    elif isinstance(obj, bool):
        return obj
    elif isinstance(obj, (pd.Series, pd.Index)):
        return obj.tolist()
    else:
        return str(obj)

# -------- UTILITY: Excel Read with Error Handling --------
def read_excel(file_name):
    """Read Excel file and return as list of dicts."""
    path = os.path.join(DATA_DIR, file_name)

    if not os.path.exists(path):
        return {
            "error": "File not found",
            "expected_path": path
        }

    try:
        df = pd.read_excel(path)
        # Convert all values to JSON-serializable types
        records = df.fillna("").to_dict(orient="records")
        return [
            {k: convert_to_json_serializable(v) for k, v in row.items()}
            for row in records
        ]
    except Exception as e:
        return {
            "error": f"Error reading file: {str(e)}",
            "file": file_name
        }

# -------- UTILITY: CSV Read with Error Handling --------
def read_csv(file_name):
    """Read CSV file and return as list of dicts."""
    path = os.path.join(DATA_DIR, file_name)

    if not os.path.exists(path):
        return {
            "error": "File not found",
            "expected_path": path
        }

    try:
        df = pd.read_csv(path)
        records = df.fillna("").to_dict(orient="records")
        return [
            {k: convert_to_json_serializable(v) for k, v in row.items()}
            for row in records
        ]
    except Exception as e:
        return {
            "error": f"Error reading file: {str(e)}",
            "file": file_name
        }

# -------- UTILITY: Allowed File Extension Check --------
def allowed_file(filename):
    """Check if file extension is allowed."""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# -------- PLACEMENT STATUS CALCULATION --------
def calculate_placement_status(assignments, contests, interviews, existing_placements=None):
    """
    Calculate placement status based on assignments, contests, and interviews.
    Logic:
    - Placed: Assignment completion rate > 80% AND contest pass rate > 50% AND interview avg > 70
    - In Progress: Assignment completion rate > 60% OR contest pass rate > 30% OR interview avg > 50
    - Not Placed: Default
    """
    if existing_placements is None:
        existing_placements = {}

    placements = {}

    # Get all unique student IDs
    student_ids = set()
    for a in assignments:
        if isinstance(a, dict):
            student_ids.add(a.get('regId', '') or a.get('Registration ID', '') or '')
    for c in contests:
        if isinstance(c, dict):
            student_ids.add(c.get('regId', '') or c.get('Registration ID', '') or '')
    for i in interviews:
        if isinstance(i, dict):
            student_ids.add(i.get('regId', '') or i.get('Registration ID', '') or '')

    student_ids.discard('')  # Remove empty strings

    for student_id in student_ids:
        # Get student's records
        student_assignments = [a for a in assignments if isinstance(a, dict) and (a.get('regId') == student_id or a.get('Registration ID') == student_id)]
        student_contests = [c for c in contests if isinstance(c, dict) and (c.get('regId') == student_id or c.get('Registration ID') == student_id)]
        student_interviews = [i for i in interviews if isinstance(i, dict) and (i.get('regId') == student_id or i.get('Registration ID') == student_id)]

        # Calculate metrics
        if student_assignments:
            completed = sum(1 for a in student_assignments if str(a.get('completed', '')).lower() in ['yes', 'true', 'completed', '1'])
            assignment_rate = (completed / len(student_assignments)) * 100 if student_assignments else 0
        else:
            assignment_rate = 0

        if student_contests:
            passed = sum(1 for c in student_contests if str(c.get('status', '')).lower() in ['passed', 'pass', '1', 'yes'])
            contest_rate = (passed / len(student_contests)) * 100 if student_contests else 0
        else:
            contest_rate = 0

        if student_interviews:
            marks = [float(i.get('totalMarks', 0) or 0) for i in student_interviews if i.get('totalMarks')]
            interview_avg = sum(marks) / len(marks) if marks else 0
        else:
            interview_avg = 0

        # Determine status
        if assignment_rate > 80 and contest_rate > 50 and interview_avg > 70:
            status = "Placed"
        elif assignment_rate > 60 or contest_rate > 30 or interview_avg > 50:
            status = "In Progress"
        else:
            status = "Not Placed"

        # Get student name
        name = (student_assignments[0].get('name') or 
                student_contests[0].get('name') or 
                student_interviews[0].get('name') or '')

        placements[student_id] = {
            "regId": student_id,
            "name": name,
            "assignmentGrade": f"{assignment_rate:.1f}%",
            "codingAvg": f"{contest_rate:.1f}%",
            "mockAvg": f"{interview_avg:.1f}",
            "finalScore": round((assignment_rate + contest_rate + interview_avg) / 3, 1),
            "status": status
        }

    return list(placements.values())

# -------- DASHBOARD STATS --------
@app.route("/api/dashboard/stats", methods=['GET'])
def dashboard_stats():
    """Get dashboard statistics from uploaded data."""
    assignments = read_excel(FILES["assignments"])
    interviews = read_excel(FILES["interviews"])
    contests = read_excel(FILES["contests"])
    placements = read_excel(FILES["placements"])

    # Handle errors
    if isinstance(assignments, dict) and "error" in assignments:
        assignments = []
    if isinstance(interviews, dict) and "error" in interviews:
        interviews = []
    if isinstance(contests, dict) and "error" in contests:
        contests = []
    if isinstance(placements, dict) and "error" in placements:
        placements = []

    try:
        completed_assignments = [
            a for a in assignments if isinstance(a, dict) and
            str(a.get("completed", "")).lower() in ["yes", "true", "completed", "1"]
        ]

        placed_students = [
            p for p in placements if isinstance(p, dict) and
            str(p.get("status", "")).lower() == "placed"
        ]

        return jsonify({
            "success": True,
            "data": {
                "assignments": {
                    "completed": len(completed_assignments),
                    "total": len(assignments) if isinstance(assignments, list) else 0
                },
                "interviews": len(interviews) if isinstance(interviews, list) else 0,
                "contests": len(contests) if isinstance(contests, list) else 0,
                "placements": len(placed_students),
                "totalStudents": len(set(
                    [a.get("regId", "") for a in assignments if isinstance(a, dict)] +
                    [c.get("regId", "") for c in contests if isinstance(c, dict)] +
                    [i.get("regId", "") for i in interviews if isinstance(i, dict)]
                )) - 1  # Subtract 1 for empty strings
            }
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Error calculating stats: {str(e)}"
        }), 500

# -------- FILE UPLOAD & PARSING --------
@app.route("/api/upload", methods=['POST'])
def upload_file():
    """
    Upload and parse Excel/CSV file.
    Expected fields:
    - file: The file to upload
    - dataType: 'assignments', 'contests', 'interviews', 'placements'
    """
    try:
        if 'file' not in request.files:
            return jsonify({
                "success": False,
                "error": "No file provided"
            }), 400

        file = request.files['file']
        data_type = request.form.get('dataType', '').lower()

        if file.filename == '':
            return jsonify({
                "success": False,
                "error": "No file selected"
            }), 400

        if not allowed_file(file.filename):
            return jsonify({
                "success": False,
                "error": f"File type not allowed. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
            }), 400

        if not data_type or data_type not in FILES:
            return jsonify({
                "success": False,
                "error": f"Invalid dataType. Allowed: {', '.join(FILES.keys())}"
            }), 400

        # Save file temporarily
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)

        # Read file
        try:
            if filename.endswith('.csv'):
                df = pd.read_csv(filepath)
            else:
                df = pd.read_excel(filepath)

            # Convert to records
            records = df.fillna("").to_dict(orient="records")
            records = [
                {k: convert_to_json_serializable(v) for k, v in row.items()}
                for row in records
            ]

            # Save to data directory with proper filename
            output_path = os.path.join(DATA_DIR, FILES[data_type])
            if filename.endswith('.csv'):
                df.to_csv(output_path, index=False)
            else:
                df.to_excel(output_path, index=False, engine='openpyxl')

            # Clean up temp file
            os.remove(filepath)

            return jsonify({
                "success": True,
                "message": f"File uploaded and parsed successfully",
                "dataType": data_type,
                "recordCount": len(records),
                "columns": list(df.columns),
                "data": records
            })

        except Exception as e:
            if os.path.exists(filepath):
                os.remove(filepath)
            return jsonify({
                "success": False,
                "error": f"Error parsing file: {str(e)}"
            }), 400

    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Server error: {str(e)}"
        }), 500

# -------- MODULE APIs --------
@app.route("/api/assignments", methods=['GET'])
def assignments():
    """Get all assignment records."""
    data = read_excel(FILES["assignments"])
    if isinstance(data, dict) and "error" in data:
        return jsonify({"success": False, "error": data["error"], "data": []}), 404
    return jsonify({
        "success": True,
        "count": len(data) if isinstance(data, list) else 0,
        "data": data
    })

@app.route("/api/interviews", methods=['GET'])
def interviews():
    """Get all interview records."""
    data = read_excel(FILES["interviews"])
    if isinstance(data, dict) and "error" in data:
        return jsonify({"success": False, "error": data["error"], "data": []}), 404
    return jsonify({
        "success": True,
        "count": len(data) if isinstance(data, list) else 0,
        "data": data
    })

@app.route("/api/contests", methods=['GET'])
def contests():
    """Get all contest records."""
    data = read_excel(FILES["contests"])
    if isinstance(data, dict) and "error" in data:
        return jsonify({"success": False, "error": data["error"], "data": []}), 404
    return jsonify({
        "success": True,
        "count": len(data) if isinstance(data, list) else 0,
        "data": data
    })

@app.route("/api/placements", methods=['GET'])
def placements():
    """Get all placement records."""
    data = read_excel(FILES["placements"])
    if isinstance(data, dict) and "error" in data:
        return jsonify({"success": False, "error": data["error"], "data": []}), 404
    return jsonify({
        "success": True,
        "count": len(data) if isinstance(data, list) else 0,
        "data": data
    })

# -------- PLACEMENT STATUS CALCULATION API --------
@app.route("/api/calculate-placement", methods=['GET'])
def calculate_placement():
    """Calculate and return computed placement status."""
    assignments = read_excel(FILES["assignments"])
    contests = read_excel(FILES["contests"])
    interviews = read_excel(FILES["interviews"])

    if isinstance(assignments, dict) and "error" in assignments:
        assignments = []
    if isinstance(contests, dict) and "error" in contests:
        contests = []
    if isinstance(interviews, dict) and "error" in interviews:
        interviews = []

    try:
        placements = calculate_placement_status(assignments, contests, interviews)
        return jsonify({
            "success": True,
            "count": len(placements),
            "data": placements
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Error calculating placement: {str(e)}"
        }), 500

# -------- HEALTH CHECK --------
@app.route("/api/test", methods=['GET'])
def test():
    """Test endpoint to verify backend is running."""
    return jsonify({
        "success": True,
        "message": "Backend is running!",
        "data": {
            "data_dir": DATA_DIR,
            "files_available": os.listdir(DATA_DIR) if os.path.exists(DATA_DIR) else [],
            "upload_folder": UPLOAD_FOLDER,
            "api_version": "1.0"
        }
    })

# -------- ROOT --------
@app.route("/", methods=['GET'])
def home():
    """API Root endpoint."""
    return jsonify({
        "message": "Progress Hub Backend API",
        "status": "OK",
        "version": "1.0",
        "endpoints": {
            "dashboard": "/api/dashboard/stats",
            "assignments": "/api/assignments",
            "interviews": "/api/interviews",
            "contests": "/api/contests",
            "placements": "/api/placements",
            "calculate_placement": "/api/calculate-placement",
            "upload": "/api/upload (POST)",
            "test": "/api/test"
        }
    })

# -------- ERROR HANDLERS --------
@app.errorhandler(404)
def not_found(error):
    return jsonify({
        "success": False,
        "error": "Endpoint not found"
    }), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        "success": False,
        "error": "Internal server error"
    }), 500

if __name__ == "__main__":
    app.run(debug=True, host='0.0.0.0', port=5000)

