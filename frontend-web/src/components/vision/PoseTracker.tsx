// src/components/vision/PoseTracker.tsx
"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { Video, VideoOff, ShieldCheck, AlertTriangle, PlusCircle } from "lucide-react";
import type { ExerciseItem } from "@/data/exercisesData";

interface PoseLandmark {
  x: number;
  y: number;
  z?: number;
  visibility?: number;
}

interface PoseTrackerProps {
  exercise: ExerciseItem;
  isSessionActive: boolean;
  onRepCompleted: () => void;
  onTelemetryUpdate: (angle: number, formStatus: string, accuracy: number) => void;
}

function calculateAngle(a: PoseLandmark, b: PoseLandmark, c: PoseLandmark): number {
  const radians =
    Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let angle = Math.abs((radians * 180.0) / Math.PI);
  if (angle > 180.0) {
    angle = 360 - angle;
  }
  return Math.round(angle);
}

export default function PoseTracker({
  exercise,
  isSessionActive,
  onRepCompleted,
  onTelemetryUpdate,
}: PoseTrackerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<"up" | "down">("up");
  const rafRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [liveAngle, setLiveAngle] = useState<number>(170);
  const [formStatus, setFormStatus] = useState<string>("READY");

  // Reset stage when exercise changes
  useEffect(() => {
    stageRef.current = "up";
    setFormStatus("READY");
  }, [exercise.id]);

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraEnabled(false);
  }, []);

  useEffect(() => {
    if (!cameraEnabled) return;

    let cancelled = false;
    let poseInstance: {
      setOptions: (opts: Record<string, unknown>) => void;
      onResults: (cb: (results: { poseLandmarks?: PoseLandmark[] }) => void) => void;
      send: (input: { image: HTMLVideoElement }) => Promise<void>;
      close: () => Promise<void>;
    } | null = null;

    const startPose = async () => {
      try {
        setCameraError(null);
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        const mpPose = await import("@mediapipe/pose");
        const PoseCtor = mpPose.Pose || (window as unknown as { Pose?: typeof mpPose.Pose }).Pose;
        if (!PoseCtor) {
          throw new Error("MediaPipe Pose failed to load.");
        }

        poseInstance = new PoseCtor({
          locateFile: (file: string) =>
            `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`,
        });

        poseInstance.setOptions({
          modelComplexity: 1,
          smoothLandmarks: true,
          enableSegmentation: false,
          minDetectionConfidence: 0.55,
          minTrackingConfidence: 0.55,
        });

        poseInstance.onResults((results: { poseLandmarks?: PoseLandmark[] }) => {
          if (cancelled || !canvasRef.current || !videoRef.current) return;
          const canvas = canvasRef.current;
          const ctx = canvas.getContext("2d");
          if (!ctx) return;

          canvas.width = videoRef.current.videoWidth || 640;
          canvas.height = videoRef.current.videoHeight || 480;

          ctx.clearRect(0, 0, canvas.width, canvas.height);

          const landmarks = results.poseLandmarks;
          if (!landmarks || landmarks.length < 28) return;

          const [idxA, idxB, idxC] = exercise.jointTriplet;
          const a = landmarks[idxA];
          const b = landmarks[idxB];
          const c = landmarks[idxC];

          if (a && b && c) {
            const angle = calculateAngle(a, b, c);
            setLiveAngle(angle);

            // Draw key joint triangle
            ctx.strokeStyle = "#06b6d4";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(a.x * canvas.width, a.y * canvas.height);
            ctx.lineTo(b.x * canvas.width, b.y * canvas.height);
            ctx.lineTo(c.x * canvas.width, c.y * canvas.height);
            ctx.stroke();

            // Draw joint dots
            [a, b, c].forEach((pt, idx) => {
              ctx.fillStyle = idx === 1 ? "#22c55e" : "#38bdf8";
              ctx.beginPath();
              ctx.arc(pt.x * canvas.width, pt.y * canvas.height, idx === 1 ? 8 : 5, 0, 2 * Math.PI);
              ctx.fill();
            });

            // Draw angle label near joint B
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 16px monospace";
            ctx.fillText(`${angle}°`, b.x * canvas.width + 12, b.y * canvas.height - 8);

            // Rep counting state machine
            if (isSessionActive) {
              let status = "ALIGNED";
              let accuracy = 96;

              if (exercise.contractOnDecrease) {
                if (angle <= exercise.downAngle) {
                  stageRef.current = "down";
                  status = "OPTIMAL DEPTH";
                  accuracy = 98;
                } else if (angle >= exercise.upAngle && stageRef.current === "down") {
                  stageRef.current = "up";
                  status = "REP COUNTED";
                  accuracy = 97;
                  onRepCompleted();
                } else if (angle > exercise.downAngle && angle < exercise.upAngle) {
                  status = stageRef.current === "down" ? "DRIVE UP" : "DESCEND";
                  accuracy = 92;
                }
              } else {
                if (angle >= exercise.downAngle) {
                  stageRef.current = "down";
                  status = "PEAK CONTRACTION";
                  accuracy = 98;
                } else if (angle <= exercise.upAngle && stageRef.current === "down") {
                  stageRef.current = "up";
                  status = "REP COUNTED";
                  accuracy = 97;
                  onRepCompleted();
                }
              }

              setFormStatus(status);
              onTelemetryUpdate(angle, status, accuracy);
            }
          }
        });

        const processFrame = async () => {
          if (cancelled) return;
          if (videoRef.current && videoRef.current.readyState >= 2 && poseInstance) {
            await poseInstance.send({ image: videoRef.current });
          }
          rafRef.current = requestAnimationFrame(processFrame);
        };

        rafRef.current = requestAnimationFrame(processFrame);
      } catch (err) {
        if (!cancelled) {
          setCameraError(
            err instanceof Error
              ? err.message
              : "Camera access denied or unavailable.",
          );
          setCameraEnabled(false);
        }
      }
    };

    void startPose();

    return () => {
      cancelled = true;
      stopCamera();
      if (poseInstance) {
        void poseInstance.close().catch(() => {});
      }
    };
  }, [cameraEnabled, exercise, isSessionActive, onRepCompleted, onTelemetryUpdate, stopCamera]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => (cameraEnabled ? stopCamera() : setCameraEnabled(true))}
          className={`min-h-10 rounded-xl border px-3.5 py-2 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            cameraEnabled
              ? "border-rose-300/25 bg-rose-300/[0.08] text-rose-200 hover:bg-rose-300/[0.14]"
              : "border-emerald-300/25 bg-emerald-300/[0.08] text-emerald-200 hover:bg-emerald-300/[0.14]"
          }`}
        >
          {cameraEnabled ? <VideoOff className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
          <span>{cameraEnabled ? "Stop Webcam Tracker" : "Enable Live Webcam Pose"}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setLiveAngle(exercise.downAngle);
            setFormStatus("REP COUNTED");
            onTelemetryUpdate(exercise.downAngle, "REP COUNTED", 96.5);
            onRepCompleted();
          }}
          className="min-h-10 rounded-xl border border-white/10 bg-slate-950/30 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-white/20 hover:bg-white/[0.04] flex items-center gap-1.5 cursor-pointer"
          title="Test rep counting without a camera"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>+1 Test Rep</span>
        </button>
      </div>

      {cameraError && (
        <div role="alert" className="flex items-center gap-2 rounded-xl border border-amber-300/20 bg-amber-300/[0.07] p-3 text-xs text-amber-100">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{cameraError} — You can still use &quot;+1 Test Rep&quot; to test logging.</span>
        </div>
      )}

      {/* Video + 2D Skeleton Canvas */}
      <div className="relative flex h-56 w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[linear-gradient(145deg,#17232a,#0d1418)] sm:h-64">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`w-full h-full object-cover -scale-x-100 ${cameraEnabled ? "block" : "hidden"}`}
        />
        <canvas
          ref={canvasRef}
          className={`absolute inset-0 w-full h-full object-cover -scale-x-100 pointer-events-none ${
            cameraEnabled ? "block" : "hidden"
          }`}
        />

        {!cameraEnabled && (
          <div className="max-w-xs space-y-3 p-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-300/15 bg-emerald-300/[0.07]">
              <Video className="h-5 w-5 text-emerald-200" />
            </div>
            <p className="text-xs leading-5 text-slate-300">
              Camera tracking is optional. Enable it when you are ready for a live movement guide.
            </p>
          </div>
        )}

        {cameraEnabled && (
          <div className="pointer-events-none absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between">
            <span className="rounded-lg border border-white/10 bg-slate-950/85 px-2.5 py-1 text-[11px] font-mono text-cyan-100">
              ANGLE {liveAngle}°
            </span>
            <span className="flex items-center gap-1 rounded-lg border border-white/10 bg-slate-950/85 px-2.5 py-1 text-[11px] font-mono text-emerald-200">
              <ShieldCheck className="w-3 h-3" /> {formStatus}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
