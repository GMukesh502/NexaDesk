
import os
import re
import faiss
import pickle
import numpy as np
import json

from dotenv import load_dotenv
from pathlib import Path

from google import genai
from google.genai import types


BASE_DIR = Path(__file__).resolve().parents[2]

load_dotenv(BASE_DIR / ".env")

FAISS_DIR = Path(r"C:\AI_Customer_Support_FAISS")

EMBEDDING_MODEL = "gemini-embedding-2"
EMBEDDING_DIMENSION = 768
GEMINI_MODEL = "gemini-3.5-flash-lite"


# GEMINI CLIENT

def get_gemini_client():

    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise ValueError("GEMINI_API_KEY is missing from .env")

    return genai.Client(api_key=api_key)


# FAISS PATHS

def get_faiss_paths(user_id):

    user_dir = FAISS_DIR / f"user_{user_id}"

    index_path = user_dir / "knowledge.index"

    chunks_path = user_dir / "knowledge_chunks.pkl"

    return user_dir, index_path, chunks_path


# CHECK WHETHER KNOWLEDGE BASE EXISTS

def has_faiss_index(user_id):

    user_dir, index_path, chunks_path = get_faiss_paths(user_id)

    return (
        index_path.is_file()
        and chunks_path.is_file()
    )


# CREATE FAISS DIRECTORY

def ensure_faiss_directory(user_id):

    user_dir, index_path, chunks_path = get_faiss_paths(user_id)

    user_dir.mkdir(
        parents=True,
        exist_ok=True
    )

    if not user_dir.exists():
        raise OSError(
            f"FAISS directory could not be created: {user_dir}"
        )

    return user_dir, index_path, chunks_path


# SPLIT TEXT INTO CHUNKS

def split_text_into_chunks(text, chunk_size=500, overlap=100):

    if not text or not text.strip():
        return []

    if overlap < 0 or overlap >= chunk_size:
        raise ValueError("Overlap must be smaller than chunk size.")

    text = re.sub(r"\s+", " ", text).strip()

    sentences = re.split(r"(?<=[.!?])\s+", text)

    chunks = []

    current_chunk = ""

    for sentence in sentences:

        if len(sentence) > chunk_size:

            if current_chunk:
                chunks.append(current_chunk.strip())
                current_chunk = ""

            start = 0

            while start < len(sentence):

                end = start + chunk_size

                part = sentence[start:end].strip()

                if part:
                    chunks.append(part)

                start += chunk_size - overlap

            continue

        if not current_chunk:
            current_chunk = sentence

        elif len(current_chunk) + len(sentence) + 1 <= chunk_size:
            current_chunk += " " + sentence

        else:
            chunks.append(current_chunk.strip())
            current_chunk = sentence

    if current_chunk:
        chunks.append(current_chunk.strip())

    return chunks


# GENERATE DOCUMENT EMBEDDINGS

def generate_embeddings(chunks):

    if not chunks:
        return []

    client = get_gemini_client()

    contents = [
        types.Content(
            parts=[
                types.Part.from_text(text=chunk)
            ]
        )
        for chunk in chunks
    ]

    response = client.models.embed_content(
        model=EMBEDDING_MODEL,
        contents=contents,
        config={
            "task_type": "RETRIEVAL_DOCUMENT",
            "output_dimensionality": EMBEDDING_DIMENSION
        }
    )

    if not response.embeddings:
        raise ValueError("Gemini returned no document embeddings.")

    embeddings = [
        embedding.values
        for embedding in response.embeddings
    ]

    if len(embeddings) != len(chunks):
        raise ValueError("Embedding count does not match chunk count.")

    return embeddings


# GENERATE QUERY EMBEDDING

def generate_query_embedding(question):

    if not question or not question.strip():
        raise ValueError("Question cannot be empty.")

    client = get_gemini_client()

    response = client.models.embed_content(
        model=EMBEDDING_MODEL,
        contents=question,
        config={
            "task_type": "RETRIEVAL_QUERY",
            "output_dimensionality": EMBEDDING_DIMENSION
        }
    )

    if not response.embeddings:
        raise ValueError("Gemini returned no query embeddings.")

    embedding = response.embeddings[0].values

    if len(embedding) != EMBEDDING_DIMENSION:
        raise ValueError("Invalid embedding dimension.")

    return embedding


