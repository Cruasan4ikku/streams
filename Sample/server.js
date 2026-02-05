const video = document.getElementById('video');
const playBtn = document.getElementById('playBtn');
const uidInput = document.getElementById('uidInput');

let hls;

playBtn.addEventListener('click', () => {
  const uid = uidInput.value.trim();
  if (!uid) {
    alert("Enter a UID");
    return;
  }

  const m3u8Url = `https://customer-ponh772jlaezhbud.cloudflarestream.com/hls/${uid}/master.m3u8`;
  console.log("Loading:", m3u8Url);

  if (hls) {
    hls.destroy();
    hls = null;
  }

  if (video.canPlayType('application/vnd.apple.mpegurl')) {
    video.src = m3u8Url;
    video.play();
    return;
  }

  if (Hls.isSupported()) {
    hls = new Hls();
    hls.loadSource(m3u8Url);
    hls.attachMedia(video);

    hls.on(Hls.Events.MANIFEST_PARSED, () => video.play());
    hls.on(Hls.Events.ERROR, (event, data) => {
      console.error('HLS error:', data);
      alert('Error loading video. Check console for details.');
    });
  } else {
    alert('HLS not supported in this browser');
  }
});
