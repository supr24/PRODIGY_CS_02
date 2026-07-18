from flask import Flask, render_template, request, send_file, jsonify, session
import io
from core.utils import bytes_to_array, array_to_bytes
from core.encryptor import process_xor, process_shift, process_swap

app = Flask(__name__)
app.secret_key = 'single_page_emerald_green_platform_token'

# Simple sandbox simulated user store
USER_DB = {"admin": "password123"}

@app.route('/')
def home():
    # Renders the single unified interface layout directly
    return render_template('index.html')

@app.route('/api/signup', methods=['POST'])
def signup():
    data = request.get_json() or {}
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()
    if not username or not password or username in USER_DB:
        return jsonify({'error': 'Registration failed. User may exist.'}), 400
    USER_DB[username] = password
    session['user'] = username
    return jsonify({'success': True})

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()
    if username in USER_DB and USER_DB[username] == password:
        session['user'] = username
        return jsonify({'success': True})
    return jsonify({'error': 'Invalid username or password.'}), 401

@app.route('/api/process', methods=['POST'])
def process_image():
    if 'user' not in session:
        return jsonify({'error': 'Session expired. Authenticate first.'}), 401
    
    file = request.files.get('image')
    algo = request.form.get('algo', 'xor')
    mode = request.form.get('mode', 'encrypt')
    
    try:
        key = int(request.form.get('key', 0))
    except ValueError:
        return jsonify({'error': 'Secret key integer required.'}), 400

    if not file or file.filename == '':
        return jsonify({'error': 'No image payload detected.'}), 400

    try:
        pixel_array = bytes_to_array(file.read())
        
        # Branch computational execution mapping selector arrays
        if algo == 'xor':
            processed = process_xor(pixel_array, key)
        elif algo == 'shift':
            processed = process_shift(pixel_array, key, mode)
        elif algo == 'swap':
            processed = process_swap(pixel_array, key, mode)
        else:
            return jsonify({'error': 'Unknown cryptographic method.'}), 400
            
        output_bytes = array_to_bytes(processed)
        return send_file(
            io.BytesIO(output_bytes),
            mimetype='image/png',
            as_attachment=True,
            download_name=f'{mode}_{algo}_output.png'
        )
    except Exception as e:
        return jsonify({'error': f'Array modification failure: {str(e)}'}), 500

if __name__ == '__main__':
    app.run(debug=True)