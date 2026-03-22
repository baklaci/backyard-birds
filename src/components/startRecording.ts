var recorder: MediaRecorder = null;
var data = [];
export function startRecording(stream) {
  if (recorder) recorder.stop();
  data = [];
  recorder = new MediaRecorder(stream);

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
  return data;
}
