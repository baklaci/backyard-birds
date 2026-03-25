type Mat = any;

export const canvases: Record<string, Mat> = {
  gray: null,
  blur: null,
  lastFrame: null,
  absdiff: null,
  threshold: null,
  dilate: null,
};
export var debug = false;
export function debugMats(val) {
  debug = val;
}
var lastFrame: Mat = undefined;

export function motionDetection(frame: Mat) {
  try {
    const { width, height } = frame.size();
    canvases.gray = newMat(width, height);
    cv.cvtColor(frame, canvases.gray, cv.COLOR_RGBA2GRAY);
    debugMat(canvases.gray, "gray");
    canvases.blur = newMat(width, height);
    cv.GaussianBlur(
      canvases.gray,
      canvases.blur,
      new cv.Size(21, 21),
      0,
      0,
      cv.BORDER_DEFAULT,
    );
    // gray.cvtColor("CV_BGR2GRAY");
    // gray.gaussianBlur([21, 21]);
    if (!lastFrame) {
      lastFrame = canvases.blur;
      return lastFrame;
    }
    /*  else {
    const blurSize = blur.size();
    const lastFrameSize = lastFrame.size();
    if (
      blurSize.width != lastFrameSize.width ||
      blurSize.height != lastFrameSize.height
    ) {
      lastFrame = blur;
      return frame;
    }
  } */

    debugMat(canvases.blur, "blur");
    debugMat(lastFrame, "lastFrame");
    canvases.absdiff = newMat(width, height);
    //compute difference between first frame and current frame
    cv.absdiff(lastFrame, canvases.blur, canvases.absdiff);
    debugMat(canvases.absdiff, "absdiff");
    // const thresh = frameDelta.threshold(25, 255);
    canvases.threshold = newMat(width, height);
    cv.threshold(
      canvases.absdiff,
      canvases.threshold,
      25,
      255,
      cv.THRESH_BINARY,
    );
    debugMat(canvases.threshold, "threshold");
    canvases.dilate = newMat(width, height);
    let M = cv.Mat.ones(5, 5, cv.CV_8U);
    let anchor = new cv.Point(-1, -1);
    cv.dilate(
      canvases.threshold,
      canvases.dilate,
      M,
      anchor,
      2,
      cv.BORDER_CONSTANT,
      cv.morphologyDefaultBorderValue(),
    );
    debugMat(canvases.dilate, "dilate");
    // thresh.dilate(2);
    let contours = new cv.MatVector();
    let hierarchy = new cv.Mat();
    cv.findContours(
      canvases.dilate,
      contours,
      hierarchy,
      cv.RETR_CCOMP,
      cv.CHAIN_APPROX_SIMPLE,
    );
    // var cnts = threshold.findContours();
    let obj = undefined;
    let point1 = new cv.Point(width, height);
    let point2 = new cv.Point(-1, -1);
    for (let i = 0; i < contours.size(); ++i) {
      cv.drawContours(
        frame,
        contours,
        i,
        new cv.Scalar(0, 0, 0),
        1,
        cv.LINE_8,
        hierarchy,
        100,
      );
      const cnt = contours.get(i);

      const rect = cv.boundingRect(cnt);
      point1.x = Math.min(rect.x, point1.x);
      point1.y = Math.min(rect.y, point1.y);
      point2.x = Math.max(rect.x + rect.width, point2.x);
      point2.y = Math.max(rect.y + rect.height, point2.y);

      cnt.delete();
    }
    if (contours.size()) {
      cv.rectangle(
        frame,
        point1,
        point2,
        new cv.Scalar(255, 0, 0),
        2,
        cv.LINE_AA,
        0,
      );
      obj = { x: point1.x, y: point1.y, width: point2.x, height: point2.y };
    }

    contours.delete();
    hierarchy.delete();
    canvases.gray?.delete();
    canvases.absdiff?.delete();
    canvases.threshold?.delete();
    canvases.dilate?.delete();

    /* for (let i = 0; i < contours.size(); i++) {
    if (contours.area(i) < 500) {
      continue;
    }

    frame.putText(
      "Motion Detected",
      10,
      20,
      cv.FONT_HERSHEY_SIMPLEX,
      [0, 0, 255],
      0.75,
      2,
    );
  } */
    lastFrame.delete();
    lastFrame = canvases.blur;
    return obj;
  } catch (e) {
    console.error(e);
    return undefined;
  }
}

export function newMat(width: number, height: number) {
  return new cv.Mat(height, width, cv.CV_8UC4);
}
export function copyMat(mat: Mat) {
  const { width, height } = mat.size();
  const _mat = newMat(width, height);
  mat.copyTo(_mat);
  return _mat;
}

export function drawMat(mat: Mat, name: string) {
  mat = copyMat(mat);
  cv.imshow(name, mat);
  mat.delete();
}
export function debugMat(mat: Mat, name: string) {
  if (!debug) return;
  mat = copyMat(mat);
  cv.putText(
    mat,
    name,
    new cv.Point(-1, 100),
    cv.FONT_HERSHEY_SIMPLEX,
    1,
    new cv.Scalar(0, 0, 0),
    // [255, 255, 255, 1],
    2,
    cv.LINE_AA,
  );
  cv.imshow(name, mat);
  mat.delete();
}
