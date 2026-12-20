import { F as Pencil, G as Lock, St as Bell, f as Trash2, gt as Check, jt as require_react, k as Plus, st as Clock, t as X } from "./icons-lSAGSWWR.js";
import { t as require_jsx_runtime } from "./react-DeHfJAZv.js";
// src/components/RemindersView.tsx
var import_react = require_react();
var import_jsx_runtime = require_jsx_runtime();
function toLocalDateTimeInput(ms) {
	const d = new Date(ms);
	const pad = (n) => String(n).padStart(2, "0");
	return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function formatReminderWhen(ms) {
	return new Date(ms).toLocaleString([], {
		month: "short",
		day: "numeric",
		hour: "numeric",
		minute: "2-digit"
	});
}
function RemindersView({ reminders, error, onCreateReminder, onUpdateReminder, onDeleteReminder }) {
	const [filter, setFilter] = (0, import_react.useState)("upcoming");
	const [showForm, setShowForm] = (0, import_react.useState)(false);
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [formError, setFormError] = (0, import_react.useState)("");
	const [title, setTitle] = (0, import_react.useState)("");
	const [description, setDescription] = (0, import_react.useState)("");
	const [whenInput, setWhenInput] = (0, import_react.useState)(() => toLocalDateTimeInput(Date.now() + 36e5));
	const [repeat, setRepeat] = (0, import_react.useState)("None");
	const [priority, setPriority] = (0, import_react.useState)("Normal");
	const [notify, setNotify] = (0, import_react.useState)(true);
	function openCreate() {
		setEditing(null);
		setFormError("");
		setTitle("");
		setDescription("");
		setWhenInput(toLocalDateTimeInput(Date.now() + 36e5));
		setRepeat("None");
		setPriority("Normal");
		setNotify(true);
		setShowForm(true);
	}
	function openEdit(item) {
		setEditing(item);
		setFormError("");
		setTitle(item.title);
		setDescription(item.description);
		setWhenInput(toLocalDateTimeInput(item.whenMs));
		setRepeat(item.repeat);
		setPriority(item.priority);
		setNotify(item.notify);
		setShowForm(true);
	}
	function closeForm() {
		setShowForm(false);
		setEditing(null);
		setFormError("");
	}
	async function handleSubmit(event) {
		event.preventDefault();
		const cleanTitle = title.trim();
		const cleanDesc = description.trim();
		if (!cleanTitle) {
			setFormError("Enter a reminder title.");
			return;
		}
		if (cleanTitle.length > 120) {
			setFormError("Title must be 120 characters or fewer.");
			return;
		}
		if (cleanDesc.length > 1e3) {
			setFormError("Notes must be 1,000 characters or fewer.");
			return;
		}
		const parsedMs = Date.parse(whenInput);
		if (!Number.isFinite(parsedMs)) {
			setFormError("Choose a valid date and time.");
			return;
		}
		setSaving(true);
		setFormError("");
		try {
			if (editing) await onUpdateReminder(editing.id, editing.updatedAtMs, {
				title: cleanTitle,
				description: cleanDesc,
				whenMs: parsedMs,
				repeat,
				priority,
				notify
			});
			else await onCreateReminder({
				title: cleanTitle,
				description: cleanDesc,
				whenMs: parsedMs,
				snoozeUntilMs: null,
				repeat,
				priority,
				notify,
				completed: false
			});
			closeForm();
		} catch (cause) {
			setFormError(cause instanceof Error ? cause.message : "Could not save reminder.");
		} finally {
			setSaving(false);
		}
	}
	const upcomingCount = reminders.filter((item) => !item.completed).length;
	const completedCount = reminders.filter((item) => item.completed).length;
	const filtered = reminders.filter((item) => {
		if (filter === "upcoming") return !item.completed;
		if (filter === "completed") return item.completed;
		return true;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-4 sm:px-6 pt-3 pb-6 space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "flex items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-[21px] font-extrabold tracking-tight text-[#1D1520]",
				children: "Private Reminders"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-[#6B6270] inline-flex items-center gap-1 mt-0.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
					className: "h-3 w-3 text-[#E00078]",
					"aria-hidden": "true"
				}), "Owner-only · Available anytime"]
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: openCreate,
				className: "min-h-[42px] px-4 py-2 rounded-full jaanify-pink-btn text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
					className: "h-4 w-4",
					"aria-hidden": "true"
				}), "New"]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "jaanify-card rounded-[28px] p-4 sm:p-5 space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					role: "tablist",
					"aria-label": "Filter reminders",
					className: "grid grid-cols-3 gap-1 p-1 rounded-full bg-[#FFF0F7] border border-[#F6D6E8]",
					children: [
						["upcoming", `Upcoming (${upcomingCount})`],
						["completed", `Done (${completedCount})`],
						["all", `All (${reminders.length})`]
					].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						role: "tab",
						"aria-selected": filter === id,
						onClick: () => setFilter(id),
						className: `min-h-[38px] px-2 rounded-full text-xs font-bold whitespace-nowrap transition-all tabular-nums cursor-pointer ${filter === id ? "bg-white text-[#E00078] shadow-xs" : "text-[#6B6270] hover:text-[#1D1520]"}`,
						children: label
					}, id))
				}),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "rounded-2xl bg-[#FFF0F3] border border-[#FECDD3] px-3.5 py-2.5 text-sm text-[#9F1239]",
					children: error
				}),
				showForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSubmit,
					className: "rounded-2xl bg-[#FFF5FA] border border-[#F5D2E4] p-4 space-y-3.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-extrabold text-[#1D1520]",
								children: editing ? "Edit reminder" : "Add private reminder"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: closeForm,
								"aria-label": "Close reminder form",
								className: "h-8 w-8 rounded-full hover:bg-white text-[#6B6270] flex items-center justify-center cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "sm:col-span-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "rem-title",
										className: "block text-xs font-semibold text-[#1D1520] mb-1",
										children: "Title"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										id: "rem-title",
										type: "text",
										required: true,
										maxLength: 120,
										value: title,
										onChange: (e) => setTitle(e.target.value),
										placeholder: "e.g., Pick up anniversary flowers",
										className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-white px-3.5 py-2 text-sm text-[#1D1520]"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "rem-when",
									className: "block text-xs font-semibold text-[#1D1520] mb-1",
									children: "Date & time"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "rem-when",
									type: "datetime-local",
									value: whenInput,
									onChange: (e) => setWhenInput(e.target.value),
									className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-white px-3.5 py-2 text-sm text-[#1D1520] tabular-nums"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "rem-priority",
										className: "block text-xs font-semibold text-[#1D1520] mb-1",
										children: "Priority"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										id: "rem-priority",
										value: priority,
										onChange: (e) => setPriority(e.target.value),
										className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-white px-3 py-2 text-sm text-[#1D1520]",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Low",
												children: "Low"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Normal",
												children: "Normal"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "High",
												children: "High"
											})
										]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "rem-repeat",
										className: "block text-xs font-semibold text-[#1D1520] mb-1",
										children: "Repeat"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										id: "rem-repeat",
										value: repeat,
										onChange: (e) => setRepeat(e.target.value),
										className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-white px-3 py-2 text-sm text-[#1D1520]",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "None",
												children: "None"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Daily",
												children: "Daily"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Weekly",
												children: "Weekly"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Monthly",
												children: "Monthly"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Yearly",
												children: "Yearly"
											})
										]
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "sm:col-span-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "rem-desc",
										className: "block text-xs font-semibold text-[#1D1520] mb-1",
										children: "Notes (optional)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										id: "rem-desc",
										rows: 2,
										maxLength: 1e3,
										value: description,
										onChange: (e) => setDescription(e.target.value),
										placeholder: "Add personal details…",
										className: "w-full rounded-xl border border-[#F0C8DF] bg-white px-3.5 py-2 text-sm text-[#1D1520]"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "sm:col-span-2 inline-flex items-center gap-2.5 text-sm text-[#1D1520] cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: notify,
										onChange: (e) => setNotify(e.target.checked),
										className: "h-4 w-4 accent-[#E00078]"
									}), "Show notification when due"]
								})
							]
						}),
						formError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "text-xs font-semibold text-[#9F1239]",
							children: formError
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: saving,
								className: "min-h-[44px] px-5 py-2 rounded-full jaanify-pink-btn text-white text-sm font-bold disabled:opacity-50 cursor-pointer",
								children: saving ? "Saving…" : editing ? "Save changes" : "Add reminder"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: closeForm,
								className: "min-h-[44px] px-4 py-2 rounded-full border border-[#F0C8DF] bg-white text-[#1D1520] text-sm font-semibold cursor-pointer",
								children: "Cancel"
							})]
						})
					]
				}),
				filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-[#FFF8FC] border border-[#F6DFEC] p-8 text-center space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mx-auto h-11 w-11 rounded-2xl bg-[#FCE7F3] text-[#E00078] flex items-center justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {
								className: "h-5 w-5",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-bold text-[#1D1520]",
							children: filter === "completed" ? "No completed reminders yet" : "No reminders scheduled"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-[#6B6270]",
							children: "Keep personal tasks, gifts, and appointments organized here privately."
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-2.5",
					"data-testid": "reminders-list",
					children: filtered.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-2xl bg-[#FFF8FC] border border-[#F5D6E7] p-3.5 sm:p-4 flex items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-3 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => void onUpdateReminder(item.id, item.updatedAtMs, { completed: !item.completed }),
								"aria-label": item.completed ? `Mark reminder '${item.title}' incomplete` : `Complete reminder '${item.title}'`,
								className: `mt-0.5 h-7 w-7 rounded-full border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${item.completed ? "bg-[#E00078] border-[#E00078] text-white" : "bg-white border-[#F0C8DF] text-transparent hover:border-[#E00078]"}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
									className: "h-3.5 w-3.5",
									"aria-hidden": "true"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 space-y-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6B6270]",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "tabular-nums font-semibold text-[#1D1520] whitespace-nowrap",
												children: formatReminderWhen(item.snoozeUntilMs ?? item.whenMs)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												"aria-hidden": "true",
												children: "·"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "whitespace-nowrap",
												children: item.priority
											}),
											item.repeat !== "None" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												"aria-hidden": "true",
												children: "·"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "whitespace-nowrap",
												children: item.repeat
											})] }),
											item.snoozeUntilMs && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												"aria-hidden": "true",
												children: "·"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[#E00078] font-semibold",
												children: "Snoozed"
											})] })
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: `text-sm font-bold ${item.completed ? "line-through text-[#6B6270]" : "text-[#1D1520]"}`,
										children: item.title
									}),
									item.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-[#6B6270] leading-relaxed",
										children: item.description
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1 shrink-0",
							children: [
								!item.completed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void onUpdateReminder(item.id, item.updatedAtMs, { snoozeUntilMs: Math.max(Date.now(), item.whenMs) + 36e5 }),
									"aria-label": `Snooze reminder '${item.title}' by 1 hour`,
									title: "Snooze 1 hour",
									className: "h-9 w-9 rounded-full hover:bg-white text-[#6B6270] hover:text-[#E00078] flex items-center justify-center cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, {
										className: "h-4 w-4",
										"aria-hidden": "true"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => openEdit(item),
									"aria-label": `Edit reminder '${item.title}'`,
									className: "h-9 w-9 rounded-full hover:bg-white text-[#6B6270] hover:text-[#1D1520] flex items-center justify-center cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
										className: "h-4 w-4",
										"aria-hidden": "true"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void onDeleteReminder(item.id),
									"aria-label": `Delete reminder '${item.title}'`,
									className: "h-9 w-9 rounded-full hover:bg-[#FFF0F3] text-[#6B6270] hover:text-[#9F1239] flex items-center justify-center cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
										className: "h-4 w-4",
										"aria-hidden": "true"
									})
								})
							]
						})]
					}, item.id))
				})
			]
		})]
	});
}
export { RemindersView };
