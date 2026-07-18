/* -----------------------------------------------------------------
   iCrypt – Client‑side UI + calls to Flask back‑end
   ----------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
    // ----- Theme handling -------------------------------------------------
    const themeSelect = document.getElementById('theme-select');
    themeSelect.addEventListener('change', e => {
        const theme = e.target.value;
        document.documentElement.classList.remove('light-theme', 'dark-theme', 'eye-care-theme');
        document.documentElement.classList.add(theme);
    });

    // ----- Tab navigation -------------------------------------------------
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanels  = document.querySelectorAll('.tab-panel');

    tabButtons.forEach(btn => btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabButtons.forEach(b => b.classList.toggle('active', b === btn));
        tabPanels.forEach(p => p.classList.toggle('active', p.id === target));
    }));

    // ----- File upload / drag‑and‑drop -----------------------------------
    const uploadZone   = document.getElementById('upload-zone');
    const fileInput    = document.getElementById('file-input');
    const sourceCanvas = document.getElementById('source-canvas');
    const outputCanvas = document.getElementById('output-canvas');
    const ctxSource    = sourceCanvas.getContext('2d');
    const ctxOutput    = outputCanvas.getContext('2d');

    uploadZone.addEventListener('click', () => fileInput.click());

    // Visual cue for drag‑over
    ['dragenter', 'dragover'].forEach(ev => uploadZone.addEventListener(ev, e => {
        e.preventDefault();
        uploadZone.classList.add('dragover');
    }));
    ['dragleave', 'drop'].forEach(ev => uploadZone.addEventListener(ev, e => {
        e.preventDefault();
        uploadZone.classList.remove('dragover');
    }));

    // Load file via drop or chooser
    uploadZone.addEventListener('drop', e => {
        const file = e.dataTransfer.files[0];
        if (file) loadImage(file);
    });
    fileInput.addEventListener('change', e => {
        const file = e.target.files[0];
        if (file) loadImage(file);
    });

    function loadImage(file) {
        if (!file.type.startsWith('image/')) {
            alert('Only PNG/JPEG images are supported.');
            return;
        }
        const reader = new FileReader();
        reader.onload = ev => {
            const img = new Image();
            img.onload = () => {
                sourceCanvas.width = outputCanvas.width = img.width;
                sourceCanvas.height = outputCanvas.height = img.height;
                ctxSource.drawImage(img, 0, 0);
                ctxOutput.drawImage(img, 0, 0);
                enableButtons(true);
                // Show the preview (original) on the output canvas
                // “Download” stays disabled until an operation happens.
                document.getElementById('download-btn').disabled = true;
            };
            img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
    }

    // ----- UI Controls ---------------------------------------------------
    const keyInput    = document.getElementById('secret-key');
    const encryptBtn  = document.getElementById('encrypt-btn');
    const decryptBtn  = document.getElementById('decrypt-btn');
    const downloadBtn = document.getElementById('download-btn');

    encryptBtn.addEventListener('click', () => sendToServer('encrypt'));
    decryptBtn.addEventListener('click', () => sendToServer('decrypt'));

    // ----- Server communication -------------------------------------------
    function sendToServer(mode) {
        const key = parseInt(keyInput.value, 10);
        if (isNaN(key) || key < 0 || key > 255) {
            alert('Key must be a number between 0 and 255.');
            return;
        }

        // Grab the original image from the hidden source canvas
        // (if the user already encrypted, sourceCanvas still holds the original)
        const dataURL = sourceCanvas.toDataURL('image/png');
        const blob    = dataURLtoBlob(dataURL);
        const form    = new FormData();
        form.append('file', blob, 'uploaded.png');
        form.append('key', key);
        form.append('mode', mode);

        // Show a minimal “working” visual cue
        encryptBtn.disabled = decryptBtn.disabled = true;
        downloadBtn.disabled = true;

        fetch('/process', {
            method: 'POST',
            body: form
        })
        .then(resp => {
            if (!resp.ok) return resp.json().then(err => { throw err; });
            return resp.blob();
        })
        .then(blob => {
            // Convert returned PNG back to canvas image
            const img = new Image();
            img.onload = () => {
                // Resize canvases to returned image size (should match original)
                outputCanvas.width = img.width;
                outputCanvas.height = img.height;
                ctxOutput.drawImage(img, 0, 0);
                downloadBtn.disabled = false;
            };
            img.src = URL.createObjectURL(blob);
        })
        .catch(err => {
            console.error(err);
            alert(err.error || 'Something went wrong on the server.');
        })
        .finally(() => {
            encryptBtn.disabled = false;
            decryptBtn.disabled = false;
        });
    }

    // Helper: turn a dataURL into a Blob (required for FormData)
    function dataURLtoBlob(dataurl) {
        const parts = dataurl.split(',');
        const mime  = parts[0].match(/:(.*?);/)[1];
        const b64   = atob(parts[1]);
        const len   = b64.length;
        const u8arr = new Uint8Array(len);
        for (let i = 0; i < len; ++i) u8arr[i] = b64.charCodeAt(i);
        return new Blob([u8arr], { type: mime });
    }

    // ----- Download button (download the currently displayed image) -----
    downloadBtn.addEventListener('click', () => {
        const link = document.createElement('a');
        link.download = 'iCrypt_output.png';
        link.href = outputCanvas.toDataURL('image/png');
        link.click();
    });

    // Enable/disable UI controls depending on if an image is loaded
    function enableButtons(state) {
        encryptBtn.disabled = !state;
        decryptBtn.disabled = !state;
        downloadBtn.disabled = true;
    }

    // Initial state – no image loaded yet
    enableButtons(false);
});