# BUILD FAISS INDEX

def build_faiss_index(embeddings):

    if not embeddings:
        raise ValueError("No embeddings provided.")

    vectors = np.asarray(
        embeddings,
        dtype=np.float32
    )

    if vectors.ndim != 2:
        raise ValueError("Embeddings must be a 2D array.")

    if vectors.shape[1] != EMBEDDING_DIMENSION:
        raise ValueError("Invalid embedding dimensions.")

    if not np.all(np.isfinite(vectors)):
        raise ValueError("Embeddings contain invalid values.")

    faiss.normalize_L2(vectors)

    index = faiss.IndexFlatIP(EMBEDDING_DIMENSION)

    index.add(vectors)

    return index


# SAVE FAISS INDEX

def save_faiss_index(index, chunks, user_id):

    user_dir, index_path, chunks_path = ensure_faiss_directory(user_id)

    if index is None:
        raise ValueError("FAISS index is empty.")

    if index.ntotal != len(chunks):
        raise ValueError("FAISS index and chunk count do not match.")

    temp_index_path = user_dir / "knowledge.tmp.index"

    temp_chunks_path = user_dir / "knowledge_chunks.tmp.pkl"

    try:

        faiss.write_index(
            index,
            str(temp_index_path)
        )

        with open(temp_chunks_path, "wb") as file:
            pickle.dump(chunks, file)

        os.replace(temp_index_path, index_path)

        os.replace(temp_chunks_path, chunks_path)

    finally:

        if temp_index_path.exists():
            temp_index_path.unlink()

        if temp_chunks_path.exists():
            temp_chunks_path.unlink()

    print("FAISS DIRECTORY:", user_dir)
    print("FAISS INDEX SAVED:", index_path)
    print("CHUNKS SAVED:", chunks_path)
    print("TOTAL VECTORS:", index.ntotal)


# LOAD FAISS INDEX

def load_faiss_index(user_id):

    user_dir, index_path, chunks_path = get_faiss_paths(user_id)

    print("CHECKING FAISS DIRECTORY:", user_dir)

    if not index_path.exists():
        raise FileNotFoundError(
            f"FAISS index not found: {index_path}"
        )

    if not chunks_path.exists():
        raise FileNotFoundError(
            f"FAISS chunks not found: {chunks_path}"
        )

    index = faiss.read_index(str(index_path))

    with open(chunks_path, "rb") as file:
        chunks = pickle.load(file)

    if index.ntotal != len(chunks):
        raise ValueError(
            "FAISS index and saved chunks are inconsistent."
        )

    if index.d != EMBEDDING_DIMENSION:
        raise ValueError(
            f"Index dimension {index.d} does not match "
            f"configured dimension {EMBEDDING_DIMENSION}."
        )

    print("FAISS INDEX LOADED:", index_path)
    print("TOTAL CHUNKS:", len(chunks))

    return index, chunks


# SEARCH CUSTOMER KNOWLEDGE BASE

def search_faiss_index(question, user_id, top_k=3):

    if not question or not question.strip():
        raise ValueError("Question cannot be empty.")

    # A new customer may not have uploaded documents.

    if not has_faiss_index(user_id):

        print(f"No FAISS knowledge base found for user {user_id}")

        return []

    index, chunks = load_faiss_index(user_id)

    if index.ntotal == 0:
        return []

    query_embedding = generate_query_embedding(question)

    query_vector = np.asarray(
        [query_embedding],
        dtype=np.float32
    )

    if query_vector.shape[1] != index.d:
        raise ValueError(
            "Query embedding dimension does not match FAISS index."
        )

    faiss.normalize_L2(query_vector)

    scores, indices = index.search(
        query_vector,
        min(top_k, index.ntotal)
    )

    results = []

    for idx, score in zip(indices[0], scores[0]):

        if idx < 0 or score < 0.35:
            continue

        if idx >= len(chunks):
            continue

        chunk = chunks[idx]

        if isinstance(chunk, dict):
            chunk = chunk.get("text", "")

        if chunk:
            results.append(chunk)

    return results


