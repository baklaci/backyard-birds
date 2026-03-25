type Mat = any;

export var debug = false;
export function debugMats(val) {
  debug = val;
}
var lastFrame: Mat = undefined;

export function motionDetection(frame: Mat) {
  const { width, height } = frame.size();
  const gray = newMat(width, height);
  cv.cvtColor(frame, gray, cv.COLOR_RGBA2GRAY);
  if (debug) drawMat(gray, "gray");
  const blur = newMat(width, height);
  cv.GaussianBlur(gray, blur, new cv.Size(21, 21), 0, 0, cv.BORDER_DEFAULT);
  // gray.cvtColor("CV_BGR2GRAY");
  // gray.gaussianBlur([21, 21]);
  if (!lastFrame) {
    lastFrame = blur;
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

  if (debug) drawMat(blur, "blur");
  if (debug) drawMat(lastFrame, "lastFrame");
  const absdiff = new cv.Mat();
  //compute difference between first frame and current frame
  cv.absdiff(lastFrame, blur, absdiff);
  if (debug) drawMat(absdiff, "absdiff");
  // const thresh = frameDelta.threshold(25, 255);
  const threshold = newMat(width, height);
  cv.threshold(absdiff, threshold, 25, 255, cv.THRESH_BINARY);
  if (debug) drawMat(threshold, "threshold");
  const dilate = newMat(width, height);
  let M = cv.Mat.ones(5, 5, cv.CV_8U);
  let anchor = new cv.Point(-1, -1);
  cv.dilate(
    threshold,
    dilate,
    M,
    anchor,
    2,
    cv.BORDER_CONSTANT,
    cv.morphologyDefaultBorderValue(),
  );
  if (debug) drawMat(dilate, "dilate");
  // thresh.dilate(2);
  let contours = new cv.MatVector();
  let hierarchy = new cv.Mat();
  cv.findContours(
    dilate,
    contours,
    hierarchy,
    cv.RETR_CCOMP,
    cv.CHAIN_APPROX_SIMPLE,
  );
  // var cnts = threshold.findContours();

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
  }
  const cnt = contours.get(0);
  let obj = undefined;
  if (cnt) {
    const rect = cv.boundingRect(cnt);
    const point1 = new cv.Point(rect.x, rect.y);
    const point2 = new cv.Point(rect.x + rect.width, rect.y + rect.height);
    cv.rectangle(
      frame,
      point1,
      point2,
      new cv.Scalar(255, 0, 0),
      2,
      cv.LINE_AA,
      0,
    );
    cnt.delete();
    obj = { ...rect };
  }

  contours.delete();
  hierarchy.delete();
  gray.delete();
  absdiff.delete();
  threshold.delete();
  dilate.delete();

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
  lastFrame = blur;
  return obj;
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
