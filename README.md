# Chordial 🎸

A lightweight, real-time web application that listens to your guitar through the browser microphone and identifies the chords being played.

---

## 📋 Features

- **Real-Time Audio Analysis**: Captures live guitar audio using the browser's Web Audio API (`AudioContext` & `AnalyserNode`).
- **Frequency & Peak Detection**: Utilizes high-resolution FFT (8192 bin size) to detect resonant peaks within the guitar fundamental range (75 Hz – 1000 Hz).
- **Pitch Class Recognition**: Converts prominent peak frequencies into MIDI note values and pitch names ($C, C^\sharp, D \dots B$).
- **Chord Template Matching**: Compares detected pitch classes against chord definitions (Major and Minor triads) to identify the played chord with confidence scoring.
- **Zero Dependencies**: Pure HTML5, CSS3, and Vanilla JavaScript—no external frameworks or build steps required.

---

## 📂 Project Structure

```text
chordial/
├── brute_force/
│   ├── index.html     # Main HTML structure and UI
│   ├── style.css      # Modern dark-mode responsive styles
│   └── app.js         # Web Audio API pipeline & chord detection logic
└── README.md          # Project documentation
```

---

## 🚀 Getting Started / How to Run

Because the app requires microphone access via `navigator.mediaDevices.getUserMedia`, modern browsers enforce a **secure context** (`http://localhost` or `https://`). Running via a local web server is recommended.

### Option 1: VS Code / IDE Live Server (Recommended)
1. Install the **Live Server** extension in VS Code.
2. Open `brute_force/index.html`.
3. Right-click and choose **"Open with Live Server"** (or click **Go Live** on the bottom status bar).
4. The app will launch at `http://127.0.0.1:5500/brute_force/index.html`.

### Option 2: Python HTTP Server
Run from the root directory in your terminal:
```bash
# Navigate to brute_force folder
cd brute_force

# Start local server
python -m http.server 8000
```
Open your browser and navigate to: [http://localhost:8000](http://localhost:8000)

### Option 3: Node.js Serve
```bash
cd brute_force
npx serve .
```
Then visit the local port displayed in the console.

### Option 4: Direct File Opening (Quick Test)
- Double-click `brute_force/index.html` to open it directly in your browser.
- *Note:* Depending on your browser's security settings, microphone permissions may be blocked on `file://` URLs. If this occurs, use one of the local server options above.

---

## 🧠 How It Works (Audio Pipeline)

1. **Audio Ingestion**: `navigator.mediaDevices.getUserMedia({ audio: true })` captures raw microphone input.
2. **Frequency Analysis**: Audio is passed to an `AnalyserNode` configured with an FFT size of `8192` and smoothing constant of `0.75`.
3. **Bandpass & Peak Finding**: Scans the frequency spectrum between 75 Hz and 1000 Hz for local volume peaks exceeding the noise threshold (-65 dB).
4. **Frequency-to-Pitch Conversion**:
   $$\text{MIDI} = \text{round}\left(69 + 12 \times \log_2\left(\frac{f}{440}\right)\right)$$
5. **Chord Matching**: Matches unique pitch classes against chord templates (e.g., $C\text{ Major} = [C, E, G]$). If the match score meets the threshold ($\ge 66\%$), the chord name is displayed on screen.

---

## 💡 Tips for Best Results

- **Strum Cleanly**: Play one clean chord at a time and let it ring out.
- **Microphone Proximity**: Keep your guitar close to the microphone, avoiding background noise or excessive room reverb.
- **Supported Chords**: Currently supports common Major and Minor triads ($C, D, E, F, G, A$). Additional chord types (7ths, inversions) can be added to the chord template list in `brute_force/app.js`.

---

## 📄 License

MIT License