# GENERATE AI CUSTOMER SUPPORT ANSWER

def generate_rag_answer(question, context=None):

    if isinstance(context, list):

        context = "\n\n".join(
            str(item.get("text", ""))
            if isinstance(item, dict)
            else str(item)
            for item in context
        )

    if not isinstance(context, (str, type(None))):
        raise ValueError(
            "RAG context must be text or a list of chunks."
        )

    has_context = bool(context and context.strip())

    if has_context:

        prompt = f"""
You are a professional AI customer support assistant.

Answer the customer's question using the provided
company knowledge base.

Rules:
- Use the supplied documents as your primary source.
- Do not invent company policies.
- Do not invent payment, refund or order information.
- Give clear, helpful and concise answers.
- If the answer is unavailable, explain that.
- Offer human support when necessary.

Company Knowledge Base:

{context}

Customer Question:

{question}

Answer:
"""

    else:

        prompt = f"""
You are a friendly and professional AI customer support assistant.

The customer is using the live chat, but no relevant
company knowledge-base documents are available.

Rules:
- Understand the customer's problem.
- Provide general helpful guidance where appropriate.
- Ask relevant follow-up questions.
- Never invent company policies or prices.
- Never invent order or payment status.
- Never claim an action has been completed.
- For account-specific problems, suggest contacting a
  human support agent.
- Keep your response natural and concise.

Customer Question:

{question}

Answer:
"""

    client = get_gemini_client()

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=prompt
    )

    if not response.text:
        raise ValueError("Gemini returned an empty answer.")

    return response.text.strip()


# AUTOMATIC SUPPORT TICKET CLASSIFICATION

def classify_support_ticket(message):

    client = get_gemini_client()

    prompt = f"""
You are a customer support ticket classification system.

Analyze the customer's message.

Create a ticket only when the customer reports an actual
problem, complaint, failed transaction, or requests
individual support intervention.

Do not create tickets for ordinary questions that can
be answered using a knowledge base.

Return ONLY valid JSON in this format:

{{
    "create_ticket": true,
    "category": "PAYMENT",
    "priority": "HIGH",
    "title": "Payment deducted but order not confirmed",
    "reason": "Customer reports a payment problem"
}}

Allowed categories:
PAYMENT, REFUND, ORDER, DELIVERY, TECHNICAL, OTHER

Allowed priorities:
LOW, MEDIUM, HIGH, URGENT

Rules:
- Failed payment or money deducted: HIGH.
- Fraud or unauthorized transactions: URGENT.
- Refund complaints: MEDIUM or HIGH.
- Delivery delays: MEDIUM or HIGH.
- Minor technical issues: LOW or MEDIUM.
- Normal information questions: create_ticket false.
- Never invent customer problems.

If no ticket is needed, return:

{{
    "create_ticket": false,
    "category": "OTHER",
    "priority": "LOW",
    "title": "",
    "reason": ""
}}

Customer message:
{message}
"""

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=prompt
    )

    if not response.text:
        raise ValueError(
            "Gemini returned an empty classification."
        )

    raw_response = response.text.strip()

    raw_response = re.sub(
        r"^```(?:json)?\s*|\s*```$",
        "",
        raw_response
    )

    result = json.loads(raw_response)

    if not isinstance(result, dict):
        raise ValueError("Invalid classification response.")

    allowed_categories = [
        "PAYMENT",
        "REFUND",
        "ORDER",
        "DELIVERY",
        "TECHNICAL",
        "OTHER"
    ]

    allowed_priorities = [
        "LOW",
        "MEDIUM",
        "HIGH",
        "URGENT"
    ]

    if not isinstance(result.get("create_ticket"), bool):
        raise ValueError("Invalid create_ticket value.")

    if result.get("category") not in allowed_categories:
        raise ValueError("Invalid ticket category.")

    if result.get("priority") not in allowed_priorities:
        raise ValueError("Invalid ticket priority.")

    result["title"] = str(result.get("title", ""))[:200]

    result["reason"] = str(result.get("reason", ""))

    return result
