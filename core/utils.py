import io
import numpy as np
from PIL import Image

def bytes_to_array(image_bytes: bytes) -> np.ndarray:
    """Converts uploaded raw file bytes directly into a NumPy RGB array."""
    img = Image.open(io.BytesIO(image_bytes))
    return np.array(img.convert('RGB'), dtype=np.uint8)

def array_to_bytes(pixel_array: np.ndarray) -> bytes:
    """Converts a NumPy array back into lossless PNG bytes for streaming."""
    img = Image.fromarray(pixel_array.astype(np.uint8))
    byte_io = io.BytesIO()
    img.save(byte_io, format="PNG") # Keeps math intact via lossless formatting
    byte_io.seek(0)
    return byte_io.getvalue()