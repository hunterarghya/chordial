const tracks = [
  {
    title: 'Acoustic Breeze',
    artist: 'Bensound',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
  },
  {
    title: 'Sunny Mood',
    artist: 'Bensound',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
  },
  {
    title: 'Jazz Piano',
    artist: 'Bensound',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
  }
];

const audio = document.getElementById('audio');
const playButton = document.getElementById('play');
const prevButton = document.getElementById('prev');
const nextButton = document.getElementById('next');
const playlistEl = document.getElementById('playlist');
const titleEl = document.getElementById('track-title');
const artistEl = document.getElementById('track-artist');
const progressFill = document.getElementById('progress-fill');

let currentIndex = 0;
let isPlaying = false;

function formatTime(seconds) {
  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${min}:${sec}`;
}

function loadTrack(index) {
  const track = tracks[index];
  audio.src = track.src;
  titleEl.textContent = track.title;
  artistEl.textContent = track.artist;
  updatePlaylistUI();
}

function updatePlaylistUI() {
  const items = playlistEl.querySelectorAll('li');
  items.forEach((item, index) => {
    item.classList.toggle('active', index === currentIndex);
  });
}

function createPlaylist() {
  tracks.forEach((track, index) => {
    const li = document.createElement('li');
    li.textContent = track.title;
    const badge = document.createElement('span');
    badge.textContent = track.artist;
    li.appendChild(badge);
    li.addEventListener('click', () => {
      currentIndex = index;
      loadTrack(currentIndex);
      playAudio();
    });
    playlistEl.appendChild(li);
  });
}

function playAudio() {
  audio.play();
  isPlaying = true;
  playButton.textContent = '⏸';
}

function pauseAudio() {
  audio.pause();
  isPlaying = false;
  playButton.textContent = '▶️';
}

function togglePlay() {
  if (isPlaying) {
    pauseAudio();
  } else {
    playAudio();
  }
}

function prevTrack() {
  currentIndex = (currentIndex - 1 + tracks.length) % tracks.length;
  loadTrack(currentIndex);
  playAudio();
}

function nextTrack() {
  currentIndex = (currentIndex + 1) % tracks.length;
  loadTrack(currentIndex);
  playAudio();
}

playButton.addEventListener('click', togglePlay);
prevButton.addEventListener('click', prevTrack);
nextButton.addEventListener('click', nextTrack);

audio.addEventListener('timeupdate', () => {
  if (audio.duration) {
    const percent = (audio.currentTime / audio.duration) * 100;
    progressFill.style.width = `${percent}%`;
  }
});

audio.addEventListener('ended', nextTrack);

createPlaylist();
loadTrack(currentIndex);
