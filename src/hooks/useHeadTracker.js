import { useState, useEffect, useRef } from 'react';
import { FilesetResolver, FaceLandmarker } from '@mediapipe/tasks-vision';

export const useHeadTracker = (isActive = true) => {
    const [headCursor, setHeadCursor] = useState(null);
    const [isBlinking, setIsBlinking] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const faceLandmarkerRef = useRef(null);
    const videoRef = useRef(null);
    const requestRef = useRef(null);
    const lastVideoTimeRef = useRef(-1);

    // Stability & History
    const historyRef = useRef([]);
    const HISTORY_SIZE = 25;
    const neutralRef = useRef({ yaw: 0, pitch: 0 });
    const calibratedRef = useRef(false);

    useEffect(() => {
        if (!isActive) return;

        const initMediaPipe = async () => {
            console.log("🚀 Init MediaPipe...");
            try {
                // 1. Explicitly versioned WASM to prevent 'NULL' errors
                const vision = await FilesetResolver.forVisionTasks(
                    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
                );

                // 2. Load model with CPU fallback for stability
                faceLandmarkerRef.current = await FaceLandmarker.createFromOptions(vision, {
                    baseOptions: {
                        modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
                        delegate: "CPU" // FORCE CPU: Much more stable for live demos than GPU
                    },
                    outputFaceBlendshapes: true,
                    runningMode: "VIDEO",
                    numFaces: 1
                });

                console.log("✅ MediaPipe Loaded (CPU Mode)");
                startWebcam();
            } catch (err) {
                console.error("🛑 MediaPipe Init Failed:", err);
                setError("Failed to load tracking model.");
            }
        };

        initMediaPipe();
        return () => stopWebcam();
    }, [isActive]);

    const startWebcam = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: 640, height: 480 }
            });
            console.log("✅ Webcam Stream Acquired");
            const video = document.createElement('video');
            video.srcObject = stream;
            video.autoplay = true;
            video.playsInline = true;
            videoRef.current = video;

            video.onloadeddata = () => {
                console.log("✅ Webcam Data Loaded - Starting Prediction");
                setLoading(false);
                predictWebcam();
            };
        } catch (err) {
            console.error("🛑 Webcam Error:", err);
            setError("Webcam access denied.");
        }
    };

    const predictWebcam = () => {
        if (!videoRef.current || !faceLandmarkerRef.current) return;

        // CRITICAL FIX: MediaPipe crashes if video has 0 dimensions
        if (videoRef.current.videoWidth === 0 || videoRef.current.videoHeight === 0) {
            requestRef.current = requestAnimationFrame(predictWebcam);
            return;
        }

        const startTimeMs = performance.now();
        if (lastVideoTimeRef.current !== videoRef.current.currentTime) {
            lastVideoTimeRef.current = videoRef.current.currentTime;

            try {
                const results = faceLandmarkerRef.current.detectForVideo(videoRef.current, startTimeMs);
                if (results.faceLandmarks?.[0]) {
                    processLandmarks(results.faceLandmarks[0], results.faceBlendshapes[0]);
                }
            } catch (e) {
                console.warn("Detection frame skipped");
            }
        }
        requestRef.current = requestAnimationFrame(predictWebcam);
    };

    const processLandmarks = (landmarks, blendshapes) => {
        const nose = landmarks[1];
        const leftEar = landmarks[234];
        const rightEar = landmarks[454];

        const midEarX = (leftEar.x + rightEar.x) / 2;
        const midEarY = (leftEar.y + rightEar.y) / 2;

        const yaw = (nose.x - midEarX) * 100;
        const pitch = (nose.y - midEarY) * 100;

        if (!calibratedRef.current) {
            console.log("🎯 Calibrated Neutral:", { yaw, pitch });
            neutralRef.current = { yaw, pitch };
            calibratedRef.current = true;
        }

        const activeYaw = yaw - neutralRef.current.yaw;
        const activePitch = pitch - neutralRef.current.pitch;

        // "Snapping" Sensitivity
        const SENSITIVITY = 25;
        const targetX = (window.innerWidth / 2) + (activeYaw * SENSITIVITY);
        const targetY = (window.innerHeight / 2) + (activePitch * SENSITIVITY);

        historyRef.current.push({ x: targetX, y: targetY });
        if (historyRef.current.length > HISTORY_SIZE) historyRef.current.shift();

        const avg = historyRef.current.reduce((acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }), { x: 0, y: 0 });
        const smoothX = avg.x / historyRef.current.length;
        const smoothY = avg.y / historyRef.current.length;

        if (!isNaN(smoothX) && !isNaN(smoothY)) {
            setHeadCursor({
                x: Math.max(0, Math.min(window.innerWidth, smoothX)),
                y: Math.max(0, Math.min(window.innerHeight, smoothY))
            });
        }

        // Select (Blink) Logic
        if (blendshapes?.categories) {
            const bL = blendshapes.categories.find(c => c.categoryName === 'eyeBlinkLeft')?.score || 0;
            const bR = blendshapes.categories.find(c => c.categoryName === 'eyeBlinkRight')?.score || 0;
            setIsBlinking(bL > 0.4 && bR > 0.4);
        }
    };

    const stopWebcam = () => {
        console.log("🛑 Stopping Webcam");
        videoRef.current?.srcObject?.getTracks().forEach(t => t.stop());
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };

    return { headCursor, isBlinking, loading, error };
};