const file = document.getElementById("file");
const audio = document.getElementById("audio");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const spotifyCaptureBtn = document.getElementById("spotifyCaptureBtn")

spotifyCaptureBtn.addEventListener("click", async () => {

      try {

        const stream = await navigator.mediaDevices.getDisplayMedia({

          video: true,
          audio: true

        });

        const audioTracks = stream.getAudioTracks();
        if (audioTracks.length === 0) {

          alert("tick the 'share page audio' in the selection window.")
          return;

        }

        if (!audioCtx) {

          audioCtx = new AudioContext();
          analyzer = audioCtx.createAnalyser();
          analyzer.fftSize = 256;
          data = new Uint8Array(analyzer.frequencyBinCount)

        }

        const streamSource = audioCtx.createMediaStreamSource(stream)
        streamSource.connect(analyzer);

        audioCtx.resume();
        draw();

        audioTracks[0].onended = () => {

          stream.getTracks().forEach(track => track.stop());

        };

      } catch (err) {

        console.error("error: cancelled or non suported capture.", err);

      }
})


let isCircular = false;
const toggleModeBtn = document.getElementById("toggleModeBtn")

toggleModeBtn.addEventListener("click", () =>{

    isCircular = !isCircular
    toggleModeBtn.textContent = isCircular ? "mode: circle" : "mode: bars";

  canvas.width = isCircular ? 440 : 800;
  canvas.height = isCircular ? 440 : 300;

});

function draw() {

  requestAnimationFrame(draw);
  analyzer.getByteFrequencyData(data)
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (isCircular) {

    drawCircular();
  } else{

    drawBars();

  }

}

function drawBars() {

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const barWidth = canvas.width / data.length;

  for (let i = 0; i < data.length; i++) {
    const height = data[i];

    const light = 20 + (i / data.length) * 50;
    ctx.fillStyle = `hsl(0, 0%, ${light}%)`;

    ctx.fillRect(i * barWidth, canvas.height - height, barWidth - 1, height);

}
}

function drawCircular() {

  const centerX = canvas.width/2
  const centerY = canvas.height/2
  const radius = 100;

  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "hsla(0, 0%, 40%, 0.4)";
  ctx.lineWidth = 2;
  ctx.stroke();


  for (let i = 0; i < data.length; i++) {

    const barHeight = data[i] * 0.6;
    const angle = (i / data.length) * Math.PI * 2;

    const xStart = centerX + Math.cos(angle) * radius;
    const yStart = centerY + Math.sin(angle) * radius;
    const xEnd = centerX + Math.cos(angle) * (radius + barHeight);
    const yEnd = centerY + Math.sin(angle) * (radius + barHeight);

    const light = 20 + (i / data.length) * 50;
    ctx.strokeStyle = `hsl(0, 0%, ${light}%)`;

    ctx.lineWidth = 3;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(xStart, yStart);
    ctx.lineTo(xEnd, yEnd);
    ctx.stroke();
   

  }

}
file.onchange = () => {
  if (!file.files.length) return;

  audio.src = URL.createObjectURL(file.files[0]);
};

let audioCtx;
let analyzer;
let data;

audio.onplay = () => {
  if (!audioCtx) {
    audioCtx = new AudioContext();

    const source = audioCtx.createMediaElementSource(audio);
    analyzer = audioCtx.createAnalyser();

    source.connect(analyzer);
    analyzer.connect(audioCtx.destination);

    analyzer.fftSize = 256;

    data = new Uint8Array(analyzer.frequencyBinCount);

    draw();
  }

  audioCtx.resume();
};


