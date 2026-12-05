
import pymupdf
from docx import Document
from io import BytesIO


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract text from a PDF document."""

    text = ""

    with pymupdf.open(stream=file_bytes, filetype="pdf") as pdf:
        for page in pdf:
            text += page.get_text()

    return text


def extract_text_from_txt(file_bytes: bytes) -> str:
    """Extract text from a TXT document."""

    return file_bytes.decode("utf-8")


def extract_text_from_docx(file_bytes: bytes) -> str:
    """Extract text from a DOCX document."""

    document = Document(BytesIO(file_bytes))

    paragraphs = [
        paragraph.text
        for paragraph in document.paragraphs
        if paragraph.text.strip()
    ]

    return "\n".join(paragraphs)
