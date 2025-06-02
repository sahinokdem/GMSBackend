#!/usr/bin/env python3
import sys
import json
import fitz  # PyMuPDF
import re
import base64
import traceback

def extract_data_from_pdf(pdf_bytes, course_codes_curriculum):
    """Extract student data from PDF bytes with curriculum courses for comparison"""
    try:
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        full_text = ""

        for page_num, page in enumerate(doc):
            try:
                full_text += page.get_text()
            except Exception as e:
                print(f"Warning: Error processing page {page_num + 1}: {str(e)}", file=sys.stderr)
                continue

        doc.close()

        # Clean text
        full_text = full_text.replace("\xa0", " ").replace(",", ".")

        # Extract GPA
        agno_match = re.search(r"Genel Ağırlıklı Not Ortalaması\s*:\s*(\d+\.\d+)", full_text)
        agno = float(agno_match.group(1)) if agno_match else None

        # Extract Credits
        kredi_matches = re.findall(r"Alınan Kredi\s*\|\s*AKTS\s*(\d+)\s*(\d+)", full_text)
        if len(kredi_matches) >= 7:
            kredi = int(kredi_matches[6][1])
        elif kredi_matches:
            kredi = int(kredi_matches[-1][1])
        else:
            kredi = None

        # Extract course codes from transcript
        codes = re.findall(r'\bCENG\d{3}\b', full_text)
        course_codes_transcript = sorted(set(codes))
        
        # Find missing courses (courses in curriculum but not in transcript)
        missing = sorted([code for code in course_codes_transcript if code not in course_codes_curriculum])

        return {
            "gpaOverall": agno,
            "totalCredits": kredi,
            "missingCourses": missing
        }
        
    except Exception as e:
        raise Exception(f"Failed to process PDF: {str(e)}")

def main():
    try:
        # Check if we can read from stdin
        if sys.stdin.isatty():
            raise Exception("No input data provided via stdin")
        
        # Read JSON data from stdin
        input_data = sys.stdin.read()
        
        if not input_data.strip():
            raise Exception("No input data received")
        
        # Parse JSON input
        try:
            data = json.loads(input_data)
        except json.JSONDecodeError as e:
            raise Exception(f"Invalid JSON input: {str(e)}")
        
        # Validate input structure
        if 'pdfBuffer' not in data or 'curriculumCourses' not in data:
            raise Exception("Missing required fields: pdfBuffer and curriculumCourses")
        
        # Decode PDF buffer from base64
        try:
            pdf_bytes = base64.b64decode(data['pdfBuffer'])
        except Exception as e:
            raise Exception(f"Failed to decode PDF buffer: {str(e)}")
        
        # Get curriculum courses array
        course_codes_curriculum = data['curriculumCourses']
        
        if not isinstance(course_codes_curriculum, list):
            raise Exception("curriculumCourses must be an array")
        
        if len(course_codes_curriculum) == 0:
            raise Exception("No curriculum courses provided")
        
        # Basic PDF validation
        if len(pdf_bytes) < 100:
            raise Exception("Invalid or corrupted PDF data")
        
        # Extract student data
        result = extract_data_from_pdf(pdf_bytes, course_codes_curriculum)
        
        # Output as JSON
        output = json.dumps(result, ensure_ascii=False, indent=None)
        print(output)
        
    except KeyboardInterrupt:
        print("Process interrupted", file=sys.stderr)
        sys.exit(1)
    except Exception as e:
        print(f"Error: {str(e)}", file=sys.stderr)
        print(traceback.format_exc(), file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()