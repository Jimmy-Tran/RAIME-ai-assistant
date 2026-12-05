import re

def split_text_into_chunks(
        text: str,
        chunk_size: int = 1000,
        chunk_overlap: int = 200
) -> list[str]:

    if chunk_size <= 0:
        raise ValueError("chunk_size must be greater than 0")

    if chunk_overlap < 0 or chunk_overlap >= chunk_size:
        raise ValueError("chunk_overlap must be between 0 and chunk_size")

    paragraphs = [
        paragraph.strip()
        for paragraph in text.split("\n")
        if paragraph.strip()
    ]

    chunks = []
    current_chunk = ""

    for paragraph in paragraphs:

        sentences = re.split(r"(?<=[.!?])\s+", paragraph)

        for sentence in sentences:

            if len(current_chunk) + len(sentence) + 1 <= chunk_size:
                current_chunk += (" " if current_chunk else "") + sentence

            else:
                if current_chunk:
                    chunks.append(current_chunk)

                overlap_text = current_chunk[-chunk_overlap:] if chunk_overlap > 0 else ""

                current_chunk = (overlap_text + " " + sentence).strip()

    if current_chunk:
        chunks.append(current_chunk)

    return chunks
