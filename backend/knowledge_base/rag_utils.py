
import os
import re
import faiss
import pickle
import json
import time
import logging
import threading

import numpy as np

from pathlib import Path
from functools import lru_cache
from dotenv import load_dotenv
from google import genai
from google.genai import types


logger = logging.getLogger(__name__)

BASE_DIR = Path(__file__).resolve().parents[2]

load_dotenv(BASE_DIR / ".env")

FAISS_DIR = Path(
    os.getenv("FAISS_DIR", str(BASE_DIR / "faiss_indexes"))
)

EMBEDDING_MODEL = "gemini-embedding-2"
EMBEDDING_DIMENSION = 768
GEMINI_MODEL = "gemini-3.5-flash-lite"

# Reusable Gemini client

@lru_cache(maxsize=1)
def get_gemini_client():

    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise ValueError("GEMINI_API_KEY is missing.")

    return genai.Client(api_key=api_key)


# FAISS CACHE

_FAISS_CACHE = {}
_FAISS_LOCK = threading.RLock()


def get_faiss_paths(user_id):

    user_dir = FAISS_DIR / f"user_{user_id}"

    return (
        user_dir,
        user_dir / "knowledge.index",
        user_dir / "knowledge_chunks.pkl"
    )


def has_faiss_index(user_id):

    _, index_path, chunks_path = get_faiss_paths(user_id)

    return index_path.is_file() and chunks_path.is_file()


def ensure_faiss_directory(user_id):

    user_dir, index_path, chunks_path = get_faiss_paths(user_id)

    user_dir.mkdir(parents=True, exist_ok=True)

    return user_dir, index_path, chunks_path


def clear_faiss_cache(user_id=None):

    with _FAISS_LOCK:

        if user_id is None:
            _FAISS_CACHE.clear()
        else:
            _FAISS_CACHE.pop(str(user_id), None)


def load_faiss_index(user_id):

    user_id = str(user_id)

    user_dir, index_path, chunks_path = get_faiss_paths(user_id)

    if not index_path.is_file() or not chunks_path.is_file():
        raise FileNotFoundError(
            f"FAISS knowledge base not found for user {user_id}"
        )

    signature = (
        index_path.stat().st_mtime_ns,
        index_path.stat().st_size,
        chunks_path.stat().st_mtime_ns,
        chunks_path.stat().st_size
    )

    with _FAISS_LOCK:

        cached = _FAISS_CACHE.get(user_id)

        if cached and cached["signature"] == signature:
            return cached["index"], cached["chunks"]

        index = faiss.read_index(str(index_path))

        with open(chunks_path, "rb") as file:
            chunks = pickle.load(file)

        if index.ntotal != len(chunks):
            raise ValueError("FAISS index and chunks are inconsistent.")

        if index.d != EMBEDDING_DIMENSION:
            raise ValueError("Invalid FAISS embedding dimension.")

        _FAISS_CACHE[user_id] = {
            "signature": signature,
            "index": index,
            "chunks": chunks
        }

        logger.info(
            "FAISS index loaded for user %s: %s chunks",
            user_id,
            len(chunks)
        )

        return index, chunks


# TEXT CHUNKING

def split_text_into_chunks(text, chunk_size=500, overlap=100):

    if not text or not text.strip():
        return []

    if overlap < 0 or overlap >= chunk_size:
        raise ValueError("Invalid chunk overlap.")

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

                part = sentence[start:start + chunk_size].strip()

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


# DOCUMENT EMBEDDINGS

def generate_embeddings(chunks):

    if not chunks:
        return []

    client = get_gemini_client()

    contents = [
        types.Content(
            parts=[types.Part.from_text(text=chunk)]
        )
        for chunk in chunks
    ]

    embeddings = []

    # Batch large documents to avoid oversized API requests.

    batch_size = 100

    for start in range(0, len(contents), batch_size):

        batch = contents[start:start + batch_size]

        response = client.models.embed_content(
            model=EMBEDDING_MODEL,
            contents=batch,
            config={
                "task_type": "RETRIEVAL_DOCUMENT",
                "output_dimensionality": EMBEDDING_DIMENSION
            }
        )

        if not response.embeddings:
            raise ValueError("No document embeddings returned.")

        embeddings.extend(
            item.values for item in response.embeddings
        )

    if len(embeddings) != len(chunks):
        raise ValueError("Embedding count mismatch.")

    return embeddings


# QUERY EMBEDDING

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
        raise ValueError("No query embedding returned.")

    embedding = np.asarray(
        response.embeddings[0].values,
        dtype=np.float32
    )

    if embedding.size != EMBEDDING_DIMENSION:
        raise ValueError("Invalid query embedding dimension.")

    return embedding


# BUILD FAISS INDEX

def build_faiss_index(embeddings):

    if not embeddings:
        raise ValueError("No embeddings provided.")

    vectors = np.asarray(embeddings, dtype=np.float32)

    if vectors.ndim != 2:
        raise ValueError("Embeddings must be two-dimensional.")

    if vectors.shape[1] != EMBEDDING_DIMENSION:
        raise ValueError("Invalid embedding dimensions.")

    if not np.all(np.isfinite(vectors)):
        raise ValueError("Invalid embedding values.")

    faiss.normalize_L2(vectors)

    index = faiss.IndexFlatIP(EMBEDDING_DIMENSION)

    index.add(vectors)

    return index


