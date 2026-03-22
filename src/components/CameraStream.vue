<script setup lang="ts">
// import cv from '/opencv.js';
import { computed, effect, ref, useTemplateRef } from 'vue';
import { debugMats, drawMat, motionDetection, newMat } from './MotionDetection';
import { startRecording, stopRecording } from './startRecording';

const debug = false
const FPS = 30;
debugMats(debug)
const _cv = ref<any>(undefined);
const size = ref({ width: 200, height: 200, count: 0 });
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

  const _video = document.getElementById("videoInput"); // video is the id of video tag
  navigator.mediaDevices.getUserMedia({ video: true, audio: false })
    .then(function (stream) {
      _video.srcObject = stream;
      _video.play();
      video.value = _video

    })
    .catch(function (err) {
      console.log("An error occurred! " + err);
    });
}, _cv)


function setSize() {
  const rect = video.value.getBoundingClientRect()
  const { width, height } = rect
  if (
    width != size.value.width ||
    height != size.value.height
  ) {

    size.value.width = width
    size.value.height = height
    setTimeout(setSize, 100);
    return

  } else if (size.value.count < 10) {

    size.value.count++
    setTimeout(setSize, 100);
    return
  }

  motionDetectionFrame.value.style.width = width
  motionDetectionFrame.value.style.height = height
  setTimeout(processVideo, 0);
}

effect(() => {
  if (!video.value) return

  function processVideo() {
    // setSize()
    // const { width, height } = video.value.getBoundingClientRect()
    const width = size.value.width, height = size.value.height
    // const width = 500, height = 500
    const context = canvasFrame.value?.getContext("2d");
    const src = new cv.Mat(height, width, cv.CV_8UC4)
    let begin = Date.now();
    if (context) {
      context.drawImage(video.value, 0, 0, width, height);
      src.data.set(context.getImageData(0, 0, width, height).data);
    }
    const matWithMotion = motionDetection(src)

    // drawMat(src, "canvasFrame"); 
    drawMat(matWithMotion, "motionDetectionFrame");
    // matWithMotion.delete()
    setTimeout(() => matWithMotion.delete(), 1000);
    // schedule next one.
    // let delay = 1000 / FPS - (Date.now() - begin);
    let delay = 1000 / FPS;
    // setTimeout(processVideo, delay);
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
  <div :class="{ 'debug': debug }">
    <button v-on:click="record">record</button>
    <button v-on:click="stop">stop</button>
    <video id="recording" ref="recording" width="160" height="120" controls></video>
    <a id="downloadButton" ref="downloadButton" class="button">Download</a>
    <video id="videoInput" ref="videoInput" class="videoInput" />
    <canvas id="canvasFrame" ref="canvasFrame" class="canvasFrame" />
    <canvas id="motionDetectionFrame" ref="motionDetectionFrame" class="motionDetectionFrame" />
    <canvas id="gray" ref="gray" class="imgcanvas" />
    <canvas id="blur" ref="blur" class="imgcanvas" />
    <canvas id="lastFrame" ref="lastFrame" class="imgcanvas" />
    <canvas id="absdiff" ref="absdiff" class="imgcanvas" />
    <canvas id="threshold" ref="threshold" class="imgcanvas" />
    <canvas id="dilate" ref="dilate" class="imgcanvas" />
    <canvas id="contours" ref="contours" class="imgcanvas" />
  </div>
</template>


<style>
/* .videoInput, */
.canvasFrame {
  visibility: hidden;
  position: absolute;
}

.imgcanvas {
  display: none;
}

.debug.imgcanvas {
  display: block;
}

/* .motionDetectionFrame {
  width: 100%;
  height: 100%;
} */
</style>
