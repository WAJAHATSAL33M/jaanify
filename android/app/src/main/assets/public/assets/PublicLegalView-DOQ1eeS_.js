import { Dt as ArrowLeft, Q as FileText, U as Mail, f as Trash2, it as Download, x as ShieldCheck } from "./icons-lSAGSWWR.js";
import { PaymentPolicyView } from "./PaymentPolicyView-CCmaOhc2.js";
import { t as require_jsx_runtime } from "./react-DeHfJAZv.js";
// src/components/PublicLegalView.tsx
var import_jsx_runtime = require_jsx_runtime();
var TERMS_PDF_URL = "/assets/aistudio/Jaanify_Terms_of_Service_c30558c0.pdf";
var PRIVACY_PDF_URL = "/assets/aistudio/Jaanify_Privacy_Policy_7d690659.pdf";
var SUPPORT_EMAIL = "info@jaanify.com";
var ALT_EMAIL = "linksay01@yahoo.com";
function LegalFooterNav({ current, onNavigateRoute }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 border-t border-pink-100 text-xs font-semibold text-[#6A7282]",
		children: [[
			{
				route: "terms_of_service",
				label: "Terms of Service"
			},
			{
				route: "privacy_policy",
				label: "Privacy Policy"
			},
			{
				route: "payment_policy",
				label: "Payment Policy"
			},
			{
				route: "delete_account",
				label: "Delete Account"
			}
		].filter((item) => item.route !== current).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			onClick: () => onNavigateRoute(item.route),
			className: "hover:text-[#E30076] cursor-pointer",
			children: item.label
		}, item.route)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			href: `mailto:${SUPPORT_EMAIL}`,
			className: "hover:text-[#E30076]",
			children: SUPPORT_EMAIL
		})]
	});
}
function PublicLegalView({ route, onNavigateApp, onNavigateRoute }) {
	if (route === "payment_policy") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "min-h-[100dvh] jaanify-canvas text-[#101828]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto w-full max-w-3xl pb-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentPolicyView, { onBack: onNavigateApp }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "px-4 sm:px-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LegalFooterNav, {
					current: "payment_policy",
					onNavigateRoute
				})
			})]
		})
	});
	if (route === "terms_of_service") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		"data-testid": "public-terms-of-service-view",
		className: "min-h-[100dvh] jaanify-canvas text-[#101828]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto w-full max-w-3xl px-4 sm:px-6 pt-4 pb-10 space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3.5 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onNavigateApp,
							"aria-label": "Back to Jaanify",
							className: "h-10 w-10 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center shrink-0 cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
								className: "h-5 w-5",
								"aria-hidden": "true"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "text-[20px] font-black tracking-tight text-[#101828]",
								children: "Terms of Service"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11.5px] text-[#6A7282]",
								children: "Version 1.0 · Effective 13 December 2026 · Jaanify — Bringing Hearts Closer."
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: TERMS_PDF_URL,
						target: "_blank",
						rel: "noopener noreferrer",
						className: "shrink-0 min-h-[38px] px-3.5 rounded-full bg-white border border-pink-200 text-[#C4005C] hover:bg-[#FFF0F7] text-[11.5px] font-bold inline-flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
							className: "h-3.5 w-3.5",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "PDF" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-[22px] bg-gradient-to-br from-[#FFF0F7] to-white border border-pink-100 p-4 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-[#C4005C]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
							className: "h-5 w-5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-extrabold",
							children: "Terms at a Glance"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "space-y-1 text-xs text-[#4A3B45] leading-relaxed list-disc list-inside",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "18+ only:" }), " You must be at least 18 years old to use Jaanify."] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Be respectful:" }), " Harassment, impersonation, fraud, spam, and illegal content can lead to suspension or a ban."] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Mutual consent:" }), " Partner connections require acceptance from both people. Either person can disconnect at any time."] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Your content stays yours:" }), " You grant only the limited licence needed to operate the service."] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Store billing:" }), " Paid subscriptions are billed through Google Play or the Apple App Store and managed or cancelled there."] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Questions?" }),
								" Contact",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: `mailto:${SUPPORT_EMAIL}`,
									className: "font-bold text-[#E30076] underline",
									children: SUPPORT_EMAIL
								}),
								"."
							] })
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "jaanify-card rounded-[20px] p-4 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-[13px] font-extrabold text-[#101828]",
						children: "Document Details"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-[#4B5563]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-[#101828]",
								children: "Service Provider:"
							}), " Jaanify Digital Ltd (owner: Mudassir Iqbal)"] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-[#101828]",
								children: "Location:"
							}), " Wah Cantt, Punjab, Pakistan"] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-[#101828]",
									children: "Website:"
								}),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: "https://jaanify.com",
									target: "_blank",
									rel: "noopener noreferrer",
									className: "text-[#E30076] font-semibold underline",
									children: "https://jaanify.com"
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-[#101828]",
									children: "Email:"
								}),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: `mailto:${SUPPORT_EMAIL}`,
									className: "text-[#E30076] font-semibold underline",
									children: SUPPORT_EMAIL
								}),
								" ",
								"·",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: `mailto:${ALT_EMAIL}`,
									className: "text-[#E30076] font-semibold underline",
									children: ALT_EMAIL
								})
							] })
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: [
						{
							title: "1. Acceptance, Service & Eligibility (18+)",
							body: "By registering for or using Jaanify, you agree to these Terms and our Privacy Policy. Jaanify is strictly for adults aged 18 or older who are not barred from using the service under the laws of Pakistan or their own country. Jaanify is a communication and relationship platform, not a guarantee of any relationship outcome or an emergency service."
						},
						{
							title: "2. Your Account, Security & Verification",
							body: "You register using a verified phone number (SMS OTP), Google account, or email address and must keep your credentials safe. Never share OTP codes—Jaanify will never ask for them. Optional identity verification (KYC) grants a Verified badge separate from paid membership badges and does not guarantee a user's character or intentions."
						},
						{
							title: "3. Partner Connections & Disconnecting",
							body: "Partner connections link two consenting adults. Neither user may pressure, track, stalk, or deceive another person into pairing. Connected partners can access shared Couple Space items, not each other's passwords, private chats, or private settings. Either partner may disconnect independently at any time without deleting either account."
						},
						{
							title: "4. Messaging, Calls & Prohibited Conduct",
							body: "Do not send threats, harassment, hate speech, non-consensual intimate content, fraud, phishing, spam, malware, or illegal material, and never exploit vulnerabilities or bypass security, age, or payment controls. Voice and video calls are not recorded by Jaanify and cannot be used for emergency calls."
						},
						{
							title: "5. Content Ownership & Licence",
							body: "You keep ownership of content you submit. You grant Jaanify a limited, worldwide, royalty-free licence solely to host, transmit, back up, and display your content to operate the Service—never for advertising or training general-purpose AI models. This licence ends when your content is deleted, subject to short-term backup retention."
						},
						{
							title: "6. Memberships, Billing, Auto-Renewal & Refunds",
							body: "Paid plans unlock Partner/Couple Space features and viewing another member's partner status. Subscriptions are processed securely via Google Play Billing or the Apple App Store under store rules, renew automatically unless cancelled at least 24 hours before renewal, and refunds follow store policy and applicable consumer law. The exact current price, billing period, and renewal terms shown in-app before purchase govern your subscription."
						},
						{
							title: "7. Moderation, Account Deletion & Governing Law",
							body: `We may warn, remove content, or suspend/terminate accounts that breach these Terms or create safety or legal risks; you may appeal by emailing ${SUPPORT_EMAIL}. Delete your account anytime under Profile → Settings → Account → Delete Account, on our Account Deletion page, or by emailing ${SUPPORT_EMAIL}. Remember to cancel active store subscriptions separately. These Terms are governed by the laws of Pakistan, with courts of Punjab, Pakistan having jurisdiction subject to mandatory consumer laws in your region. Total liability where not excluded is capped at the greater of amounts paid in the preceding 12 months or US$50.`
						}
					].map((section) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "jaanify-card rounded-[20px] p-4 space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-[14px] font-extrabold text-[#101828]",
							children: section.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-[#4B5563] leading-relaxed",
							children: section.body
						})]
					}, section.title))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "jaanify-card rounded-[20px] p-4 flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-0.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xs font-extrabold text-[#101828]",
							children: "Full Official Terms PDF (9 pages)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-[#6A7282]",
							children: "Version 1.0 · Effective 13 December 2026 · Includes all 27 legal sections."
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: TERMS_PDF_URL,
						target: "_blank",
						rel: "noopener noreferrer",
						className: "min-h-[40px] px-4 rounded-full jaanify-pink-btn text-white text-xs font-bold inline-flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
							className: "h-3.5 w-3.5",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Full Terms PDF" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LegalFooterNav, {
					current: "terms_of_service",
					onNavigateRoute
				})
			]
		})
	});
	if (route === "delete_account") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		"data-testid": "public-delete-account-view",
		className: "min-h-[100dvh] jaanify-canvas text-[#101828]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto w-full max-w-3xl px-4 sm:px-6 pt-4 pb-10 space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex items-center gap-3.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onNavigateApp,
						"aria-label": "Back to Jaanify",
						className: "h-10 w-10 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center shrink-0 cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
							className: "h-5 w-5",
							"aria-hidden": "true"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-[20px] font-black tracking-tight text-[#101828]",
							children: "Delete Your Jaanify Account"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11.5px] text-[#6A7282]",
							children: "Jaanify (com.jaanify.app) · Google Play Data Safety Deletion Guide"
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "jaanify-card rounded-[24px] p-5 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-[#9F1239]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
								className: "h-5 w-5 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-extrabold",
								children: "Option 1: Delete Inside Jaanify"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
							className: "space-y-2 text-xs text-[#4B5563] leading-relaxed list-decimal list-inside",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Sign in to your Jaanify account using your phone number, Google, or email." }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									"Open",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-[#101828]",
										children: "Profile → Settings → Account → Delete Account"
									}),
									"."
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Re-authenticate if prompted and confirm permanent deletion." })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "pt-1",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onNavigateApp,
								className: "min-h-[42px] px-5 rounded-full jaanify-pink-btn text-white text-xs font-bold cursor-pointer",
								children: "Open Jaanify to Delete Account"
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "jaanify-card rounded-[24px] p-5 space-y-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-extrabold text-[#101828]",
						children: "Data Deleted & Retention Schedule"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "space-y-1.5 text-xs text-[#4B5563] leading-relaxed",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[#E30076] font-black",
									children: "•"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-[#101828]",
									children: "Deleted within 30 days:"
								}), " Account profile, authentication records, memories, uploaded media, connection records, and other personal information linked to your account."] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[#E30076] font-black",
									children: "•"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-[#101828]",
									children: "Active store subscriptions:"
								}), " Deleting your account or uninstalling the app does not cancel a Google Play or Apple App Store subscription. Please cancel directly in your store subscription settings."] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[#E30076] font-black",
									children: "•"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-[#101828]",
									children: "Limited legal retention:"
								}), " Encrypted backups rotate out within 90 days; raw KYC verification images are purged within 90 days after decision; purchase/tax records may be kept up to 7 years; safety and moderation logs up to 3 years as required by law."] })]
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "jaanify-card rounded-[24px] p-5 space-y-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-[#C4005C]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, {
							className: "h-5 w-5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-extrabold",
							children: "Option 2: Request Deletion by Email"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-[#4B5563] leading-relaxed",
						children: [
							"Cannot access your account? Write from your registered email (or include your phone number and full name) to",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: `mailto:${SUPPORT_EMAIL}?subject=Account%20Deletion%20Request%20-%20Jaanify`,
								className: "font-bold text-[#E30076] underline",
								children: SUPPORT_EMAIL
							}),
							" ",
							"(alternate:",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: `mailto:${ALT_EMAIL}?subject=Account%20Deletion%20Request%20-%20Jaanify`,
								className: "font-bold text-[#E30076] underline",
								children: ALT_EMAIL
							}),
							"). We acknowledge privacy requests within 7 days and complete deletion within 30 days."
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LegalFooterNav, {
					current: "delete_account",
					onNavigateRoute
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		"data-testid": "public-privacy-policy-view",
		className: "min-h-[100dvh] jaanify-canvas text-[#101828]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto w-full max-w-3xl px-4 sm:px-6 pt-4 pb-10 space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3.5 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onNavigateApp,
							"aria-label": "Back to Jaanify",
							className: "h-10 w-10 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center shrink-0 cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
								className: "h-5 w-5",
								"aria-hidden": "true"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "text-[20px] font-black tracking-tight text-[#101828]",
								children: "Jaanify Privacy Policy"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11.5px] text-[#6A7282]",
								children: "Version 1.0 · Effective 13 December 2026 · com.jaanify.app"
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: PRIVACY_PDF_URL,
						target: "_blank",
						rel: "noopener noreferrer",
						className: "shrink-0 min-h-[38px] px-3.5 rounded-full bg-white border border-pink-200 text-[#C4005C] hover:bg-[#FFF0F7] text-[11.5px] font-bold inline-flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
							className: "h-3.5 w-3.5",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "PDF" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-[22px] bg-gradient-to-br from-[#FFF0F7] to-white border border-pink-100 p-4 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-[#C4005C]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
							className: "h-5 w-5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-extrabold",
							children: "Privacy at a Glance"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "space-y-1 text-xs text-[#4A3B45] leading-relaxed list-disc list-inside",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "18+ only:" }), " Jaanify is for adults 18 and older and does not collect data from children."] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "No data sales or ads:" }), " We never sell personal information or show third-party ads based on your messages or memories."] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Encrypted in transit:" }), " All traffic runs over HTTPS/TLS via Google Firebase and encrypted real-time call channels (Agora / WebRTC)."] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Mutual partner consent:" }), " Nobody can become your partner without acceptance, and either person can disconnect anytime."] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Full control:" }),
								" Edit, export, disconnect, or delete your account anytime in the app or via",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: `mailto:${SUPPORT_EMAIL}`,
									className: "font-bold text-[#E30076] underline",
									children: SUPPORT_EMAIL
								}),
								"."
							] })
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "jaanify-card rounded-[20px] p-4 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-[13px] font-extrabold text-[#101828]",
						children: "Data Controller Details"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-[#4B5563]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-[#101828]",
								children: "Operator:"
							}), " Mudassir Iqbal, sole proprietor, trading as Jaanify"] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-[#101828]",
								children: "Location:"
							}), " Wah Cantt, Punjab, Pakistan"] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-[#101828]",
									children: "Privacy Email:"
								}),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: `mailto:${SUPPORT_EMAIL}`,
									className: "text-[#E30076] font-semibold underline",
									children: SUPPORT_EMAIL
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-[#101828]",
									children: "Alternate:"
								}),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: `mailto:${ALT_EMAIL}`,
									className: "text-[#E30076] font-semibold underline",
									children: ALT_EMAIL
								})
							] })
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "jaanify-card rounded-[20px] p-4 space-y-2.5 overflow-x-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-[14px] font-extrabold text-[#101828]",
						children: "Google Play Data Safety Summary"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full min-w-[440px] text-left text-xs border-collapse",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "bg-[#FFF0F7] text-[#C4005C]",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 px-2.5 font-extrabold rounded-tl-lg",
									children: "Data Type"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 px-2.5 font-extrabold",
									children: "Collected"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 px-2.5 font-extrabold",
									children: "Shared With"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 px-2.5 font-extrabold rounded-tr-lg",
									children: "Optional?"
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
							className: "divide-y divide-pink-50 text-[#4B5563]",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5 font-semibold text-[#101828]",
										children: "Name, email, phone"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5",
										children: "Yes"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5",
										children: "Auth & messaging providers"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5",
										children: "Required"
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5 font-semibold text-[#101828]",
										children: "Profile photo & bio"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5",
										children: "Yes"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5",
										children: "Other users as chosen"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5",
										children: "Optional"
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5 font-semibold text-[#101828]",
										children: "Messages, voice & files"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5",
										children: "Yes"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5",
										children: "Recipients & hosting (encrypted)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5",
										children: "For chat"
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5 font-semibold text-[#101828]",
										children: "Couple Space memories"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5",
										children: "Yes"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5",
										children: "Partner only"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5",
										children: "Optional"
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5 font-semibold text-[#101828]",
										children: "ID document / selfie (KYC)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5",
										children: "If opted in"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5",
										children: "Admin / KYC review only"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5",
										children: "Optional"
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5 font-semibold text-[#101828]",
										children: "Subscription status"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5",
										children: "Yes"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5",
										children: "Google Play / Apple"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5",
										children: "Paid plans"
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5 font-semibold text-[#101828]",
										children: "Contacts (when synced)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5",
										children: "If opted in"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5",
										children: "Not shared"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5",
										children: "Optional"
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5 font-semibold text-[#101828]",
										children: "Precise GPS / Ad ID"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5",
										children: "No"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5",
										children: "Not applicable"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-2.5",
										children: "Not collected"
									})
								] })
							]
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "jaanify-card rounded-[20px] p-4 space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-[14px] font-extrabold text-[#101828]",
								children: "1. Permissions We Request"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-[#4B5563] leading-relaxed",
								children: "Camera (photos, video calls, KYC), Microphone (voice notes & calls), Photos/Files (attachments & avatars), Notifications (messages, calls, reminders), and Contacts (only when you tap to sync saved mobile numbers). We do not read your SMS inbox, call log, or precise GPS location."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "jaanify-card rounded-[20px] p-4 space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-[14px] font-extrabold text-[#101828]",
								children: "2. Retention & Biometric / KYC Handling"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-[#4B5563] leading-relaxed",
								children: "Account data, memories, and media are deleted within 30 days of account deletion (encrypted backups rotate out within 90 days). Raw KYC ID images and selfies are deleted or irreversibly de-identified no later than 90 days after verification decision, and we never use face data to identify you in other users' photos. Billing records may be kept up to 7 years for tax and accounting compliance; security logs up to 12 months; moderation records up to 3 years."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "jaanify-card rounded-[20px] p-4 space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-[14px] font-extrabold text-[#101828]",
								children: "3. Service Providers, International Transfers & Regional Rights"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-[#4B5563] leading-relaxed",
								children: "We operate from Pakistan and rely on trusted infrastructure providers including Google Firebase / Google Cloud, Google Play & Apple App Store billing, and Agora RTC for voice/video calling. We honour applicable privacy rights under Pakistan's legal framework (including PECA 2016), India's DPDP Act, Indonesia's PDP Law, GDPR/UK GDPR, and US state privacy laws. Privacy requests are acknowledged within 7 days and completed within 30 days (72 hours for urgent safety or account compromise reports)."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "jaanify-card rounded-[20px] p-4 space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-[14px] font-extrabold text-[#101828]",
								children: "4. Account Deletion & Contact"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-[#4B5563] leading-relaxed",
								children: [
									"Delete your account anytime under Profile → Settings → Account → Delete Account, or open our",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => onNavigateRoute("delete_account"),
										className: "font-bold text-[#E30076] underline cursor-pointer",
										children: "Account Deletion Guide"
									}),
									". Questions or privacy requests? Email",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: `mailto:${SUPPORT_EMAIL}`,
										className: "font-bold text-[#E30076] underline",
										children: SUPPORT_EMAIL
									}),
									" ",
									"or",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: `mailto:${ALT_EMAIL}`,
										className: "font-bold text-[#E30076] underline",
										children: ALT_EMAIL
									}),
									"."
								]
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "jaanify-card rounded-[20px] p-4 flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-0.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xs font-extrabold text-[#101828]",
							children: "Full Official Privacy Policy PDF (12 pages)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-[#6A7282]",
							children: "Version 1.0 · Effective 13 December 2026 · Includes all 23 sections."
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: PRIVACY_PDF_URL,
						target: "_blank",
						rel: "noopener noreferrer",
						className: "min-h-[40px] px-4 rounded-full jaanify-pink-btn text-white text-xs font-bold inline-flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
							className: "h-3.5 w-3.5",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Full Privacy PDF" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LegalFooterNav, {
					current: "privacy_policy",
					onNavigateRoute
				})
			]
		})
	});
}
export { PublicLegalView };