# SAVE FAISS INDEX

def save_faiss_index(index, chunks, user_id):

    user_dir, index_path, chunks_path = ensure_faiss_directory(user_id)

    if index is None or index.ntotal != len(chunks):
        raise ValueError("FAISS index and chunks do not match.")

    temp_index = user_dir / "knowledge.tmp.index"
    temp_chunks = user_dir / "knowledge_chunks.tmp.pkl"

    try:

        faiss.write_index(index, str(temp_index))

        with open(temp_chunks, "wb") as file:
            pickle.dump(chunks, file)

        with _FAISS_LOCK:

            os.replace(temp_index, index_path)
            os.replace(temp_chunks, chunks_path)

            clear_faiss_cache(user_id)

    finally:

        if temp_index.exists():
            temp_index.unlink()

        if temp_chunks.exists():
            temp_chunks.unlink()

    logger.info(
        "FAISS index saved for user %s: %s vectors",
        user_id,
        index.ntotal
    )


# SEARCH KNOWLEDGE BASE

def search_faiss_index(question, user_id, top_k=3):

    start_time = time.perf_counter()

    if not question or not question.strip():
        raise ValueError("Question cannot be empty.")

    if not has_faiss_index(user_id):
        return []

    index, chunks = load_faiss_index(user_id)

    if index.ntotal == 0:
        return []

    query_embedding = generate_query_embedding(question)

    query_vector = np.asarray(
        [query_embedding],
        dtype=np.float32
    )

    faiss.normalize_L2(query_vector)

    scores, indices = index.search(
        query_vector,
        min(top_k, index.ntotal)
    )

    results = []

    for idx, score in zip(indices[0], scores[0]):

        if idx < 0 or idx >= len(chunks):
            continue

        if score < 0.35:
            continue

        chunk = chunks[idx]

        if isinstance(chunk, dict):
            chunk = chunk.get("text", "")

        if chunk:
            results.append(chunk)

    logger.info(
        "FAISS retrieval completed in %.2f seconds",
        time.perf_counter() - start_time
    )

    return results


# GENERATE GEMINI ANSWER

def generate_rag_answer(question, context=None):

    start_time = time.perf_counter()

    if isinstance(context, list):

        context = "\n\n".join(
            str(item.get("text", ""))
            if isinstance(item, dict)
            else str(item)
            for item in context
        )

    if not isinstance(context, (str, type(None))):
        raise ValueError("Invalid RAG context.")

    has_context = bool(context and context.strip())

    if has_context:

        prompt = f"""
You are NexaDesk, a professional customer support assistant.

Use the supplied company knowledge base as your primary source.

Rules:
- Give accurate, concise and helpful answers.
- Never invent company policies.
- Never invent order or payment status.
- If information is unavailable, say so.
- Recommend human support when appropriate.

Knowledge Base:
{context}

Customer Question:
{question}

Answer:
"""

    else:

        prompt = f"""
You are NexaDesk, a friendly customer support assistant.

No relevant company knowledge-base information was found.

Rules:
- Give helpful general guidance.
- Ask relevant follow-up questions.
- Never invent company policies or account information.
- Do not claim an action has been completed.
- Recommend human support for account-specific issues.
- Keep the response concise.

Customer Question:
{question}

Answer:
"""

    client = get_gemini_client()

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=prompt,
        config=types.GenerateContentConfig(
            temperature=0.3,
            max_output_tokens=512
        )
    )

    if not response.text:
        raise ValueError("Gemini returned an empty response.")

    logger.info(
        "Gemini answer generated in %.2f seconds",
        time.perf_counter() - start_time
    )

    return response.text.strip()


# TICKET CLASSIFICATION

def classify_support_ticket(message):

    client = get_gemini_client()

    prompt = f"""
Classify this customer support message.

Return ONLY valid JSON.

Create a ticket only for an actual customer problem,
complaint, failed transaction or support intervention.

Do not create tickets for ordinary information questions.

Allowed categories:
PAYMENT, REFUND, ORDER, DELIVERY, TECHNICAL, OTHER

Allowed priorities:
LOW, MEDIUM, HIGH, URGENT

Return this structure:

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
        contents=prompt,
        config=types.GenerateContentConfig(
            temperature=0,
            max_output_tokens=200,
            response_mime_type="application/json"
        )
    )

    if not response.text:
        raise ValueError("Empty ticket classification response.")

    result = json.loads(response.text)

    categories = [
        "PAYMENT", "REFUND", "ORDER",
        "DELIVERY", "TECHNICAL", "OTHER"
    ]

    priorities = [
        "LOW", "MEDIUM", "HIGH", "URGENT"
    ]

    if not isinstance(result.get("create_ticket"), bool):
        raise ValueError("Invalid ticket classification.")

    if result.get("category") not in categories:
        raise ValueError("Invalid ticket category.")

    if result.get("priority") not in priorities:
        raise ValueError("Invalid ticket priority.")

    result["title"] = str(result.get("title", ""))[:200]
    result["reason"] = str(result.get("reason", ""))

    return result
