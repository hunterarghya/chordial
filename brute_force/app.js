
const startBtn = document.getElementById("startBtn");
const statusText = document.getElementById("status");
const chordText = document.getElementById("chord");
const notesText = document.getElementById("notes");

let audioContext;
let analyser;
let dataArray;
let animationId;

const noteNames = [
    "C", "C#", "D", "D#", "E", "F",
    "F#", "G", "G#", "A", "A#", "B"
];

// Common chord templates
const chords = [
    { name: "C", type: "Major", notes: [0, 4, 7] },
    { name: "D", type: "Major", notes: [2, 6, 9] },
    { name: "E", type: "Major", notes: [4, 8, 11] },
    { name: "F", type: "Major", notes: [5, 9, 0] },
    { name: "G", type: "Major", notes: [7, 11, 2] },
    { name: "A", type: "Major", notes: [9, 1, 4] },
    { name: "C", type: "Minor", notes: [0, 3, 7] },
    { name: "D", type: "Minor", notes: [2, 5, 9] },
    { name: "E", type: "Minor", notes: [4, 7, 11] },
    { name: "A", type: "Minor", notes: [9, 0, 4] },
];

startBtn.addEventListener("click", startMicrophone);

async function startMicrophone() {
    try {
        const stream =
            await navigator.mediaDevices.getUserMedia({
                audio: true
            });

        audioContext = new AudioContext();

        const source =
            audioContext.createMediaStreamSource(stream);

        analyser = audioContext.createAnalyser();

        analyser.fftSize = 8192;
        analyser.smoothingTimeConstant = 0.75;

        source.connect(analyser);

        dataArray = new Float32Array(
            analyser.frequencyBinCount
        );

        statusText.textContent = "Listening to your guitar...";
        startBtn.textContent = "Microphone Active";
        startBtn.disabled = true;

        detectLoop();

    } catch (error) {
        statusText.textContent =
            "Could not access microphone. Allow microphone permission and try again.";

        console.error(error);
    }
}

// Convert frequency to a musical note number
function frequencyToMidi(frequency) {
    return Math.round(
        69 + 12 * Math.log2(frequency / 440)
    );
}

// Get the name of a note from its MIDI number
function midiToNote(midi) {
    return noteNames[(midi % 12 + 12) % 12];
}

// Find prominent frequencies in the audio
function detectNotes() {
    analyser.getFloatFrequencyData(dataArray);

    const sampleRate = audioContext.sampleRate;
    const binSize = sampleRate / analyser.fftSize;

    const peaks = [];

    // Search guitar's approximate fundamental range
    for (let i = 1; i < dataArray.length - 1; i++) {
        const frequency = i * binSize;

        if (frequency < 75 || frequency > 1000) {
            continue;
        }

        const current = dataArray[i];

        // Keep local frequency peaks
        if (
            current > dataArray[i - 1] &&
            current > dataArray[i + 1] &&
            current > -65
        ) {
            peaks.push({
                frequency,
                volume: current,
                midi: frequencyToMidi(frequency)
            });
        }
    }

    // Sort loudest first
    peaks.sort((a, b) => b.volume - a.volume);

    // Keep only a few prominent peaks
    const selected = [];

    for (const peak of peaks) {
        const note = midiToNote(peak.midi);

        if (
            !selected.some(
                p => midiToNote(p.midi) === note
            )
        ) {
            selected.push(peak);
        }

        if (selected.length === 6) break;
    }

    return selected;
}

// Compare detected notes against chord templates
function findChord(detectedNotes) {
    if (detectedNotes.length < 2) return null;

    const detectedPitchClasses = new Set(
        detectedNotes.map(p => p.midi % 12)
    );

    let bestChord = null;
    let bestScore = 0;

    for (const chord of chords) {
        const matched = chord.notes.filter(
            note => detectedPitchClasses.has(note)
        ).length;

        const score = matched / chord.notes.length;

        if (score > bestScore) {
            bestScore = score;
            bestChord = chord;
        }
    }

    // Avoid displaying a chord with too few matching notes
    if (bestScore < 0.66) return null;

    return bestChord;
}

function detectLoop() {
    animationId = requestAnimationFrame(detectLoop);

    const detectedNotes = detectNotes();

    if (detectedNotes.length === 0) {
        chordText.textContent = "---";
        notesText.textContent = "No clear notes detected";
        return;
    }

    const chord = findChord(detectedNotes);

    notesText.textContent = [
        ...new Set(detectedNotes.map(p => midiToNote(p.midi)))
    ].join(" · ");

    if (chord) {
        chordText.textContent =
            `${chord.name} ${chord.type}`;
    } else {
        chordText.textContent = "Analyzing...";
    }
}