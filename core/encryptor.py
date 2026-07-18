import numpy as np

def process_xor(pixel_array: np.ndarray, key: int) -> np.ndarray:
    """Algorithm 1: High speed bitwise XOR mask layer execution."""
    return pixel_array ^ (key % 256)

def process_shift(pixel_array: np.ndarray, key: int, mode: str) -> np.ndarray:
    """Algorithm 2: Modulo arithmetic transposition shift."""
    shift_val = key % 256
    arr = pixel_array.astype(np.int16)
    if mode == 'encrypt':
        arr = (arr + shift_val) % 256
    else:
        arr = (arr - shift_val) % 256
    return arr.astype(np.uint8)

def process_swap(pixel_array: np.ndarray, key: int, mode: str) -> np.ndarray:
    """Algorithm 3: Key-seeded structural row permutation grid shuffling."""
    h, w, c = pixel_array.shape
    rng = np.random.default_rng(key)
    permutation = rng.permutation(h)
    
    output_array = np.empty_like(pixel_array)
    if mode == 'encrypt':
        output_array[permutation] = pixel_array
    else:
        inverse_permutation = np.argsort(permutation)
        output_array[inverse_permutation] = pixel_array
    return output_array