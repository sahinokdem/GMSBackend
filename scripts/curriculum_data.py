#!/usr/bin/env python3
import sys
import json
import fitz  # PyMuPDF
import re
import traceback

def extract_curriculum_codes(pdf_bytes):
    """Extract CENG course codes from PDF bytes"""
    try:
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        all_codes = []

        for page_num, page in enumerate(doc):
            try:
                text = page.get_text()
                found_codes = re.findall(r'\bCENG\d{3}\b', text)
                all_codes.extend(found_codes)
            except Exception as e:
                # Log page-specific errors but continue processing
                print(f"Warning: Error processing page {page_num + 1}: {str(e)}", file=sys.stderr)
                continue

        doc.close()
        
        # Remove duplicates and sort
        course_codes_curriculum = sorted(set(all_codes))
        return course_codes_curriculum
        
    except Exception as e:
        raise Exception(f"Failed to process PDF: {str(e)}")

def main():
    try:
        # Check if we can read from stdin
        if sys.stdin.isatty():
            raise Exception("No input data provided via stdin")
        
        # Read PDF bytes from stdin
        pdf_bytes = sys.stdin.buffer.read()
        
        if not pdf_bytes:
            raise Exception("No PDF data received")
        
        if len(pdf_bytes) < 100:  # Basic validation - PDF files are typically much larger
            raise Exception("Invalid or corrupted PDF data")
        
        # Extract course codes
        result = extract_curriculum_codes(pdf_bytes)
        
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