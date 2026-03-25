<script setup lang="ts">
// import cv from '/opencv.js';
import { computed, effect, ref, useTemplateRef } from 'vue';
import { canvases, debugMats, drawMat, motionDetection, newMat } from './MotionDetection';
import { startRecording, stopRecording } from './startRecording';

const debug = false
const FPS = 30;
debugMats(debug)
const _cv = ref<any>(undefined);
const size = ref({ width: 640, height: 480, count: 0 });
const video = ref<HTMLElement>(null);
const canvasFrame = useTemplateRef("canvasFrame")!;
const motionDetectionFrame = useTemplateRef("motionDetectionFrame")!;
const downloadButton = useTemplateRef("downloadButton")!;
const recording = useTemplateRef("recording")!;

effect(() => {
  // set a timeout, it takes some time for opencv.js to load since it's just one massive file
  setTimeout(() => {
    try {
      const info = cv.getBuildInformation()
      if (info) {
        _cv.value = cv
        console.log("cv:", cv)
      }
    } catch (e) { }
  }, 1000);
})

effect(() => {
  if (!_cv.value) return
  const cv = _cv.value

  const _video = document.getElementById("videoInput")! as HTMLVideoElement; // video is the id of video tag
  navigator.mediaDevices.getUserMedia({ video: true, audio: false })
    .then(function (stream) {
      _video.srcObject = stream;
      _video.play();
      video.value = _video
      const { width = 200, height = 200 } = stream.getVideoTracks()![0]!.getSettings();
      size.value.width = width
      size.value.height = height

      if (canvasFrame.value) {
        canvasFrame.value.width = width
        canvasFrame.value.height = height
      }
    })
    .catch(function (err) {
      console.log("An error occurred! " + err);
    });
}, _cv)



effect(() => {
  if (!video.value) return

  function processVideo() {
    // setSize()
    // const { width, height } = video.value.getBoundingClientRect()
    const width = size.value.width, height = size.value.height
    // console.log(width, height)
    const context = canvasFrame.value?.getContext("2d", { willReadFrequently: true });
    const src = new cv.Mat(height, width, cv.CV_8UC4)
    let begin = Date.now();
    if (context) {
      context.drawImage(video.value, 0, 0, width, height);
      src.data.set(context.getImageData(0, 0, width, height).data);
    }
    const obj = motionDetection(src)
    // console.log("obj:", obj)
    drawMat(src, "motionDetectionFrame");
    setTimeout(() => src.delete(), 1000);
  }


  // setSize()
  // setTimeout(processVideo, 0);
  setInterval(processVideo, 1000 / FPS);
}, video)

function record() {
  startRecording(video.value.captureStream())
}
function stop() {
  const recordedChunks = stopRecording()
  const recordedBlob = new Blob(recordedChunks, { type: "video/webm" });
  console.log("recordedChunks:", recordedChunks);
  recording.value.src = URL.createObjectURL(recordedBlob);
  downloadButton.value.href = URL.createObjectURL(recordedBlob);
  downloadButton.value.download = "RecordedVideo.webm";
}

</script>

<template>
  <div :class="{ 'root': 1, 'debug': debug }" :style="{ '--width': size.width, '--height': size.height }">
    <div class="record">
      <button v-on:click="record">record</button>
      <button v-on:click="stop">stop</button>
      <video id="recording" ref="recording" width="160" height="120" controls></video>
      <a id="downloadButton" ref="downloadButton" class="button">Download</a>
    </div>
    <video id="videoInput" ref="videoInput" class="videoInput" />
    <canvas id="canvasFrame" ref="canvasFrame" class="canvasFrame" />
    <canvas id="motionDetectionFrame" ref="motionDetectionFrame" class="motionDetectionFrame" />
    <canvas v-for="(item, key) in canvases" :key class="imgcanvas" :id="key" :ref="key" />
  </div>
</template>


<style scoped>
.root {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(var(--width), 1fr));
  width: 100vw;
  align-content: center;
}

.videoInput,
.canvasFrame {
  visibility: hidden;
  position: absolute;
}

canvas {
  width: var(--width);
  height: var(--height);
  grid-template-columns: auto;
  display: flex;
  flex-direction: column;
}

.imgcanvas,
.record {
  display: none;
}

.debug .imgcanvas,
.debug .record {
  display: block;
}

/* .motionDetectionFrame {
  width: 100%;
  height: 100%;
} */
</style>
