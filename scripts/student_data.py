import sys
import json
import fitz  # PyMuPDF
import re

# Curriculum ders kodları
course_codes_curriculum = []

def extract_data_from_pdf(pdf_bytes):
    doc = fitz.open(stream=pdf_bytes, filetype="pdf")
    full_text = ""

    for page in doc:
        full_text += page.get_text()

    full_text = full_text.replace("\xa0", " ").replace(",", ".")

    agno_match = re.search(r"Genel Ağırlıklı Not Ortalaması\s*:\s*(\d+\.\d+)", full_text)
    agno = float(agno_match.group(1)) if agno_match else None

    kredi_matches = re.findall(r"Alınan Kredi\s*\|\s*AKTS\s*(\d+)\s*(\d+)", full_text)
    if len(kredi_matches) >= 7:
        kredi = int(kredi_matches[6][1])
    elif kredi_matches:
        kredi = int(kredi_matches[-1][1])
    else:
        kredi = None

    codes = re.findall(r'\bCENG\d{3}\b', full_text)
    course_codes_transcript = sorted(set(codes))
    missing = sorted([code for code in course_codes_transcript if code not in course_codes_curriculum])

    return {
        "gpaOverall": agno,
        "totalCredits": kredi,
        "missingCourses": missing
    }

if __name__ == "__main__":
    pdf_bytes = sys.stdin.buffer.read()
    result = extract_data_from_pdf(pdf_bytes)
    print(json.dumps(result))
