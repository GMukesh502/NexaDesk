
import faiss
import numpy as np

from .rag_utils import EMBEDDING_DIMENSION


def create_faiss_index(embeddings):

    if not embeddings:
        raise ValueError("No embeddings provided.")

    vectors = np.asarray(
        embeddings,
        dtype=np.float32
    )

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


def search_faiss_index(index, query_embedding, top_k=3):

    if index is None or index.ntotal == 0:
        return [], []

    query_vector = np.asarray(
        [query_embedding],
        dtype=np.float32
    )

    if query_vector.shape[1] != index.d:
        raise ValueError("Query embedding dimension mismatch.")

    faiss.normalize_L2(query_vector)

    scores, indices = index.search(
        query_vector,
        min(top_k, index.ntotal)
    )

    return indices[0], scores[0]


def retrieve_relevant_chunks(
    index,
    query_embedding,
    chunks,
    top_k=3
):

    indices, scores = search_faiss_index(
        index,
        query_embedding,
        top_k
    )

    results = []

    for idx, score in zip(indices, scores):

        if idx < 0 or idx >= len(chunks):
            continue

        if score < 0.35:
            continue

        chunk = chunks[idx]

        if isinstance(chunk, dict):
            chunk = chunk.get("text", "")

        if chunk:
            results.append(chunk)

    return results
