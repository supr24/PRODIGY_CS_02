# IMcrypt - Image Encryption Tool Using Pixel Manipulation

A modular desktop application built with Python that performs image encryption and decryption using bitwise pixel manipulation. This tool utilizes vectorization for rapid computational performance and saves outputs securely using lossless formats.

## 🏗️ Architecture & Flow
The project is built using a decoupled architecture separating mathematical processes, utility operations, and the frontend view layer:
* **`core/encryptor.py`**: Houses the core mathematical operation—bitwise symmetric XOR ($\oplus$) manipulation.
* **`core/utils.py`**: Manages file system inputs/outputs, image parsing, and conversion to multidimensional NumPy arrays.
* **`app.py`**: The presentation layer providing an interactive Tkinter Graphical User Interface (GUI).

## 🚀 Getting Started

### Prerequisites
Ensure you have Python 3.x installed on your workstation.

### Installation
1. Clone or download this project directory workspace.
2. Open your terminal or command prompt inside the root folder and install the required library dependencies:
   ```bash
   pip install -r requirements.txt

## 📋 Project Status & Credits

This platform was custom-architected, designed, and engineered by **Supriya** as a modular framework for digital asset protection. 

### 🪪 Intellectual Property Notice
All rights reserved © 2026. This software infrastructure, including its tri-algorithm implementation core and green glassmorphic presentation layout, belongs entirely to the primary developer. Unauthorized replication or distribution without explicit attribution is restricted.   