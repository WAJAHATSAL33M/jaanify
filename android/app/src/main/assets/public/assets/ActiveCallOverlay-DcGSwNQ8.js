import { G as Lock, I as Minimize2, L as Mic, M as PhoneOff, O as RefreshCw, R as MicOff, V as Maximize2, a as Video, i as Volume2, j as Phone, jt as require_react, o as VideoOff, r as VolumeX, s as Users } from "./icons-lSAGSWWR.js";
import { a as triggerDeviceVibration, i as stopDeviceVibration, l as UserAvatar, n as playCallRingPulse } from "./index-zITB2iHV.js";
import { t as require_jsx_runtime } from "./react-DeHfJAZv.js";
// src/components/ActiveCallOverlay.tsx
var import_react = require_react();
var import_jsx_runtime = require_jsx_runtime();
function formatTimer(seconds) {
	const m = Math.floor(seconds / 60);
	const s = seconds % 60;
	return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
function ActiveCallOverlay({ currentUid, call, localStream, remoteStream, connectionState, mediaWarning, muted, videoEnabled, facingMode = "user", minimized = false, onToggleMinimize, onToggleMute, onToggleVideo, onSwitchCamera, onAccept, onDecline, onEnd }) {
	const isOutgoing = call.callerUid === currentUid;
	const isIncomingRinging = !isOutgoing && call.status === "ringing";
	const peerName = call.isGroupCall ? call.groupName || call.calleeName : isOutgoing ? call.calleeName : call.callerName;
	const peerPhoto = isOutgoing ? call.calleePhoto : call.callerPhoto;
	const [elapsed, setElapsed] = (0, import_react.useState)(0);
	const [speakerMuted, setSpeakerMuted] = (0, import_react.useState)(false);
	const [busyAction, setBusyAction] = (0, import_react.useState)(false);
	const [swappedFeeds, setSwappedFeeds] = (0, import_react.useState)(false);
	const [hudHidden, setHudHidden] = (0, import_react.useState)(false);
	const [switchingCamera, setSwitchingCamera] = (0, import_react.useState)(false);
	const remoteAudioRef = (0, import_react.useRef)(null);
	const mainVideoElRef = (0, import_react.useRef)(null);
	const pipVideoElRef = (0, import_react.useRef)(null);
	const hasRemoteVideo = Boolean(call.callType === "video" && remoteStream && remoteStream.getVideoTracks().some((t) => t.readyState !== "ended"));
	const hasLocalVideo = Boolean(call.callType === "video" && localStream && localStream.getVideoTracks().some((t) => t.readyState !== "ended") && videoEnabled);
	const mainStream = hasRemoteVideo ? swappedFeeds && hasLocalVideo ? localStream : remoteStream : hasLocalVideo ? localStream : null;
	const mainIsLocal = Boolean(mainStream && mainStream === localStream);
	const pipStream = hasRemoteVideo && hasLocalVideo ? swappedFeeds ? remoteStream : localStream : null;
	const pipIsLocal = Boolean(pipStream && pipStream === localStream);
	(0, import_react.useEffect)(() => {
		if (call.status !== "active") {
			setElapsed(0);
			return;
		}
		const base = call.startedAtMs ?? Date.now();
		const tick = () => setElapsed(Math.max(0, Math.floor((Date.now() - base) / 1e3)));
		tick();
		const timer = window.setInterval(tick, 1e3);
		return () => window.clearInterval(timer);
	}, [call.status, call.startedAtMs]);
	(0, import_react.useEffect)(() => {
		if (call.status !== "ringing" || typeof window === "undefined") {
			stopDeviceVibration();
			return;
		}
		const ringNow = () => {
			playCallRingPulse(isIncomingRinging);
			if (isIncomingRinging) triggerDeviceVibration([
				300,
				160,
				300
			]);
		};
		ringNow();
		const interval = window.setInterval(ringNow, 2400);
		return () => {
			window.clearInterval(interval);
			stopDeviceVibration();
		};
	}, [call.status, isIncomingRinging]);
	const bindMainVideo = (0, import_react.useCallback)((el) => {
		mainVideoElRef.current = el;
		if (!el) return;
		if (el.srcObject !== mainStream) el.srcObject = mainStream;
		if (mainStream) el.play().catch(() => {});
	}, [mainStream]);
	const bindPipVideo = (0, import_react.useCallback)((el) => {
		pipVideoElRef.current = el;
		if (!el) return;
		if (el.srcObject !== pipStream) el.srcObject = pipStream;
		if (pipStream) el.play().catch(() => {});
	}, [pipStream]);
	(0, import_react.useEffect)(() => {
		const el = mainVideoElRef.current;
		if (!el) return;
		el.srcObject = mainStream;
		if (mainStream) el.play().catch(() => {});
	}, [
		mainStream,
		videoEnabled,
		swappedFeeds
	]);
	(0, import_react.useEffect)(() => {
		const el = pipVideoElRef.current;
		if (!el) return;
		el.srcObject = pipStream;
		if (pipStream) el.play().catch(() => {});
	}, [
		pipStream,
		videoEnabled,
		swappedFeeds
	]);
	(0, import_react.useEffect)(() => {
		const audioEl = remoteAudioRef.current;
		if (!audioEl) return;
		audioEl.srcObject = remoteStream;
		audioEl.muted = speakerMuted;
		if (remoteStream) audioEl.play().catch(() => {});
	}, [remoteStream, speakerMuted]);
	const statusLine = isIncomingRinging ? `Incoming ${call.isGroupCall ? "group " : ""}${call.callType} call` : call.status === "ringing" ? call.isGroupCall ? `Calling ${Math.max(1, call.participants.length - 1)} participants…` : "Ringing…" : call.status === "active" ? connectionState === "disconnected" || connectionState === "failed" ? `Reconnecting · ${formatTimer(elapsed)}` : connectionState === "connecting" && !remoteStream ? `Connecting… · ${formatTimer(elapsed)}` : formatTimer(elapsed) : "Ending call…";
	async function handleFlipCamera() {
		if (!onSwitchCamera || switchingCamera) return;
		setSwitchingCamera(true);
		try {
			await onSwitchCamera();
		} finally {
			setSwitchingCamera(false);
		}
	}
	if (minimized) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "region",
		"aria-label": `Minimized call popup with ${peerName}`,
		"data-testid": "minimized-call-popup",
		className: "fixed top-3 left-1/2 -translate-x-1/2 z-50 w-[min(94vw,26rem)] rounded-2xl bg-[#2A091B]/95 backdrop-blur-xl text-white border border-pink-400/35 shadow-[0_16px_36px_rgba(27,7,19,0.48)] p-3 flex items-center gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
				ref: remoteAudioRef,
				autoPlay: true,
				playsInline: true,
				className: "hidden"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onToggleMinimize,
				"aria-label": "Expand call window",
				className: "flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer",
				children: [call.isGroupCall ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-10 w-10 rounded-full bg-[#E30076] text-white flex items-center justify-center shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
						className: "h-5 w-5",
						"aria-hidden": "true"
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
					name: peerName,
					photoUrl: peerPhoto,
					size: "sm",
					tone: "rose"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[13px] font-extrabold text-white truncate",
						children: peerName
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] font-semibold text-pink-200 tabular-nums truncate",
						children: statusLine
					})]
				})]
			}),
			isIncomingRinging ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 shrink-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: busyAction,
					onClick: async () => {
						setBusyAction(true);
						try {
							await onDecline();
						} finally {
							setBusyAction(false);
						}
					},
					"aria-label": "Decline call",
					className: "h-10 w-10 rounded-full bg-[#EF4444] hover:bg-[#DC2626] text-white flex items-center justify-center cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneOff, {
						className: "h-4 w-4",
						"aria-hidden": "true"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: busyAction,
					onClick: async () => {
						setBusyAction(true);
						try {
							await onAccept();
						} finally {
							setBusyAction(false);
						}
					},
					"aria-label": "Accept call",
					className: "h-10 w-10 rounded-full bg-[#10B981] hover:bg-[#059669] text-white flex items-center justify-center cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, {
						className: "h-4 w-4",
						"aria-hidden": "true"
					})
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 shrink-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onToggleMute,
					"aria-label": muted ? "Unmute microphone" : "Mute microphone",
					className: `h-10 w-10 rounded-full flex items-center justify-center cursor-pointer ${muted ? "bg-white text-[#101828]" : "bg-white/15 text-white hover:bg-white/25"}`,
					children: muted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MicOff, {
						className: "h-4 w-4",
						"aria-hidden": "true"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, {
						className: "h-4 w-4",
						"aria-hidden": "true"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => void onEnd(elapsed),
					"aria-label": "End call",
					className: "h-10 w-10 rounded-full bg-[#EF4444] hover:bg-[#DC2626] text-white flex items-center justify-center cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneOff, {
						className: "h-4 w-4",
						"aria-hidden": "true"
					})
				})]
			}),
			onToggleMinimize && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: onToggleMinimize,
				"aria-label": "Expand full screen call",
				className: "h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, {
					className: "h-4 w-4",
					"aria-hidden": "true"
				})
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-label": `${call.isGroupCall ? "Group " : ""}${call.callType === "video" ? "Video" : "Audio"} call with ${peerName}`,
		"data-testid": "active-call-overlay",
		className: "fixed inset-0 z-50 bg-[#1B0713] text-white flex flex-col justify-between overflow-hidden select-none",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
				ref: remoteAudioRef,
				autoPlay: true,
				playsInline: true,
				className: "hidden"
			}),
			!mainStream && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"aria-hidden": "true",
				className: "absolute inset-0 pointer-events-none",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(227,0,118,0.34),rgba(54,10,36,0.92)_56%,rgba(19,4,13,1)_100%)]" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -top-24 left-1/2 -translate-x-1/2 h-80 w-80 rounded-full bg-[#FF3B9A]/15 blur-3xl" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-[#C4005C]/20 blur-3xl" })
				]
			}),
			mainStream && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute inset-0 bg-black",
				onClick: () => {
					if (hasRemoteVideo) setHudHidden((prev) => !prev);
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
						ref: bindMainVideo,
						autoPlay: true,
						muted: true,
						playsInline: true,
						className: `h-full w-full object-cover transition-transform duration-300 ${mainIsLocal && facingMode === "user" ? "-scale-x-100" : ""}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						"aria-hidden": "true",
						className: "pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-black/75 via-black/35 to-transparent"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						"aria-hidden": "true",
						className: "pointer-events-none absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-black/80 via-black/40 to-transparent"
					})
				]
			}),
			pipStream && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => setSwappedFeeds((prev) => !prev),
				"aria-label": "Swap main and preview video",
				className: "absolute top-20 sm:top-8 right-4 sm:right-6 z-30 h-40 w-28 sm:h-48 sm:w-36 rounded-3xl overflow-hidden border-2 border-white/45 bg-black/60 shadow-[0_18px_40px_rgba(0,0,0,0.45)] transition-transform active:scale-95 cursor-pointer",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
					ref: bindPipVideo,
					autoPlay: true,
					muted: true,
					playsInline: true,
					className: `h-full w-full object-cover ${pipIsLocal && facingMode === "user" ? "-scale-x-100" : ""}`
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute bottom-2 inset-x-2 text-[10px] font-bold text-white/95 bg-black/45 backdrop-blur-sm rounded-lg py-0.5 text-center truncate",
					children: pipIsLocal ? "You" : peerName
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: `relative z-20 pt-10 sm:pt-8 px-6 text-center transition-opacity duration-200 ${hudHidden && hasRemoteVideo ? "opacity-0 pointer-events-none" : "opacity-100"}`,
				children: [
					onToggleMinimize && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onToggleMinimize,
						"aria-label": "Minimize call to popup",
						className: "absolute left-4 sm:left-6 top-9 sm:top-7 h-10 w-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minimize2, {
							className: "h-4 w-4",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-pink-100/90 tracking-wide",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
							className: "h-3.5 w-3.5 text-[#FF7AC0] shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "End-to-end encrypted" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-2xl sm:text-3xl font-black tracking-tight text-white drop-shadow-sm",
							children: peerName
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm font-semibold text-pink-100 tabular-nums drop-shadow-sm",
							children: statusLine
						})]
					}),
					mediaWarning && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "status",
						className: "mx-auto mt-3 max-w-md rounded-2xl bg-black/55 backdrop-blur-md border border-white/15 px-4 py-2.5 text-xs font-medium text-pink-50 leading-relaxed",
						children: mediaWarning
					})
				]
			}),
			!mainStream && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative z-10 flex-1 flex flex-col items-center justify-center px-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative flex items-center justify-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							className: "absolute h-44 w-44 rounded-full border border-[#FF5CAD]/20 animate-ping [animation-duration:2.8s]"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							className: "absolute h-36 w-36 rounded-full bg-[#E30076]/20 blur-md"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "relative rounded-full p-1.5 bg-gradient-to-br from-[#FF5CAD]/70 via-[#E30076]/50 to-white/25 shadow-[0_20px_50px_rgba(227,0,118,0.35)]",
							children: call.isGroupCall ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-28 w-28 rounded-full bg-gradient-to-br from-[#E91E63] to-[#9E0B52] text-white flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
									className: "h-12 w-12",
									"aria-hidden": "true"
								})
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
								name: peerName,
								photoUrl: peerPhoto,
								size: "xl",
								tone: "rose"
							})
						})
					]
				}), call.callType === "video" && !videoEnabled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-6 text-xs font-semibold text-pink-100/80",
					children: "Camera is off · Tap camera button to turn on"
				})]
			}),
			mainStream && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: `relative z-20 pb-9 sm:pb-10 px-5 transition-opacity duration-200 ${hudHidden && hasRemoteVideo ? "opacity-0 pointer-events-none" : "opacity-100"}`,
				children: isIncomingRinging ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-xs mx-auto flex items-center justify-around",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: busyAction,
							onClick: async () => {
								setBusyAction(true);
								try {
									await onDecline();
								} finally {
									setBusyAction(false);
								}
							},
							"aria-label": "Decline call",
							className: "h-16 w-16 rounded-full bg-[#EF4444] hover:bg-[#DC2626] text-white flex items-center justify-center shadow-[0_12px_28px_rgba(239,68,68,0.45)] transition-transform active:scale-95 disabled:opacity-50 cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneOff, {
								className: "h-7 w-7",
								"aria-hidden": "true"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-bold text-white/90",
							children: "Decline"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: busyAction,
							onClick: async () => {
								setBusyAction(true);
								try {
									await onAccept();
								} finally {
									setBusyAction(false);
								}
							},
							"aria-label": "Accept call",
							className: "h-16 w-16 rounded-full bg-[#10B981] hover:bg-[#059669] text-white flex items-center justify-center shadow-[0_12px_28px_rgba(16,185,129,0.48)] transition-transform active:scale-95 disabled:opacity-50 cursor-pointer",
							children: call.callType === "video" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, {
								className: "h-7 w-7",
								"aria-hidden": "true"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, {
								className: "h-7 w-7",
								"aria-hidden": "true"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-bold text-white/90",
							children: "Accept"
						})]
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto w-fit max-w-full rounded-[32px] bg-[#160710]/70 backdrop-blur-xl border border-white/15 px-4 sm:px-5 py-3 shadow-[0_18px_48px_rgba(0,0,0,0.45)] flex items-center justify-center gap-3 sm:gap-4",
					children: [
						call.callType === "video" && onSwitchCamera && hasLocalVideo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: switchingCamera,
							onClick: () => void handleFlipCamera(),
							"aria-label": "Switch camera",
							className: "h-12 w-12 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors disabled:opacity-50 cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {
								className: `h-5 w-5 ${switchingCamera ? "animate-spin" : ""}`,
								"aria-hidden": "true"
							})
						}),
						call.callType === "video" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onToggleVideo,
							"aria-label": videoEnabled ? "Turn off camera" : "Turn on camera",
							"aria-pressed": !videoEnabled,
							className: `h-12 w-12 rounded-full flex items-center justify-center transition-colors cursor-pointer ${!videoEnabled ? "bg-white text-[#101828]" : "bg-white/15 hover:bg-white/25 text-white"}`,
							children: videoEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, {
								className: "h-5 w-5",
								"aria-hidden": "true"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoOff, {
								className: "h-5 w-5",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onToggleMute,
							"aria-label": muted ? "Unmute microphone" : "Mute microphone",
							"aria-pressed": muted,
							className: `h-12 w-12 rounded-full flex items-center justify-center transition-colors cursor-pointer ${muted ? "bg-white text-[#101828]" : "bg-white/15 hover:bg-white/25 text-white"}`,
							children: muted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MicOff, {
								className: "h-5 w-5",
								"aria-hidden": "true"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, {
								className: "h-5 w-5",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSpeakerMuted((prev) => !prev),
							"aria-label": speakerMuted ? "Unmute speaker" : "Mute speaker",
							"aria-pressed": speakerMuted,
							className: `h-12 w-12 rounded-full flex items-center justify-center transition-colors cursor-pointer ${speakerMuted ? "bg-white text-[#101828]" : "bg-white/15 hover:bg-white/25 text-white"}`,
							children: speakerMuted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, {
								className: "h-5 w-5",
								"aria-hidden": "true"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
								className: "h-5 w-5",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => void onEnd(elapsed),
							"aria-label": "End call",
							className: "h-14 w-14 rounded-full bg-[#EF4444] hover:bg-[#DC2626] text-white flex items-center justify-center shadow-[0_10px_24px_rgba(239,68,68,0.45)] transition-transform active:scale-95 cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneOff, {
								className: "h-6 w-6",
								"aria-hidden": "true"
							})
						})
					]
				})
			})
		]
	});
}
export { ActiveCallOverlay };
