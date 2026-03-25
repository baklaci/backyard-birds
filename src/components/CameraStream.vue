<script setup lang="ts">
// import cv from '/opencv.js';
import { computed, effect, ref, useTemplateRef } from 'vue';
import { canvases, debugMats, drawMat, motionDetection, newMat } from './MotionDetection';
import RecordVideo from './RecordVideo.vue';

const debug = false
const FPS = 30;
debugMats(debug)
const _cv = ref<any>(undefined);
const size = ref({ width: 640, height: 480, count: 0 });
const video = useTemplateRef<HTMLVideoElement>("videoInput");
const canvasFrame = useTemplateRef("canvasFrame")!;
const motionDetectionFrame = useTemplateRef("motionDetectionFrame")!;

const recordVideo = useTemplateRef<typeof RecordVideo>("recordVideo");
const lastRecordTime = ref(0);


function startRecording() {
  recordVideo.value.record()
}

function stopRecording() {
  recordVideo.value.save()
}

const timeout = ref(0);

/**
 * @todo fix openCV loading
 */
effect(() => {
  // set a timeout, it takes some time for opencv.js to load since it's just one massive file
  timeout.value = setInterval(() => {
    try {
      const info = cv.getBuildInformation()
      if (info) {
        _cv.value = 1
        console.log("cv: loaded")
        clearInterval(timeout.value)
      }
    } catch (e) { }
  }, 1000);
})

effect(() => {
  console.log("_cv:effect", _cv.value)
  if (!_cv.value) return


  navigator.mediaDevices.getUserMedia({
    video: {
      facingMode: 'environment'
    }, audio: false
  })
    .then(function (stream) {
      video.value!.srcObject = stream;
      video.value!.play();
      const tracks = stream.getVideoTracks()
      const settings = tracks!.at(-1)!.getSettings();
      const { width = 200, height = 200 } = settings;
      // const { width = 480, height = 640 } = {};
      console.log("stream", tracks.length, settings)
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

const processingVideo = ref(false)
function processVideo() {

  let begin = Date.now();
  const width = size.value.width, height = size.value.height
  // console.log(width, height)
  const context = canvasFrame.value?.getContext("2d", { willReadFrequently: true });
  const src = newMat(width, height)
  if (context) {
    context.drawImage(video.value, 0, 0, width, height);
    src.data.set(context.getImageData(0, 0, width, height).data);
  }
  const rect = motionDetection(src)
  if (debug) console.log("obj:", rect)
  motionRect.value = rect

  drawMat(src, "motionDetectionFrame");
  frameRate.value = Math.round(((Date.now() - begin) + frameRate.value) / 2)
  setTimeout(() => src.delete(), 1000);
}


const frameRate = ref(1000 / FPS)
const intevalTimeout = ref(0)

effect(() => {
  if (!video.value || !_cv.value) return

  function callProcessVideo() {
    if (processingVideo.value) return
    processVideo()
  }
  callProcessVideo()
  clearInterval(intevalTimeout.value)
  intevalTimeout.value = setInterval(callProcessVideo, frameRate.value);
}, video, _cv, frameRate)



const motionRect = ref<IRect>(null);

effect(() => {
  //for now limit the recording
  /*   if (!lastRecordTime.value || new Date().getTime() - lastRecordTime.value < 2 * 60 * 1000) {
      return
    } */
  console.debug(`CameraStream.motionRect:`, { rect: motionRect.value })
  if (!recordVideo.value) return
  //don't trigger record if diff area is too big. Which means, simply the device had moved, not an object in viewport.
  const width = size.value.width, height = size.value.height
  const rect = motionRect.value
  if (rect) {
    const rectArea = rect.width * rect.height
    /**
     * @todo handle rectange operation in JS with a class
     */
    console.debug(`CameraStream.motionRect:`, { rect, rectArea, area: width * height, time: recordVideo.value.timelaps() })
    if ((rectArea / (width * height)) < 0.7) {
      if (!recordVideo.value.isRecording()) {
        startRecording()
        return
      }
    }
  }

  //stop after 10 seconds of video
  if (recordVideo.value.timelaps() > 10 * 1000) {
    stopRecording()
    lastRecordTime.value = new Date().getTime()
  }

}, motionRect)

</script>

<template>
  <div :class="{ 'root': 1, 'debug': debug }" :style="{ '--width': size.width, '--height': size.height }">
    <RecordVideo :debug :video ref="recordVideo" />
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

.imgcanvas {
  display: none;
}

.debug .imgcanvas {
  display: block;
}
</style>
