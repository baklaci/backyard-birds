var recorder: MediaRecorder = null;
var data = [];
var startRecordingTime = 0;

export function startRecording(stream) {
  if (recorder) recorder.stop();
  data = [];
  recorder = new MediaRecorder(stream);
  startRecordingTime = new Date().getTime();

  console.log("startRecording:", stream);
  recorder.ondataavailable = (event) => {
    console.log("ondataavailable:", event);
    data.push(event.data);
  };
  recorder.start(1000);
}

export function stopRecording() {
  console.log("stopRecording:", recorder.state);
  recorder.stop();
  startRecordingTime = 0;

  return data;
}

export const isRecording = () => recorder?.state === "recording";
export const timelaps = () => {
  if (!startRecordingTime) return -1;
  return new Date().getTime() - startRecordingTime;
};
