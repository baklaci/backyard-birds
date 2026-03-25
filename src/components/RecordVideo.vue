<script setup lang="ts">
// import cv from '/opencv.js';
import { useTemplateRef } from 'vue';
import { startRecording, stopRecording, isRecording, timelaps } from './startRecording';


const props = defineProps<{
  video: HTMLVideoElement,
  debug?: boolean,
}>()

const downloadButton = useTemplateRef("downloadButton")!;
const recording = useTemplateRef("recording")!;

function record() {
  startRecording(props.video.captureStream())
}

defineExpose({ record, save, isRecording, timelaps })

function save() {
  const recordedChunks = stopRecording()
  const recordedBlob = new Blob(recordedChunks, { type: "video/webm" });
  console.log("recordedChunks:", recordedChunks);
  recording.value!.src = URL.createObjectURL(recordedBlob);
  downloadButton.value!.href = URL.createObjectURL(recordedBlob);
  downloadButton.value!.download = "RecordedVideo.webm";
  downloadButton.value?.click()
}



</script>

<template>

  <div :class="{ 'record': 1, 'debug': debug }">
    <button v-on:click="record">record</button>
    <button v-on:click="save">stop</button>
    <video id="recording" ref="recording" width="160" height="120" controls></video>
    <a id="downloadButton" ref="downloadButton" class="button">Download</a>
  </div>

</template>


<style scoped>
.record {
  display: none;
}

.debug.record {
  display: block;
}
</style>
