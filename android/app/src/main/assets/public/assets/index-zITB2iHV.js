const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/AgoraRTC_N-production-BQVPXMNB.js","assets/rolldown-runtime-C78Zp_UF.js","assets/PublicLegalView-DOQ1eeS_.js","assets/icons-lSAGSWWR.js","assets/PaymentPolicyView-CCmaOhc2.js","assets/react-DeHfJAZv.js","assets/ActiveCallOverlay-DcGSwNQ8.js","assets/CoupleSpaceView-BdezTMGh.js","assets/NotificationsView-Dx_HcoEj.js","assets/PeerProfileModal-qcCKndNT.js","assets/PremiumModal-DvEFCbaJ.js","assets/ProfileSettingsView-CVhJYE1t.js","assets/RemindersView-B46CV309.js","assets/SeparationView-BG6vw9sQ.js","assets/SettingsView-1VzhvnlS.js","assets/VerificationView-DvwE4wc3.js","assets/AdminVerificationView-CW7rokha.js"])))=>i.map(i=>d[i]);
import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { n as require_client, t as require_jsx_runtime } from "./react-DeHfJAZv.js";
import { $ as Eye, A as Pin, At as Archive, B as MessageCircle, C as Settings, D as Reply, Dt as ArrowLeft, E as RotateCcw, Et as ArrowUpRight, F as Pencil, G as Lock, J as Heart, L as Mic, N as PhoneMissed, Ot as ArrowDown, P as PhoneIncoming, S as ShieldAlert, St as Bell, T as Search, Tt as BadgeCheck, U as Mail, W as LogOut, Z as Forward, _t as CheckCheck, a as Video, c as User, d as TriangleAlert, et as EyeOff, f as Trash2, ft as ChevronUp, g as Square, gt as Check, h as Star, ht as ChevronDown, j as Phone, jt as require_react, k as Plus, kt as ArrowDownLeft, l as UserPlus, n as WifiOff, nt as Ellipsis, ot as Copy, rt as EllipsisVertical, s as Users, st as Clock, t as X, ut as CircleCheck, v as Smile, w as Send, wt as BellOff, x as ShieldCheck, z as MessageSquarePlus } from "./icons-lSAGSWWR.js";
import { A as createUserWithEmailAndPassword, B as signInWithCustomToken, C as increment, D as GoogleAuthProvider, E as EmailAuthProvider, F as linkWithPopup, G as updateProfile, H as signInWithPhoneNumber, I as onAuthStateChanged, K as getApps, L as reauthenticateWithCredential, M as getAuth, N as linkWithCredential, O as RecaptchaVerifier, P as linkWithPhoneNumber, R as sendEmailVerification, S as getFirestore, T as serverTimestamp, U as signInWithPopup, V as signInWithEmailAndPassword, W as signOut, _ as Ye, a as limit, b as collection, c as persistentLocalCache, d as runTransaction, f as setDoc, g as Timestamp, h as writeBatch, i as getDocs, j as deleteUser, k as connectAuthEmulator, l as persistentMultipleTabManager, m as where, n as deleteDoc, o as onSnapshot, p as updateDoc, q as initializeApp, r as getDoc, s as orderBy, t as addDoc, u as query, v as arrayRemove, w as initializeFirestore, x as connectFirestoreEmulator, y as arrayUnion, z as sendPasswordResetEmail } from "./firebase-DMgDU0cd.js";
// \0vite/modulepreload-polyfill.js
(function polyfill() {
	const relList = document.createElement("link").relList;
	if (relList && relList.supports && relList.supports("modulepreload")) return;
	for (const link of document.querySelectorAll("link[rel=\"modulepreload\"]")) processPreload(link);
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			if (mutation.type !== "childList") continue;
			for (const node of mutation.addedNodes) if (node.tagName === "LINK" && node.rel === "modulepreload") processPreload(node);
		}
	}).observe(document, {
		childList: true,
		subtree: true
	});
	function getFetchOpts(link) {
		const fetchOpts = {};
		if (link.integrity) fetchOpts.integrity = link.integrity;
		if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
		if (link.crossOrigin === "use-credentials") fetchOpts.credentials = "include";
		else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
		else fetchOpts.credentials = "same-origin";
		return fetchOpts;
	}
	function processPreload(link) {
		if (link.ep) return;
		link.ep = true;
		const fetchOpts = getFetchOpts(link);
		fetch(link.href, fetchOpts);
	}
})();
// node_modules/@capacitor/core/dist/index.js
/*! Capacitor: https://capacitorjs.com/ - MIT License */
var ExceptionCode;
(function(ExceptionCode) {
	/**
	* API is not implemented.
	*
	* This usually means the API can't be used because it is not implemented for
	* the current platform.
	*/
	ExceptionCode["Unimplemented"] = "UNIMPLEMENTED";
	/**
	* API is not available.
	*
	* This means the API can't be used right now because:
	*   - it is currently missing a prerequisite, such as network connectivity
	*   - it requires a particular platform or browser version
	*/
	ExceptionCode["Unavailable"] = "UNAVAILABLE";
})(ExceptionCode || (ExceptionCode = {}));
var CapacitorException = class extends Error {
	constructor(message, code, data) {
		super(message);
		this.message = message;
		this.code = code;
		this.data = data;
	}
};
var getPlatformId = (win) => {
	var _a, _b;
	if (win === null || win === void 0 ? void 0 : win.androidBridge) return "android";
	else if ((_b = (_a = win === null || win === void 0 ? void 0 : win.webkit) === null || _a === void 0 ? void 0 : _a.messageHandlers) === null || _b === void 0 ? void 0 : _b.bridge) return "ios";
	else return "web";
};
var createCapacitor = (win) => {
	const capCustomPlatform = win.CapacitorCustomPlatform || null;
	const cap = win.Capacitor || {};
	const Plugins = cap.Plugins = cap.Plugins || {};
	const getPlatform = () => {
		return capCustomPlatform !== null ? capCustomPlatform.name : getPlatformId(win);
	};
	const isNativePlatform = () => getPlatform() !== "web";
	const isPluginAvailable = (pluginName) => {
		const plugin = registeredPlugins.get(pluginName);
		if (plugin === null || plugin === void 0 ? void 0 : plugin.platforms.has(getPlatform())) return true;
		if (getPluginHeader(pluginName)) return true;
		return false;
	};
	const getPluginHeader = (pluginName) => {
		var _a;
		return (_a = cap.PluginHeaders) === null || _a === void 0 ? void 0 : _a.find((h) => h.name === pluginName);
	};
	const handleError = (err) => win.console.error(err);
	const registeredPlugins = /* @__PURE__ */ new Map();
	const registerPlugin = (pluginName, jsImplementations = {}) => {
		const registeredPlugin = registeredPlugins.get(pluginName);
		if (registeredPlugin) {
			console.warn(`Capacitor plugin "${pluginName}" already registered. Cannot register plugins twice.`);
			return registeredPlugin.proxy;
		}
		const platform = getPlatform();
		const pluginHeader = getPluginHeader(pluginName);
		let jsImplementation;
		const loadPluginImplementation = async () => {
			if (!jsImplementation && platform in jsImplementations) jsImplementation = typeof jsImplementations[platform] === "function" ? jsImplementation = await jsImplementations[platform]() : jsImplementation = jsImplementations[platform];
			else if (capCustomPlatform !== null && !jsImplementation && "web" in jsImplementations) jsImplementation = typeof jsImplementations["web"] === "function" ? jsImplementation = await jsImplementations["web"]() : jsImplementation = jsImplementations["web"];
			return jsImplementation;
		};
		const createPluginMethod = (impl, prop) => {
			var _a, _b;
			if (pluginHeader) {
				const methodHeader = pluginHeader === null || pluginHeader === void 0 ? void 0 : pluginHeader.methods.find((m) => prop === m.name);
				if (methodHeader) {
					if (methodHeader.rtype === "promise") return (options) => cap.nativePromise(pluginName, prop.toString(), options);
					else return (options, callback) => cap.nativeCallback(pluginName, prop.toString(), options, callback);
				} else if (impl) return (_a = impl[prop]) === null || _a === void 0 ? void 0 : _a.bind(impl);
			} else if (impl) return (_b = impl[prop]) === null || _b === void 0 ? void 0 : _b.bind(impl);
			else throw new CapacitorException(`"${pluginName}" plugin is not implemented on ${platform}`, ExceptionCode.Unimplemented);
		};
		const createPluginMethodWrapper = (prop) => {
			let remove;
			const wrapper = (...args) => {
				const p = loadPluginImplementation().then((impl) => {
					const fn = createPluginMethod(impl, prop);
					if (fn) {
						const p = fn(...args);
						remove = p === null || p === void 0 ? void 0 : p.remove;
						return p;
					} else throw new CapacitorException(`"${pluginName}.${prop}()" is not implemented on ${platform}`, ExceptionCode.Unimplemented);
				});
				if (prop === "addListener") p.remove = async () => remove();
				return p;
			};
			wrapper.toString = () => `${prop.toString()}() { [capacitor code] }`;
			Object.defineProperty(wrapper, "name", {
				value: prop,
				writable: false,
				configurable: false
			});
			return wrapper;
		};
		const addListener = createPluginMethodWrapper("addListener");
		const removeListener = createPluginMethodWrapper("removeListener");
		const addListenerNative = (eventName, callback) => {
			const call = addListener({ eventName }, callback).then((callbackId) => callbackId);
			const remove = async () => {
				const callbackId = await call;
				await removeListener({
					eventName,
					callbackId
				});
			};
			const p = new Promise((resolve) => call.then(() => resolve({ remove })));
			p.remove = async () => {
				console.warn(`Using addListener() without 'await' is deprecated.`);
				await remove();
			};
			return p;
		};
		const proxy = new Proxy({}, { get(_, prop) {
			switch (prop) {
				case "$$typeof": return;
				case "toJSON": return () => ({});
				case "addListener": return pluginHeader ? addListenerNative : addListener;
				case "removeListener": return removeListener;
				default: return createPluginMethodWrapper(prop);
			}
		} });
		Plugins[pluginName] = proxy;
		registeredPlugins.set(pluginName, {
			name: pluginName,
			proxy,
			platforms: /* @__PURE__ */ new Set([...Object.keys(jsImplementations), ...pluginHeader ? [platform] : []])
		});
		return proxy;
	};
	if (!cap.convertFileSrc) cap.convertFileSrc = (filePath) => filePath;
	cap.getPlatform = getPlatform;
	cap.handleError = handleError;
	cap.isNativePlatform = isNativePlatform;
	cap.isPluginAvailable = isPluginAvailable;
	cap.registerPlugin = registerPlugin;
	cap.Exception = CapacitorException;
	cap.DEBUG = !!cap.DEBUG;
	cap.isLoggingEnabled = !!cap.isLoggingEnabled;
	return cap;
};
var initCapacitorGlobal = (win) => win.Capacitor = createCapacitor(win);
var Capacitor = /*#__PURE__*/ initCapacitorGlobal(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
var registerPlugin = Capacitor.registerPlugin;
/**
* Base class web plugins should extend.
*/
var WebPlugin = class {
	constructor() {
		this.listeners = {};
		this.retainedEventArguments = {};
		this.windowListeners = {};
	}
	addListener(eventName, listenerFunc) {
		let firstListener = false;
		if (!this.listeners[eventName]) {
			this.listeners[eventName] = [];
			firstListener = true;
		}
		this.listeners[eventName].push(listenerFunc);
		const windowListener = this.windowListeners[eventName];
		if (windowListener && !windowListener.registered) this.addWindowListener(windowListener);
		if (firstListener) this.sendRetainedArgumentsForEvent(eventName);
		const remove = async () => this.removeListener(eventName, listenerFunc);
		return Promise.resolve({ remove });
	}
	async removeAllListeners() {
		this.listeners = {};
		for (const listener in this.windowListeners) this.removeWindowListener(this.windowListeners[listener]);
		this.windowListeners = {};
	}
	notifyListeners(eventName, data, retainUntilConsumed) {
		const listeners = this.listeners[eventName];
		if (!listeners) {
			if (retainUntilConsumed) {
				let args = this.retainedEventArguments[eventName];
				if (!args) args = [];
				args.push(data);
				this.retainedEventArguments[eventName] = args;
			}
			return;
		}
		listeners.forEach((listener) => listener(data));
	}
	hasListeners(eventName) {
		var _a;
		return !!((_a = this.listeners[eventName]) === null || _a === void 0 ? void 0 : _a.length);
	}
	registerWindowListener(windowEventName, pluginEventName) {
		this.windowListeners[pluginEventName] = {
			registered: false,
			windowEventName,
			pluginEventName,
			handler: (event) => {
				this.notifyListeners(pluginEventName, event);
			}
		};
	}
	unimplemented(msg = "not implemented") {
		return new Capacitor.Exception(msg, ExceptionCode.Unimplemented);
	}
	unavailable(msg = "not available") {
		return new Capacitor.Exception(msg, ExceptionCode.Unavailable);
	}
	async removeListener(eventName, listenerFunc) {
		const listeners = this.listeners[eventName];
		if (!listeners) return;
		const index = listeners.indexOf(listenerFunc);
		if (index !== -1) this.listeners[eventName].splice(index, 1);
		if (!this.listeners[eventName].length) this.removeWindowListener(this.windowListeners[eventName]);
	}
	addWindowListener(handle) {
		window.addEventListener(handle.windowEventName, handle.handler);
		handle.registered = true;
	}
	removeWindowListener(handle) {
		if (!handle) return;
		window.removeEventListener(handle.windowEventName, handle.handler);
		handle.registered = false;
	}
	sendRetainedArgumentsForEvent(eventName) {
		const args = this.retainedEventArguments[eventName];
		if (!args) return;
		delete this.retainedEventArguments[eventName];
		args.forEach((arg) => {
			this.notifyListeners(eventName, arg);
		});
	}
};
/******** END WEB VIEW PLUGIN ********/
/******** COOKIES PLUGIN ********/
/**
* Safely web encode a string value (inspired by js-cookie)
* @param str The string value to encode
*/
var encode = (str) => encodeURIComponent(str).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape);
/**
* Safely web decode a string value (inspired by js-cookie)
* @param str The string value to decode
*/
var decode = (str) => str.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
var CapacitorCookiesPluginWeb = class extends WebPlugin {
	async getCookies() {
		const cookies = document.cookie;
		const cookieMap = {};
		cookies.split(";").forEach((cookie) => {
			if (cookie.length <= 0) return;
			let [key, value] = cookie.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
			key = decode(key).trim();
			value = decode(value).trim();
			cookieMap[key] = value;
		});
		return cookieMap;
	}
	async setCookie(options) {
		try {
			const encodedKey = encode(options.key);
			const encodedValue = encode(options.value);
			const expires = options.expires ? `; expires=${options.expires.replace("expires=", "")}` : "";
			const path = (options.path || "/").replace("path=", "");
			const domain = options.url != null && options.url.length > 0 ? `domain=${options.url}` : "";
			document.cookie = `${encodedKey}=${encodedValue || ""}${expires}; path=${path}; ${domain};`;
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async deleteCookie(options) {
		try {
			document.cookie = `${options.key}=; Max-Age=0`;
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async clearCookies() {
		try {
			const cookies = document.cookie.split(";") || [];
			for (const cookie of cookies) document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async clearAllCookies() {
		try {
			await this.clearCookies();
		} catch (error) {
			return Promise.reject(error);
		}
	}
};
registerPlugin("CapacitorCookies", { web: () => new CapacitorCookiesPluginWeb() });
/**
* Read in a Blob value and return it as a base64 string
* @param blob The blob value to convert to a base64 string
*/
var readBlobAsBase64 = async (blob) => new Promise((resolve, reject) => {
	const reader = new FileReader();
	reader.onload = () => {
		const base64String = reader.result;
		resolve(base64String.indexOf(",") >= 0 ? base64String.split(",")[1] : base64String);
	};
	reader.onerror = (error) => reject(error);
	reader.readAsDataURL(blob);
});
/**
* Normalize an HttpHeaders map by lowercasing all of the values
* @param headers The HttpHeaders object to normalize
*/
var normalizeHttpHeaders = (headers = {}) => {
	const originalKeys = Object.keys(headers);
	return Object.keys(headers).map((k) => k.toLocaleLowerCase()).reduce((acc, key, index) => {
		acc[key] = headers[originalKeys[index]];
		return acc;
	}, {});
};
/**
* Builds a string of url parameters that
* @param params A map of url parameters
* @param shouldEncode true if you should encodeURIComponent() the values (true by default)
*/
var buildUrlParams = (params, shouldEncode = true) => {
	if (!params) return null;
	return Object.entries(params).reduce((accumulator, entry) => {
		const [key, value] = entry;
		let encodedValue;
		let item;
		if (Array.isArray(value)) {
			item = "";
			value.forEach((str) => {
				encodedValue = shouldEncode ? encodeURIComponent(str) : str;
				item += `${key}=${encodedValue}&`;
			});
			item.slice(0, -1);
		} else {
			encodedValue = shouldEncode ? encodeURIComponent(value) : value;
			item = `${key}=${encodedValue}`;
		}
		return `${accumulator}&${item}`;
	}, "").substr(1);
};
/**
* Build the RequestInit object based on the options passed into the initial request
* @param options The Http plugin options
* @param extra Any extra RequestInit values
*/
var buildRequestInit = (options, extra = {}) => {
	const output = Object.assign({
		method: options.method || "GET",
		headers: options.headers
	}, extra);
	const type = normalizeHttpHeaders(options.headers)["content-type"] || "";
	if (typeof options.data === "string") output.body = options.data;
	else if (type.includes("application/x-www-form-urlencoded")) {
		const params = new URLSearchParams();
		for (const [key, value] of Object.entries(options.data || {})) params.set(key, value);
		output.body = params.toString();
	} else if (type.includes("multipart/form-data") || options.data instanceof FormData) {
		const form = new FormData();
		if (options.data instanceof FormData) options.data.forEach((value, key) => {
			form.append(key, value);
		});
		else for (const key of Object.keys(options.data)) form.append(key, options.data[key]);
		output.body = form;
		const headers = new Headers(output.headers);
		headers.delete("content-type");
		output.headers = headers;
	} else if (type.includes("application/json") || typeof options.data === "object") output.body = JSON.stringify(options.data);
	return output;
};
var CapacitorHttpPluginWeb = class extends WebPlugin {
	/**
	* Perform an Http request given a set of options
	* @param options Options to build the HTTP request
	*/
	async request(options) {
		const requestInit = buildRequestInit(options, options.webFetchExtra);
		const urlParams = buildUrlParams(options.params, options.shouldEncodeUrlParams);
		const url = urlParams ? `${options.url}?${urlParams}` : options.url;
		const response = await fetch(url, requestInit);
		const contentType = response.headers.get("content-type") || "";
		let { responseType = "text" } = response.ok ? options : {};
		if (contentType.includes("application/json")) responseType = "json";
		let data;
		let blob;
		switch (responseType) {
			case "arraybuffer":
			case "blob":
				blob = await response.blob();
				data = await readBlobAsBase64(blob);
				break;
			case "json":
				data = await response.json();
				break;
			default: data = await response.text();
		}
		const headers = {};
		response.headers.forEach((value, key) => {
			headers[key] = value;
		});
		return {
			data,
			headers,
			status: response.status,
			url: response.url
		};
	}
	/**
	* Perform an Http GET request given a set of options
	* @param options Options to build the HTTP request
	*/
	async get(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "GET" }));
	}
	/**
	* Perform an Http POST request given a set of options
	* @param options Options to build the HTTP request
	*/
	async post(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "POST" }));
	}
	/**
	* Perform an Http PUT request given a set of options
	* @param options Options to build the HTTP request
	*/
	async put(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "PUT" }));
	}
	/**
	* Perform an Http PATCH request given a set of options
	* @param options Options to build the HTTP request
	*/
	async patch(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "PATCH" }));
	}
	/**
	* Perform an Http DELETE request given a set of options
	* @param options Options to build the HTTP request
	*/
	async delete(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "DELETE" }));
	}
};
registerPlugin("CapacitorHttp", { web: () => new CapacitorHttpPluginWeb() });
/******** END HTTP PLUGIN ********/
/******** SYSTEM BARS PLUGIN ********/
/**
* Available status bar styles.
*/
var SystemBarsStyle;
(function(SystemBarsStyle) {
	/**
	* Light system bar content on a dark background.
	*
	* @since 8.0.0
	*/
	SystemBarsStyle["Dark"] = "DARK";
	/**
	* For dark system bar content on a light background.
	*
	* @since 8.0.0
	*/
	SystemBarsStyle["Light"] = "LIGHT";
	/**
	* The style is based on the device appearance or the underlying content.
	* If the device is using Dark mode, the system bars content will be light.
	* If the device is using Light mode, the system bars content will be dark.
	*
	* @since 8.0.0
	*/
	SystemBarsStyle["Default"] = "DEFAULT";
})(SystemBarsStyle || (SystemBarsStyle = {}));
/**
* Available system bar types.
*/
var SystemBarType;
(function(SystemBarType) {
	/**
	* The top status bar on both Android and iOS.
	*
	* @since 8.0.0
	*/
	SystemBarType["StatusBar"] = "StatusBar";
	/**
	* The navigation bar (or gesture bar on iOS) on both Android and iOS.
	*
	* @since 8.0.0
	*/
	SystemBarType["NavigationBar"] = "NavigationBar";
})(SystemBarType || (SystemBarType = {}));
var SystemBarsPluginWeb = class extends WebPlugin {
	async setStyle() {
		this.unavailable("not available for web");
	}
	async setAnimation() {
		this.unavailable("not available for web");
	}
	async show() {
		this.unavailable("not available for web");
	}
	async hide() {
		this.unavailable("not available for web");
	}
};
registerPlugin("SystemBars", { web: () => new SystemBarsPluginWeb() });
// \0vite/preload-helper.js
var import_client = require_client();
var scriptRel = "modulepreload";
var assetsURL = function(dep) {
	return "/" + dep;
};
var seen = {};
var failedCssLinks = {};
var isCssPreloadUrl = function isCssPreloadUrl(url) {
	return url.pathname.endsWith(".css");
};
var preloadOnce = function preloadOnce(seen, href, preload) {
	if (href in seen) return seen[href];
	const promise = preload();
	if (!promise) {
		seen[href] = void 0;
		return;
	}
	const preloadPromise = promise.then(() => {
		seen[href] = void 0;
	}, (err) => {
		delete seen[href];
		throw err;
	});
	seen[href] = preloadPromise;
	return preloadPromise;
};
var __vitePreload = function preload(baseModule, deps, importerUrl) {
	let promise = Promise.resolve();
	if (deps && deps.length > 0) {
		let preloadedHrefs;
		const cspNonceMeta = document.querySelector("meta[property=csp-nonce]");
		const cspNonce = cspNonceMeta?.nonce || cspNonceMeta?.getAttribute("nonce");
		function allSettled(promises) {
			return Promise.all(promises.map((p) => Promise.resolve(p).then((value) => ({
				status: "fulfilled",
				value
			}), (reason) => ({
				status: "rejected",
				reason
			}))));
		}
		function importMetaResolve(specifier) {
			if (import.meta.resolve) return new URL(import.meta.resolve(specifier));
			return new URL(
				specifier,
				/** #__KEEP__ */
				import.meta.url
			);
		}
		promise = allSettled(deps.map((depString) => {
			depString = assetsURL(depString, importerUrl);
			const dep = importMetaResolve(depString);
			const isCss = isCssPreloadUrl(dep);
			return preloadOnce(seen, dep.href, () => {
				if (preloadedHrefs === void 0) {
					preloadedHrefs = {
						all: /* @__PURE__ */ new Set(),
						styles: /* @__PURE__ */ new Set()
					};
					const links = document.getElementsByTagName("link");
					for (let i = links.length - 1; i >= 0; i--) {
						const link = links[i];
						preloadedHrefs.all.add(link.href);
						if (link.rel === "stylesheet") preloadedHrefs.styles.add(link.href);
					}
				}
				const preloadedHrefSet = isCss ? preloadedHrefs.styles : preloadedHrefs.all;
				const failedCssLink = isCss ? failedCssLinks[dep.href] : void 0;
				if (!failedCssLink && preloadedHrefSet.has(dep.href)) return;
				const link = document.createElement("link");
				link.rel = isCss ? "stylesheet" : scriptRel;
				if (!isCss) link.as = "script";
				link.crossOrigin = "";
				link.href = dep.href;
				if (cspNonce) link.setAttribute("nonce", cspNonce);
				if (failedCssLink) delete failedCssLinks[dep.href];
				if (failedCssLink?.isConnected) failedCssLink.replaceWith(link);
				else document.head.appendChild(link);
				if (isCss) return new Promise((res, rej) => {
					const handleSettle = (e) => {
						link.removeEventListener("load", handleSettle);
						link.removeEventListener("error", handleSettle);
						if (e.type === "error") {
							failedCssLinks[dep.href] = link;
							rej(/* @__PURE__ */ new Error(`Unable to preload CSS for ${dep}`));
						} else res(e);
					};
					link.addEventListener("load", handleSettle);
					link.addEventListener("error", handleSettle);
				});
			});
		}).filter((p) => p !== void 0));
	}
	function handlePreloadError(err) {
		const e = new Event("vite:preloadError", { cancelable: true });
		e.payload = err;
		window.dispatchEvent(e);
		if (!e.defaultPrevented) throw err;
	}
	return promise.then((res) => {
		for (const item of res || []) {
			if (item.status !== "rejected") continue;
			handlePreloadError(item.reason);
		}
		return baseModule().catch(handlePreloadError);
	});
};
// ../../@vite-plugin-pwa/virtual:pwa-register
var autoUpdateMode = "true";
var selfDestroying = "false";
var auto = autoUpdateMode === "true";
var autoDestroy = selfDestroying === "true";
function registerSW(options = {}) {
	const { immediate = false, onNeedReload, onNeedRefresh, onOfflineReady, onRegistered, onRegisteredSW, onRegisterError } = options;
	let wb;
	let registerPromise;
	let sendSkipWaitingMessage;
	const updateServiceWorker = async (_reloadPage = true) => {
		await registerPromise;
		if (!auto) sendSkipWaitingMessage?.();
	};
	async function register() {
		if ("serviceWorker" in navigator) {
			wb = await __vitePreload(async () => {
				const { Workbox } = await import("./workbox-window.prod.es5-CzJxx9q2.js");
				return { Workbox };
			}, []).then(({ Workbox }) => {
				return new Workbox("/sw.js", {
					scope: "/",
					type: "classic"
				});
			}).catch((e) => {
				onRegisterError?.(e);
			});
			if (!wb) return;
			sendSkipWaitingMessage = () => {
				wb?.messageSkipWaiting();
			};
			if (!autoDestroy) {
				if (auto) {
					wb.addEventListener("activated", (event) => {
						if (event.isUpdate || event.isExternal) {
							if (onNeedReload) onNeedReload();
							else window.location.reload();
						}
					});
					wb.addEventListener("installed", (event) => {
						if (!event.isUpdate) onOfflineReady?.();
					});
				} else {
					let onNeedRefreshCalled = false;
					const showSkipWaitingPrompt = () => {
						onNeedRefreshCalled = true;
						wb?.addEventListener("controlling", (event) => {
							if (event.isUpdate) {
								if (onNeedReload) onNeedReload();
								else window.location.reload();
							}
						});
						onNeedRefresh?.();
					};
					wb.addEventListener("installed", (event) => {
						if (typeof event.isUpdate === "undefined") {
							if (typeof event.isExternal !== "undefined") {
								if (event.isExternal) showSkipWaitingPrompt();
								else !onNeedRefreshCalled && onOfflineReady?.();
							} else !onNeedRefreshCalled && onOfflineReady?.();
						} else if (!event.isUpdate) onOfflineReady?.();
					});
					wb.addEventListener("waiting", showSkipWaitingPrompt);
				}
			}
			wb.register({ immediate }).then((r) => {
				if (onRegisteredSW) onRegisteredSW("/sw.js", r);
				else onRegistered?.(r);
			}).catch((e) => {
				onRegisterError?.(e);
			});
		}
	}
	registerPromise = register();
	return updateServiceWorker;
}
// src/config/releaseFlags.ts
var import_react = require_react();
function readEnvFlag(name, defaultValue = false) {
	const raw = {
		"BASE_URL": "/",
		"DEV": false,
		"MODE": "production",
		"PROD": true,
		"SSR": false
	}[name];
	if (raw === void 0 || raw === "") return defaultValue;
	return raw === "true";
}
var RELEASE_FLAGS = Object.freeze({
	enableCalls: readEnvFlag("VITE_ENABLE_CALLS", true),
	enableVoiceNotes: readEnvFlag("VITE_ENABLE_VOICE_NOTES", true),
	enablePhoneAuth: readEnvFlag("VITE_ENABLE_PHONE_AUTH", true),
	enablePremium: readEnvFlag("VITE_ENABLE_PREMIUM", true)
});
// src/couple/model.ts
var COUPLE_SECTIONS = [
	{
		id: "dates",
		label: "Important Dates",
		subtitle: "Anniversaries & countdowns"
	},
	{
		id: "about",
		label: "About Partner",
		subtitle: "Shared profile details"
	},
	{
		id: "likes",
		label: "Likes & Dislikes",
		subtitle: "Favourites & preferences"
	},
	{
		id: "memories",
		label: "Our Memories",
		subtitle: "Shared moments timeline"
	},
	{
		id: "wishlist",
		label: "Wishlist",
		subtitle: "Gifts & plans together"
	},
	{
		id: "goals",
		label: "Our Goals",
		subtitle: "Milestones & progress"
	},
	{
		id: "notes",
		label: "Love Notes",
		subtitle: "Messages kept close"
	}
];
var PROFILE_DEFAULTS = {
	name: "",
	username: "",
	nickname: "",
	birthday: "",
	bio: "",
	occupation: "",
	hobbies: "",
	interests: "",
	food: "",
	color: "",
	music: "",
	places: "",
	phone: "",
	email: "",
	city: "",
	website: "",
	relationshipStatus: "",
	photo: "",
	coverPhoto: "",
	preferences: "",
	shared: false
};
function validateEmailAddress(raw) {
	const clean = raw.trim();
	if (!clean) return "Enter your email address.";
	if (clean.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return "Enter a valid email address.";
	return null;
}
var DEFAULT_PRIVACY_SETTINGS = {
	lastSeen: true,
	onlineStatus: true,
	readReceipts: true,
	hidePhoneNumber: false,
	chatAlerts: true,
	callAlerts: true,
	partnerAlerts: true,
	showPhoneOnProfile: true,
	showEmailOnProfile: true,
	showBioOnProfile: true,
	showBirthdayOnProfile: true,
	showOccupationOnProfile: true,
	showCityOnProfile: true,
	showFavoritesOnProfile: true,
	showPartnerOnProfile: true,
	showContactsCount: true,
	chatLockPin: "",
	premiumPlanActive: false,
	premiumPlanId: null,
	premiumActivatedAtMs: null
};
function isPartnerFacilityLocked(facilityId, hasPremium) {
	if (hasPremium) return false;
	return [
		"dates",
		"about",
		"likes",
		"memories",
		"wishlist",
		"goals",
		"reminders",
		"notes"
	].includes(facilityId);
}
function validateGroupName(name) {
	const clean = name.trim();
	if (clean.length < 2) return "Enter a group name (at least 2 characters).";
	if (clean.length > 60) return "Group name must be 60 characters or fewer.";
	return null;
}
var PREFERENCE_CATEGORIES = [
	"Food",
	"Movies",
	"Music",
	"Gifts",
	"Activities",
	"Other"
];
function derivePairingState(currentUid, membership, couple, outgoing, incoming) {
	if (membership === void 0) return { status: "checking" };
	if (membership && couple === void 0) return { status: "checking" };
	if (couple && couple.active && (couple.first === currentUid || couple.second === currentUid)) return {
		status: "connected",
		couple,
		partnerUid: couple.first === currentUid ? couple.second : couple.first
	};
	if (outgoing.length > 0 || incoming.length > 0) return {
		status: "invitation_pending",
		outgoing,
		incoming
	};
	return { status: "unconnected" };
}
function buildDirectChatId(uidA, uidB) {
	const sorted = [uidA.trim(), uidB.trim()].sort();
	return `${sorted[0]}__${sorted[1]}`;
}
function canApproveSeparation(request, currentUid) {
	if (!request || request.status !== "pending") return false;
	return request.requestedBy !== currentUid;
}
function formatCallDuration(seconds) {
	if (!seconds || seconds <= 0) return "";
	const mins = Math.floor(seconds / 60);
	const secs = Math.floor(seconds % 60);
	if (mins === 0) return `${secs} sec`;
	return `${mins} min ${String(secs).padStart(2, "0")} sec`;
}
function normalizeUsername(raw) {
	return raw.trim().toLowerCase().replace(/^@+/, "").replace(/[^a-z0-9_]/g, "").slice(0, 30);
}
function validateUsername(raw) {
	const clean = raw.trim().replace(/^@+/, "");
	if (!clean) return null;
	if (clean.length < 3 || clean.length > 30) return "Username must be 3 to 30 characters.";
	if (!/^[a-zA-Z0-9_]+$/.test(clean)) return "Username can only contain letters, numbers, and underscores.";
	return null;
}
function dateText(date = /* @__PURE__ */ new Date()) {
	return [
		date.getFullYear(),
		String(date.getMonth() + 1).padStart(2, "0"),
		String(date.getDate()).padStart(2, "0")
	].join("-");
}
function dayNumber(value) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
	const date = /* @__PURE__ */ new Date(value + "T00:00:00Z");
	const millis = date.valueOf();
	return Number.isFinite(millis) && date.toISOString().slice(0, 10) === value ? millis / 864e5 : null;
}
function daysUntil(value, annual, today = dateText()) {
	const start = dayNumber(today);
	const event = dayNumber(value);
	if (event === null || start === null) return null;
	if (event >= start) return event - start;
	if (!annual) return null;
	const currentYear = Number(today.slice(0, 4));
	for (let year = currentYear; year <= currentYear + 1; year++) {
		const candidate = dayNumber(String(year) + value.slice(4)) ?? (value.endsWith("-02-29") ? dayNumber(String(year) + "-02-28") : null);
		if (candidate !== null && candidate >= start) return candidate - start;
	}
	return null;
}
function daysTogether(startDate, today = dateText()) {
	const start = dayNumber(startDate);
	const current = dayNumber(today);
	if (start === null || current === null) return 0;
	return Math.max(0, current - start);
}
function isValidAccountId(value) {
	return /^[A-Za-z0-9_-]{1,128}$/.test(value.trim());
}
function isAcceptedHttpsUrl(value) {
	if (!value) return true;
	if (value.length > 1e3) return false;
	return /^https:\/\/[^\s]+$/i.test(value);
}
function isAcceptedImageSource(value) {
	if (!value) return true;
	if (isAcceptedHttpsUrl(value)) return true;
	if (value.length <= 26e4 && /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(value)) return true;
	return false;
}
function isAcceptedAudioSource(value) {
	if (!value) return true;
	if (isAcceptedHttpsUrl(value)) return true;
	if (value.length <= 32e4 && /^data:audio\/(webm|ogg|mp4|mpeg|wav|aac)(;codecs=[^;]+)?;base64,[A-Za-z0-9+/=]+$/i.test(value)) return true;
	return false;
}
function validateMessageText(text, hasAttachment = false) {
	const trimmed = text.trim();
	if (!trimmed && !hasAttachment) return "Write a message before sending.";
	if (trimmed.length > 2e3) return "Messages must be 2,000 characters or fewer.";
	return null;
}
function validateProfile(profile) {
	if (profile.name.length > 100) return "Name must be 100 characters or fewer.";
	const usernameErr = validateUsername(profile.username || "");
	if (usernameErr) return usernameErr;
	if (profile.nickname.length > 100) return "Nickname must be 100 characters or fewer.";
	if (profile.birthday && dayNumber(profile.birthday) === null) return "Enter birthday as YYYY-MM-DD.";
	if (profile.bio.length > 800) return "Bio must be 800 characters or fewer.";
	if (profile.occupation.length > 120) return "Occupation must be 120 characters or fewer.";
	if (profile.hobbies.length > 400) return "Hobbies must be 400 characters or fewer.";
	if (profile.interests.length > 400) return "Interests must be 400 characters or fewer.";
	if (profile.food.length > 240) return "Favourite food must be 240 characters or fewer.";
	if (profile.color.length > 80) return "Favourite colour must be 80 characters or fewer.";
	if (profile.music.length > 240) return "Favourite music must be 240 characters or fewer.";
	if (profile.places.length > 400) return "Favourite places must be 400 characters or fewer.";
	if ((profile.city || "").length > 120) return "City must be 120 characters or fewer.";
	if ((profile.phone || "").length > 32) return "Phone must be 32 characters or fewer.";
	if ((profile.email || "").length > 160) return "Email must be 160 characters or fewer.";
	if ((profile.website || "").length > 200) return "Website must be 200 characters or fewer.";
	if ((profile.relationshipStatus || "").length > 60) return "Relationship status must be 60 characters or fewer.";
	if (!isAcceptedImageSource(profile.photo)) return "Upload a valid photo or enter an HTTPS photo URL.";
	if (!isAcceptedImageSource(profile.coverPhoto || "")) return "Upload a valid cover photo or enter an HTTPS image URL.";
	if (profile.preferences.length > 4e3) return "Saved preferences must be 4,000 characters or fewer.";
	return null;
}
function deriveGoalState(progressInput, existingCompletedDate = "", today = dateText()) {
	if (!Number.isInteger(progressInput) || progressInput < 0 || progressInput > 100) return null;
	if (progressInput === 100) return {
		progress: 100,
		status: "Completed",
		completedDate: existingCompletedDate || today
	};
	return {
		progress: progressInput,
		status: progressInput > 0 ? "In progress" : "Pending",
		completedDate: ""
	};
}
function parsePreferences(raw) {
	if (!raw.trim()) return [];
	try {
		const parsed = JSON.parse(raw);
		if (Array.isArray(parsed)) return parsed.filter((item) => item && typeof item === "object" && (item.kind === "Like" || item.kind === "Dislike") && typeof item.category === "string" && typeof item.text === "string" && item.text.trim().length > 0).map((item) => ({
			kind: item.kind,
			category: item.category.slice(0, 40),
			text: item.text.trim().slice(0, 180)
		}));
	} catch {}
	return raw.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((text) => ({
		kind: "Like",
		category: "Other",
		text: text.slice(0, 180)
	}));
}
function serializePreferences(items) {
	return JSON.stringify(items);
}
function validateSupportTicket(subject, message, category) {
	const s = subject.trim();
	const m = message.trim();
	if (!s) return "Enter a subject for your request.";
	if (s.length > 140) return "Subject must be 140 characters or fewer.";
	if (!m) return "Describe the issue or question.";
	if (m.length > 2e3) return "Message must be 2,000 characters or fewer.";
	if (![
		"Account",
		"Pairing",
		"Privacy",
		"Bug",
		"Feedback"
	].includes(category)) return "Select a valid support category.";
	return null;
}
var COUNTRY_DIAL_CODES = [
	{
		iso: "PK",
		name: "Pakistan",
		dial: "+92"
	},
	{
		iso: "US",
		name: "United States",
		dial: "+1"
	},
	{
		iso: "GB",
		name: "United Kingdom",
		dial: "+44"
	},
	{
		iso: "AE",
		name: "United Arab Emirates",
		dial: "+971"
	},
	{
		iso: "SA",
		name: "Saudi Arabia",
		dial: "+966"
	},
	{
		iso: "IN",
		name: "India",
		dial: "+91"
	},
	{
		iso: "CA",
		name: "Canada",
		dial: "+1"
	},
	{
		iso: "AU",
		name: "Australia",
		dial: "+61"
	},
	{
		iso: "DE",
		name: "Germany",
		dial: "+49"
	},
	{
		iso: "TR",
		name: "Turkey",
		dial: "+90"
	}
];
function normalizePhoneNumber(dialCode, rawLocal) {
	const cleanDial = dialCode.startsWith("+") ? dialCode.replace(/[^\d+]/g, "") : `+${dialCode.replace(/\D/g, "")}`;
	const trimmed = rawLocal.trim();
	if (trimmed.startsWith("+")) return `+${trimmed.replace(/\D/g, "")}`;
	return `${cleanDial}${trimmed.replace(/\D/g, "").replace(/^0+/, "")}`;
}
function validatePhoneNumber(e164) {
	const clean = e164.trim();
	if (!/^\+[1-9]\d{7,14}$/.test(clean)) return "Enter a valid phone number with country code (8 to 15 digits).";
	return null;
}
function validateOtpCode(code) {
	if (!/^\d{6}$/.test(code.trim())) return "Enter the 6-digit verification code sent to your phone.";
	return null;
}
// src/config/apiBase.ts
function extractHttpOrigin(raw) {
	const trimmed = (raw ?? "").trim();
	if (!trimmed) return "";
	try {
		const parsed = new URL(trimmed);
		if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return "";
		return parsed.origin;
	} catch {
		return "";
	}
}
function normalizeApiBaseUrl(raw) {
	const origin = extractHttpOrigin(raw);
	if (!origin) return "";
	try {
		const cleanPath = new URL((raw ?? "").trim()).pathname.replace(/\/+$/, "");
		return cleanPath && cleanPath !== "/" ? `${origin}${cleanPath}` : origin;
	} catch {
		return origin;
	}
}
function readConfiguredApiBaseUrl() {
	return normalizeApiBaseUrl({
		"BASE_URL": "/",
		"DEV": false,
		"MODE": "production",
		"PROD": true,
		"SSR": false
	}.VITE_API_BASE_URL);
}
/**
* Resolves an API path like `/api/agora/token`.
* On web, returns the relative path so requests stay same-origin.
* Inside a native Capacitor Android/iOS bundle, set `VITE_API_BASE_URL` to your
* deployed HTTPS server URL before running `npm run build && npx cap sync`.
*/
function resolveApiUrl(path, baseUrlOverride) {
	const cleanPath = path.startsWith("/") ? path : `/${path}`;
	const base = baseUrlOverride !== void 0 ? normalizeApiBaseUrl(baseUrlOverride) : readConfiguredApiBaseUrl();
	return base ? `${base}${cleanPath}` : cleanPath;
}
// src/auth/deviceGuardClient.ts
var STORAGE_KEY = "jaanify_device_install_id_v1";
var COOKIE_NAME = "jaanify_dev_id";
var IDB_NAME = "jaanify_device_guard";
var IDB_STORE = "meta";
var IDB_KEY = "install_id";
var INSTALL_ID_REGEX = /^[a-f0-9]{64}$/;
var memoryInstallId = null;
var cachedHashPromise = null;
function generateInstallId() {
	const bytes = /* @__PURE__ */ new Uint8Array(32);
	crypto.getRandomValues(bytes);
	return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
function readLocalStorageId() {
	try {
		const val = window.localStorage.getItem(STORAGE_KEY)?.trim().toLowerCase() ?? "";
		return INSTALL_ID_REGEX.test(val) ? val : null;
	} catch {
		return null;
	}
}
function writeLocalStorageId(id) {
	try {
		window.localStorage.setItem(STORAGE_KEY, id);
	} catch {}
}
function readCookieId() {
	try {
		const match = document.cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE_NAME}=`));
		if (!match) return null;
		const val = decodeURIComponent(match.slice(15)).trim().toLowerCase();
		return INSTALL_ID_REGEX.test(val) ? val : null;
	} catch {
		return null;
	}
}
function writeCookieId(id) {
	try {
		const secure = window.location.protocol === "https:" ? "; Secure" : "";
		document.cookie = `${COOKIE_NAME}=${encodeURIComponent(id)}; Max-Age=63072000; Path=/; SameSite=Lax${secure}`;
	} catch {}
}
function openGuardDb() {
	if (typeof indexedDB === "undefined") return Promise.resolve(null);
	return new Promise((resolve) => {
		try {
			const req = indexedDB.open(IDB_NAME, 1);
			req.onupgradeneeded = () => {
				const db = req.result;
				if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
			};
			req.onsuccess = () => resolve(req.result);
			req.onerror = () => resolve(null);
		} catch {
			resolve(null);
		}
	});
}
async function readIndexedDbId() {
	const db = await openGuardDb();
	if (!db) return null;
	return new Promise((resolve) => {
		try {
			const req = db.transaction(IDB_STORE, "readonly").objectStore(IDB_STORE).get(IDB_KEY);
			req.onsuccess = () => {
				const raw = typeof req.result === "string" ? req.result.trim().toLowerCase() : "";
				resolve(INSTALL_ID_REGEX.test(raw) ? raw : null);
			};
			req.onerror = () => resolve(null);
		} catch {
			resolve(null);
		} finally {
			db.close();
		}
	});
}
async function writeIndexedDbId(id) {
	const db = await openGuardDb();
	if (!db) return;
	await new Promise((resolve) => {
		try {
			const tx = db.transaction(IDB_STORE, "readwrite");
			tx.objectStore(IDB_STORE).put(id, IDB_KEY);
			tx.oncomplete = () => resolve();
			tx.onerror = () => resolve();
		} catch {
			resolve();
		} finally {
			db.close();
		}
	});
}
async function sha256Hex(value) {
	const data = new TextEncoder().encode(value);
	const digest = await crypto.subtle.digest("SHA-256", data);
	return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}
/**
* Computes a privacy-safe SHA-256 hash of a persistent, random device install ID
* mirrored across localStorage, IndexedDB, and a first-party cookie.
*
* (Browsers, Android 10+, iOS, and Google Play apps block reading hardware MAC
* addresses for privacy; this gives strong, Play-Store-compliant 1-account-per-device
* enforcement without storing raw hardware identifiers.)
*/
async function getDeviceBindingHash() {
	if (cachedHashPromise) return cachedHashPromise;
	cachedHashPromise = (async () => {
		let installId = memoryInstallId || readLocalStorageId() || readCookieId() || await readIndexedDbId();
		if (!installId) installId = generateInstallId();
		memoryInstallId = installId;
		writeLocalStorageId(installId);
		writeCookieId(installId);
		await writeIndexedDbId(installId);
		return sha256Hex(`jaanify-device-v1:${installId}`);
	})();
	return cachedHashPromise;
}
async function checkDeviceHasAccount() {
	try {
		const deviceHash = await getDeviceBindingHash();
		const resp = await fetch(resolveApiUrl(`/api/auth/device-binding/status?deviceHash=${encodeURIComponent(deviceHash)}`));
		if (!resp.ok) return { bound: false };
		const data = await resp.json();
		return { bound: Boolean(data.bound) };
	} catch {
		return { bound: false };
	}
}
async function claimDeviceForAccount(idToken) {
	try {
		const deviceHash = await getDeviceBindingHash();
		const resp = await fetch(resolveApiUrl("/api/auth/device-binding/claim"), {
			method: "POST",
			headers: {
				Authorization: `Bearer ${idToken}`,
				"Content-Type": "application/json"
			},
			body: JSON.stringify({ deviceHash })
		});
		if (resp.ok) return {
			ok: true,
			blocked: false
		};
		const data = await resp.json().catch(() => ({}));
		if (resp.status === 409) return {
			ok: false,
			blocked: true,
			error: data.error || "Only 1 Jaanify account is allowed per device. Please sign in with your existing account."
		};
		return {
			ok: true,
			blocked: false
		};
	} catch {
		return {
			ok: true,
			blocked: false
		};
	}
}
async function releaseDeviceForAccount(idToken) {
	try {
		const deviceHash = await getDeviceBindingHash();
		await fetch(resolveApiUrl("/api/auth/device-binding"), {
			method: "DELETE",
			headers: {
				Authorization: `Bearer ${idToken}`,
				"Content-Type": "application/json"
			},
			body: JSON.stringify({ deviceHash })
		});
	} catch {}
}
// src/components/AuthGate.tsx
var import_jsx_runtime = require_jsx_runtime();
var RECAPTCHA_CONTAINER_ID = "jaanify-recaptcha-container";
var COUNTRY_FLAGS = {
	PK: "🇵🇰",
	US: "🇺🇸",
	GB: "🇬🇧",
	AE: "🇦🇪",
	SA: "🇸🇦",
	IN: "🇮🇳",
	CA: "🇨🇦",
	AU: "🇦🇺",
	DE: "🇩🇪",
	FR: "🇫🇷",
	TR: "🇹🇷",
	MY: "🇲🇾",
	ID: "🇮🇩",
	BD: "🇧🇩"
};
function AuthGate({ backend, pendingPhoneUser = null, initialError = "", onClearInitialError, onOpenPublicRoute }) {
	const [method, setMethod] = (0, import_react.useState)(pendingPhoneUser || RELEASE_FLAGS.enablePhoneAuth ? "phone" : "email");
	const [emailMode, setEmailMode] = (0, import_react.useState)("login");
	const [phoneStep, setPhoneStep] = (0, import_react.useState)(pendingPhoneUser ? "profile" : "number");
	const [selectedIso, setSelectedIso] = (0, import_react.useState)("PK");
	const [localPhone, setLocalPhone] = (0, import_react.useState)("");
	const [formattedPhone, setFormattedPhone] = (0, import_react.useState)(pendingPhoneUser?.phoneNumber ?? "");
	const [verificationId, setVerificationId] = (0, import_react.useState)("");
	const [otpDigits, setOtpDigits] = (0, import_react.useState)([
		"",
		"",
		"",
		"",
		"",
		""
	]);
	const [resendSeconds, setResendSeconds] = (0, import_react.useState)(0);
	const otpRefs = (0, import_react.useRef)([]);
	const [profileName, setProfileName] = (0, import_react.useState)("");
	const [addOptionalEmail, setAddOptionalEmail] = (0, import_react.useState)(false);
	const [optEmail, setOptEmail] = (0, import_react.useState)("");
	const [optPassword, setOptPassword] = (0, import_react.useState)("");
	const [fullName, setFullName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [showPassword, setShowPassword] = (0, import_react.useState)(false);
	const [showOptPassword, setShowOptPassword] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	const [notice, setNotice] = (0, import_react.useState)("");
	const [infoSheet, setInfoSheet] = (0, import_react.useState)(null);
	const [brandFailed, setBrandFailed] = (0, import_react.useState)(false);
	const selectedCountry = COUNTRY_DIAL_CODES.find((c) => c.iso === selectedIso) ?? COUNTRY_DIAL_CODES[0];
	const dialCode = selectedCountry.dial;
	(0, import_react.useEffect)(() => {
		if (initialError) setError(initialError);
	}, [initialError]);
	(0, import_react.useEffect)(() => {
		if (pendingPhoneUser) {
			setMethod("phone");
			setPhoneStep("profile");
			setFormattedPhone(pendingPhoneUser.phoneNumber ?? "");
		}
	}, [pendingPhoneUser]);
	(0, import_react.useEffect)(() => {
		if (resendSeconds <= 0) return;
		const timer = window.setTimeout(() => setResendSeconds((s) => Math.max(0, s - 1)), 1e3);
		return () => window.clearTimeout(timer);
	}, [resendSeconds]);
	const switchMethod = (next) => {
		if (pendingPhoneUser) return;
		setMethod(next);
		setError("");
		setNotice("");
	};
	const switchEmailMode = (next) => {
		setEmailMode(next);
		setError("");
		setNotice("");
		setPassword("");
	};
	async function handleSendPhoneCode(event) {
		event?.preventDefault();
		if (busy) return;
		setError("");
		setNotice("");
		const e164 = normalizePhoneNumber(dialCode, localPhone);
		const phoneErr = validatePhoneNumber(e164);
		if (phoneErr) {
			setError(phoneErr);
			return;
		}
		setBusy(true);
		try {
			const verId = await backend.startPhoneSignIn(e164, RECAPTCHA_CONTAINER_ID);
			setFormattedPhone(e164);
			setVerificationId(verId);
			setOtpDigits([
				"",
				"",
				"",
				"",
				"",
				""
			]);
			setPhoneStep("otp");
			setResendSeconds(30);
			setNotice(`Verification code sent to ${e164}.`);
			window.setTimeout(() => otpRefs.current[0]?.focus(), 50);
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : "Could not send SMS code.");
		} finally {
			setBusy(false);
		}
	}
	function handleOtpChange(index, raw) {
		const clean = raw.replace(/\D/g, "");
		if (!clean) {
			setOtpDigits((prev) => {
				const next = [...prev];
				next[index] = "";
				return next;
			});
			return;
		}
		if (clean.length > 1) {
			const chars = clean.slice(0, 6).split("");
			setOtpDigits((prev) => {
				const next = [...prev];
				chars.forEach((digit, offset) => {
					if (index + offset < 6) next[index + offset] = digit;
				});
				return next;
			});
			const focusIdx = Math.min(5, index + chars.length);
			otpRefs.current[focusIdx]?.focus();
			return;
		}
		setOtpDigits((prev) => {
			const next = [...prev];
			next[index] = clean;
			return next;
		});
		if (index < 5) otpRefs.current[index + 1]?.focus();
	}
	function handleOtpKeyDown(index, event) {
		if (event.key === "Backspace" && !otpDigits[index] && index > 0) otpRefs.current[index - 1]?.focus();
	}
	function handleOtpPaste(event) {
		const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
		if (!pasted) return;
		event.preventDefault();
		const next = [
			"",
			"",
			"",
			"",
			"",
			""
		];
		pasted.split("").forEach((digit, idx) => {
			next[idx] = digit;
		});
		setOtpDigits(next);
		otpRefs.current[Math.min(5, pasted.length - 1)]?.focus();
	}
	async function handleVerifyOtp(event) {
		event.preventDefault();
		if (busy) return;
		setError("");
		setNotice("");
		const code = otpDigits.join("");
		const otpErr = validateOtpCode(code);
		if (otpErr) {
			setError(otpErr);
			return;
		}
		setBusy(true);
		try {
			if ((await backend.verifyPhoneCode(verificationId, code)).isNewProfile) {
				setPhoneStep("profile");
				setNotice("Phone verified. Set your name to open Jaanify.");
			}
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : "Could not verify the SMS code.");
		} finally {
			setBusy(false);
		}
	}
	async function handleCompletePhoneProfile(event) {
		event.preventDefault();
		if (busy) return;
		setError("");
		setNotice("");
		if (!profileName.trim()) {
			setError("Enter your name so your partner recognizes you.");
			return;
		}
		if (addOptionalEmail) {
			if (!optEmail.trim()) {
				setError("Enter an email address or turn off optional email login.");
				return;
			}
			if (optPassword.length < 6) {
				setError("Optional password must be at least 6 characters.");
				return;
			}
		}
		setBusy(true);
		try {
			await backend.completePhoneOnboarding(profileName.trim(), addOptionalEmail ? optEmail.trim() : "", addOptionalEmail ? optPassword : "");
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : "Could not complete profile setup.");
		} finally {
			setBusy(false);
		}
	}
	async function handleGoogleSignIn() {
		if (busy) return;
		setError("");
		setNotice("");
		setBusy(true);
		try {
			await backend.signInWithGoogle();
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : "Could not sign in with Google right now.");
		} finally {
			setBusy(false);
		}
	}
	async function handleEmailSubmit(event) {
		event.preventDefault();
		if (busy) return;
		setError("");
		setNotice("");
		const trimmedEmail = email.trim();
		if (!trimmedEmail) {
			setError("Enter your email address.");
			return;
		}
		if (emailMode === "signup" && !fullName.trim()) {
			setError("Enter your full name.");
			return;
		}
		if (emailMode !== "reset" && password.length < 6) {
			setError("Enter a password with at least 6 characters.");
			return;
		}
		setBusy(true);
		onClearInitialError?.();
		try {
			if (emailMode === "login") await backend.signIn(trimmedEmail, password);
			else if (emailMode === "signup") {
				if (backend.mode === "firebase") {
					if ((await checkDeviceHasAccount()).bound) {
						setError("Only 1 Jaanify account is allowed per device. Please sign in with the account originally created on this phone.");
						setBusy(false);
						return;
					}
				}
				await backend.signUp(fullName.trim(), trimmedEmail, password);
			} else {
				await backend.requestPasswordReset(trimmedEmail);
				setNotice("If an account exists for this email, a password reset link has been sent.");
			}
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : "Could not complete request. Please try again.");
		} finally {
			setBusy(false);
		}
	}
	const subtitleText = method === "phone" ? phoneStep === "otp" ? `Enter the 6-digit code sent to ${formattedPhone}.` : phoneStep === "profile" ? "Complete your profile to open Jaanify." : "Real connections. Genuine trust." : emailMode === "reset" ? "Enter your email to reset your password." : "Real connections. Genuine trust.";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "min-h-[100dvh] jaanify-auth-canvas px-4 py-8 flex flex-col items-center justify-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "w-full max-w-[390px] rounded-[28px] bg-white px-6 py-7 shadow-[0_18px_50px_-12px_rgba(227,0,118,0.14),0_2px_6px_rgba(16,24,40,0.04)]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col items-center text-center mb-5",
					children: [
						!brandFailed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-[60px] w-[60px] rounded-[16px] overflow-hidden shadow-[0_6px_18px_rgba(227,0,118,0.28)]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: "/assets/aistudio/WhatsApp_Image_2026-12-10_at_3.14.19_PM_19dccda3.jpeg",
								alt: "Jaanify",
								onError: () => setBrandFailed(true),
								className: "h-full w-full object-cover scale-[1.06]"
							})
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-[60px] w-[60px] rounded-[16px] bg-[#E30076] text-white flex items-center justify-center font-extrabold text-2xl shadow-[0_6px_18px_rgba(227,0,118,0.28)]",
							children: "J"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-2.5 text-[28px] font-extrabold tracking-tight text-[#101828] leading-tight",
							children: "Jaanify"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-[13px] text-[#6A7282]",
							children: subtitleText
						})
					]
				}),
				method === "phone" && phoneStep === "number" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSendPhoneCode,
					noValidate: true,
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "auth-phone",
							className: "block text-[12px] font-bold text-[#1F2937] mb-1.5",
							children: "Phone Number"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center rounded-xl border border-[#E5E7EB] bg-white focus-within:border-[#E30076] focus-within:ring-2 focus-within:ring-[#E30076]/10 transition-all overflow-hidden",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative flex items-center shrink-0 pl-3 pr-2 py-2.5 border-r border-gray-100",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-base leading-none mr-1",
											"aria-hidden": "true",
											children: COUNTRY_FLAGS[selectedCountry.iso] ?? "🌐"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
											className: "h-3.5 w-3.5 text-[#6A7282] pointer-events-none",
											"aria-hidden": "true"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											id: "auth-country",
											"aria-label": "Country dial code",
											value: selectedIso,
											onChange: (e) => setSelectedIso(e.target.value),
											className: "absolute inset-0 opacity-0 cursor-pointer w-full h-full",
											children: COUNTRY_DIAL_CODES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
												value: c.iso,
												children: [
													c.name,
													" (",
													c.dial,
													")"
												]
											}, `${c.iso}-${c.dial}`))
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									className: "pl-3 pr-1.5 text-[14px] font-medium text-[#101828] shrink-0 select-none",
									children: dialCode
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "auth-phone",
									type: "tel",
									inputMode: "tel",
									autoComplete: "tel-national",
									value: localPhone,
									onChange: (e) => {
										setLocalPhone(e.target.value);
										if (error) setError("");
									},
									placeholder: "300 1234567",
									className: "flex-1 min-w-0 min-h-[46px] bg-transparent pr-3.5 py-2.5 text-[14px] text-[#101828] placeholder:text-[#9CA3AF] focus:outline-none"
								})
							]
						})] }),
						RELEASE_FLAGS.enablePhoneAuth && !pendingPhoneUser && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "block text-[12px] font-bold text-[#1F2937] mb-1.5",
							children: "Sign-In Method"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							role: "tablist",
							"aria-label": "Choose sign-in method",
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "tab",
								"aria-selected": method === "phone",
								onClick: () => switchMethod("phone"),
								className: "min-h-[44px] rounded-xl border-[1.5px] border-[#E30076] bg-white text-[#E30076] text-[13px] font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								}), "Phone SMS"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "tab",
								"aria-selected": false,
								onClick: () => switchMethod("email"),
								className: "min-h-[44px] rounded-xl border border-[#E5E7EB] bg-white text-[#374151] hover:border-gray-300 text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, {
									className: "h-4 w-4 text-[#4B5563]",
									"aria-hidden": "true"
								}), "Email"]
							})]
						})] }),
						error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "rounded-xl bg-[#FFF1F5] border border-[#FECDD3] px-3.5 py-2.5 text-xs text-[#9F1239]",
							children: error
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: busy,
							className: "w-full min-h-[48px] rounded-xl jaanify-pink-btn text-white font-bold text-[15px] transition-all active:scale-[0.99] disabled:opacity-50 cursor-pointer",
							children: busy ? "Sending SMS code…" : "Send Verification Code"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex items-center py-0.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1 border-t border-gray-200" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "px-2.5 text-[11px] font-semibold uppercase tracking-wide text-[#9CA3AF]",
									children: "or"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1 border-t border-gray-200" })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: busy,
							onClick: () => void handleGoogleSignIn(),
							"data-testid": "google-signin-btn",
							className: "w-full min-h-[46px] rounded-xl border border-[#E5E7EB] bg-white hover:bg-gray-50 text-[#1F2937] font-bold text-[14px] inline-flex items-center justify-center gap-2.5 transition-colors disabled:opacity-50 cursor-pointer shadow-[0_1px_2px_rgba(16,24,40,0.04)]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
								className: "h-4 w-4 shrink-0",
								viewBox: "0 0 24 24",
								"aria-hidden": "true",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										fill: "#4285F4",
										d: "M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										fill: "#34A853",
										d: "M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										fill: "#FBBC05",
										d: "M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09Z"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										fill: "#EA4335",
										d: "M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Continue with Google" })]
						})
					]
				}),
				method === "phone" && phoneStep === "otp" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleVerifyOtp,
					noValidate: true,
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-xs text-[#6A7282] bg-[#FFF5FA] border border-pink-100 rounded-xl px-3.5 py-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono font-bold text-[#101828]",
								children: formattedPhone
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setPhoneStep("number");
									setError("");
									setNotice("");
								},
								className: "font-bold text-[#E30076] hover:underline py-0.5 cursor-pointer",
								children: "Change"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
							className: "block text-[12px] font-bold text-[#1F2937] mb-2 text-center",
							children: "Enter 6-Digit Code"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-6 gap-2",
							children: otpDigits.map((digit, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								ref: (el) => {
									otpRefs.current[index] = el;
								},
								type: "text",
								inputMode: "numeric",
								autoComplete: index === 0 ? "one-time-code" : "off",
								maxLength: 6,
								"aria-label": `Verification code digit ${index + 1}`,
								value: digit,
								onChange: (e) => handleOtpChange(index, e.target.value),
								onKeyDown: (e) => handleOtpKeyDown(index, e),
								onPaste: handleOtpPaste,
								className: "min-h-[48px] w-full rounded-xl jaanify-input text-center font-mono text-lg font-bold"
							}, index))
						})] }),
						error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "rounded-xl bg-[#FFF1F5] border border-[#FECDD3] px-3.5 py-2.5 text-xs text-[#9F1239]",
							children: error
						}),
						notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "status",
							className: "rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] px-3.5 py-2.5 text-xs text-[#166534]",
							children: notice
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: busy,
							className: "w-full min-h-[48px] rounded-xl jaanify-pink-btn text-white font-bold text-[15px] transition-all active:scale-[0.99] disabled:opacity-50 cursor-pointer",
							children: busy ? "Verifying…" : "Verify & Continue"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: busy || resendSeconds > 0,
								onClick: () => void handleSendPhoneCode(),
								className: "text-xs font-bold text-[#E30076] hover:underline disabled:text-[#9CA3AF] disabled:no-underline py-1 cursor-pointer tabular-nums",
								children: resendSeconds > 0 ? `Resend SMS code in ${resendSeconds}s` : "Didn’t get the SMS? Resend code"
							})
						})
					]
				}),
				method === "phone" && phoneStep === "profile" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleCompletePhoneProfile,
					noValidate: true,
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] px-3.5 py-2.5 text-xs font-semibold text-[#166534]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
								className: "h-4 w-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Verified: ", formattedPhone || "Phone account"] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "onboarding-name",
							className: "block text-[12px] font-bold text-[#1F2937] mb-1.5",
							children: "Full Name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "onboarding-name",
							type: "text",
							autoComplete: "name",
							required: true,
							maxLength: 100,
							value: profileName,
							onChange: (e) => {
								setProfileName(e.target.value);
								if (error) setError("");
							},
							placeholder: "Enter your full name",
							className: "w-full min-h-[46px] rounded-xl jaanify-input px-3.5 py-2.5 text-[14px]"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-[#FFF8FC] border border-pink-100 p-3.5 space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-start gap-2.5 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: addOptionalEmail,
									onChange: (e) => {
										setAddOptionalEmail(e.target.checked);
										if (error) setError("");
									},
									className: "mt-0.5 h-4 w-4 accent-[#E30076] shrink-0"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-xs font-bold text-[#101828]",
									children: "Add email & password (optional)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-[11px] text-[#6A7282] mt-0.5",
									children: "Leave unchecked for phone-only login, or add an optional backup email."
								})] })]
							}), addOptionalEmail && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3 pt-2 border-t border-pink-100",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "opt-email",
									className: "block text-[12px] font-bold text-[#1F2937] mb-1",
									children: "Email Address"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "opt-email",
									type: "email",
									autoComplete: "email",
									value: optEmail,
									onChange: (e) => setOptEmail(e.target.value),
									placeholder: "Enter your email",
									className: "w-full min-h-[44px] rounded-xl jaanify-input px-3.5 py-2 text-[14px]"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "opt-password",
									className: "block text-[12px] font-bold text-[#1F2937] mb-1",
									children: "Password"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										id: "opt-password",
										type: showOptPassword ? "text" : "password",
										autoComplete: "new-password",
										value: optPassword,
										onChange: (e) => setOptPassword(e.target.value),
										placeholder: "Create a password (min 6 chars)",
										className: "w-full min-h-[44px] rounded-xl jaanify-input pl-3.5 pr-11 py-2 text-[14px]"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setShowOptPassword((prev) => !prev),
										"aria-label": showOptPassword ? "Hide password" : "Show password",
										"aria-pressed": showOptPassword,
										className: "absolute right-1.5 top-1/2 -translate-y-1/2 h-8 w-8 rounded-lg text-[#6A7282] hover:text-[#E30076] hover:bg-pink-50 flex items-center justify-center transition-colors cursor-pointer",
										children: showOptPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, {
											className: "h-4 w-4",
											"aria-hidden": "true"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
											className: "h-4 w-4",
											"aria-hidden": "true"
										})
									})]
								})] })]
							})]
						}),
						error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "rounded-xl bg-[#FFF1F5] border border-[#FECDD3] px-3.5 py-2.5 text-xs text-[#9F1239]",
							children: error
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: busy,
							className: "w-full min-h-[48px] rounded-xl jaanify-pink-btn text-white font-bold text-[15px] transition-all active:scale-[0.99] disabled:opacity-50 cursor-pointer",
							children: busy ? "Saving profile…" : "Finish & Open Jaanify"
						})
					]
				}),
				method === "email" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleEmailSubmit,
					noValidate: true,
					className: "space-y-3.5",
					children: [
						emailMode !== "reset" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: busy,
							onClick: () => void handleGoogleSignIn(),
							"data-testid": "google-signin-email-btn",
							className: "w-full min-h-[46px] rounded-xl border border-[#E5E7EB] bg-white hover:bg-gray-50 text-[#1F2937] font-bold text-[14px] inline-flex items-center justify-center gap-2.5 transition-colors disabled:opacity-50 cursor-pointer shadow-[0_1px_2px_rgba(16,24,40,0.04)]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
								className: "h-4 w-4 shrink-0",
								viewBox: "0 0 24 24",
								"aria-hidden": "true",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										fill: "#4285F4",
										d: "M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										fill: "#34A853",
										d: "M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										fill: "#FBBC05",
										d: "M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09Z"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										fill: "#EA4335",
										d: "M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Continue with Google" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex items-center py-0.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1 border-t border-gray-200" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "px-2.5 text-[11px] font-semibold text-[#9CA3AF]",
									children: "or use email & password"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1 border-t border-gray-200" })
							]
						})] }),
						emailMode === "signup" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "auth-fullname",
							className: "block text-[12px] font-bold text-[#1F2937] mb-1.5",
							children: "Full Name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "auth-fullname",
							type: "text",
							autoComplete: "name",
							required: true,
							maxLength: 100,
							value: fullName,
							onChange: (e) => setFullName(e.target.value),
							placeholder: "Enter your full name",
							className: "w-full min-h-[46px] rounded-xl jaanify-input px-3.5 py-2.5 text-[14px]"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "auth-email",
							className: "block text-[12px] font-bold text-[#1F2937] mb-1.5",
							children: "Email Address"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "auth-email",
							type: "email",
							autoComplete: "email",
							required: true,
							value: email,
							onChange: (e) => setEmail(e.target.value),
							placeholder: "Enter your email",
							className: "w-full min-h-[46px] rounded-xl jaanify-input px-3.5 py-2.5 text-[14px]"
						})] }),
						emailMode !== "reset" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between mb-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "auth-password",
								className: "block text-[12px] font-bold text-[#1F2937]",
								children: "Password"
							}), emailMode === "login" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => switchEmailMode("reset"),
								className: "text-[11px] font-bold text-[#E30076] hover:underline cursor-pointer",
								children: "Forgot password?"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "auth-password",
								type: showPassword ? "text" : "password",
								autoComplete: emailMode === "signup" ? "new-password" : "current-password",
								required: true,
								minLength: 6,
								value: password,
								onChange: (e) => setPassword(e.target.value),
								placeholder: emailMode === "signup" ? "Create a password (min 6 chars)" : "Enter your password",
								className: "w-full min-h-[46px] rounded-xl jaanify-input pl-3.5 pr-11 py-2.5 text-[14px]"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"data-testid": "toggle-password-visibility",
								onClick: () => setShowPassword((prev) => !prev),
								"aria-label": showPassword ? "Hide password" : "Show password",
								"aria-pressed": showPassword,
								className: "absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-lg text-[#6A7282] hover:text-[#E30076] hover:bg-pink-50 flex items-center justify-center transition-colors cursor-pointer",
								children: showPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								})
							})]
						})] }),
						RELEASE_FLAGS.enablePhoneAuth && !pendingPhoneUser && emailMode !== "reset" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "block text-[12px] font-bold text-[#1F2937] mb-1.5",
							children: "Sign-In Method"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							role: "tablist",
							"aria-label": "Choose sign-in method",
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "tab",
								"aria-selected": false,
								onClick: () => switchMethod("phone"),
								className: "min-h-[44px] rounded-xl border border-[#E5E7EB] bg-white text-[#374151] hover:border-gray-300 text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, {
									className: "h-4 w-4 text-[#4B5563]",
									"aria-hidden": "true"
								}), "Phone SMS"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "tab",
								"aria-selected": true,
								onClick: () => switchMethod("email"),
								className: "min-h-[44px] rounded-xl border-[1.5px] border-[#E30076] bg-white text-[#E30076] text-[13px] font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								}), "Email"]
							})]
						})] }),
						error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "rounded-xl bg-[#FFF1F5] border border-[#FECDD3] px-3.5 py-2.5 text-xs text-[#9F1239]",
							children: error
						}),
						notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "status",
							className: "rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] px-3.5 py-2.5 text-xs text-[#166534]",
							children: notice
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: busy,
							className: "w-full min-h-[48px] rounded-xl jaanify-pink-btn text-white font-bold text-[15px] transition-all active:scale-[0.99] disabled:opacity-50 cursor-pointer",
							children: busy ? "Please wait…" : emailMode === "login" ? "Log In" : emailMode === "signup" ? "Create Account" : "Send Reset Link"
						}),
						emailMode === "reset" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => switchEmailMode("login"),
							className: "w-full min-h-[44px] rounded-xl border border-[#E5E7EB] bg-white hover:bg-gray-50 text-xs font-bold text-[#374151] flex items-center justify-center gap-1.5 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							}), "Back to log in"]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-center pt-0.5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => switchEmailMode(emailMode === "login" ? "signup" : "login"),
								className: "text-xs font-semibold text-[#6A7282] hover:text-[#E30076] cursor-pointer",
								children: emailMode === "login" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: ["New to Jaanify? ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold text-[#E30076]",
									children: "Create Account"
								})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: ["Already have an account? ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold text-[#E30076]",
									children: "Log In"
								})] })
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					id: RECAPTCHA_CONTAINER_ID,
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 flex flex-col items-center gap-2 text-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "inline-flex items-start justify-center gap-1.5 text-[11px] leading-snug text-[#9CA3AF] max-w-[280px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
							className: "h-3.5 w-3.5 text-[#E30076] shrink-0 mt-0.5",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "18+ only · By continuing, you agree to our Terms & Privacy Policy." })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col items-center gap-1 text-[11px] text-[#6A7282]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-center gap-2.5",
							children: [
								onOpenPublicRoute && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onOpenPublicRoute("terms_of_service"),
									className: "hover:text-[#E30076] font-medium cursor-pointer",
									children: "Terms"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "·"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onOpenPublicRoute ? onOpenPublicRoute("privacy_policy") : setInfoSheet("privacy"),
									className: "hover:text-[#E30076] font-medium cursor-pointer",
									children: "Privacy Policy"
								}),
								onOpenPublicRoute && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "·"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onOpenPublicRoute("payment_policy"),
									className: "hover:text-[#E30076] font-medium cursor-pointer",
									children: "Payment Policy"
								})] })
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-center gap-2.5",
							children: [onOpenPublicRoute && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onOpenPublicRoute("delete_account"),
								className: "hover:text-[#E30076] font-medium cursor-pointer",
								children: "Delete Account"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "·"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setInfoSheet("support"),
								className: "hover:text-[#E30076] font-medium cursor-pointer",
								children: "Support"
							})]
						})]
					})]
				})
			]
		}), infoSheet && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "auth-info-title",
			className: "fixed inset-0 z-50 bg-[#101828]/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-4",
			onClick: () => setInfoSheet(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full max-w-md rounded-[26px] bg-white p-6 shadow-xl space-y-4",
				onClick: (e) => e.stopPropagation(),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "auth-info-title",
						className: "text-lg font-extrabold text-[#101828]",
						children: infoSheet === "privacy" ? "Jaanify Privacy Summary" : "Help & Support"
					}),
					infoSheet === "privacy" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2.5 text-sm text-[#4B5563] leading-relaxed",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Jaanify requires Firebase Authentication (via phone SMS verification or optional email and password) so every account has a verified identity before opening chats or Partner Hub." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Your private reminders and unshared profile details are readable only by you. Shared messages and Couple Space entries open only after both partners accept an invitation, and access ends immediately if either partner disconnects." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "You can permanently delete your account and personal records at any time from Settings → Account Settings → Delete Account." })
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2.5 text-sm text-[#4B5563] leading-relaxed",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Need help verifying your phone number, resetting your password, or pairing?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Use phone SMS verification or Google Sign-In for quick access, or contact Jaanify Support at",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "mailto:info@jaanify.com",
								className: "font-bold text-[#E30076] underline",
								children: "info@jaanify.com"
							}),
							" ",
							"(alternate:",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "mailto:linksay01@yahoo.com",
								className: "font-semibold text-[#E30076] underline",
								children: "linksay01@yahoo.com"
							}),
							")."
						] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setInfoSheet(null),
						className: "w-full min-h-[44px] rounded-xl jaanify-pink-btn text-white text-sm font-bold cursor-pointer",
						children: "Close"
					})
				]
			})
		})]
	});
}
// src/couple/contacts.ts
function normalizePhoneDigits(raw) {
	if (!raw) return "";
	return raw.replace(/\D/g, "");
}
/**
* Matches two phone numbers loosely like WhatsApp:
* - Requires at least 7 digits on both sides
* - Exact digit match, OR trailing 10-digit match (handles +92 300 1234567 vs 03001234567)
*/
function phonesMatch(a, b) {
	const digitsA = normalizePhoneDigits(a);
	const digitsB = normalizePhoneDigits(b);
	if (digitsA.length < 7 || digitsB.length < 7) return false;
	if (digitsA === digitsB) return true;
	if (digitsA.length >= 10 && digitsB.length >= 10) return digitsA.slice(-10) === digitsB.slice(-10);
	const shorter = digitsA.length < digitsB.length ? digitsA : digitsB;
	const longer = digitsA.length < digitsB.length ? digitsB : digitsA;
	return shorter.length >= 9 && longer.endsWith(shorter);
}
function contactsStorageKey(uid) {
	return `jaanify_saved_contacts_${uid}`;
}
function loadSavedContacts(uid) {
	if (typeof window === "undefined" || !uid) return [];
	try {
		const raw = window.localStorage.getItem(contactsStorageKey(uid));
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		return parsed.filter((item) => Boolean(item) && typeof item.id === "string" && typeof item.name === "string" && typeof item.phone === "string" && typeof item.normalizedPhone === "string").slice(0, 2e3);
	} catch {
		return [];
	}
}
function saveSavedContacts(uid, contacts) {
	if (typeof window === "undefined" || !uid) return;
	try {
		window.localStorage.setItem(contactsStorageKey(uid), JSON.stringify(contacts.slice(0, 2e3)));
	} catch {}
}
function mergeSavedContacts(existing, incoming) {
	const next = [...existing];
	for (const item of incoming) {
		if (!item.normalizedPhone || item.normalizedPhone.length < 7) continue;
		const matchIdx = next.findIndex((c) => phonesMatch(c.phone, item.phone));
		if (matchIdx >= 0) next[matchIdx] = {
			...next[matchIdx],
			name: item.name && item.name !== item.phone ? item.name : next[matchIdx].name
		};
		else next.push(item);
	}
	return next.slice(0, 2e3);
}
function isDirectoryUserSavedContact(user, savedContacts) {
	if (!user.phone || savedContacts.length === 0) return false;
	return savedContacts.some((contact) => phonesMatch(user.phone, contact.phone));
}
/**
* Strict privacy matching:
* Users are discoverable ONLY by their exact username (with or without leading @).
* Name, email, phone number, and raw UID are never searchable or exposed to strangers.
*/
function normalizeUsernameQuery(queryText) {
	return queryText.trim().toLowerCase().replace(/^@+/, "").trim();
}
function matchDirectoryUserByQuery(user, queryText) {
	const clean = normalizeUsernameQuery(queryText);
	if (clean.length < 2) return false;
	const username = (user.username ?? "").trim().toLowerCase().replace(/^@+/, "");
	if (!username) return false;
	return username === clean;
}
function resolveDirectoryPickerList(params) {
	const clean = normalizeUsernameQuery(params.queryText);
	if (clean.length < 2) return [];
	return params.directoryUsers.filter((u) => matchDirectoryUserByQuery(u, clean));
}
/**
* WhatsApp-style ordering for non-partner threads (always rendered BELOW the pinned Partner chat):
* 1) User-pinned threads stay above unpinned threads
* 2) Latest message timestamp descending (newest chat on top)
*/
function sortChatThreadsWhatsAppStyle(threads) {
	return [...threads].sort((a, b) => {
		if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
		return b.lastAtMs - a.lastAtMs;
	});
}
/**
* Only the profile owner themselves OR an active Premium subscriber may view
* someone else's partner status and partner details.
*/
function canViewOtherUsersPartner(viewerUid, targetUid, hasPremium) {
	if (!viewerUid || !targetUid) return false;
	if (viewerUid === targetUid) return true;
	return Boolean(hasPremium);
}
/**
* Resolves Premium access safely:
* - Production Firebase mode trusts ONLY server-verified `coupleEntitlements/{uid}`.
* - Localhost test mode (`backend.mode === "test"`) also honors sandbox toggle state.
*/
function resolveHasPremium(mode, entitlementActive, sandboxPlanActive) {
	if (mode === "test") return Boolean(entitlementActive || sandboxPlanActive);
	return Boolean(entitlementActive);
}
function resolveActivePlanId(mode, entitlementPlanId, sandboxPlanId) {
	if (mode === "test") return entitlementPlanId ?? sandboxPlanId ?? null;
	return entitlementPlanId ?? null;
}
// src/components/UserAvatar.tsx
function getInitials(name) {
	const parts = name.trim().split(/\s+/).filter(Boolean);
	if (parts.length === 0) return "J";
	if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
	return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}
function isRenderableAvatarUrl(raw) {
	const trimmed = raw?.trim() || "";
	if (!trimmed) return null;
	if (isAcceptedImageSource(trimmed)) return trimmed;
	if (/^http:\/\/[^\s]+$/i.test(trimmed)) return trimmed;
	if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
	return null;
}
var SIZE_MAP = {
	sm: "h-10 w-10 text-xs",
	md: "h-12 w-12 text-sm",
	lg: "h-16 w-16 text-lg",
	xl: "h-24 w-24 text-2xl"
};
function UserAvatar({ name, photoUrl, size = "md", ring = true, tone = "pink", className = "" }) {
	const [imgFailed, setImgFailed] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setImgFailed(false);
	}, [photoUrl]);
	const safeSrc = isRenderableAvatarUrl(photoUrl);
	const validPhoto = Boolean(safeSrc && !imgFailed);
	const ringClass = ring ? "ring-[3px] ring-white shadow-sm" : "";
	const bgClass = tone === "rose" ? "bg-gradient-to-br from-[#F9A8D4] to-[#E00078] text-white" : "bg-gradient-to-br from-[#FCE7F3] to-[#FBCFE8] text-[#B80060]";
	if (validPhoto && safeSrc) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: safeSrc,
		alt: name,
		referrerPolicy: "no-referrer",
		onError: () => setImgFailed(true),
		className: `${SIZE_MAP[size]} rounded-full object-cover shrink-0 ${ringClass} ${className}`
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"aria-label": name,
		className: `${SIZE_MAP[size]} rounded-full font-extrabold inline-flex items-center justify-center shrink-0 select-none ${bgClass} ${ringClass} ${className}`,
		children: getInitials(name)
	});
}
// src/components/CallsView.tsx
function formatCallDateTime(ms) {
	if (!ms) return "Just now";
	const d = new Date(ms);
	const now = /* @__PURE__ */ new Date();
	const timeStr = d.toLocaleTimeString([], {
		hour: "numeric",
		minute: "2-digit"
	});
	if (d.toDateString() === now.toDateString()) return `Today · ${timeStr}`;
	const yesterday = new Date(now);
	yesterday.setDate(now.getDate() - 1);
	if (d.toDateString() === yesterday.toDateString()) return `Yesterday · ${timeStr}`;
	return `${d.toLocaleDateString([], {
		month: "short",
		day: "numeric"
	})} · ${timeStr}`;
}
function CallsView({ currentUid, calls, groupChats, liveDirectoryUsers, savedContacts, existingChatPeerUids, callError, onClearCallError, alertCount, partnerContact, onImportContacts, onStartCall, onStartGroupCall, onSearchUsers, onOpenNotifications, onOpenSettings }) {
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [searchOpen, setSearchOpen] = (0, import_react.useState)(false);
	const [searchText, setSearchText] = (0, import_react.useState)("");
	const [brandFailed, setBrandFailed] = (0, import_react.useState)(false);
	const [pickerOpen, setPickerOpen] = (0, import_react.useState)(false);
	const [pickerMode, setPickerMode] = (0, import_react.useState)("direct");
	const [pickerQuery, setPickerQuery] = (0, import_react.useState)("");
	const [pickerResults, setPickerResults] = (0, import_react.useState)([]);
	const [pickerLoading, setPickerLoading] = (0, import_react.useState)(false);
	const [selectedCallContacts, setSelectedCallContacts] = (0, import_react.useState)([]);
	async function openCallPicker(initialMode = "direct") {
		setPickerOpen(true);
		setPickerMode(initialMode);
		setPickerQuery("");
		setSelectedCallContacts([]);
		const source = liveDirectoryUsers ?? [];
		setPickerResults(resolveDirectoryPickerList({
			directoryUsers: source,
			queryText: "",
			savedContacts,
			existingChatPeerUids,
			partnerUid: partnerContact?.uid ?? null
		}));
		if (source.length === 0) {
			setPickerLoading(true);
			try {
				const users = await onSearchUsers("");
				setPickerResults(resolveDirectoryPickerList({
					directoryUsers: users,
					queryText: "",
					savedContacts,
					existingChatPeerUids,
					partnerUid: partnerContact?.uid ?? null
				}));
			} finally {
				setPickerLoading(false);
			}
		}
	}
	async function handlePickerSearch(nextQuery) {
		setPickerQuery(nextQuery);
		if (liveDirectoryUsers && liveDirectoryUsers.length > 0) {
			setPickerResults(resolveDirectoryPickerList({
				directoryUsers: liveDirectoryUsers,
				queryText: nextQuery,
				savedContacts,
				existingChatPeerUids,
				partnerUid: partnerContact?.uid ?? null
			}));
			return;
		}
		setPickerLoading(true);
		try {
			const users = await onSearchUsers(nextQuery);
			setPickerResults(resolveDirectoryPickerList({
				directoryUsers: users,
				queryText: nextQuery,
				savedContacts,
				existingChatPeerUids,
				partnerUid: partnerContact?.uid ?? null
			}));
		} finally {
			setPickerLoading(false);
		}
	}
	function toggleCallContact(contact) {
		setSelectedCallContacts((prev) => prev.some((c) => c.uid === contact.uid) ? prev.filter((c) => c.uid !== contact.uid) : [...prev, contact]);
	}
	const normalizedQuery = searchText.trim().toLowerCase();
	const filteredCalls = calls.filter((call) => {
		const isOutgoing = call.callerUid === currentUid;
		const isMissed = call.status === "missed" || call.status === "declined";
		const displayTitle = call.isGroupCall ? call.groupName || call.calleeName : isOutgoing ? call.calleeName : call.callerName;
		if (filter === "missed" && !isMissed) return false;
		if (filter === "incoming" && (isOutgoing || isMissed)) return false;
		if (filter === "outgoing" && !isOutgoing) return false;
		if (normalizedQuery && !displayTitle.toLowerCase().includes(normalizedQuery)) return false;
		return true;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col min-h-full",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "px-4 sm:px-6 pt-3.5 pb-2 flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5 min-w-0",
					children: [!brandFailed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: "/pwa-192x192.png",
						alt: "Jaanify",
						referrerPolicy: "no-referrer",
						onError: () => setBrandFailed(true),
						className: "h-10 w-10 rounded-[12px] object-cover shadow-[0_4px_12px_rgba(227,0,118,0.22)] shrink-0"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-10 w-10 rounded-[12px] bg-[#E30076] text-white font-extrabold text-lg flex items-center justify-center shrink-0",
						children: "J"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[22px] font-extrabold tracking-tight text-[#E30076]",
						children: "Jaanify"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"aria-label": "Notifications",
						onClick: onOpenNotifications,
						className: "relative h-10 w-10 rounded-full hover:bg-white/75 text-[#1F2937] flex items-center justify-center transition-colors cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {
							className: "h-[22px] w-[22px] stroke-[1.9]",
							"aria-hidden": "true"
						}), alertCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#EF4444] text-white text-[10px] font-bold flex items-center justify-center tabular-nums",
							children: alertCount > 9 ? "9+" : alertCount
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": "Settings",
						onClick: onOpenSettings,
						className: "h-10 w-10 rounded-full hover:bg-white/75 text-[#1F2937] flex items-center justify-center transition-colors cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, {
							className: "h-[22px] w-[22px] stroke-[1.9]",
							"aria-hidden": "true"
						})
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 sm:px-6 pb-6 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3 pt-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-[26px] font-black tracking-tight text-[#101828] leading-tight",
							children: "Calls"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[13px] text-[#6A7282] mt-0.5",
							children: "Call anyone or start a group call"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 shrink-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void openCallPicker("group"),
									"aria-label": "Start group call",
									className: "h-11 w-11 rounded-full bg-white shadow-[0_4px_16px_-2px_rgba(227,0,118,0.12)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center transition-colors cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
										className: "h-5 w-5",
										"aria-hidden": "true"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void openCallPicker("direct"),
									"aria-label": "Start new call",
									className: "h-11 w-11 rounded-full jaanify-pink-btn text-white shadow-[0_4px_14px_rgba(227,0,118,0.28)] flex items-center justify-center cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
										className: "h-5 w-5",
										"aria-hidden": "true"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": "Search calls",
									"aria-expanded": searchOpen,
									onClick: () => setSearchOpen((prev) => !prev),
									className: "h-11 w-11 rounded-full bg-white shadow-[0_4px_16px_-2px_rgba(227,0,118,0.12)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center transition-colors cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
										className: "h-5 w-5",
										"aria-hidden": "true"
									})
								})
							]
						})]
					}),
					callError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "alert",
						className: "rounded-2xl bg-[#FFF1F5] border border-[#FECDD3] px-4 py-3 text-xs font-semibold text-[#9F1239] flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: callError }), onClearCallError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onClearCallError,
							"aria-label": "Dismiss call error",
							className: "text-[#9F1239] hover:text-[#881337] cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							})
						})]
					}),
					searchOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
							className: "h-4 w-4 text-[#9CA3AF] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "search",
							"aria-label": "Filter recent calls",
							value: searchText,
							onChange: (e) => setSearchText(e.target.value),
							placeholder: "Search call history by name or group...",
							className: "w-full min-h-[46px] rounded-2xl bg-white shadow-[0_4px_18px_-4px_rgba(227,0,118,0.08)] pl-10 pr-4 text-[14px] text-[#101828] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#E30076]/20"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						role: "tablist",
						"aria-label": "Filter calls",
						className: "flex items-center gap-1.5 sm:gap-2 pb-0.5",
						children: [
							{
								id: "all",
								label: "All Calls"
							},
							{
								id: "missed",
								label: "Missed"
							},
							{
								id: "incoming",
								label: "Incoming"
							},
							{
								id: "outgoing",
								label: "Outgoing"
							}
						].map((pill) => {
							const active = filter === pill.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								role: "tab",
								"aria-selected": active,
								onClick: () => setFilter(pill.id),
								className: `flex-1 sm:flex-none min-h-[40px] px-2.5 sm:px-4 rounded-full text-[12.5px] sm:text-[13px] font-bold whitespace-nowrap transition-all cursor-pointer ${active ? "bg-[#C4005C] text-white shadow-[0_6px_16px_rgba(196,0,92,0.28)]" : "bg-white text-[#374151] shadow-[0_3px_12px_-3px_rgba(227,0,118,0.08)] hover:bg-[#FFF5FA]"}`,
								children: pill.label
							}, pill.id);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-3",
						children: filteredCalls.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "jaanify-card rounded-[24px] p-7 text-center space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mx-auto h-12 w-12 rounded-full bg-[#FFF0F7] text-[#E30076] flex items-center justify-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, {
										className: "h-5 w-5",
										"aria-hidden": "true"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-[15px] font-extrabold text-[#101828]",
									children: "No calls here yet"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[13px] text-[#6A7282] mt-1",
									children: "Start a 1-on-1 or group audio/video call with anyone on Jaanify."
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void openCallPicker("direct"),
									className: "min-h-[44px] px-5 rounded-full jaanify-pink-btn text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, {
										className: "h-3.5 w-3.5",
										"aria-hidden": "true"
									}), "Start a call"]
								})
							]
						}) : filteredCalls.map((call) => {
							const isOutgoing = call.callerUid === currentUid;
							const isMissed = call.status === "missed" || call.status === "declined";
							const peerUid = isOutgoing ? call.calleeUid : call.callerUid;
							const peerName = call.isGroupCall ? call.groupName || call.calleeName : isOutgoing ? call.calleeName : call.callerName;
							const peerPhoto = isOutgoing ? call.calleePhoto : call.callerPhoto;
							const durationLabel = formatCallDuration(call.durationSec);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
								className: "jaanify-card rounded-[22px] p-3.5 sm:p-4 flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3.5 min-w-0",
									children: [call.isGroupCall ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative h-12 w-12 rounded-full bg-[#FCE7F3] text-[#C4005C] flex items-center justify-center shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
											className: "h-5 w-5",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "absolute -bottom-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E30076] text-white text-[9.5px] font-extrabold flex items-center justify-center ring-2 ring-white tabular-nums",
											children: call.participants.length
										})]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
										name: peerName,
										photoUrl: peerPhoto,
										size: "md",
										ring: false
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5 min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
													className: "text-[15px] font-extrabold text-[#101828] truncate",
													children: peerName
												}), call.isGroupCall && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "rounded-full bg-[#FFEAF4] px-2 py-0.5 text-[10px] font-extrabold text-[#C4005C] shrink-0",
													children: "Group"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-0.5 flex items-center gap-1.5 text-[12px] font-semibold",
												children: [
													isMissed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneMissed, {
														className: "h-3.5 w-3.5 text-[#EF4444] shrink-0",
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[#EF4444]",
														children: "Missed call"
													})] }) : isOutgoing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, {
														className: "h-3.5 w-3.5 text-[#E30076] shrink-0",
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[#4B5563]",
														children: call.isGroupCall ? "Group call" : "Outgoing call"
													})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDownLeft, {
														className: "h-3.5 w-3.5 text-[#10B981] shrink-0",
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[#4B5563]",
														children: call.isGroupCall ? "Group call" : "Incoming call"
													})] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[#D1D5DB]",
														"aria-hidden": "true",
														children: "•"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[#6B7280] capitalize",
														children: call.callType
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-0.5 flex items-center gap-1 text-[11px] text-[#9CA3AF] tabular-nums",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, {
													className: "h-3 w-3 shrink-0",
													"aria-hidden": "true"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "truncate",
													children: [formatCallDateTime(call.createdAtMs), durationLabel ? ` · ${durationLabel}` : ""]
												})]
											})
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": `${call.callType === "video" ? "Video" : "Audio"} call ${peerName}`,
									onClick: () => {
										if (call.isGroupCall) onStartGroupCall({
											groupId: call.groupId,
											groupName: peerName,
											participantUids: call.participants.filter((id) => id !== currentUid),
											callType: call.callType
										});
										else onStartCall({
											uid: peerUid,
											name: peerName,
											photo: peerPhoto
										}, call.callType);
									},
									className: "h-11 w-11 rounded-full bg-[#FFF0F7] hover:bg-[#FCE7F3] text-[#E30076] flex items-center justify-center shrink-0 transition-colors cursor-pointer",
									children: call.callType === "video" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, {
										className: "h-5 w-5",
										"aria-hidden": "true"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, {
										className: "h-5 w-5",
										"aria-hidden": "true"
									})
								})]
							}, call.id);
						})
					})
				]
			}),
			pickerOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "dialog",
				"aria-modal": "true",
				"aria-label": "Start a new call",
				className: "fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] bg-white p-5 space-y-4 max-h-[88dvh] flex flex-col shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-[18px] font-extrabold text-[#101828]",
								children: pickerMode === "group" ? "New Group Call" : "New Call"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setPickerOpen(false),
								"aria-label": "Close call picker",
								className: "h-9 w-9 rounded-full hover:bg-gray-100 text-[#6B7280] flex items-center justify-center cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
									className: "h-5 w-5",
									"aria-hidden": "true"
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-1.5 rounded-2xl bg-[#FFF0F7] p-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setPickerMode("direct"),
								className: `min-h-[38px] rounded-xl text-xs font-extrabold transition-all cursor-pointer ${pickerMode === "direct" ? "bg-white text-[#C4005C] shadow-sm" : "text-[#6A7282] hover:text-[#101828]"}`,
								children: "Direct Call"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setPickerMode("group"),
								className: `min-h-[38px] rounded-xl text-xs font-extrabold transition-all cursor-pointer ${pickerMode === "group" ? "bg-white text-[#C4005C] shadow-sm" : "text-[#6A7282] hover:text-[#101828]"}`,
								children: "Group Call"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
								className: "h-4 w-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "search",
								value: pickerQuery,
								onChange: (e) => void handlePickerSearch(e.target.value),
								placeholder: pickerMode === "group" ? "Search groups or exact @username..." : "Search exact @username...",
								className: "w-full min-h-[44px] rounded-xl border border-gray-200 bg-[#FFF8FB] pl-10 pr-3.5 text-sm text-[#101828] focus:border-[#E30076] focus:outline-none"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 overflow-y-auto space-y-2 min-h-[180px]",
							children: [
								pickerMode === "group" && groupChats.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5 pb-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-extrabold uppercase tracking-wider text-[#8C6A7B] px-1",
										children: "Your Groups"
									}), groupChats.filter((g) => !pickerQuery.trim() || g.name.toLowerCase().includes(pickerQuery.trim().toLowerCase())).map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl bg-[#FFF5FA] border border-pink-100 p-3 flex items-center justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-10 w-10 rounded-full bg-[#FCE7F3] text-[#C4005C] flex items-center justify-center shrink-0",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
													className: "h-4 w-4",
													"aria-hidden": "true"
												})
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm font-extrabold text-[#101828] truncate",
													children: group.name
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[11px] text-[#6A7282]",
													children: [group.memberUids.length, " members"]
												})]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"aria-label": `Audio call group ${group.name}`,
												onClick: () => {
													setPickerOpen(false);
													onStartGroupCall({
														groupId: group.id,
														groupName: group.name,
														participantUids: group.memberUids.filter((id) => id !== currentUid),
														callType: "audio"
													});
												},
												className: "h-9 w-9 rounded-full bg-white text-[#E30076] hover:bg-pink-50 flex items-center justify-center shadow-sm cursor-pointer",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, {
													className: "h-4 w-4",
													"aria-hidden": "true"
												})
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"aria-label": `Video call group ${group.name}`,
												onClick: () => {
													setPickerOpen(false);
													onStartGroupCall({
														groupId: group.id,
														groupName: group.name,
														participantUids: group.memberUids.filter((id) => id !== currentUid),
														callType: "video"
													});
												},
												className: "h-9 w-9 rounded-full bg-[#E30076] text-white hover:bg-[#C4005C] flex items-center justify-center shadow-sm cursor-pointer",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, {
													className: "h-4 w-4",
													"aria-hidden": "true"
												})
											})]
										})]
									}, group.id))]
								}),
								pickerMode === "direct" && partnerContact && !pickerQuery.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl bg-[#FFF0F7] border border-pink-100 p-3 flex items-center justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
											name: partnerContact.name,
											photoUrl: partnerContact.photo,
											size: "sm",
											tone: "rose",
											ring: false
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-extrabold text-[#101828] truncate",
												children: partnerContact.name
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] font-bold text-[#E30076]",
												children: "Exclusive Partner"
											})]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"aria-label": `Audio call ${partnerContact.name}`,
											onClick: () => {
												setPickerOpen(false);
												onStartCall(partnerContact, "audio");
											},
											className: "h-9 w-9 rounded-full bg-white text-[#E30076] hover:bg-pink-50 flex items-center justify-center shadow-sm cursor-pointer",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, {
												className: "h-4 w-4",
												"aria-hidden": "true"
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"aria-label": `Video call ${partnerContact.name}`,
											onClick: () => {
												setPickerOpen(false);
												onStartCall(partnerContact, "video");
											},
											className: "h-9 w-9 rounded-full bg-[#E30076] text-white hover:bg-[#C4005C] flex items-center justify-center shadow-sm cursor-pointer",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, {
												className: "h-4 w-4",
												"aria-hidden": "true"
											})
										})]
									})]
								}),
								pickerMode === "group" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] font-extrabold uppercase tracking-wider text-[#8C6A7B] px-1 pt-1",
									children: [
										"Or Select Contacts (",
										selectedCallContacts.length,
										" selected)"
									]
								}),
								pickerLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-center text-[#6A7282] py-6",
									children: "Searching Jaanify users…"
								}) : pickerResults.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-center text-[#6A7282] py-6 px-3 leading-relaxed",
									children: pickerQuery.trim() ? "No user found with that exact @username." : "For privacy, contacts stay hidden until you search by exact @username."
								}) : pickerResults.map((contact) => {
									const picked = selectedCallContacts.some((c) => c.uid === contact.uid);
									if (pickerMode === "group") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => toggleCallContact(contact),
										className: `w-full rounded-2xl border p-3 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${picked ? "border-[#E30076] bg-[#FFF0F7]" : "border-gray-100 hover:border-pink-100 bg-white"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
												name: contact.name,
												photoUrl: contact.photo,
												size: "sm",
												ring: false
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm font-bold text-[#101828] truncate",
													children: contact.name
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-[#6A7282] truncate",
													children: contact.username ? `@${contact.username}` : contact.uid.slice(0, 12)
												})]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `h-6 w-6 rounded-full flex items-center justify-center shrink-0 ${picked ? "bg-[#E30076] text-white" : "border border-pink-200 bg-white text-transparent"}`,
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
												className: "h-3.5 w-3.5",
												"aria-hidden": "true"
											})
										})]
									}, contact.uid);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl border border-gray-100 hover:border-pink-100 bg-white p-3 flex items-center justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
												name: contact.name,
												photoUrl: contact.photo,
												size: "sm",
												ring: false
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm font-bold text-[#101828] truncate",
													children: contact.name
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-[#6A7282] truncate",
													children: contact.username ? `@${contact.username}` : contact.uid.slice(0, 12)
												})]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"aria-label": `Audio call ${contact.name}`,
												onClick: () => {
													setPickerOpen(false);
													onStartCall({
														uid: contact.uid,
														name: contact.name,
														photo: contact.photo
													}, "audio");
												},
												className: "h-9 w-9 rounded-full bg-[#FFF0F7] text-[#E30076] hover:bg-[#FCE7F3] flex items-center justify-center cursor-pointer",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, {
													className: "h-4 w-4",
													"aria-hidden": "true"
												})
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"aria-label": `Video call ${contact.name}`,
												onClick: () => {
													setPickerOpen(false);
													onStartCall({
														uid: contact.uid,
														name: contact.name,
														photo: contact.photo
													}, "video");
												},
												className: "h-9 w-9 rounded-full bg-[#FFF0F7] text-[#E30076] hover:bg-[#FCE7F3] flex items-center justify-center cursor-pointer",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, {
													className: "h-4 w-4",
													"aria-hidden": "true"
												})
											})]
										})]
									}, contact.uid);
								})
							]
						}),
						pickerMode === "group" && selectedCallContacts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									const label = selectedCallContacts.map((c) => c.name.split(" ")[0]).join(", ");
									setPickerOpen(false);
									onStartGroupCall({
										groupName: label,
										participantUids: selectedCallContacts.map((c) => c.uid),
										callType: "audio"
									});
								},
								className: "min-h-[44px] rounded-xl border border-pink-200 bg-[#FFF0F7] text-[#C4005C] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, {
										className: "h-4 w-4",
										"aria-hidden": "true"
									}),
									"Audio (",
									selectedCallContacts.length,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									const label = selectedCallContacts.map((c) => c.name.split(" ")[0]).join(", ");
									setPickerOpen(false);
									onStartGroupCall({
										groupName: label,
										participantUids: selectedCallContacts.map((c) => c.uid),
										callType: "video"
									});
								},
								className: "min-h-[44px] rounded-xl jaanify-pink-btn text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, {
										className: "h-4 w-4",
										"aria-hidden": "true"
									}),
									"Video (",
									selectedCallContacts.length,
									")"
								]
							})]
						})
					]
				})
			})
		]
	});
}
function isUserEffectivelyOnline(user, nowMs = Date.now()) {
	if (!user || !user.online || user.lastSeenMs === null) return false;
	const ageMs = nowMs - user.lastSeenMs;
	return ageMs >= -6e4 && ageMs < 12e4;
}
/**
* Formats a WhatsApp-style last-seen status:
* - "Online" when actively connected within ONLINE_STALE_MS
* - "last seen just now" (< 1 min)
* - "last seen X min ago" (1–59 min)
* - "last seen X hour(s) ago" (1–23 hours)
* - "last seen X day(s) ago" (1–6 days)
* - "last seen Dec 12" (7+ days)
* - "Offline" if no timestamp is available
*/
function formatWhatsAppLastSeen(user, nowMs = Date.now()) {
	if (!user) return "Offline";
	if (isUserEffectivelyOnline(user, nowMs)) return "Online";
	if (user.lastSeenMs === null) return "Offline";
	const diffMs = Math.max(0, nowMs - user.lastSeenMs);
	const diffMinutes = Math.floor(diffMs / 6e4);
	if (diffMinutes < 1) return "last seen just now";
	if (diffMinutes < 60) return `last seen ${diffMinutes} min ago`;
	const diffHours = Math.floor(diffMinutes / 60);
	if (diffHours < 24) return diffHours === 1 ? "last seen 1 hour ago" : `last seen ${diffHours} hours ago`;
	const diffDays = Math.floor(diffHours / 24);
	if (diffDays < 7) return diffDays === 1 ? "last seen 1 day ago" : `last seen ${diffDays} days ago`;
	const seenDate = new Date(user.lastSeenMs);
	const nowDate = new Date(nowMs);
	const sameYear = seenDate.getFullYear() === nowDate.getFullYear();
	return `last seen ${seenDate.toLocaleDateString(void 0, {
		month: "short",
		day: "numeric",
		...sameYear ? {} : { year: "numeric" }
	})}`;
}
/**
* Resolves chat header subtitle & online dot state while respecting privacy toggles.
*/
function resolvePeerPresence(params) {
	const { user, nowMs = Date.now(), showOnlineStatus = true, showLastSeen = true } = params;
	if (!user) return {
		text: "Offline",
		isOnline: false
	};
	if (isUserEffectivelyOnline(user, nowMs)) {
		if (showOnlineStatus) return {
			text: "Online",
			isOnline: true
		};
		return {
			text: showLastSeen ? "last seen just now" : "",
			isOnline: false
		};
	}
	if (!showLastSeen) return {
		text: "",
		isOnline: false
	};
	return {
		text: formatWhatsAppLastSeen(user, nowMs),
		isOnline: false
	};
}
// src/components/ChatsHomeView.tsx
function formatPreviewTime(ms) {
	if (!ms) return "";
	const date = new Date(ms);
	const now = /* @__PURE__ */ new Date();
	if (date.toDateString() === now.toDateString()) return date.toLocaleTimeString([], {
		hour: "numeric",
		minute: "2-digit"
	});
	const yesterday = new Date(now);
	yesterday.setDate(now.getDate() - 1);
	if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
	return date.toLocaleDateString([], {
		month: "short",
		day: "numeric"
	});
}
function ChatsHomeView({ currentUid, currentUserName, ownProfile, partnerProfile, pairing, separationRequest, verification, partnerMessages, selfMessages, directChats, groupChats, liveDirectoryUsers, presenceNowMs, onlineStatusEnabled = true, savedContacts, chatLockPin, alertCount, onImportContacts, onViewUserProfile, onSearchUsers, onStartDirectChat, onCreateGroupChat, onOpenDirectChat, onOpenGroupChat, onOpenSelfChat, onOpenPartnerChat, onOpenPartnerHub, onOpenSeparation, onOpenVerification, onOpenNotifications, onOpenSettings, onOpenStarredMessages }) {
	const [partnerCardExpanded, setPartnerCardExpanded] = (0, import_react.useState)(true);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [viewFilter, setViewFilter] = (0, import_react.useState)("all");
	const [brandFailed, setBrandFailed] = (0, import_react.useState)(false);
	const [pinUnlocked, setPinUnlocked] = (0, import_react.useState)(false);
	const [pinEntry, setPinEntry] = (0, import_react.useState)("");
	const [pinError, setPinError] = (0, import_react.useState)("");
	const [newChatOpen, setNewChatOpen] = (0, import_react.useState)(false);
	const [modalTab, setModalTab] = (0, import_react.useState)("chat");
	const [directoryQuery, setDirectoryQuery] = (0, import_react.useState)("");
	const [directoryUsers, setDirectoryUsers] = (0, import_react.useState)([]);
	const [directoryLoading, setDirectoryLoading] = (0, import_react.useState)(false);
	const [groupName, setGroupName] = (0, import_react.useState)("");
	const [groupDesc, setGroupDesc] = (0, import_react.useState)("");
	const [selectedGroupMembers, setSelectedGroupMembers] = (0, import_react.useState)([]);
	const [groupBusy, setGroupBusy] = (0, import_react.useState)(false);
	const [groupError, setGroupError] = (0, import_react.useState)("");
	const myName = ownProfile?.name?.trim() || currentUserName || "You";
	const partnerName = partnerProfile?.shared && partnerProfile.name ? partnerProfile.name : "Your Partner";
	const nowMs = presenceNowMs ?? Date.now();
	const directoryByUid = /* @__PURE__ */ new Map();
	for (const u of liveDirectoryUsers ?? []) directoryByUid.set(u.uid, u);
	const partnerIsOnline = pairing.status === "connected" && isUserEffectivelyOnline(directoryByUid.get(pairing.partnerUid), nowMs);
	const latestPartnerMsg = partnerMessages && partnerMessages.length > 0 ? partnerMessages[partnerMessages.length - 1] : null;
	const latestSelfMsg = selfMessages.length > 0 ? selfMessages[selfMessages.length - 1] : null;
	const isDirectArchived = (c) => c.archivedBy.includes(currentUid);
	const isDirectHiddenOrLocked = (c) => c.lockedBy.includes(currentUid) || (c.hiddenBy ?? []).includes(currentUid);
	const isGroupArchived = (g) => g.archivedBy.includes(currentUid);
	const isGroupHiddenOrLocked = (g) => g.lockedBy.includes(currentUid) || (g.hiddenBy ?? []).includes(currentUid);
	const archivedCount = directChats.filter(isDirectArchived).length + groupChats.filter(isGroupArchived).length;
	const lockedCount = directChats.filter(isDirectHiddenOrLocked).length + groupChats.filter(isGroupHiddenOrLocked).length;
	const activeGroupCount = groupChats.filter((g) => !isGroupArchived(g) && !isGroupHiddenOrLocked(g)).length;
	const queryText = searchQuery.trim().toLowerCase();
	const needsPinUnlock = viewFilter === "locked" && Boolean(chatLockPin) && !pinUnlocked;
	const visibleThreads = [];
	if (!needsPinUnlock) {
		for (const chat of directChats) {
			if (viewFilter === "groups") continue;
			const archived = isDirectArchived(chat);
			const lockedOrHidden = isDirectHiddenOrLocked(chat);
			if (viewFilter === "archived" && !archived) continue;
			if (viewFilter === "locked" && !lockedOrHidden) continue;
			if (viewFilter === "all" && (archived || lockedOrHidden)) continue;
			const peerUid = chat.participants.find((id) => id !== currentUid) ?? "";
			const peerName = chat.participantNames[peerUid] || "Jaanify User";
			if (queryText && !peerName.toLowerCase().includes(queryText) && !chat.lastMessageText.toLowerCase().includes(queryText)) continue;
			visibleThreads.push({
				kind: "direct",
				chat,
				pinned: (chat.pinnedBy ?? []).includes(currentUid),
				lastAtMs: chat.lastMessageAtMs ?? 0
			});
		}
		for (const group of groupChats) {
			const archived = isGroupArchived(group);
			const lockedOrHidden = isGroupHiddenOrLocked(group);
			if (viewFilter === "archived" && !archived) continue;
			if (viewFilter === "locked" && !lockedOrHidden) continue;
			if ((viewFilter === "all" || viewFilter === "groups") && (archived || lockedOrHidden)) continue;
			if (queryText && !group.name.toLowerCase().includes(queryText) && !group.lastMessageText.toLowerCase().includes(queryText)) continue;
			visibleThreads.push({
				kind: "group",
				group,
				pinned: (group.pinnedBy ?? []).includes(currentUid),
				lastAtMs: group.lastMessageAtMs ?? group.createdAtMs ?? 0
			});
		}
	}
	const matchesSelf = viewFilter === "all" && (!queryText || "message yourself personal notes files".includes(queryText) || (latestSelfMsg?.text.toLowerCase().includes(queryText) ?? false));
	if (!needsPinUnlock && matchesSelf) visibleThreads.push({
		kind: "self",
		pinned: false,
		lastAtMs: latestSelfMsg?.createdAtMs ?? 0
	});
	const orderedThreads = sortChatThreadsWhatsAppStyle(visibleThreads);
	const partnerThreadTitle = pairing.status === "connected" ? `${myName} & ${partnerName}` : "Partner Chat";
	const matchesPartner = viewFilter === "all" && (!queryText || partnerThreadTitle.toLowerCase().includes(queryText) || (latestPartnerMsg?.text.toLowerCase().includes(queryText) ?? false));
	const matchesSystem = viewFilter === "all" && (!queryText || "system kyc verification".includes(queryText));
	const hasIncomingSeparation = separationRequest?.status === "pending" && separationRequest.requestedBy !== currentUid;
	const connectedPartnerUid = pairing.status === "connected" ? pairing.partnerUid : null;
	const existingChatPeerUids = /* @__PURE__ */ new Set();
	for (const chat of directChats) {
		const peer = chat.participants.find((id) => id !== currentUid);
		if (peer) existingChatPeerUids.add(peer);
	}
	const homePeopleResults = searchQuery.trim().length >= 2 ? (liveDirectoryUsers ?? []).filter((u) => matchDirectoryUserByQuery(u, searchQuery)) : [];
	async function openNewChatModal(initialTab = "chat") {
		setNewChatOpen(true);
		setModalTab(initialTab);
		setDirectoryQuery("");
		setGroupName("");
		setGroupDesc("");
		setSelectedGroupMembers([]);
		setGroupError("");
		const source = liveDirectoryUsers ?? [];
		setDirectoryUsers(resolveDirectoryPickerList({
			directoryUsers: source,
			queryText: "",
			savedContacts,
			existingChatPeerUids,
			partnerUid: connectedPartnerUid
		}));
		if (source.length === 0) {
			setDirectoryLoading(true);
			try {
				const list = await onSearchUsers("");
				setDirectoryUsers(resolveDirectoryPickerList({
					directoryUsers: list,
					queryText: "",
					savedContacts,
					existingChatPeerUids,
					partnerUid: connectedPartnerUid
				}));
			} finally {
				setDirectoryLoading(false);
			}
		}
	}
	async function handleDirectorySearch(next) {
		setDirectoryQuery(next);
		if (liveDirectoryUsers && liveDirectoryUsers.length > 0) {
			setDirectoryUsers(resolveDirectoryPickerList({
				directoryUsers: liveDirectoryUsers,
				queryText: next,
				savedContacts,
				existingChatPeerUids,
				partnerUid: connectedPartnerUid
			}));
			return;
		}
		setDirectoryLoading(true);
		try {
			const list = await onSearchUsers(next);
			setDirectoryUsers(resolveDirectoryPickerList({
				directoryUsers: list,
				queryText: next,
				savedContacts,
				existingChatPeerUids,
				partnerUid: connectedPartnerUid
			}));
		} finally {
			setDirectoryLoading(false);
		}
	}
	function toggleGroupMember(person) {
		setSelectedGroupMembers((prev) => prev.some((m) => m.uid === person.uid) ? prev.filter((m) => m.uid !== person.uid) : [...prev, person]);
	}
	async function handleCreateGroupSubmit() {
		const err = validateGroupName(groupName);
		if (err) {
			setGroupError(err);
			return;
		}
		if (selectedGroupMembers.length === 0) {
			setGroupError("Select at least one member for the group.");
			return;
		}
		setGroupBusy(true);
		setGroupError("");
		try {
			await onCreateGroupChat(groupName.trim(), groupDesc.trim(), selectedGroupMembers);
			setNewChatOpen(false);
		} catch (cause) {
			setGroupError(cause instanceof Error ? cause.message : "Could not create group.");
		} finally {
			setGroupBusy(false);
		}
	}
	function handleUnlockLockedChats() {
		if (pinEntry.trim() === chatLockPin.trim()) {
			setPinUnlocked(true);
			setPinError("");
			setPinEntry("");
		} else setPinError("Incorrect 4-digit Secret PIN.");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col min-h-full",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "px-4 sm:px-6 pt-3.5 pb-2.5 flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5 min-w-0",
					children: [!brandFailed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-10 w-10 rounded-[12px] overflow-hidden shadow-[0_4px_12px_rgba(227,0,118,0.22)] shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: "/assets/aistudio/WhatsApp_Image_2026-12-10_at_3.14.19_PM_19dccda3.jpeg",
							alt: "Jaanify",
							onError: () => setBrandFailed(true),
							className: "h-full w-full object-cover scale-[1.06]"
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-10 w-10 rounded-[12px] bg-[#E30076] text-white font-extrabold text-lg flex items-center justify-center shrink-0",
						children: "J"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-[22px] font-extrabold tracking-tight text-[#E30076]",
						children: "Jaanify"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1 shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "New group",
							onClick: () => void openNewChatModal("group"),
							className: "h-10 w-10 rounded-full hover:bg-white/75 text-[#E30076] flex items-center justify-center transition-colors cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
								className: "h-[20px] w-[20px] stroke-[2.1]",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "New chat",
							onClick: () => void openNewChatModal("chat"),
							className: "h-10 w-10 rounded-full hover:bg-white/75 text-[#E30076] flex items-center justify-center transition-colors cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquarePlus, {
								className: "h-[22px] w-[22px] stroke-[2]",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"aria-label": "Notifications",
							onClick: onOpenNotifications,
							className: "relative h-10 w-10 rounded-full hover:bg-white/75 text-[#1F2937] flex items-center justify-center transition-colors cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {
								className: "h-[22px] w-[22px] stroke-[1.9]",
								"aria-hidden": "true"
							}), alertCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#EF4444] text-white text-[10px] font-bold flex items-center justify-center tabular-nums",
								children: alertCount > 9 ? "9+" : alertCount
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "Settings",
							onClick: onOpenSettings,
							className: "h-10 w-10 rounded-full hover:bg-white/75 text-[#1F2937] flex items-center justify-center transition-colors cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, {
								className: "h-[22px] w-[22px] stroke-[1.9]",
								"aria-hidden": "true"
							})
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 sm:px-6 pb-6 space-y-3.5",
				children: [
					hasIncomingSeparation && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onOpenSeparation,
						className: "w-full rounded-2xl bg-[#FFF1F5] border border-[#FECDD3] px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-extrabold text-[#BE123C]",
								children: ["Separation Request from ", partnerName]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-[#9F1239] mt-0.5",
								children: "Tap to review and approve or decline with mutual consent."
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-[#BE123C] text-white px-3 py-1 text-[11px] font-bold shrink-0",
							children: "Review"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						"aria-label": "Partner card",
						className: "jaanify-card rounded-[24px] relative overflow-hidden",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-expanded": partnerCardExpanded,
							"aria-label": partnerCardExpanded ? "Hide Partner card" : "Show Partner card",
							onClick: () => setPartnerCardExpanded((prev) => !prev),
							className: "absolute top-3 right-3 z-10 h-7 w-7 rounded-full hover:bg-[#FFF0F7] text-[#C4005C] flex items-center justify-center transition-colors cursor-pointer",
							children: partnerCardExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, {
								className: "h-4 w-4 stroke-[2.4]",
								"aria-hidden": "true"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
								className: "h-4 w-4 stroke-[2.4]",
								"aria-hidden": "true"
							})
						}), !partnerCardExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onOpenPartnerHub,
							className: "w-full px-5 py-3.5 pr-12 flex items-center gap-3 text-left cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
								className: "h-5 w-5 text-[#E30076] fill-current shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-bold text-[#101828] truncate",
								children: pairing.status === "connected" ? `${myName} & ${partnerName} · Couple` : pairing.status === "invitation_pending" ? "Partner invite pending · View" : "Add partner · Unlock space"
							})]
						}) : pairing.status === "connected" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onOpenPartnerHub,
							className: "w-full px-4 sm:px-6 pt-5 pb-5 text-center cursor-pointer hover:bg-[#FFFCFE] transition-colors",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-3 items-center gap-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col items-center min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "relative",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
													name: myName,
													photoUrl: ownProfile?.photo,
													size: "lg"
												}), onlineStatusEnabled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													"aria-hidden": "true",
													className: "absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full bg-[#22C55E] ring-2 ring-white"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "mt-2 text-[14px] font-extrabold text-[#101828] truncate max-w-full",
												children: myName
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] text-[#6A7282]",
												children: "Verified User"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col items-center justify-center gap-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
												className: "h-7 w-7 text-[#EE007A] fill-[#EE007A]",
												"aria-hidden": "true"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-1 text-[10px] sm:text-[11px] font-bold text-[#008138] whitespace-nowrap",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
													className: "h-3.5 w-3.5 shrink-0",
													"aria-hidden": "true"
												}), "Verified Couple"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] font-bold text-[#007030] whitespace-nowrap",
												children: "Exclusive Partner"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col items-center min-w-0 pr-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "relative",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
													name: partnerName,
													photoUrl: partnerProfile?.shared ? partnerProfile.photo : "",
													size: "lg",
													tone: "rose"
												}), partnerIsOnline && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													"aria-hidden": "true",
													className: "absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full bg-[#22C55E] ring-2 ring-white"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "mt-2 text-[14px] font-extrabold text-[#101828] truncate max-w-full",
												children: partnerName
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] text-[#6A7282]",
												children: "Verified User"
											})
										]
									})
								]
							})
						}) : pairing.status === "invitation_pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onOpenPartnerHub,
							className: "w-full px-4 sm:px-6 pt-5 pb-5 text-center cursor-pointer hover:bg-[#FFFCFE] transition-colors",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-3 items-center gap-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col items-center min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
												name: myName,
												photoUrl: ownProfile?.photo,
												size: "lg"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "mt-2 text-[14px] font-extrabold text-[#101828] truncate max-w-full",
												children: myName
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] text-[#6A7282]",
												children: "Verified User"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col items-center justify-center gap-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, {
												className: "h-7 w-7 text-[#E30076]",
												"aria-hidden": "true"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "inline-flex items-center gap-1 rounded-full bg-[#FFF0F7] px-2.5 py-1 text-[10px] sm:text-[11px] font-bold text-[#C4005C] whitespace-nowrap",
												children: "Invitation Pending"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] font-medium text-[#6A7282]",
												children: "Tap to respond"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col items-center min-w-0 pr-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-16 w-16 rounded-full border-2 border-dashed border-pink-300 bg-[#FFF5FA] text-[#E30076] flex items-center justify-center",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
													className: "h-6 w-6",
													"aria-hidden": "true"
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "mt-2 text-[14px] font-extrabold text-[#101828]",
												children: "Waiting"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] text-[#6A7282]",
												children: "Partner Hub"
											})
										]
									})
								]
							})
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onOpenPartnerHub,
							className: "w-full px-4 sm:px-5 py-3.5 text-center cursor-pointer hover:bg-[#FFFCFE] transition-colors",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-3 items-center gap-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col items-center min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
												name: myName,
												photoUrl: ownProfile?.photo,
												size: "md"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "mt-1.5 text-[13px] font-extrabold text-[#101828] truncate max-w-full",
												children: myName
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10.5px] text-[#6A7282]",
												children: "Verified"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col items-center justify-center gap-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
												className: "h-6 w-6 text-[#E30076]",
												"aria-hidden": "true"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "inline-flex items-center gap-1 rounded-full bg-[#FCE7F3] px-2.5 py-0.5 text-[10.5px] font-bold text-[#C4005C] whitespace-nowrap",
												children: "Add Partner"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10.5px] text-[#6A7282]",
												children: "Invite to unlock space"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col items-center min-w-0 pr-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-12 w-12 rounded-full border-2 border-dashed border-pink-300 bg-[#FFF5FA] text-[#E30076] flex items-center justify-center",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, {
													className: "h-5 w-5",
													"aria-hidden": "true"
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "mt-1.5 text-[13px] font-extrabold text-[#101828]",
												children: "Partner"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10.5px] text-[#6A7282]",
												children: "Not paired"
											})
										]
									})
								]
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
							className: "h-5 w-5 text-[#9CA3AF] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "search",
							"aria-label": "Search chats and groups",
							value: searchQuery,
							onChange: (e) => setSearchQuery(e.target.value),
							placeholder: "Search chats or exact @username...",
							className: "w-full min-h-[50px] rounded-2xl bg-white shadow-[0_4px_18px_-4px_rgba(227,0,118,0.08)] pl-11 pr-4 text-[14px] text-[#101828] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#E30076]/20 transition-all"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-4 gap-1.5 sm:gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"aria-pressed": viewFilter === "groups",
								onClick: () => setViewFilter((prev) => prev === "groups" ? "all" : "groups"),
								className: `min-h-[40px] px-1.5 sm:px-3 rounded-xl shadow-[0_3px_12px_-3px_rgba(227,0,118,0.08)] border text-[11.5px] sm:text-[12.5px] font-bold inline-flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${viewFilter === "groups" ? "bg-[#FFEAF4] border-[#F6B4D5] text-[#C4005C]" : "bg-white border-pink-100/60 hover:border-pink-200 text-[#101828]"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
										className: "h-3.5 w-3.5 text-[#E30076] shrink-0",
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: "Groups"
									}),
									activeGroupCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10.5px] font-bold text-[#E30076] tabular-nums",
										children: activeGroupCount
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"aria-pressed": viewFilter === "archived",
								onClick: () => setViewFilter((prev) => prev === "archived" ? "all" : "archived"),
								className: `min-h-[40px] px-1.5 sm:px-3 rounded-xl shadow-[0_3px_12px_-3px_rgba(227,0,118,0.08)] border text-[11.5px] sm:text-[12.5px] font-bold inline-flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${viewFilter === "archived" ? "bg-[#FFEAF4] border-[#F6B4D5] text-[#C4005C]" : "bg-white border-pink-100/60 hover:border-pink-200 text-[#101828]"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Archive, {
										className: "h-3.5 w-3.5 text-[#E30076] shrink-0",
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: "Archived"
									}),
									archivedCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10.5px] font-bold text-[#E30076] tabular-nums",
										children: archivedCount
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"aria-pressed": viewFilter === "locked",
								onClick: () => {
									setPinError("");
									setViewFilter((prev) => prev === "locked" ? "all" : "locked");
								},
								className: `min-h-[40px] px-1.5 sm:px-3 rounded-xl shadow-[0_3px_12px_-3px_rgba(227,0,118,0.08)] border text-[11.5px] sm:text-[12.5px] font-bold inline-flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${viewFilter === "locked" ? "bg-[#FFEAF4] border-[#F6B4D5] text-[#C4005C]" : "bg-white border-pink-100/60 hover:border-pink-200 text-[#101828]"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
										className: "h-3.5 w-3.5 text-[#E30076] shrink-0",
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: "Hidden"
									}),
									lockedCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10.5px] font-bold text-[#E30076] tabular-nums",
										children: lockedCount
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: onOpenStarredMessages,
								className: "min-h-[40px] px-1.5 sm:px-3 rounded-xl shadow-[0_3px_12px_-3px_rgba(227,0,118,0.08)] border border-pink-100/60 bg-white hover:border-pink-200 text-[11.5px] sm:text-[12.5px] font-bold text-[#101828] inline-flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap transition-colors cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
									className: "h-3.5 w-3.5 text-[#E30076] shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: "Starred"
								})]
							})
						]
					}),
					needsPinUnlock && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "jaanify-card rounded-2xl p-5 text-center space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mx-auto h-11 w-11 rounded-full bg-[#FFF0F7] text-[#E30076] flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
									className: "h-5 w-5",
									"aria-hidden": "true"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-extrabold text-[#101828]",
								children: "Hidden Chats are Locked"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-[#6A7282] mt-0.5",
								children: "Enter your 4-digit Chat Lock PIN to view hidden chats and groups."
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-center gap-2 max-w-[240px] mx-auto",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "password",
									inputMode: "numeric",
									maxLength: 4,
									"aria-label": "Chat Lock Secret PIN",
									value: pinEntry,
									onChange: (e) => setPinEntry(e.target.value.replace(/\D/g, "").slice(0, 4)),
									placeholder: "4-digit PIN",
									className: "w-full min-h-[42px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-3 text-center text-sm font-bold tracking-widest text-[#101828] focus:border-[#E30076] focus:outline-none"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleUnlockLockedChats,
									className: "min-h-[42px] px-4 rounded-xl jaanify-pink-btn text-white text-xs font-bold shrink-0 cursor-pointer",
									children: "Unlock"
								})]
							}),
							pinError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								role: "alert",
								className: "text-xs font-semibold text-[#9F1239]",
								children: pinError
							})
						]
					}),
					!needsPinUnlock && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2.5",
						children: [
							matchesPartner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": pairing.status === "connected" ? "chat-row-partner-connected" : "chat-row-partner-locked",
								onClick: pairing.status === "connected" ? onOpenPartnerChat : onOpenPartnerHub,
								className: `w-full rounded-2xl p-3.5 flex items-center gap-3.5 text-left transition-all cursor-pointer ${pairing.status === "connected" ? "bg-[#FFEAF4] border border-[#F9C6DF] shadow-[0_6px_20px_-6px_rgba(227,0,118,0.16)] hover:bg-[#FFE3F0]" : "bg-white border border-pink-100 shadow-[0_4px_18px_-4px_rgba(227,0,118,0.07)] hover:shadow-[0_6px_22px_-4px_rgba(227,0,118,0.12)]"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative shrink-0",
									children: [pairing.status === "connected" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
										name: partnerName,
										photoUrl: partnerProfile?.shared ? partnerProfile.photo : "",
										size: "md",
										tone: "rose",
										ring: false
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-12 w-12 rounded-full bg-[#FCE7F3] text-[#E30076] flex items-center justify-center",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
											className: "h-5 w-5",
											"aria-hidden": "true"
										})
									}), pairing.status === "connected" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										className: "absolute -bottom-0.5 -left-0.5 h-5 w-5 rounded-full bg-[#E30076] text-white flex items-center justify-center ring-2 ring-[#FFEAF4]",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-2.5 w-2.5" })
									}), partnerIsOnline && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										className: "absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-[#22C55E] ring-2 ring-[#FFEAF4]"
									})] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 min-w-0",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
													className: "text-[15px] font-bold text-[#101828] truncate",
													children: partnerThreadTitle
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pin, {
													className: "h-3.5 w-3.5 text-[#E30076] shrink-0",
													"aria-label": "Pinned at top"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
													className: "h-3.5 w-3.5 text-[#E30076] shrink-0",
													"aria-hidden": "true"
												})
											]
										}), pairing.status === "connected" && latestPartnerMsg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] font-bold text-[#E30076] whitespace-nowrap shrink-0 tabular-nums",
											children: formatPreviewTime(latestPartnerMsg.createdAtMs)
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10.5px] font-bold text-[#C4005C] whitespace-nowrap shrink-0",
											children: "Pinned"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[13px] text-[#6A7282] truncate mt-0.5",
										children: pairing.status === "connected" ? latestPartnerMsg ? latestPartnerMsg.text || (latestPartnerMsg.audioUrl ? "🎤 Voice message" : "📷 Photo") : `Say hi to ${partnerName}` : pairing.status === "invitation_pending" ? "Invite sent · Awaiting reply" : "Invite partner to chat privately"
									})]
								})]
							}),
							orderedThreads.map((entry) => {
								if (entry.kind === "self") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "chat-row-self",
									onClick: onOpenSelfChat,
									className: "w-full rounded-2xl bg-white shadow-[0_4px_18px_-4px_rgba(227,0,118,0.07)] hover:shadow-[0_6px_22px_-4px_rgba(227,0,118,0.12)] p-3.5 flex items-center gap-3.5 text-left transition-all cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
										name: myName,
										photoUrl: ownProfile?.photo,
										size: "md",
										ring: false
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
												className: "text-[15px] font-bold text-[#101828] truncate",
												children: "Message yourself"
											}), latestSelfMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] font-medium text-[#9CA3AF] shrink-0 tabular-nums",
												children: formatPreviewTime(latestSelfMsg.createdAtMs)
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[13px] text-[#6A7282] truncate mt-0.5",
											children: latestSelfMsg ? latestSelfMsg.text || (latestSelfMsg.audioUrl ? "🎤 Voice note" : "Photo note") : "Personal notes and files"
										})]
									})]
								}, "self-chat");
								if (entry.kind === "group") {
									const { group } = entry;
									const unread = group.unreadBy[currentUid] ?? 0;
									const isLocked = isGroupHiddenOrLocked(group);
									const isMuted = (group.mutedBy ?? []).includes(currentUid);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": `group-row-${group.id}`,
										onClick: () => onOpenGroupChat(group),
										className: "w-full rounded-2xl bg-white shadow-[0_4px_18px_-4px_rgba(227,0,118,0.07)] hover:shadow-[0_6px_22px_-4px_rgba(227,0,118,0.12)] p-3.5 flex items-center gap-3.5 text-left transition-all cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-12 w-12 rounded-full bg-gradient-to-br from-[#FCE7F3] to-[#F5D0E6] text-[#C4005C] flex items-center justify-center font-extrabold",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
													className: "h-5 w-5",
													"aria-hidden": "true"
												})
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "absolute -bottom-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E30076] text-white text-[9.5px] font-extrabold flex items-center justify-center ring-2 ring-white tabular-nums",
												children: group.memberUids.length
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0 flex-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5 min-w-0",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
															className: "text-[15px] font-bold text-[#101828] truncate",
															children: group.name
														}),
														entry.pinned && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pin, {
															className: "h-3 w-3 text-[#E30076] shrink-0",
															"aria-hidden": "true"
														}),
														isMuted && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellOff, {
															className: "h-3 w-3 text-[#9CA3AF] shrink-0",
															"aria-hidden": "true"
														}),
														isLocked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, {
															className: "h-3.5 w-3.5 text-[#E30076] shrink-0",
															"aria-hidden": "true"
														})
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[11px] font-medium text-[#9CA3AF] shrink-0 tabular-nums",
													children: formatPreviewTime(group.lastMessageAtMs ?? group.createdAtMs)
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-2 mt-0.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[13px] text-[#6A7282] truncate",
													children: group.lastMessageAuthorName && group.lastMessageText ? `${group.lastMessageAuthor === currentUid ? "You" : group.lastMessageAuthorName}: ${group.lastMessageText}` : `${group.memberUids.length} members · Tap to chat`
												}), unread > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#FCE7F3] text-[#C4005C] text-[11px] font-extrabold flex items-center justify-center shrink-0 tabular-nums",
													children: unread > 99 ? "99+" : unread
												})]
											})]
										})]
									}, `grp-${group.id}`);
								}
								const { chat } = entry;
								const peerUid = chat.participants.find((id) => id !== currentUid) ?? "";
								const peerName = chat.participantNames[peerUid] || "Jaanify User";
								const peerPhoto = chat.participantPhotos[peerUid] || "";
								const unread = chat.unreadBy[currentUid] ?? 0;
								const isLocked = isDirectHiddenOrLocked(chat);
								const isMuted = (chat.mutedBy ?? []).includes(currentUid);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => onOpenDirectChat(chat),
									className: "w-full rounded-2xl bg-white shadow-[0_4px_18px_-4px_rgba(227,0,118,0.07)] hover:shadow-[0_6px_22px_-4px_rgba(227,0,118,0.12)] p-3.5 flex items-center gap-3.5 text-left transition-all cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
											name: peerName,
											photoUrl: peerPhoto,
											size: "md",
											ring: false
										}), isUserEffectivelyOnline(directoryByUid.get(peerUid), nowMs) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											className: "absolute bottom-0 right-0 h-3 w-3 rounded-full bg-[#22C55E] ring-2 ring-white"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5 min-w-0",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
														className: "text-[15px] font-bold text-[#101828] truncate",
														children: peerName
													}),
													entry.pinned && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pin, {
														className: "h-3 w-3 text-[#E30076] shrink-0",
														"aria-hidden": "true"
													}),
													isMuted && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellOff, {
														className: "h-3 w-3 text-[#9CA3AF] shrink-0",
														"aria-hidden": "true"
													}),
													isLocked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, {
														className: "h-3.5 w-3.5 text-[#E30076] shrink-0",
														"aria-hidden": "true"
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] font-medium text-[#9CA3AF] shrink-0 tabular-nums",
												children: formatPreviewTime(chat.lastMessageAtMs)
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2 mt-0.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[13px] text-[#6A7282] truncate",
												children: chat.lastMessageText || "Tap to start chatting"
											}), unread > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#FCE7F3] text-[#C4005C] text-[11px] font-extrabold flex items-center justify-center shrink-0 tabular-nums",
												children: unread > 99 ? "99+" : unread
											})]
										})]
									})]
								}, chat.id);
							}),
							matchesSystem && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: onOpenVerification,
								className: "w-full rounded-2xl bg-white shadow-[0_4px_18px_-4px_rgba(227,0,118,0.07)] hover:shadow-[0_6px_22px_-4px_rgba(227,0,118,0.12)] p-3.5 flex items-center gap-3.5 text-left transition-all cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-12 w-12 rounded-full bg-[#FFF0F7] text-[#E30076] flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
										className: "h-5 w-5",
										"aria-hidden": "true"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
												className: "text-[15px] font-bold text-[#101828]",
												children: "System"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeCheck, {
												className: "h-4 w-4 text-[#3B82F6] shrink-0",
												"aria-hidden": "true"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] font-medium text-[#9CA3AF] shrink-0",
											children: verification?.status === "verified" ? "Verified" : verification?.status === "pending" ? "Pending" : verification?.status === "rejected" ? "Resubmit" : "Action"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[13px] text-[#6A7282] truncate mt-0.5",
										children: verification?.status === "verified" ? "Identity verified · Badge active" : verification?.status === "pending" ? "KYC submitted · Awaiting admin approval" : verification?.status === "rejected" ? "KYC needs clearer photos · Tap to resubmit" : "Verify email, phone & KYC for badge"
									})]
								})]
							}),
							homePeopleResults.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-2 space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "px-1 text-[11px] font-extrabold uppercase tracking-wider text-[#8C6A7B]",
									children: [
										"Username Match (",
										homePeopleResults.length,
										")"
									]
								}), homePeopleResults.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-full rounded-2xl bg-white border border-pink-100 shadow-[0_4px_16px_-4px_rgba(227,0,118,0.08)] p-3 flex items-center justify-between gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => onViewUserProfile(person),
										className: "flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
											name: person.name,
											photoUrl: person.photo,
											size: "sm",
											ring: false
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm font-bold text-[#101828] truncate",
													children: person.name
												}), person.verified && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
													className: "h-3.5 w-3.5 text-[#E30076] shrink-0",
													"aria-hidden": "true"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-[#6A7282] truncate",
												children: person.username ? `@${person.username}` : "Jaanify member"
											})]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											"aria-label": `View ${person.name} profile`,
											onClick: () => onViewUserProfile(person),
											className: "h-8 px-2.5 rounded-full bg-[#FFF0F7] hover:bg-[#FCE7F3] text-[#C4005C] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
												className: "h-3.5 w-3.5",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "View" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"aria-label": `Chat with ${person.name}`,
											onClick: () => void onStartDirectChat(person),
											className: "h-8 px-3 rounded-full jaanify-pink-btn text-white text-[11px] font-bold cursor-pointer",
											children: "Chat"
										})]
									})]
								}, `search-${person.uid}`))]
							}),
							!matchesSelf && !matchesPartner && visibleThreads.length === 0 && homePeopleResults.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-white shadow-sm p-6 text-center space-y-2.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-[#101828]",
										children: viewFilter === "archived" ? "No archived chats or groups" : viewFilter === "locked" ? "No hidden or locked chats" : viewFilter === "groups" ? "No groups yet" : "No matching chats"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-[#6A7282]",
										children: viewFilter === "groups" ? "Create a group to message friends, family, or teams together." : viewFilter === "all" ? "Tap New Chat or search by exact @username." : "You can archive or hide any chat or group from its chat menu."
									}),
									viewFilter === "groups" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => void openNewChatModal("group"),
										className: "min-h-[40px] px-4 rounded-full jaanify-pink-btn text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
											className: "h-3.5 w-3.5",
											"aria-hidden": "true"
										}), "Create a Group"]
									})
								]
							})
						]
					})
				]
			}),
			newChatOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "dialog",
				"aria-modal": "true",
				"aria-label": modalTab === "group" ? "Create a new group" : "Start a new chat",
				className: "fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] bg-white p-5 space-y-4 max-h-[88dvh] flex flex-col shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-[18px] font-extrabold text-[#101828]",
								children: modalTab === "group" ? "New Group" : "New Chat"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setNewChatOpen(false),
								"aria-label": "Close new chat modal",
								className: "h-9 w-9 rounded-full hover:bg-gray-100 text-[#6B7280] flex items-center justify-center cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
									className: "h-5 w-5",
									"aria-hidden": "true"
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-1.5 rounded-2xl bg-[#FFF0F7] p-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setModalTab("chat");
									setGroupError("");
								},
								className: `min-h-[38px] rounded-xl text-xs font-extrabold transition-all cursor-pointer ${modalTab === "chat" ? "bg-white text-[#C4005C] shadow-sm" : "text-[#6A7282] hover:text-[#101828]"}`,
								children: "Direct Chat"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setModalTab("group");
									setGroupError("");
								},
								className: `min-h-[38px] rounded-xl text-xs font-extrabold transition-all cursor-pointer ${modalTab === "group" ? "bg-white text-[#C4005C] shadow-sm" : "text-[#6A7282] hover:text-[#101828]"}`,
								children: "New Group"
							})]
						}),
						modalTab === "group" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									"aria-label": "Group name",
									maxLength: 60,
									value: groupName,
									onChange: (e) => setGroupName(e.target.value),
									placeholder: "Group name (e.g., Family Circle, Weekend Squad)",
									className: "w-full min-h-[44px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-3.5 text-sm font-semibold text-[#101828] focus:border-[#E30076] focus:outline-none"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									"aria-label": "Group description",
									maxLength: 140,
									value: groupDesc,
									onChange: (e) => setGroupDesc(e.target.value),
									placeholder: "Optional group description...",
									className: "w-full min-h-[40px] rounded-xl border border-gray-200 bg-white px-3.5 text-xs text-[#101828] focus:border-[#E30076] focus:outline-none"
								}),
								selectedGroupMembers.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-1.5",
									children: selectedGroupMembers.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => toggleGroupMember(m),
										className: "inline-flex items-center gap-1 rounded-full bg-[#FFEAF4] px-2.5 py-1 text-[11px] font-bold text-[#C4005C] cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: m.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
											className: "h-3 w-3",
											"aria-hidden": "true"
										})]
									}, m.uid))
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
								className: "h-4 w-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "search",
								value: directoryQuery,
								onChange: (e) => void handleDirectorySearch(e.target.value),
								placeholder: "Search exact @username...",
								className: "w-full min-h-[44px] rounded-xl border border-gray-200 bg-[#FFF8FB] pl-10 pr-3.5 text-sm text-[#101828] focus:border-[#E30076] focus:outline-none"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 overflow-y-auto space-y-2 min-h-[160px]",
							children: [directoryQuery.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "px-1 text-[10.5px] font-extrabold uppercase tracking-wider text-[#8C6A7B]",
								children: "Search Results"
							}), directoryLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-center text-[#6A7282] py-8",
								children: "Searching Jaanify users…"
							}) : directoryUsers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-center text-[#6A7282] py-6 px-3 leading-relaxed",
								children: directoryQuery.trim() ? "No user found with that exact @username." : "For privacy, contacts stay hidden until you search by exact @username."
							}) : directoryUsers.map((person) => {
								const isPicked = selectedGroupMembers.some((m) => m.uid === person.uid);
								const isSaved = isDirectoryUserSavedContact(person, savedContacts);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `w-full rounded-2xl border p-3 flex items-center justify-between gap-2 text-left transition-colors ${modalTab === "group" && isPicked ? "border-[#E30076] bg-[#FFF0F7]" : "border-gray-100 hover:border-pink-200 hover:bg-[#FFF9FC]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											if (modalTab === "group") toggleGroupMember(person);
											else {
												setNewChatOpen(false);
												onStartDirectChat(person);
											}
										},
										className: "flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
											name: person.name,
											photoUrl: person.photo,
											size: "sm",
											ring: false
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm font-bold text-[#101828] truncate",
													children: person.name
												}), person.verified && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
													className: "h-3.5 w-3.5 text-[#E30076] shrink-0",
													"aria-hidden": "true"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-[#6A7282] truncate",
												children: isSaved ? "Saved contact" : person.username ? `@${person.username}` : "Jaanify member"
											})]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 shrink-0",
										children: [modalTab === "chat" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											"aria-label": `View ${person.name} profile and partner status`,
											onClick: () => {
												setNewChatOpen(false);
												onViewUserProfile(person);
											},
											className: "h-8 px-2.5 rounded-full bg-white border border-pink-200 hover:bg-[#FFF0F7] text-[11px] font-bold text-[#C4005C] inline-flex items-center gap-1 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
												className: "h-3.5 w-3.5",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "View" })]
										}), modalTab === "group" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => toggleGroupMember(person),
											"aria-label": isPicked ? `Remove ${person.name}` : `Select ${person.name}`,
											className: `h-6 w-6 rounded-full flex items-center justify-center shrink-0 cursor-pointer ${isPicked ? "bg-[#E30076] text-white" : "border border-pink-200 bg-white text-transparent"}`,
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
												className: "h-3.5 w-3.5",
												"aria-hidden": "true"
											})
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setNewChatOpen(false);
												onStartDirectChat(person);
											},
											className: "rounded-full bg-[#FFF0F7] hover:bg-[#FCE7F3] px-3 py-1.5 text-[11px] font-bold text-[#E30076] shrink-0 cursor-pointer",
											children: "Chat"
										})]
									})]
								}, person.uid);
							})]
						}),
						modalTab === "group" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 pt-1",
							children: [groupError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								role: "alert",
								className: "text-xs font-semibold text-[#9F1239]",
								children: groupError
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: groupBusy,
								onClick: () => void handleCreateGroupSubmit(),
								className: "w-full min-h-[46px] rounded-2xl jaanify-pink-btn text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								}), groupBusy ? "Creating group…" : `Create Group${selectedGroupMembers.length > 0 ? ` (${selectedGroupMembers.length + 1})` : ""}`]
							})]
						})
					]
				})
			})
		]
	});
}
// src/components/ErrorBoundary.tsx
var ErrorBoundary = class extends import_react.Component {
	constructor(..._args) {
		super(..._args);
		this.state = {
			hasError: false,
			message: ""
		};
		this.handleReset = () => {
			this.setState({
				hasError: false,
				message: ""
			});
		};
	}
	static getDerivedStateFromError(error) {
		let readable = "Something went wrong while loading Jaanify.";
		if (error?.message) try {
			const parsed = JSON.parse(error.message);
			if (parsed.error) readable = parsed.error.includes("permission") ? "Access was denied by Firestore security rules. Please verify your session and partnership status." : parsed.error;
		} catch {
			readable = error.message;
		}
		return {
			hasError: true,
			message: readable
		};
	}
	componentDidCatch(error, info) {
		console.error("Jaanify ErrorBoundary caught:", error, info.componentStack);
	}
	render() {
		if (!this.state.hasError) return this.props.children;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
			className: "min-h-[100dvh] bg-[#FFF5FA] px-4 py-10 flex items-center justify-center",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				role: "alert",
				className: "w-full max-w-md rounded-[28px] bg-white border border-[#F2D6E5] p-6 sm:p-8 shadow-[0_18px_48px_-18px_rgba(190,24,93,0.16)] text-center space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mx-auto h-12 w-12 rounded-2xl bg-[#FFF0F3] text-[#9F1239] flex items-center justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
							className: "h-6 w-6",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-xl font-extrabold text-[#24121D]",
							children: "We hit a snag"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-[#615362] leading-relaxed",
							children: this.state.message
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: this.handleReset,
						className: "w-full min-h-[46px] rounded-xl bg-[#D90078] hover:bg-[#BE185D] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
							className: "h-4 w-4",
							"aria-hidden": "true"
						}), "Try again"]
					})
				]
			})
		});
	}
};
// src/components/NotificationBannerHost.tsx
function getAlertIcon(kind) {
	switch (kind) {
		case "incoming_call": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneIncoming, {
			className: "h-4 w-4 text-white",
			"aria-hidden": "true"
		});
		case "partner_message":
		case "partner_invite": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
			className: "h-4 w-4 text-white",
			"aria-hidden": "true"
		});
		case "separation_request": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, {
			className: "h-4 w-4 text-white",
			"aria-hidden": "true"
		});
		case "reminder": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {
			className: "h-4 w-4 text-white",
			"aria-hidden": "true"
		});
		default: return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, {
			className: "h-4 w-4 text-white",
			"aria-hidden": "true"
		});
	}
}
function NotificationBannerHost({ alerts, onOpenAlert, onDismissAlert }) {
	if (alerts.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"aria-live": "polite",
		"aria-label": "Live notifications",
		className: "fixed top-3 left-1/2 -translate-x-1/2 z-[60] w-[min(94vw,26rem)] space-y-2 pointer-events-none",
		children: alerts.map((alert) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			role: "status",
			"data-testid": `popup-banner-${alert.kind}`,
			className: "pointer-events-auto rounded-2xl bg-white/95 backdrop-blur-xl border border-[#FFD1E3] shadow-[0_14px_34px_rgba(227,0,118,0.18)] p-3 flex items-center gap-3 animate-[fadeIn_180ms_ease-out]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => onOpenAlert(alert),
				className: "flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "h-10 w-10 rounded-xl jaanify-pink-btn flex items-center justify-center shrink-0 shadow-sm",
						children: getAlertIcon(alert.kind)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[13px] font-extrabold text-[#101828] truncate",
							children: alert.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[12px] text-[#4B5563] truncate",
							children: alert.body
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[11px] font-extrabold text-[#E30076] shrink-0 px-1.5",
						children: "Open"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => onDismissAlert(alert.id),
				"aria-label": `Dismiss notification: ${alert.title}`,
				className: "h-8 w-8 rounded-full text-[#6A7282] hover:text-[#101828] hover:bg-pink-50 flex items-center justify-center shrink-0 cursor-pointer",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
					className: "h-4 w-4",
					"aria-hidden": "true"
				})
			})]
		}, alert.id))
	});
}
// src/hooks/useOnlineStatus.ts
function useOnlineStatus() {
	const [isOnline, setIsOnline] = (0, import_react.useState)(typeof navigator !== "undefined" ? navigator.onLine : true);
	(0, import_react.useEffect)(() => {
		const handleOnline = () => setIsOnline(true);
		const handleOffline = () => setIsOnline(false);
		window.addEventListener("online", handleOnline);
		window.addEventListener("offline", handleOffline);
		return () => {
			window.removeEventListener("online", handleOnline);
			window.removeEventListener("offline", handleOffline);
		};
	}, []);
	return isOnline;
}
// src/components/OfflineIndicator.tsx
function OfflineIndicator() {
	if (useOnlineStatus()) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "status",
		"aria-live": "polite",
		className: "fixed bottom-20 sm:bottom-4 left-4 z-40 inline-flex items-center gap-2 rounded-full bg-[#1D1520] px-3.5 py-2 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(29,21,32,0.28)]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, {
			className: "h-3.5 w-3.5 text-[#FF85C0]",
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Offline Mode — Cached views active" })]
	});
}
// src/couple/messageTicks.ts
/**
* Computes WhatsApp-style delivery/read tick state for a message bubble.
* Uses only fields permitted by Firestore rules (`createdAtMs` and `readBy`):
* - "sent": single gray tick (pending server save)
* - "delivered": double gray ticks (saved on server, not yet seen by recipient)
* - "read": double blue ticks (seen by at least one recipient, when read receipts are enabled)
*/
function resolveMessageTickStatus(params) {
	const { message, currentUid, mode, readReceiptsEnabled = true } = params;
	if (mode === "self" || message.author !== currentUid) return "none";
	if (message.createdAtMs === null) return "sent";
	if (readReceiptsEnabled && Array.isArray(message.readBy)) {
		if (message.readBy.some((uid) => Boolean(uid) && uid !== currentUid)) return "read";
	}
	return "delivered";
}
/**
* Returns IDs of peer messages that the current user has not yet marked as read.
*/
function getUnreadPeerMessageIds(messages, currentUid) {
	if (!currentUid) return [];
	const ids = [];
	for (const msg of messages) {
		if (msg.createdAtMs === null) continue;
		if (msg.author === currentUid) continue;
		if (!(Array.isArray(msg.readBy) && msg.readBy.includes(currentUid))) ids.push(msg.id);
	}
	return ids;
}
// src/utils/imageUpload.ts
/**
* Client-side image compression helper.
* Compresses selected image files into compact JPEG data URLs so profile photos,
* cover banners, chat image attachments, and KYC verification snapshots save
* reliably to Firestore without requiring external Firebase Storage CORS setup.
*/
function loadImageElement(src) {
	return new Promise((resolve, reject) => {
		const image = new Image();
		image.decoding = "async";
		image.onload = () => resolve(image);
		image.onerror = () => reject(/* @__PURE__ */ new Error("Unsupported or corrupted image file."));
		image.src = src;
	});
}
function readFileAsDataUrl(file) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => {
			if (typeof reader.result === "string") resolve(reader.result);
			else reject(/* @__PURE__ */ new Error("Could not read image file."));
		};
		reader.onerror = () => reject(/* @__PURE__ */ new Error("Could not read image file."));
		reader.readAsDataURL(file);
	});
}
function renderToJpegDataUrl(source, width, height, quality) {
	const canvas = document.createElement("canvas");
	canvas.width = Math.max(1, Math.round(width));
	canvas.height = Math.max(1, Math.round(height));
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("Could not process image on this browser.");
	ctx.fillStyle = "#ffffff";
	ctx.fillRect(0, 0, canvas.width, canvas.height);
	ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
	return canvas.toDataURL("image/jpeg", quality);
}
async function compressImageFileToDataUrl(file, options) {
	const hasImageMime = file.type.startsWith("image/");
	const hasImageExt = /\.(jpe?g|png|webp|gif|bmp|avif|heic|heif)$/i.test(file.name);
	if (!hasImageMime && !hasImageExt) throw new Error("Please select an image file (JPG, PNG, or WebP).");
	if (file.size > 31457280) throw new Error("Image is too large (maximum 30 MB before compression).");
	let objectUrl = null;
	let img;
	try {
		if (typeof URL !== "undefined" && typeof URL.createObjectURL === "function") try {
			objectUrl = URL.createObjectURL(file);
			img = await loadImageElement(objectUrl);
		} catch {
			if (objectUrl) {
				URL.revokeObjectURL(objectUrl);
				objectUrl = null;
			}
			img = await loadImageElement(await readFileAsDataUrl(file));
		}
		else img = await loadImageElement(await readFileAsDataUrl(file));
		const naturalWidth = img.naturalWidth || img.width;
		const naturalHeight = img.naturalHeight || img.height;
		if (!naturalWidth || !naturalHeight) throw new Error("Could not determine image dimensions. Try another photo.");
		const baseRatio = Math.min(1, options.maxWidth / naturalWidth, options.maxHeight / naturalHeight);
		const maxChars = options.maxChars ?? 24e4;
		const initialQuality = Math.min(.92, Math.max(.4, options.quality ?? .8));
		const scaleSteps = [
			1,
			.78,
			.62,
			.48,
			.36,
			.26
		];
		let lastOutput = "";
		for (const scale of scaleSteps) {
			const width = Math.max(1, Math.round(naturalWidth * baseRatio * scale));
			const height = Math.max(1, Math.round(naturalHeight * baseRatio * scale));
			let quality = initialQuality;
			while (quality >= .32) {
				const candidate = renderToJpegDataUrl(img, width, height, quality);
				lastOutput = candidate;
				if (candidate.length <= maxChars) return candidate;
				quality = Number((quality - .14).toFixed(2));
			}
		}
		if (lastOutput && lastOutput.length <= maxChars) return lastOutput;
		throw new Error("Image is still too large after compression. Try a smaller photo.");
	} finally {
		if (objectUrl && typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") URL.revokeObjectURL(objectUrl);
	}
}
// src/components/PartnerChatView.tsx
var QUICK_EMOJIS = [
	"😊",
	"❤️",
	"😂",
	"👍",
	"🥰",
	"🎉",
	"🙏",
	"✨"
];
var REACTION_EMOJIS = [
	"❤️",
	"😂",
	"😮",
	"😢",
	"🙏",
	"👍"
];
function formatMessageTime(ms) {
	if (ms === null) return "Sending…";
	return new Date(ms).toLocaleTimeString([], {
		hour: "numeric",
		minute: "2-digit"
	});
}
function formatDateHeading(ms) {
	if (ms === null) return "Today";
	const d = new Date(ms);
	const now = /* @__PURE__ */ new Date();
	if (d.toDateString() === now.toDateString()) return "Today";
	const yesterday = new Date(now);
	yesterday.setDate(now.getDate() - 1);
	if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
	return d.toLocaleDateString([], {
		month: "short",
		day: "numeric",
		year: "numeric"
	});
}
function formatRecTime(sec) {
	const m = Math.floor(sec / 60);
	const s = sec % 60;
	return `${m}:${String(s).padStart(2, "0")}`;
}
function PartnerChatView({ mode, currentUid, threadTitle, threadSubtitle, peerIsOnline = false, peerName, peerPhoto, messages, error, isArchived = false, isLocked = false, isHidden = false, isMuted = false, isPinned = false, readReceiptsEnabled = true, group, forwardTargets, onSendMessage, onReactMessage, onToggleStarMessage, onToggleHideMessage, onDeleteMessage, onEditMessage, onForwardMessage, onStartCall, onToggleFlag, onAddGroupMember, onLeaveGroup, onSearchUsers, onViewPeerProfile, onViewMemberProfile, savedContacts, existingChatPeerUids, partnerUid, onOpenCoupleSpace, onOpenSeparation, onBack }) {
	const [draft, setDraft] = (0, import_react.useState)("");
	const [pendingImage, setPendingImage] = (0, import_react.useState)("");
	const [pendingAudio, setPendingAudio] = (0, import_react.useState)(null);
	const [replyTo, setReplyTo] = (0, import_react.useState)(null);
	const [editingMsg, setEditingMsg] = (0, import_react.useState)(null);
	const [lightboxImage, setLightboxImage] = (0, import_react.useState)(null);
	const [showScrollBottom, setShowScrollBottom] = (0, import_react.useState)(false);
	const [sending, setSending] = (0, import_react.useState)(false);
	const [sendError, setSendError] = (0, import_react.useState)("");
	const [menuOpen, setMenuOpen] = (0, import_react.useState)(false);
	const [emojiOpen, setEmojiOpen] = (0, import_react.useState)(false);
	const [searchOpen, setSearchOpen] = (0, import_react.useState)(false);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [activeActionMsg, setActiveActionMsg] = (0, import_react.useState)(null);
	const [revealedHiddenIds, setRevealedHiddenIds] = (0, import_react.useState)({});
	const [showHiddenMessages, setShowHiddenMessages] = (0, import_react.useState)(true);
	const [forwardingMsg, setForwardingMsg] = (0, import_react.useState)(null);
	const [forwardQuery, setForwardQuery] = (0, import_react.useState)("");
	const [forwardNotice, setForwardNotice] = (0, import_react.useState)("");
	const [groupInfoOpen, setGroupInfoOpen] = (0, import_react.useState)(false);
	const [addingMembers, setAddingMembers] = (0, import_react.useState)(false);
	const [memberSearch, setMemberSearch] = (0, import_react.useState)("");
	const [memberResults, setMemberResults] = (0, import_react.useState)([]);
	const [recording, setRecording] = (0, import_react.useState)(false);
	const [recSeconds, setRecSeconds] = (0, import_react.useState)(0);
	const mediaRecorderRef = (0, import_react.useRef)(null);
	const audioChunksRef = (0, import_react.useRef)([]);
	const recTimerRef = (0, import_react.useRef)(null);
	const feedRef = (0, import_react.useRef)(null);
	const listEndRef = (0, import_react.useRef)(null);
	const fileInputRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		listEndRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [messages?.length]);
	(0, import_react.useEffect)(() => {
		return () => {
			if (recTimerRef.current) window.clearInterval(recTimerRef.current);
			if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") mediaRecorderRef.current.stop();
		};
	}, []);
	async function handleImagePick(event) {
		const file = event.target.files?.[0];
		if (!file) return;
		setSendError("");
		try {
			const compressed = await compressImageFileToDataUrl(file, {
				maxWidth: 800,
				maxHeight: 800,
				quality: .78,
				maxChars: 22e4
			});
			setPendingImage(compressed);
		} catch (cause) {
			setSendError(cause instanceof Error ? cause.message : "Could not attach image.");
		} finally {
			event.target.value = "";
		}
	}
	async function startVoiceRecording() {
		setSendError("");
		if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
			setSendError("Voice note recording is not supported in this browser.");
			return;
		}
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
			const recorder = new MediaRecorder(stream);
			audioChunksRef.current = [];
			let secs = 0;
			setRecSeconds(0);
			setRecording(true);
			recTimerRef.current = window.setInterval(() => {
				secs += 1;
				setRecSeconds(secs);
				if (secs >= 45 && recorder.state === "recording") recorder.stop();
			}, 1e3);
			recorder.ondataavailable = (ev) => {
				if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
			};
			recorder.onstop = () => {
				if (recTimerRef.current) {
					window.clearInterval(recTimerRef.current);
					recTimerRef.current = null;
				}
				stream.getTracks().forEach((t) => t.stop());
				setRecording(false);
				const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || "audio/webm" });
				if (blob.size === 0) return;
				const reader = new FileReader();
				reader.onloadend = () => {
					const dataUrl = typeof reader.result === "string" ? reader.result : "";
					if (!dataUrl || dataUrl.length > 315e3) {
						setSendError("Voice note is too long. Keep voice notes under 30 seconds.");
						return;
					}
					setPendingAudio({
						url: dataUrl,
						durationSec: Math.max(1, secs)
					});
				};
				reader.readAsDataURL(blob);
			};
			mediaRecorderRef.current = recorder;
			recorder.start();
		} catch {
			setRecording(false);
			setSendError("Microphone access is blocked. Allow microphone permission to record a voice note.");
		}
	}
	function stopVoiceRecording() {
		if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") mediaRecorderRef.current.stop();
	}
	async function submitMessage() {
		const validation = validateMessageText(draft, Boolean(pendingImage || pendingAudio));
		if (validation) {
			setSendError(validation);
			return;
		}
		if (sending || messages === void 0) return;
		setSending(true);
		setSendError("");
		const textToSend = draft;
		if (editingMsg && onEditMessage) {
			try {
				await onEditMessage(editingMsg.id, textToSend);
				setDraft("");
				setEditingMsg(null);
				setEmojiOpen(false);
			} catch (cause) {
				setSendError(cause instanceof Error ? cause.message : "Could not update message. Try again.");
			} finally {
				setSending(false);
			}
			return;
		}
		const opts = {
			imageUrl: pendingImage || void 0,
			audioUrl: pendingAudio?.url,
			audioDurationSec: pendingAudio?.durationSec,
			replyTo
		};
		try {
			await onSendMessage(textToSend, opts);
			setDraft("");
			setPendingImage("");
			setPendingAudio(null);
			setReplyTo(null);
			setEmojiOpen(false);
		} catch (cause) {
			setSendError(cause instanceof Error ? cause.message : "Could not send message. Check your connection.");
		} finally {
			setSending(false);
		}
	}
	function handleFormSubmit(event) {
		event.preventDefault();
		submitMessage();
	}
	function handleKeyDown(event) {
		if (event.key === "Enter" && !event.shiftKey) {
			event.preventDefault();
			submitMessage();
		}
	}
	async function openAddMemberSearch() {
		setAddingMembers(true);
		setMemberSearch("");
		if (onSearchUsers) {
			const filtered = resolveDirectoryPickerList({
				directoryUsers: (await onSearchUsers("")).filter((u) => !(group?.memberUids ?? []).includes(u.uid)),
				queryText: "",
				savedContacts: savedContacts ?? [],
				existingChatPeerUids: existingChatPeerUids ?? /* @__PURE__ */ new Set(),
				partnerUid: partnerUid ?? null
			});
			setMemberResults(filtered);
		}
	}
	async function handleMemberSearchChange(next) {
		setMemberSearch(next);
		if (onSearchUsers) {
			const filtered = resolveDirectoryPickerList({
				directoryUsers: (await onSearchUsers(next)).filter((u) => !(group?.memberUids ?? []).includes(u.uid)),
				queryText: next,
				savedContacts: savedContacts ?? [],
				existingChatPeerUids: existingChatPeerUids ?? /* @__PURE__ */ new Set(),
				partnerUid: partnerUid ?? null
			});
			setMemberResults(filtered);
		}
	}
	const normalizedSearch = searchQuery.trim().toLowerCase();
	const visibleMessages = (messages ?? []).filter((msg) => {
		if ((msg.deletedFor ?? []).includes(currentUid)) return false;
		if ((msg.hiddenBy ?? []).includes(currentUid) && !showHiddenMessages) return false;
		if (normalizedSearch) {
			if (!`${msg.text} ${msg.authorName ?? ""}`.toLowerCase().includes(normalizedSearch)) return false;
		}
		return true;
	});
	const hiddenCount = (messages ?? []).filter((m) => !(m.deletedFor ?? []).includes(currentUid) && (m.hiddenBy ?? []).includes(currentUid)).length;
	let lastDateLabel = "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"data-testid": "partner-chat-connected",
		className: "flex flex-col h-full min-h-0 bg-[#FFF8FB]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "relative px-3 sm:px-5 py-3 bg-white border-b border-pink-100/80 flex items-center justify-between gap-2 shrink-0 z-20",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onBack,
						"aria-label": "Back to chats",
						className: "h-10 w-10 rounded-full hover:bg-[#FFF0F7] text-[#101828] flex items-center justify-center shrink-0 transition-colors cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
							className: "h-5 w-5",
							"aria-hidden": "true"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							if (mode === "group") setGroupInfoOpen(true);
							else if (mode === "direct" && onViewPeerProfile) onViewPeerProfile();
						},
						className: `flex items-center gap-2.5 min-w-0 text-left ${mode === "group" || mode === "direct" && onViewPeerProfile ? "cursor-pointer" : "cursor-default"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative shrink-0",
							children: [mode === "group" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-10 w-10 rounded-full bg-gradient-to-br from-[#FCE7F3] to-[#F5D0E6] text-[#C4005C] flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
									className: "h-5 w-5",
									"aria-hidden": "true"
								})
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
								name: peerName,
								photoUrl: peerPhoto,
								size: "sm",
								tone: mode === "partner" ? "rose" : "pink",
								ring: false
							}), mode !== "self" && mode !== "group" && peerIsOnline && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								"data-testid": "chat-header-online-dot",
								className: "absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-[#22C55E] ring-2 ring-white"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-[15px] sm:text-[16px] font-extrabold text-[#101828] leading-tight truncate",
								children: threadTitle
							}), threadSubtitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								"data-testid": "chat-header-presence",
								className: `text-[11px] sm:text-[12px] leading-tight whitespace-nowrap truncate ${peerIsOnline ? "font-bold text-[#00A859]" : "font-medium text-[#6A7282]"}`,
								children: threadSubtitle
							})]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-0 sm:gap-0.5 shrink-0 relative",
					children: [
						mode !== "self" && onStartCall && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": `Voice call ${threadTitle}`,
							onClick: () => void onStartCall("audio"),
							className: "h-8 w-8 sm:h-10 sm:w-10 rounded-full hover:bg-[#FFF0F7] text-[#E30076] flex items-center justify-center transition-colors cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, {
								className: "h-[18px] w-[18px]",
								"aria-hidden": "true"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": `Video call ${threadTitle}`,
							onClick: () => void onStartCall("video"),
							className: "h-8 w-8 sm:h-10 sm:w-10 rounded-full hover:bg-[#FFF0F7] text-[#E30076] flex items-center justify-center transition-colors cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, {
								className: "h-[18px] w-[18px]",
								"aria-hidden": "true"
							})
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "Search messages",
							"aria-expanded": searchOpen,
							onClick: () => {
								setSearchOpen((prev) => !prev);
								setSearchQuery("");
							},
							className: "h-8 w-8 sm:h-10 sm:w-10 rounded-full hover:bg-[#FFF0F7] text-[#374151] flex items-center justify-center transition-colors cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
								className: "h-[17px] w-[17px]",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "Chat options",
							"aria-expanded": menuOpen,
							onClick: () => setMenuOpen((prev) => !prev),
							className: "h-8 w-8 sm:h-10 sm:w-10 rounded-full hover:bg-[#FFF0F7] text-[#374151] flex items-center justify-center transition-colors cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EllipsisVertical, {
								className: "h-[18px] w-[18px]",
								"aria-hidden": "true"
							})
						}),
						menuOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute right-0 top-11 w-56 rounded-2xl bg-white shadow-xl border border-pink-100 py-1.5 z-30",
							children: [
								mode === "direct" && onViewPeerProfile && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setMenuOpen(false);
										onViewPeerProfile();
									},
									className: "w-full px-4 py-2.5 text-left text-xs font-bold text-[#101828] hover:bg-[#FFF5FA] flex items-center gap-2 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
										className: "h-3.5 w-3.5 text-[#E30076]",
										"aria-hidden": "true"
									}), "View Profile & Partner"]
								}),
								mode === "group" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setMenuOpen(false);
										setGroupInfoOpen(true);
									},
									className: "w-full px-4 py-2.5 text-left text-xs font-bold text-[#101828] hover:bg-[#FFF5FA] flex items-center gap-2 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
										className: "h-3.5 w-3.5 text-[#E30076]",
										"aria-hidden": "true"
									}), "Group Info & Members"]
								}),
								mode === "partner" && onOpenCoupleSpace && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setMenuOpen(false);
										onOpenCoupleSpace();
									},
									className: "w-full px-4 py-2.5 text-left text-xs font-bold text-[#101828] hover:bg-[#FFF5FA] flex items-center gap-2 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
										className: "h-3.5 w-3.5 text-[#E30076]",
										"aria-hidden": "true"
									}), "Open Partner Hub"]
								}),
								mode === "partner" && onOpenSeparation && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setMenuOpen(false);
										onOpenSeparation();
									},
									className: "w-full px-4 py-2.5 text-left text-xs font-bold text-[#BE123C] hover:bg-[#FFF1F5] flex items-center gap-2 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
										className: "h-3.5 w-3.5",
										"aria-hidden": "true"
									}), "Separation Request"]
								}),
								(mode === "direct" || mode === "group") && onToggleFlag && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											setMenuOpen(false);
											onToggleFlag("pinnedBy", !isPinned);
										},
										className: "w-full px-4 py-2.5 text-left text-xs font-bold text-[#101828] hover:bg-[#FFF5FA] flex items-center gap-2 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pin, {
											className: "h-3.5 w-3.5 text-[#E30076]",
											"aria-hidden": "true"
										}), isPinned ? "Unpin Chat" : "Pin to Top"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											setMenuOpen(false);
											onToggleFlag("mutedBy", !isMuted);
										},
										className: "w-full px-4 py-2.5 text-left text-xs font-bold text-[#101828] hover:bg-[#FFF5FA] flex items-center gap-2 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellOff, {
											className: "h-3.5 w-3.5 text-[#E30076]",
											"aria-hidden": "true"
										}), isMuted ? "Unmute Notifications" : "Mute Notifications"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											setMenuOpen(false);
											onToggleFlag("archivedBy", !isArchived);
										},
										className: "w-full px-4 py-2.5 text-left text-xs font-bold text-[#101828] hover:bg-[#FFF5FA] flex items-center gap-2 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Archive, {
											className: "h-3.5 w-3.5 text-[#E30076]",
											"aria-hidden": "true"
										}), isArchived ? mode === "group" ? "Unarchive Group" : "Unarchive Chat" : mode === "group" ? "Archive Group" : "Archive Chat"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											setMenuOpen(false);
											onToggleFlag("lockedBy", !(isLocked || isHidden));
										},
										className: "w-full px-4 py-2.5 text-left text-xs font-bold text-[#101828] hover:bg-[#FFF5FA] flex items-center gap-2 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, {
											className: "h-3.5 w-3.5 text-[#E30076]",
											"aria-hidden": "true"
										}), isLocked || isHidden ? mode === "group" ? "Unhide / Unlock Group" : "Unhide / Unlock Chat" : mode === "group" ? "Hide / Lock Group" : "Hide / Lock Chat"]
									})
								] }),
								hiddenCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setMenuOpen(false);
										setShowHiddenMessages((prev) => !prev);
									},
									className: "w-full px-4 py-2.5 text-left text-xs font-bold text-[#101828] hover:bg-[#FFF5FA] flex items-center gap-2 border-t border-pink-50 cursor-pointer",
									children: [showHiddenMessages ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, {
										className: "h-3.5 w-3.5 text-[#E30076]",
										"aria-hidden": "true"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
										className: "h-3.5 w-3.5 text-[#E30076]",
										"aria-hidden": "true"
									}), showHiddenMessages ? `Conceal Hidden Messages (${hiddenCount})` : `Show Hidden Messages (${hiddenCount})`]
								})
							]
						})
					]
				})]
			}),
			searchOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 py-2 bg-white border-b border-pink-100/80 flex items-center gap-2 shrink-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
						className: "h-4 w-4 text-[#9CA3AF] shrink-0",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "search",
						"aria-label": "Search in conversation",
						value: searchQuery,
						onChange: (e) => setSearchQuery(e.target.value),
						placeholder: "Search messages in this chat...",
						autoFocus: true,
						className: "flex-1 text-sm text-[#101828] placeholder:text-[#9CA3AF] focus:outline-none"
					}),
					searchQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[11px] font-bold text-[#E30076] tabular-nums",
						children: [visibleMessages.length, " found"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setSearchOpen(false);
							setSearchQuery("");
						},
						"aria-label": "Close message search",
						className: "h-7 w-7 rounded-full hover:bg-gray-100 text-[#6B7280] flex items-center justify-center cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
							className: "h-4 w-4",
							"aria-hidden": "true"
						})
					})
				]
			}),
			forwardNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 py-2 bg-[#ECFDF5] border-b border-[#A7F3D0] text-xs font-bold text-[#047857] flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: forwardNotice }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setForwardNotice(""),
					"aria-label": "Dismiss notice",
					className: "cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
						className: "h-3.5 w-3.5",
						"aria-hidden": "true"
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				ref: feedRef,
				onScroll: () => {
					const el = feedRef.current;
					if (!el) return;
					const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
					setShowScrollBottom(distFromBottom > 240);
				},
				className: "relative flex-1 overflow-y-auto px-3.5 sm:px-6 py-4 space-y-3",
				children: [
					messages === void 0 && !error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-center text-[#6A7282] py-10",
						children: "Loading conversation…"
					}),
					messages && visibleMessages.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "py-14 text-center space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mx-auto h-12 w-12 rounded-full bg-[#FCE7F3] text-[#E30076] flex items-center justify-center",
								children: mode === "group" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
									className: "h-5 w-5",
									"aria-hidden": "true"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
									className: "h-5 w-5 fill-current",
									"aria-hidden": "true"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-bold text-[#101828]",
								children: searchQuery ? "No matching messages" : mode === "self" ? "Your personal space" : mode === "group" ? `Welcome to ${threadTitle}` : `Say hello to ${peerName}`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-[#6A7282] max-w-xs mx-auto",
								children: searchQuery ? "Try a different keyword to search this conversation." : mode === "self" ? "Save quick notes, checklists, voice notes, and photos just for yourself." : "Send texts, photos, voice notes, reactions, and replies in real time."
							})
						]
					}),
					visibleMessages.map((msg) => {
						const own = msg.author === currentUid || mode === "self";
						const dateLabel = formatDateHeading(msg.createdAtMs);
						const showDatePill = dateLabel !== lastDateLabel;
						lastDateLabel = dateLabel;
						const isHiddenMsg = (msg.hiddenBy ?? []).includes(currentUid);
						const isRevealed = Boolean(revealedHiddenIds[msg.id]);
						const isStarred = (msg.starredBy ?? []).includes(currentUid);
						const reactionEntries = Object.entries(msg.reactions ?? {});
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [showDatePill && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex justify-center pt-1",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-white shadow-[0_2px_10px_rgba(16,24,40,0.06)] px-4 py-1 text-[12px] font-medium text-[#6A7282]",
									children: dateLabel
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `flex items-end gap-1.5 ${own ? "justify-end" : "justify-start"}`,
								children: [
									own && !msg.deletedForEveryone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-label": "Message actions",
										onClick: () => setActiveActionMsg(msg),
										className: "h-7 w-7 rounded-full hover:bg-pink-100/70 text-[#9CA3AF] hover:text-[#C4005C] flex items-center justify-center shrink-0 mb-1 cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, {
											className: "h-4 w-4",
											"aria-hidden": "true"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `relative max-w-[80%] sm:max-w-[66%] px-3.5 py-2.5 text-[14.5px] leading-relaxed break-words whitespace-pre-wrap shadow-[0_4px_14px_-4px_rgba(16,24,40,0.08)] ${own ? "bg-[#FCE7F3] text-[#101828] rounded-[20px] rounded-tr-[6px]" : "bg-white text-[#101828] rounded-[20px] rounded-tl-[6px]"}`,
										children: [
											mode === "group" && !own && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] font-extrabold text-[#C4005C] mb-1",
												children: msg.authorName || group?.memberNames[msg.author] || "Member"
											}),
											msg.forwarded && !msg.deletedForEveryone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-[11px] italic text-[#6A7282] inline-flex items-center gap-1 mb-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Forward, {
													className: "h-3 w-3",
													"aria-hidden": "true"
												}), "Forwarded"]
											}),
											msg.replyToText && !msg.deletedForEveryone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mb-2 rounded-xl border-l-4 border-[#E30076] bg-white/75 px-2.5 py-1.5 text-xs",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-bold text-[#C4005C] truncate",
													children: msg.replyToAuthor || "Message"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[#4B5563] truncate",
													children: msg.replyToText
												})]
											}),
											msg.deletedForEveryone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs italic text-[#6A7282]",
												children: "This message was deleted."
											}) : isHiddenMsg && !isRevealed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => setRevealedHiddenIds((prev) => ({
													...prev,
													[msg.id]: true
												})),
												className: "inline-flex items-center gap-2 rounded-xl bg-white/80 border border-pink-200 px-3 py-2 text-xs font-bold text-[#C4005C] hover:bg-white cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, {
													className: "h-3.5 w-3.5 shrink-0",
													"aria-hidden": "true"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Hidden message · Tap to reveal" })]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
												isHiddenMsg && isRevealed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "mb-1.5 flex items-center justify-between gap-2 text-[10.5px] font-bold text-[#C4005C]",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-1",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
															className: "h-3 w-3",
															"aria-hidden": "true"
														}), "Hidden message revealed"]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => setRevealedHiddenIds((prev) => ({
															...prev,
															[msg.id]: false
														})),
														className: "underline cursor-pointer",
														children: "Hide again"
													})]
												}),
												msg.imageUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setLightboxImage(msg.imageUrl ?? null),
													"aria-label": "Preview photo full screen",
													className: "block mb-2 w-full rounded-xl overflow-hidden cursor-pointer",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
														src: msg.imageUrl,
														alt: "Shared attachment",
														className: "max-h-64 w-full rounded-xl object-cover hover:opacity-95 transition-opacity"
													})
												}),
												msg.audioUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "mb-1.5 flex items-center gap-2",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
														controls: true,
														src: msg.audioUrl,
														className: "h-9 max-w-[220px] sm:max-w-[260px]"
													})
												}),
												msg.text && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: msg.text })
											] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-1 flex items-center justify-end gap-1.5 text-[11px] text-[#9CA3AF] tabular-nums",
												children: [
													isStarred && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
														className: "h-3 w-3 text-[#E30076] fill-[#E30076]",
														"aria-label": "Starred"
													}),
													msg.editedAtMs && !msg.deletedForEveryone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "italic text-[10.5px]",
														children: "edited"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatMessageTime(msg.createdAtMs) }),
													(() => {
														const tick = resolveMessageTickStatus({
															message: msg,
															currentUid,
															mode,
															readReceiptsEnabled
														});
														if (tick === "sent") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
															"data-testid": "msg-tick-sent",
															className: "h-3.5 w-3.5 text-[#9CA3AF]",
															"aria-label": "Sent"
														});
														if (tick === "delivered") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckCheck, {
															"data-testid": "msg-tick-delivered",
															className: "h-3.5 w-3.5 text-[#9CA3AF]",
															"aria-label": "Delivered"
														});
														if (tick === "read") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckCheck, {
															"data-testid": "msg-tick-read",
															className: "h-3.5 w-3.5 text-[#0EA5E9]",
															"aria-label": "Read"
														});
														return null;
													})()
												]
											}),
											reactionEntries.length > 0 && !msg.deletedForEveryone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "mt-1.5 flex flex-wrap gap-1",
												children: reactionEntries.map(([reactorUid, emoji]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														if (onReactMessage) onReactMessage(msg.id, emoji);
													},
													className: "rounded-full bg-white border border-pink-100 px-1.5 py-0.5 text-xs shadow-sm cursor-pointer",
													children: emoji
												}, `${reactorUid}-${emoji}`))
											})
										]
									}),
									!own && !msg.deletedForEveryone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-label": "Message actions",
										onClick: () => setActiveActionMsg(msg),
										className: "h-7 w-7 rounded-full hover:bg-pink-100/70 text-[#9CA3AF] hover:text-[#C4005C] flex items-center justify-center shrink-0 mb-1 cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, {
											className: "h-4 w-4",
											"aria-hidden": "true"
										})
									})
								]
							})]
						}, msg.id);
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: listEndRef }),
					showScrollBottom && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": "Jump to latest messages",
						onClick: () => listEndRef.current?.scrollIntoView({ behavior: "smooth" }),
						className: "sticky bottom-3 left-full -translate-x-2 h-10 w-10 rounded-full bg-white text-[#E30076] shadow-lg border border-pink-100 flex items-center justify-center hover:bg-[#FFF5FA] cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, {
							className: "h-4 w-4",
							"aria-hidden": "true"
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleFormSubmit,
				className: "px-3 sm:px-5 py-3 pb-safe bg-white border-t border-pink-100/70 shrink-0 space-y-2",
				children: [
					(error || sendError) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "text-xs font-semibold text-[#9F1239] px-2",
						children: sendError || error
					}),
					editingMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2 rounded-2xl bg-[#FFF0F7] border-l-4 border-[#E30076] px-3 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] font-extrabold text-[#C4005C]",
								children: "Editing message"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-[#4B5563] truncate",
								children: editingMsg.text
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setEditingMsg(null);
								setDraft("");
							},
							"aria-label": "Cancel edit",
							className: "h-7 w-7 rounded-full hover:bg-white text-[#6B7280] flex items-center justify-center cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							})
						})]
					}),
					replyTo && !editingMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2 rounded-2xl bg-[#FFF5FA] border-l-4 border-[#E30076] px-3 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] font-extrabold text-[#C4005C]",
								children: ["Replying to ", replyTo.authorName]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-[#4B5563] truncate",
								children: replyTo.text
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setReplyTo(null),
							"aria-label": "Cancel reply",
							className: "h-7 w-7 rounded-full hover:bg-white text-[#6B7280] flex items-center justify-center cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							})
						})]
					}),
					pendingImage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 rounded-2xl bg-[#FFF8FB] border border-pink-100 p-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: pendingImage,
								alt: "Pending attachment",
								className: "h-14 w-14 rounded-xl object-cover"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-semibold text-[#374151] flex-1",
								children: "Photo ready to send"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setPendingImage(""),
								"aria-label": "Remove attachment",
								className: "h-8 w-8 rounded-full hover:bg-pink-50 text-[#6B7280] flex items-center justify-center cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								})
							})
						]
					}),
					pendingAudio && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 rounded-2xl bg-[#FFF8FB] border border-pink-100 p-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
							controls: true,
							src: pendingAudio.url,
							className: "h-8 flex-1"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setPendingAudio(null),
							"aria-label": "Discard voice note",
							className: "h-8 w-8 rounded-full hover:bg-pink-50 text-[#6B7280] flex items-center justify-center cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							})
						})]
					}),
					recording && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3 rounded-2xl bg-[#FFF0F7] border border-pink-200 px-3.5 py-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-xs font-extrabold text-[#C4005C]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-2.5 w-2.5 rounded-full bg-[#EF4444] animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Recording voice note… ", formatRecTime(recSeconds)] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: stopVoiceRecording,
							className: "rounded-full bg-[#E30076] text-white px-3 py-1 text-xs font-bold inline-flex items-center gap-1 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, {
								className: "h-3 w-3 fill-current",
								"aria-hidden": "true"
							}), "Stop"]
						})]
					}),
					emojiOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-8 gap-1.5 pb-1",
						children: QUICK_EMOJIS.map((emoji) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setDraft((prev) => `${prev}${emoji}`),
							className: "h-9 rounded-xl bg-[#FFF5FA] hover:bg-[#FCE7F3] text-lg flex items-center justify-center cursor-pointer",
							children: emoji
						}, emoji))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-end gap-1.5 sm:gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								ref: fileInputRef,
								type: "file",
								accept: "image/*",
								onChange: (e) => void handleImagePick(e),
								className: "hidden"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": "Attach photo",
								onClick: () => fileInputRef.current?.click(),
								className: "h-[44px] w-[44px] rounded-full bg-[#FFF0F7] hover:bg-[#FCE7F3] text-[#E30076] flex items-center justify-center shrink-0 transition-colors cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
									className: "h-5 w-5",
									"aria-hidden": "true"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": "Toggle emoji picker",
								"aria-expanded": emojiOpen,
								onClick: () => setEmojiOpen((prev) => !prev),
								className: "h-[44px] w-8 text-[#9CA3AF] hover:text-[#E30076] flex items-center justify-center shrink-0 transition-colors cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smile, {
									className: "h-5 w-5",
									"aria-hidden": "true"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "partner-chat-input",
									className: "sr-only",
									children: "Type a message"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									id: "partner-chat-input",
									rows: 1,
									maxLength: 2e3,
									value: draft,
									onChange: (e) => {
										setDraft(e.target.value);
										if (sendError) setSendError("");
									},
									onKeyDown: handleKeyDown,
									placeholder: "Type a message...",
									className: "w-full min-h-[44px] max-h-28 resize-none rounded-full bg-[#FFF8FB] border border-pink-100 px-4 py-2.5 text-[15px] text-[#101828] placeholder:text-[#9CA3AF] focus:border-[#E30076] focus:bg-white focus:outline-none transition-colors"
								})]
							}),
							!draft.trim() && !pendingImage && !pendingAudio ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									if (recording) stopVoiceRecording();
									else startVoiceRecording();
								},
								"aria-label": recording ? "Stop voice recording" : "Record voice note",
								className: `h-[44px] w-[44px] rounded-full inline-flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer ${recording ? "bg-[#EF4444] text-white shadow-md" : "bg-[#FFF0F7] hover:bg-[#FCE7F3] text-[#E30076]"}`,
								children: recording ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, {
									className: "h-4 w-4 fill-current",
									"aria-hidden": "true"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, {
									className: "h-5 w-5",
									"aria-hidden": "true"
								})
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: sending || messages === void 0,
								"aria-label": "Send message",
								className: "h-[44px] w-[44px] rounded-full bg-[#E30076] hover:bg-[#C4005C] text-white inline-flex items-center justify-center shadow-[0_6px_16px_rgba(227,0,118,0.3)] disabled:opacity-40 shrink-0 transition-transform active:scale-95 cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								})
							})
						]
					})
				]
			}),
			activeActionMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "dialog",
				"aria-modal": "true",
				"aria-label": "Message actions",
				className: "fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full sm:max-w-sm rounded-t-[28px] sm:rounded-[28px] bg-white p-5 space-y-3 shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-extrabold text-[#101828]",
								children: "Message Options"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setActiveActionMsg(null),
								"aria-label": "Close message options",
								className: "h-8 w-8 rounded-full hover:bg-gray-100 text-[#6B7280] flex items-center justify-center cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								})
							})]
						}),
						onReactMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center justify-between gap-1 rounded-2xl bg-[#FFF5FA] p-2",
							children: REACTION_EMOJIS.map((emoji) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": `React with ${emoji}`,
								onClick: () => {
									const id = activeActionMsg.id;
									setActiveActionMsg(null);
									onReactMessage(id, emoji);
								},
								className: "h-10 w-10 rounded-full hover:bg-white text-xl flex items-center justify-center cursor-pointer",
								children: emoji
							}, emoji))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										const authorLabel = activeActionMsg.author === currentUid ? "You" : activeActionMsg.authorName || peerName;
										setEditingMsg(null);
										setReplyTo({
											id: activeActionMsg.id,
											authorName: authorLabel,
											text: activeActionMsg.text || (activeActionMsg.audioUrl ? "🎤 Voice note" : "📷 Photo")
										});
										setActiveActionMsg(null);
									},
									className: "w-full min-h-[42px] px-3.5 rounded-xl hover:bg-[#FFF5FA] text-left text-sm font-bold text-[#101828] flex items-center gap-3 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reply, {
										className: "h-4 w-4 text-[#E30076]",
										"aria-hidden": "true"
									}), "Reply"]
								}),
								activeActionMsg.text && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										const txt = activeActionMsg.text;
										setActiveActionMsg(null);
										navigator.clipboard?.writeText(txt).catch(() => {});
										setForwardNotice("Message copied to clipboard");
									},
									className: "w-full min-h-[42px] px-3.5 rounded-xl hover:bg-[#FFF5FA] text-left text-sm font-bold text-[#101828] flex items-center gap-3 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {
										className: "h-4 w-4 text-[#E30076]",
										"aria-hidden": "true"
									}), "Copy Text"]
								}),
								onEditMessage && activeActionMsg.author === currentUid && activeActionMsg.text && !activeActionMsg.deletedForEveryone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setReplyTo(null);
										setEditingMsg(activeActionMsg);
										setDraft(activeActionMsg.text);
										setActiveActionMsg(null);
									},
									className: "w-full min-h-[42px] px-3.5 rounded-xl hover:bg-[#FFF5FA] text-left text-sm font-bold text-[#101828] flex items-center gap-3 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
										className: "h-4 w-4 text-[#E30076]",
										"aria-hidden": "true"
									}), "Edit Message"]
								}),
								onToggleStarMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										const starred = (activeActionMsg.starredBy ?? []).includes(currentUid);
										const id = activeActionMsg.id;
										setActiveActionMsg(null);
										onToggleStarMessage(id, !starred);
									},
									className: "w-full min-h-[42px] px-3.5 rounded-xl hover:bg-[#FFF5FA] text-left text-sm font-bold text-[#101828] flex items-center gap-3 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
										className: "h-4 w-4 text-[#E30076]",
										"aria-hidden": "true"
									}), (activeActionMsg.starredBy ?? []).includes(currentUid) ? "Unstar Message" : "Star Message"]
								}),
								onToggleHideMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										const hidden = (activeActionMsg.hiddenBy ?? []).includes(currentUid);
										const id = activeActionMsg.id;
										setActiveActionMsg(null);
										onToggleHideMessage(id, !hidden);
									},
									className: "w-full min-h-[42px] px-3.5 rounded-xl hover:bg-[#FFF5FA] text-left text-sm font-bold text-[#101828] flex items-center gap-3 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, {
										className: "h-4 w-4 text-[#E30076]",
										"aria-hidden": "true"
									}), (activeActionMsg.hiddenBy ?? []).includes(currentUid) ? "Unhide Message" : "Hide Message"]
								}),
								onForwardMessage && forwardTargets && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										const m = activeActionMsg;
										setActiveActionMsg(null);
										setForwardQuery("");
										setForwardingMsg(m);
									},
									className: "w-full min-h-[42px] px-3.5 rounded-xl hover:bg-[#FFF5FA] text-left text-sm font-bold text-[#101828] flex items-center gap-3 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Forward, {
										className: "h-4 w-4 text-[#E30076]",
										"aria-hidden": "true"
									}), "Forward Message"]
								}),
								onDeleteMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										const id = activeActionMsg.id;
										setActiveActionMsg(null);
										onDeleteMessage(id, false);
									},
									className: "w-full min-h-[42px] px-3.5 rounded-xl hover:bg-[#FFF1F5] text-left text-sm font-bold text-[#BE123C] flex items-center gap-3 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
										className: "h-4 w-4",
										"aria-hidden": "true"
									}), "Delete for Me"]
								}), activeActionMsg.author === currentUid && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										const id = activeActionMsg.id;
										setActiveActionMsg(null);
										onDeleteMessage(id, true);
									},
									className: "w-full min-h-[42px] px-3.5 rounded-xl hover:bg-[#FFF1F5] text-left text-sm font-bold text-[#9F1239] flex items-center gap-3 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
										className: "h-4 w-4",
										"aria-hidden": "true"
									}), "Delete for Everyone"]
								})] })
							]
						})
					]
				})
			}),
			forwardingMsg && forwardTargets && onForwardMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "dialog",
				"aria-modal": "true",
				"aria-label": "Forward message",
				className: "fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full sm:max-w-sm rounded-t-[28px] sm:rounded-[28px] bg-white p-5 space-y-3 max-h-[80dvh] flex flex-col shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-base font-extrabold text-[#101828]",
								children: "Forward to…"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setForwardingMsg(null),
								"aria-label": "Close forward modal",
								className: "h-8 w-8 rounded-full hover:bg-gray-100 text-[#6B7280] flex items-center justify-center cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
								className: "h-4 w-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "search",
								"aria-label": "Search chats to forward to",
								value: forwardQuery,
								onChange: (e) => setForwardQuery(e.target.value),
								placeholder: "Search partner, group, or chat...",
								className: "w-full min-h-[40px] rounded-xl border border-pink-100 bg-[#FFF8FB] pl-9 pr-3 text-xs text-[#101828] focus:border-[#E30076] focus:outline-none"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 overflow-y-auto space-y-1.5",
							children: [
								forwardTargets.hasPartner && (!forwardQuery.trim() || forwardTargets.partnerLabel.toLowerCase().includes(forwardQuery.trim().toLowerCase())) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: async () => {
										const m = forwardingMsg;
										setForwardingMsg(null);
										try {
											await onForwardMessage({
												scope: "partner",
												id: "partner"
											}, m);
											setForwardNotice(`Forwarded to ${forwardTargets.partnerLabel}`);
										} catch (cause) {
											setSendError(cause instanceof Error ? cause.message : "Could not forward message.");
										}
									},
									className: "w-full rounded-xl border border-pink-100 bg-[#FFF5FA] px-3.5 py-2.5 text-left text-sm font-bold text-[#101828] flex items-center justify-between cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: forwardTargets.partnerLabel }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] text-[#E30076]",
										children: "Partner"
									})]
								}),
								forwardTargets.groupChats.filter((g) => !forwardQuery.trim() || g.name.toLowerCase().includes(forwardQuery.trim().toLowerCase())).map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: async () => {
										const m = forwardingMsg;
										setForwardingMsg(null);
										try {
											await onForwardMessage({
												scope: "group",
												id: g.id
											}, m);
											setForwardNotice(`Forwarded to ${g.name}`);
										} catch (cause) {
											setSendError(cause instanceof Error ? cause.message : "Could not forward message.");
										}
									},
									className: "w-full rounded-xl border border-gray-100 hover:bg-[#FFF5FA] px-3.5 py-2.5 text-left text-sm font-bold text-[#101828] flex items-center justify-between cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: g.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] text-[#6A7282]",
										children: "Group"
									})]
								}, g.id)),
								forwardTargets.directChats.filter((c) => {
									if (!forwardQuery.trim()) return true;
									const otherUid = c.participants.find((id) => id !== currentUid) ?? "";
									return (c.participantNames[otherUid] || "Contact").toLowerCase().includes(forwardQuery.trim().toLowerCase());
								}).map((c) => {
									const otherUid = c.participants.find((id) => id !== currentUid) ?? "";
									const otherName = c.participantNames[otherUid] || "Contact";
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: async () => {
											const m = forwardingMsg;
											setForwardingMsg(null);
											try {
												await onForwardMessage({
													scope: "direct",
													id: c.id,
													recipientUid: otherUid
												}, m);
												setForwardNotice(`Forwarded to ${otherName}`);
											} catch (cause) {
												setSendError(cause instanceof Error ? cause.message : "Could not forward message.");
											}
										},
										className: "w-full rounded-xl border border-gray-100 hover:bg-[#FFF5FA] px-3.5 py-2.5 text-left text-sm font-bold text-[#101828] flex items-center justify-between cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: otherName
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] text-[#6A7282]",
											children: "Chat"
										})]
									}, c.id);
								})
							]
						})
					]
				})
			}),
			lightboxImage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "dialog",
				"aria-modal": "true",
				"aria-label": "Photo preview",
				onClick: () => setLightboxImage(null),
				className: "fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setLightboxImage(null),
					"aria-label": "Close photo preview",
					className: "absolute top-4 right-4 h-10 w-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
						className: "h-5 w-5",
						"aria-hidden": "true"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: lightboxImage,
					alt: "Full screen attachment",
					onClick: (e) => e.stopPropagation(),
					className: "max-h-[85dvh] max-w-full rounded-2xl object-contain shadow-2xl"
				})]
			}),
			groupInfoOpen && mode === "group" && group && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "dialog",
				"aria-modal": "true",
				"aria-label": "Group info",
				className: "fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] bg-white p-5 space-y-4 max-h-[85dvh] flex flex-col shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-11 w-11 rounded-full bg-[#FCE7F3] text-[#C4005C] flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
										className: "h-5 w-5",
										"aria-hidden": "true"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-base font-extrabold text-[#101828] truncate",
										children: group.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-[#6A7282]",
										children: [group.memberUids.length, " members"]
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setGroupInfoOpen(false);
									setAddingMembers(false);
								},
								"aria-label": "Close group info",
								className: "h-9 w-9 rounded-full hover:bg-gray-100 text-[#6B7280] flex items-center justify-center cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
									className: "h-5 w-5",
									"aria-hidden": "true"
								})
							})]
						}),
						group.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-[#4B5563] rounded-xl bg-[#FFF8FB] border border-pink-100 p-3",
							children: group.description
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-3 gap-2",
							children: [onStartCall && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setGroupInfoOpen(false);
									onStartCall("audio");
								},
								className: "min-h-[42px] rounded-xl bg-[#FFF0F7] text-[#C4005C] text-xs font-bold flex flex-col items-center justify-center gap-0.5 py-2 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								}), "Audio Call"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setGroupInfoOpen(false);
									onStartCall("video");
								},
								className: "min-h-[42px] rounded-xl bg-[#FFF0F7] text-[#C4005C] text-xs font-bold flex flex-col items-center justify-center gap-0.5 py-2 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								}), "Video Call"]
							})] }), onAddGroupMember && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => void openAddMemberSearch(),
								className: "min-h-[42px] rounded-xl bg-[#FFF0F7] text-[#C4005C] text-xs font-bold flex flex-col items-center justify-center gap-0.5 py-2 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								}), "Add Member"]
							})]
						}),
						addingMembers && onAddGroupMember ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 overflow-y-auto space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "search",
								value: memberSearch,
								onChange: (e) => void handleMemberSearchChange(e.target.value),
								placeholder: "Search exact @username...",
								className: "w-full min-h-[40px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-3 text-xs text-[#101828]"
							}), memberResults.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-center text-[#6A7282] py-4",
								children: memberSearch.trim() ? "No user found with that exact @username." : "For privacy, contacts stay hidden until you search by exact @username."
							}) : memberResults.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: async () => {
									await onAddGroupMember(person);
									setMemberResults((prev) => prev.filter((u) => u.uid !== person.uid));
								},
								className: "w-full rounded-xl border border-gray-100 hover:bg-[#FFF5FA] p-2.5 flex items-center justify-between gap-2 text-left cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold text-[#101828]",
									children: person.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-[#E30076] text-white px-2.5 py-0.5 text-[10px] font-bold",
									children: "Add"
								})]
							}, person.uid))]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 overflow-y-auto space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] font-extrabold uppercase tracking-wider text-[#8C6A7B]",
								children: "Participants"
							}), group.memberUids.map((uid) => {
								const canTap = uid !== currentUid && Boolean(onViewMemberProfile);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: !canTap,
									onClick: () => {
										if (canTap && onViewMemberProfile) {
											setGroupInfoOpen(false);
											onViewMemberProfile(uid);
										}
									},
									className: `w-full rounded-xl border border-gray-100 px-3 py-2 flex items-center justify-between gap-2 text-left ${canTap ? "hover:border-pink-200 hover:bg-[#FFF8FB] cursor-pointer" : "cursor-default"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2.5 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
											name: group.memberNames[uid] || "Member",
											photoUrl: group.memberPhotos[uid] || "",
											size: "sm",
											ring: false
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-bold text-[#101828] truncate",
											children: uid === currentUid ? "You" : group.memberNames[uid] || "Member"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 shrink-0",
										children: [group.adminUids.includes(uid) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-[#FFEAF4] px-2 py-0.5 text-[10px] font-extrabold text-[#C4005C]",
											children: "Admin"
										}), canTap && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
											className: "h-3.5 w-3.5 text-[#C4005C]",
											"aria-hidden": "true"
										})]
									})]
								}, uid);
							})]
						}),
						onLeaveGroup && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: async () => {
								setGroupInfoOpen(false);
								await onLeaveGroup();
							},
							className: "w-full min-h-[42px] rounded-xl border border-[#FECDD3] bg-[#FFF1F5] text-xs font-extrabold text-[#BE123C] inline-flex items-center justify-center gap-1.5 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {
								className: "h-3.5 w-3.5",
								"aria-hidden": "true"
							}), "Leave Group"]
						})
					]
				})
			})
		]
	});
}
// src/notifications/notificationEngine.ts
function createInitialAlertSnapshotState() {
	return {
		initialized: false,
		seenCallIds: /* @__PURE__ */ new Set(),
		directUnreadByChat: {},
		directLastTextByChat: {},
		groupUnreadByGroup: {},
		groupLastTextByGroup: {},
		lastPartnerMessageId: null,
		seenInviteSenderUids: /* @__PURE__ */ new Set(),
		seenSeparationId: null,
		notifiedReminderIds: /* @__PURE__ */ new Set()
	};
}
function summarizeMessagePreview(text) {
	const clean = text.trim();
	if (!clean) return "Sent a new message";
	return clean.length > 90 ? `${clean.slice(0, 87)}...` : clean;
}
/**
* Pure state-diff engine converting Firestore realtime snapshots into discrete,
* deduplicated popup alerts without ever flooding historical items on initial sign-in.
*/
function diffIncomingAlerts(prev, input) {
	const nowMs = input.nowMs ?? Date.now();
	const alerts = [];
	const next = {
		initialized: true,
		seenCallIds: new Set(prev.seenCallIds),
		directUnreadByChat: { ...prev.directUnreadByChat },
		directLastTextByChat: { ...prev.directLastTextByChat },
		groupUnreadByGroup: { ...prev.groupUnreadByGroup },
		groupLastTextByGroup: { ...prev.groupLastTextByGroup },
		lastPartnerMessageId: prev.lastPartnerMessageId,
		seenInviteSenderUids: new Set(prev.seenInviteSenderUids),
		seenSeparationId: prev.seenSeparationId,
		notifiedReminderIds: new Set(prev.notifiedReminderIds)
	};
	for (const call of input.calls) if (call.status === "ringing" && call.callerUid !== input.currentUid && (call.calleeUid === input.currentUid || call.participants.includes(input.currentUid)) && (call.createdAtMs === null || nowMs - call.createdAtMs < 12e4) && !next.seenCallIds.has(call.id)) {
		next.seenCallIds.add(call.id);
		if (input.privacySettings.callAlerts) {
			const callerTitle = call.isGroupCall ? call.groupName || call.callerName || "Group Call" : call.callerName || "Incoming Call";
			alerts.push({
				id: `call-${call.id}`,
				tag: `jaanify-call-${call.id}`,
				kind: "incoming_call",
				title: callerTitle,
				body: `Incoming ${call.isGroupCall ? "group " : ""}${call.callType} call`,
				requireInteraction: true,
				vibrate: [
					300,
					160,
					300,
					160,
					420
				],
				target: {
					kind: "incoming_call",
					callId: call.id
				},
				createdAtMs: nowMs
			});
		}
	}
	for (const chat of input.directChats) {
		const unread = chat.unreadBy[input.currentUid] ?? 0;
		const prevUnread = prev.directUnreadByChat[chat.id] ?? 0;
		const prevText = prev.directLastTextByChat[chat.id] ?? "";
		const isMuted = (chat.mutedBy ?? []).includes(input.currentUid);
		const isViewing = input.activeOverlayView === "direct_chat" && input.activeDirectChatId === chat.id;
		if (prev.initialized && input.privacySettings.chatAlerts && !isMuted && !isViewing && unread > 0 && (unread > prevUnread || chat.lastMessageText && chat.lastMessageText !== prevText) && chat.lastMessageAuthor !== input.currentUid) {
			const otherUid = chat.participants.find((id) => id !== input.currentUid) ?? "";
			const senderName = otherUid && chat.participantNames[otherUid] || "New message";
			alerts.push({
				id: `dm-${chat.id}-${unread}-${nowMs}`,
				tag: `jaanify-dm-${chat.id}`,
				kind: "direct_message",
				title: senderName,
				body: summarizeMessagePreview(chat.lastMessageText),
				vibrate: [
					140,
					80,
					140
				],
				target: {
					kind: "direct_chat",
					chatId: chat.id
				},
				createdAtMs: nowMs
			});
		}
		next.directUnreadByChat[chat.id] = unread;
		next.directLastTextByChat[chat.id] = chat.lastMessageText;
	}
	for (const group of input.groupChats) {
		const unread = group.unreadBy[input.currentUid] ?? 0;
		const prevUnread = prev.groupUnreadByGroup[group.id] ?? 0;
		const prevText = prev.groupLastTextByGroup[group.id] ?? "";
		const isMuted = (group.mutedBy ?? []).includes(input.currentUid);
		const isViewing = input.activeOverlayView === "group_chat" && input.activeGroupId === group.id;
		if (prev.initialized && input.privacySettings.chatAlerts && !isMuted && !isViewing && unread > 0 && (unread > prevUnread || group.lastMessageText && group.lastMessageText !== prevText) && group.lastMessageAuthor !== input.currentUid) {
			const senderLabel = group.lastMessageAuthorName ? `${group.lastMessageAuthorName} in ${group.name}` : group.name;
			alerts.push({
				id: `grp-${group.id}-${unread}-${nowMs}`,
				tag: `jaanify-grp-${group.id}`,
				kind: "group_message",
				title: senderLabel,
				body: summarizeMessagePreview(group.lastMessageText),
				vibrate: [
					140,
					80,
					140
				],
				target: {
					kind: "group_chat",
					groupId: group.id
				},
				createdAtMs: nowMs
			});
		}
		next.groupUnreadByGroup[group.id] = unread;
		next.groupLastTextByGroup[group.id] = group.lastMessageText;
	}
	if (input.partnerMessages && input.partnerMessages.length > 0) {
		const newest = input.partnerMessages[input.partnerMessages.length - 1];
		const isViewingPartner = input.activeOverlayView === "partner_chat";
		if (prev.initialized && prev.lastPartnerMessageId !== null && newest.id !== prev.lastPartnerMessageId && newest.author !== input.currentUid && !newest.deletedForEveryone && input.privacySettings.chatAlerts && !isViewingPartner) {
			const bodyText = newest.text ? summarizeMessagePreview(newest.text) : newest.audioUrl ? "Sent a voice note" : "Sent a photo";
			alerts.push({
				id: `partner-msg-${newest.id}`,
				tag: "jaanify-partner-chat",
				kind: "partner_message",
				title: input.partnerDisplayName || "Partner",
				body: bodyText,
				vibrate: [
					160,
					80,
					160
				],
				target: { kind: "partner_chat" },
				createdAtMs: nowMs
			});
		}
		next.lastPartnerMessageId = newest.id;
	} else if (input.partnerMessages && input.partnerMessages.length === 0 && prev.lastPartnerMessageId === null) next.lastPartnerMessageId = "__empty__";
	for (const invite of input.incomingInvites) if (!next.seenInviteSenderUids.has(invite.senderUid)) {
		next.seenInviteSenderUids.add(invite.senderUid);
		if (prev.initialized && input.privacySettings.partnerAlerts) alerts.push({
			id: `invite-${invite.senderUid}`,
			tag: `jaanify-invite-${invite.senderUid}`,
			kind: "partner_invite",
			title: "New Partner Invitation",
			body: "Someone invited you to connect in Jaanify Couple Space.",
			vibrate: [
				180,
				90,
				180
			],
			target: { kind: "notifications" },
			createdAtMs: nowMs
		});
	}
	if (input.separationRequest && input.separationRequest.status === "pending" && input.separationRequest.requestedBy !== input.currentUid) {
		const sepKey = `${input.separationRequest.coupleId}:${input.separationRequest.createdAtMs ?? 0}`;
		if (next.seenSeparationId !== sepKey) {
			next.seenSeparationId = sepKey;
			if (prev.initialized && input.privacySettings.partnerAlerts) alerts.push({
				id: `sep-${sepKey}`,
				tag: "jaanify-separation",
				kind: "separation_request",
				title: "Partner Separation Request",
				body: "Your partner requested mutual separation review.",
				requireInteraction: true,
				vibrate: [
					220,
					100,
					220
				],
				target: { kind: "separation" },
				createdAtMs: nowMs
			});
		}
	}
	for (const rem of input.reminders) {
		const triggerMs = rem.snoozeUntilMs ?? rem.whenMs;
		if (!rem.completed && rem.notify && triggerMs <= nowMs && nowMs - triggerMs < 36e5 && !next.notifiedReminderIds.has(rem.id)) {
			next.notifiedReminderIds.add(rem.id);
			if (prev.initialized) alerts.push({
				id: `rem-${rem.id}`,
				tag: `jaanify-rem-${rem.id}`,
				kind: "reminder",
				title: "Reminder Due",
				body: summarizeMessagePreview(rem.title),
				vibrate: [
					180,
					90,
					180
				],
				target: { kind: "reminders" },
				createdAtMs: nowMs
			});
		}
	}
	return {
		next,
		alerts
	};
}
// src/notifications/soundAlerts.ts
var sharedAudioCtx = null;
var audioUnlockInstalled = false;
function getOrCreateAudioContext() {
	if (typeof window === "undefined") return null;
	const AudioCtx = window.AudioContext || window.webkitAudioContext;
	if (!AudioCtx) return null;
	if (!sharedAudioCtx || sharedAudioCtx.state === "closed") try {
		sharedAudioCtx = new AudioCtx();
	} catch {
		return null;
	}
	return sharedAudioCtx;
}
/**
* Unlocks Web Audio on the user's first tap/click/keypress so incoming call ringtones
* and message chimes play reliably later without hitting browser autoplay blocks.
*/
function installAudioUnlockListener() {
	if (typeof window === "undefined" || audioUnlockInstalled) return () => {};
	audioUnlockInstalled = true;
	const unlock = () => {
		const ctx = getOrCreateAudioContext();
		if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
	};
	window.addEventListener("pointerdown", unlock, { passive: true });
	window.addEventListener("keydown", unlock, { passive: true });
	window.addEventListener("touchstart", unlock, { passive: true });
	return () => {
		window.removeEventListener("pointerdown", unlock);
		window.removeEventListener("keydown", unlock);
		window.removeEventListener("touchstart", unlock);
		audioUnlockInstalled = false;
	};
}
function playMessageChime(kind = "message") {
	const ctx = getOrCreateAudioContext();
	if (!ctx) return;
	if (ctx.state === "suspended") ctx.resume().catch(() => {});
	try {
		const now = ctx.currentTime;
		(kind === "alert" ? [587.33, 783.99] : [659.25, 880]).forEach((freq, idx) => {
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();
			const start = now + idx * .11;
			osc.type = "sine";
			osc.frequency.setValueAtTime(freq, start);
			gain.gain.setValueAtTime(1e-4, start);
			gain.gain.exponentialRampToValueAtTime(.045, start + .025);
			gain.gain.exponentialRampToValueAtTime(1e-4, start + .24);
			osc.connect(gain);
			gain.connect(ctx.destination);
			osc.start(start);
			osc.stop(start + .26);
		});
	} catch {}
}
function playCallRingPulse(isIncoming) {
	const ctx = getOrCreateAudioContext();
	if (!ctx) return;
	if (ctx.state === "suspended") ctx.resume().catch(() => {});
	try {
		const now = ctx.currentTime;
		if (isIncoming) [{
			freq: 523.25,
			offset: 0,
			dur: .28
		}, {
			freq: 659.25,
			offset: .3,
			dur: .38
		}].forEach(({ freq, offset, dur }) => {
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();
			osc.type = "sine";
			osc.frequency.setValueAtTime(freq, now + offset);
			gain.gain.setValueAtTime(1e-4, now + offset);
			gain.gain.exponentialRampToValueAtTime(.06, now + offset + .03);
			gain.gain.exponentialRampToValueAtTime(1e-4, now + offset + dur);
			osc.connect(gain);
			gain.connect(ctx.destination);
			osc.start(now + offset);
			osc.stop(now + offset + dur + .02);
		});
		else {
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();
			osc.type = "sine";
			osc.frequency.setValueAtTime(440, now);
			gain.gain.setValueAtTime(1e-4, now);
			gain.gain.exponentialRampToValueAtTime(.03, now + .04);
			gain.gain.exponentialRampToValueAtTime(1e-4, now + .45);
			osc.connect(gain);
			gain.connect(ctx.destination);
			osc.start(now);
			osc.stop(now + .48);
		}
	} catch {}
}
function triggerDeviceVibration(pattern) {
	if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
	try {
		navigator.vibrate(pattern);
	} catch {}
}
function stopDeviceVibration() {
	if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
	try {
		navigator.vibrate(0);
	} catch {}
}
function getBrowserNotificationPermission() {
	if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
	return window.Notification.permission;
}
async function requestBrowserNotificationPermission() {
	if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
	const ctx = getOrCreateAudioContext();
	if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
	try {
		return await window.Notification.requestPermission();
	} catch {
		return window.Notification.permission;
	}
}
/**
* Displays a real OS / browser / Android TWA system notification using the active
* Service Worker (required on Android Chrome & Play Store TWA) with Window.Notification fallback.
*/
async function showSystemNotification(alert, onFallbackClick) {
	if (typeof window === "undefined" || !("Notification" in window)) return false;
	if (window.Notification.permission !== "granted") return false;
	const options = {
		body: alert.body,
		icon: "/pwa-192x192.png",
		badge: "/pwa-192x192.png",
		tag: alert.tag,
		renotify: true,
		requireInteraction: Boolean(alert.requireInteraction),
		vibrate: alert.vibrate,
		data: { target: alert.target }
	};
	if (alert.kind === "incoming_call") options.actions = [{
		action: "answer",
		title: "Answer"
	}, {
		action: "decline",
		title: "Open"
	}];
	try {
		if ("serviceWorker" in navigator) {
			const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((resolve) => window.setTimeout(() => resolve(null), 600))]);
			if (reg && typeof reg.showNotification === "function") {
				await reg.showNotification(alert.title, options);
				return true;
			}
		}
	} catch {}
	try {
		const note = new window.Notification(alert.title, {
			body: alert.body,
			icon: "/pwa-192x192.png",
			tag: alert.tag,
			requireInteraction: Boolean(alert.requireInteraction)
		});
		note.onclick = () => {
			window.focus();
			note.close();
			onFallbackClick?.();
		};
		return true;
	} catch {
		return false;
	}
}
// src/play/playCompliance.ts
function resolvePublicComplianceRoute(pathname) {
	const clean = pathname.trim().toLowerCase().replace(/\/+$/, "") || "/";
	if (clean === "/privacy-policy" || clean === "/privacy") return "privacy_policy";
	if (clean === "/terms-of-service" || clean === "/terms" || clean === "/tos") return "terms_of_service";
	if (clean === "/payment-policy" || clean === "/billing-policy") return "payment_policy";
	if (clean === "/delete-account" || clean === "/account-deletion") return "delete_account";
	return null;
}
// src/couple/firebase.ts
var OperationType = /* @__PURE__ */ function(OperationType) {
	OperationType["CREATE"] = "create";
	OperationType["UPDATE"] = "update";
	OperationType["DELETE"] = "delete";
	OperationType["LIST"] = "list";
	OperationType["GET"] = "get";
	OperationType["WRITE"] = "write";
	return OperationType;
}({});
var JAANIFY_DEFAULTS = {
	apiKey: "AIzaSyA5e5h4P3QXcgbmgx5-7rEHTysER6MZ6lY",
	authDomain: "jaanify-prod.firebaseapp.com",
	projectId: "jaanify-prod",
	storageBucket: "jaanify-prod.firebasestorage.app",
	messagingSenderId: "1026197813342",
	appId: "1:1026197813342:web:e08e66a73f6fc567a7dccf",
	measurementId: "G-44675KCE05"
};
var cachedClient = null;
function createFastFirestore(app, usePersistence) {
	if (usePersistence && typeof window !== "undefined") try {
		return initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
	} catch {}
	return getFirestore(app);
}
function getJaanifyFirebase() {
	if (cachedClient) return cachedClient;
	const env = {
		"BASE_URL": "/",
		"DEV": false,
		"MODE": "production",
		"PROD": true,
		"SSR": false
	};
	const emulatorHost = env.VITE_FIREBASE_EMULATOR_HOST?.trim() || "";
	const projectId = env.VITE_FIREBASE_PROJECT_ID?.trim() || (emulatorHost ? "demo-jaanify-couple" : JAANIFY_DEFAULTS.projectId);
	if (emulatorHost && !projectId.startsWith("demo-")) throw new Error("A demo-* project ID is required when connecting to the Firebase Emulator.");
	const appName = "jaanify-web";
	const existing = getApps().find((item) => item.name === appName);
	const app = existing ?? initializeApp({
		apiKey: env.VITE_FIREBASE_API_KEY?.trim() || (emulatorHost ? "demo-key" : JAANIFY_DEFAULTS.apiKey),
		authDomain: env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || JAANIFY_DEFAULTS.authDomain,
		projectId,
		storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || (emulatorHost ? `${projectId}.appspot.com` : JAANIFY_DEFAULTS.storageBucket),
		messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || JAANIFY_DEFAULTS.messagingSenderId,
		appId: env.VITE_FIREBASE_APP_ID?.trim() || JAANIFY_DEFAULTS.appId,
		measurementId: env.VITE_FIREBASE_MEASUREMENT_ID?.trim() || JAANIFY_DEFAULTS.measurementId
	}, appName);
	const auth = getAuth(app);
	const db = createFastFirestore(app, !emulatorHost);
	if (emulatorHost && !existing) {
		connectAuthEmulator(auth, `http://${emulatorHost}:9099`, { disableWarnings: true });
		connectFirestoreEmulator(db, emulatorHost, 8080);
	}
	cachedClient = {
		app,
		auth,
		db,
		projectId,
		isEmulator: Boolean(emulatorHost)
	};
	return cachedClient;
}
function formatFirestoreErrorMessage(error, operationType, path) {
	const rawMessage = error instanceof Error ? error.message : String(error ?? "");
	if ((typeof error === "object" && error !== null && "code" in error ? String(error.code ?? "") : "") === "permission-denied" || /missing or insufficient permissions|permission[-_\s]?denied/i.test(rawMessage)) {
		const collectionName = (path ?? "").split("/").filter(Boolean)[0] || "Firestore";
		if (collectionName === "calls") return "Calling is blocked by your Firebase Firestore rules for 'calls'. Open Firebase Console (jaanify-prod) → Firestore Database → Rules and publish the updated firestore.rules.";
		return `Firestore permission denied for '${collectionName}' (${operationType}). Publish the latest firestore.rules in your Firebase Console (jaanify-prod) → Firestore Database → Rules.`;
	}
	return rawMessage || "Could not complete the request. Please check your connection and try again.";
}
function handleFirestoreError(auth, error, operationType, path) {
	const user = auth?.currentUser;
	const friendlyMessage = formatFirestoreErrorMessage(error, operationType, path);
	const errInfo = {
		error: error instanceof Error ? error.message : String(error),
		operationType,
		path,
		authInfo: {
			userId: user?.uid ?? null,
			email: user?.email ?? null,
			emailVerified: user?.emailVerified ?? null,
			isAnonymous: user?.isAnonymous ?? null,
			tenantId: user?.tenantId ?? null,
			providerInfo: user?.providerData?.map((provider) => ({
				providerId: provider.providerId,
				email: provider.email
			})) ?? []
		}
	};
	console.warn("Firestore operation blocked:", errInfo.operationType, errInfo.path, errInfo.error);
	throw new Error(friendlyMessage);
}
// src/couple/backend.ts
function toMillis(value) {
	if (typeof value === "number" && Number.isFinite(value)) return value;
	if (value && typeof value.toMillis === "function") return value.toMillis();
	return null;
}
function mapEntry(id, data) {
	return {
		id,
		title: String(data.title ?? ""),
		description: String(data.description ?? ""),
		author: String(data.author ?? ""),
		createdAtMs: toMillis(data.createdAt),
		updatedAtMs: toMillis(data.updatedAt),
		category: data.category !== void 0 ? String(data.category) : void 0,
		date: data.date !== void 0 ? String(data.date) : void 0,
		annual: typeof data.annual === "boolean" ? data.annual : void 0,
		reminder: data.reminder !== void 0 ? String(data.reminder) : void 0,
		location: data.location !== void 0 ? String(data.location) : void 0,
		price: data.price !== void 0 ? String(data.price) : void 0,
		priority: data.priority !== void 0 ? String(data.priority) : void 0,
		completed: typeof data.completed === "boolean" ? data.completed : void 0,
		image: data.image !== void 0 ? String(data.image) : void 0,
		startDate: data.startDate !== void 0 ? String(data.startDate) : void 0,
		progress: typeof data.progress === "number" ? data.progress : void 0,
		status: data.status,
		milestones: data.milestones !== void 0 ? String(data.milestones) : void 0,
		completedDate: data.completedDate !== void 0 ? String(data.completedDate) : void 0,
		background: data.background,
		replyTo: data.replyTo !== void 0 ? String(data.replyTo) : void 0
	};
}
function normalizeSendOptions$1(options) {
	if (!options) return {};
	if (typeof options === "string") return { imageUrl: options };
	return options;
}
function mapChatMessage(id, d, fallbackAuthor = "") {
	return {
		id,
		text: String(d.text ?? ""),
		imageUrl: typeof d.imageUrl === "string" && d.imageUrl ? d.imageUrl : void 0,
		audioUrl: typeof d.audioUrl === "string" && d.audioUrl ? d.audioUrl : void 0,
		audioDurationSec: typeof d.audioDurationSec === "number" ? d.audioDurationSec : void 0,
		author: String(d.author ?? fallbackAuthor),
		authorName: typeof d.authorName === "string" && d.authorName ? d.authorName : void 0,
		createdAtMs: toMillis(d.createdAt),
		editedAtMs: toMillis(d.editedAt),
		readBy: Array.isArray(d.readBy) ? d.readBy.map(String) : [],
		replyToId: typeof d.replyToId === "string" && d.replyToId ? d.replyToId : void 0,
		replyToText: typeof d.replyToText === "string" && d.replyToText ? d.replyToText : void 0,
		replyToAuthor: typeof d.replyToAuthor === "string" && d.replyToAuthor ? d.replyToAuthor : void 0,
		reactions: d.reactions && typeof d.reactions === "object" ? d.reactions : void 0,
		starredBy: Array.isArray(d.starredBy) ? d.starredBy.map(String) : [],
		hiddenBy: Array.isArray(d.hiddenBy) ? d.hiddenBy.map(String) : [],
		deletedFor: Array.isArray(d.deletedFor) ? d.deletedFor.map(String) : [],
		deletedForEveryone: Boolean(d.deletedForEveryone),
		forwarded: Boolean(d.forwarded)
	};
}
function mapProfile(data) {
	return {
		name: String(data.name ?? ""),
		username: String(data.username ?? ""),
		nickname: String(data.nickname ?? ""),
		birthday: String(data.birthday ?? ""),
		bio: String(data.bio ?? ""),
		occupation: String(data.occupation ?? ""),
		hobbies: String(data.hobbies ?? ""),
		interests: String(data.interests ?? ""),
		food: String(data.food ?? ""),
		color: String(data.color ?? ""),
		music: String(data.music ?? ""),
		places: String(data.places ?? ""),
		phone: String(data.phone ?? ""),
		email: String(data.email ?? ""),
		city: String(data.city ?? ""),
		website: String(data.website ?? ""),
		relationshipStatus: String(data.relationshipStatus ?? ""),
		photo: String(data.photo ?? ""),
		coverPhoto: String(data.coverPhoto ?? ""),
		preferences: String(data.preferences ?? ""),
		shared: Boolean(data.shared),
		updatedAtMs: toMillis(data.updatedAt)
	};
}
function mapDirectoryUser(id, data) {
	return {
		uid: id,
		name: String(data.name ?? "Jaanify User"),
		username: String(data.username ?? ""),
		phone: typeof data.phone === "string" && data.phone ? data.phone : void 0,
		email: typeof data.email === "string" && data.email ? data.email : void 0,
		photo: String(data.photo ?? ""),
		bio: String(data.bio ?? ""),
		verified: Boolean(data.verified),
		emailVerified: typeof data.emailVerified === "boolean" ? data.emailVerified : void 0,
		phoneVerified: typeof data.phoneVerified === "boolean" ? data.phoneVerified : void 0,
		online: Boolean(data.online),
		lastSeenMs: toMillis(data.lastSeen),
		hasPartner: typeof data.hasPartner === "boolean" ? data.hasPartner : void 0,
		partnerUid: typeof data.partnerUid === "string" && data.partnerUid ? data.partnerUid : void 0,
		partnerName: typeof data.partnerName === "string" && data.partnerName ? data.partnerName : void 0,
		partnerPhoto: typeof data.partnerPhoto === "string" && data.partnerPhoto ? data.partnerPhoto : void 0,
		showPartnerOnProfile: typeof data.showPartnerOnProfile === "boolean" ? data.showPartnerOnProfile : true,
		coupleStartDate: typeof data.coupleStartDate === "string" && data.coupleStartDate ? data.coupleStartDate : void 0
	};
}
function mapDirectChat(id, d) {
	const parts = Array.isArray(d.participants) ? d.participants.map(String) : ["", ""];
	return {
		id,
		participants: [parts[0] ?? "", parts[1] ?? ""],
		participantNames: d.participantNames && typeof d.participantNames === "object" ? d.participantNames : {},
		participantPhotos: d.participantPhotos && typeof d.participantPhotos === "object" ? d.participantPhotos : {},
		lastMessageText: String(d.lastMessageText ?? ""),
		lastMessageAtMs: toMillis(d.lastMessageAt),
		lastMessageAuthor: String(d.lastMessageAuthor ?? ""),
		archivedBy: Array.isArray(d.archivedBy) ? d.archivedBy.map(String) : [],
		lockedBy: Array.isArray(d.lockedBy) ? d.lockedBy.map(String) : [],
		hiddenBy: Array.isArray(d.hiddenBy) ? d.hiddenBy.map(String) : [],
		mutedBy: Array.isArray(d.mutedBy) ? d.mutedBy.map(String) : [],
		pinnedBy: Array.isArray(d.pinnedBy) ? d.pinnedBy.map(String) : [],
		unreadBy: d.unreadBy && typeof d.unreadBy === "object" ? d.unreadBy : {}
	};
}
function mapGroupChat(id, d) {
	return {
		id,
		name: String(d.name ?? "Group"),
		description: String(d.description ?? ""),
		photo: String(d.photo ?? ""),
		createdBy: String(d.createdBy ?? ""),
		adminUids: Array.isArray(d.adminUids) ? d.adminUids.map(String) : [],
		memberUids: Array.isArray(d.memberUids) ? d.memberUids.map(String) : [],
		memberNames: d.memberNames && typeof d.memberNames === "object" ? d.memberNames : {},
		memberPhotos: d.memberPhotos && typeof d.memberPhotos === "object" ? d.memberPhotos : {},
		lastMessageText: String(d.lastMessageText ?? ""),
		lastMessageAtMs: toMillis(d.lastMessageAt),
		lastMessageAuthor: String(d.lastMessageAuthor ?? ""),
		lastMessageAuthorName: String(d.lastMessageAuthorName ?? ""),
		archivedBy: Array.isArray(d.archivedBy) ? d.archivedBy.map(String) : [],
		lockedBy: Array.isArray(d.lockedBy) ? d.lockedBy.map(String) : [],
		hiddenBy: Array.isArray(d.hiddenBy) ? d.hiddenBy.map(String) : [],
		mutedBy: Array.isArray(d.mutedBy) ? d.mutedBy.map(String) : [],
		pinnedBy: Array.isArray(d.pinnedBy) ? d.pinnedBy.map(String) : [],
		unreadBy: d.unreadBy && typeof d.unreadBy === "object" ? d.unreadBy : {},
		createdAtMs: toMillis(d.createdAt)
	};
}
function mapCallRecord(id, d) {
	return {
		id,
		participants: Array.isArray(d.participants) ? d.participants.map(String) : ["", ""],
		callerUid: String(d.callerUid ?? ""),
		callerName: String(d.callerName ?? "Caller"),
		callerPhoto: String(d.callerPhoto ?? ""),
		calleeUid: String(d.calleeUid ?? ""),
		calleeName: String(d.calleeName ?? "Recipient"),
		calleePhoto: String(d.calleePhoto ?? ""),
		callType: d.callType === "video" ? "video" : "audio",
		status: d.status ?? "ended",
		isGroupCall: Boolean(d.isGroupCall),
		groupId: typeof d.groupId === "string" && d.groupId ? d.groupId : void 0,
		groupName: typeof d.groupName === "string" && d.groupName ? d.groupName : void 0,
		offer: typeof d.offer === "string" ? d.offer : void 0,
		answer: typeof d.answer === "string" ? d.answer : void 0,
		createdAtMs: toMillis(d.createdAt),
		startedAtMs: toMillis(d.startedAt),
		endedAtMs: toMillis(d.endedAt),
		durationSec: typeof d.durationSec === "number" ? d.durationSec : void 0
	};
}
function resolveMessageCollectionPath(scope, threadId) {
	if (scope === "partner") return `couples/${threadId}/messages`;
	if (scope === "direct") return `directChats/${threadId}/messages`;
	if (scope === "group") return `groupChats/${threadId}/messages`;
	return `couplePersonal/${threadId}/selfMessages`;
}
function formatAuthError(error, fallback) {
	const code = error?.code;
	const host = typeof window !== "undefined" ? window.location.hostname : "";
	switch (code) {
		case "auth/email-already-in-use": return /* @__PURE__ */ new Error("This email already has an account. Log in instead.");
		case "auth/invalid-credential":
		case "auth/wrong-password":
		case "auth/user-not-found": return /* @__PURE__ */ new Error("Incorrect email or password. Please check your details and try again.");
		case "auth/weak-password": return /* @__PURE__ */ new Error("Use a password with at least 6 characters.");
		case "auth/invalid-email": return /* @__PURE__ */ new Error("Enter a valid email address.");
		case "auth/too-many-requests": return /* @__PURE__ */ new Error("Too many attempts. Please wait a moment and try again.");
		case "auth/requires-recent-login": return /* @__PURE__ */ new Error("Please re-enter your current password to confirm account deletion.");
		case "auth/invalid-phone-number": return /* @__PURE__ */ new Error("Enter a valid phone number including your country code.");
		case "auth/invalid-verification-code": return /* @__PURE__ */ new Error("Incorrect 6-digit verification code. Check the SMS and try again.");
		case "auth/code-expired": return /* @__PURE__ */ new Error("This verification code expired. Request a new SMS code.");
		case "auth/captcha-check-failed": return /* @__PURE__ */ new Error(host ? `reCAPTCHA check failed on ${host}. Add "${host}" under Firebase Authentication → Settings → Authorized domains, then refresh.` : "reCAPTCHA security check failed. Add this domain to Authorized domains in Firebase Console and refresh.");
		case "auth/invalid-app-credential":
		case "auth/app-not-authorized":
		case "auth/unauthorized-domain": return /* @__PURE__ */ new Error(host ? `This domain (${host}) is not authorized for Firebase Authentication. Add "${host}" in Firebase Authentication → Settings → Authorized domains, then refresh.` : "Add this app domain to Authorized domains in your Firebase Authentication console.");
		case "auth/missing-app-credential": return /* @__PURE__ */ new Error("reCAPTCHA verification did not finish. Refresh the page and try again.");
		case "auth/billing-not-enabled": return /* @__PURE__ */ new Error("Real SMS requires Firebase Blaze billing. To test for free, add this phone number under Authentication → Sign-in method → Phone → Phone numbers for testing.");
		case "auth/quota-exceeded": return /* @__PURE__ */ new Error("Firebase SMS quota exceeded. Use a Test Phone Number in Firebase Console or try again later.");
		case "auth/credential-already-in-use": return /* @__PURE__ */ new Error("This email or Google account is already linked to another Jaanify profile. Sign in with Google directly instead.");
		case "auth/provider-already-linked": return /* @__PURE__ */ new Error("This sign-in method is already linked to your account.");
		case "auth/operation-not-allowed": return /* @__PURE__ */ new Error("This sign-in method is disabled in Firebase Console. Enable Google and/or Phone under Authentication → Sign-in method.");
		case "auth/popup-closed-by-user": return /* @__PURE__ */ new Error("Google sign-in popup was closed before completing.");
		case "auth/cancelled-popup-request": return /* @__PURE__ */ new Error("Previous Google sign-in attempt was cancelled. Please try again.");
		case "auth/popup-blocked": return /* @__PURE__ */ new Error("Pop-up was blocked by your browser. Allow pop-ups for Jaanify and try again.");
		case "auth/account-exists-with-different-credential": return /* @__PURE__ */ new Error("An account already exists with this email using a different sign-in method. Sign in with that method first.");
		case "auth/network-request-failed": return /* @__PURE__ */ new Error("Network error reaching Firebase. Check your connection and try again.");
		case "auth/internal-error": return /* @__PURE__ */ new Error(host ? `Firebase Auth returned an internal error. Verify "${host}" is in Authorized domains and Phone sign-in is enabled (or use a Test Phone Number).` : "Firebase Auth returned an internal error. Verify Authorized domains and Phone sign-in settings.");
		default:
			console.error("Unhandled Firebase Auth error:", error);
			return new Error(code ? `${fallback} (${code})` : fallback);
	}
}
function createFirebaseBackend() {
	const { auth, db, projectId } = getJaanifyFirebase();
	let recaptchaVerifier = null;
	const pendingConfirmations = /* @__PURE__ */ new Map();
	let phoneOnboardingPending = false;
	const authOverrides = /* @__PURE__ */ new Set();
	return {
		mode: "firebase",
		projectId,
		subscribeAuth(callback) {
			const emitCurrent = () => {
				const user = auth.currentUser;
				if (!user) {
					callback(null);
					return;
				}
				callback({
					uid: user.uid,
					email: user.email ?? "",
					phoneNumber: user.phoneNumber ?? null,
					displayName: user.displayName || user.phoneNumber || user.email?.split("@")[0] || "Jaanify member",
					emailVerified: user.emailVerified,
					providers: user.providerData.map((p) => p.providerId),
					needsProfileSetup: phoneOnboardingPending
				});
			};
			authOverrides.add(emitCurrent);
			const unsub = onAuthStateChanged(auth, () => emitCurrent());
			return () => {
				authOverrides.delete(emitCurrent);
				unsub();
			};
		},
		async signIn(email, password) {
			try {
				phoneOnboardingPending = false;
				await signInWithEmailAndPassword(auth, email.trim(), password);
			} catch (error) {
				throw formatAuthError(error, "Could not sign in right now. Please try again.");
			}
		},
		async signInWithGoogle() {
			try {
				phoneOnboardingPending = false;
				const provider = new GoogleAuthProvider();
				provider.setCustomParameters({ prompt: "select_account" });
				const signedIn = (await signInWithPopup(auth, provider)).user;
				const cleanName = (signedIn.displayName || signedIn.email?.split("@")[0] || "Jaanify member").trim().slice(0, 100);
				const defaultHandle = normalizeUsername(cleanName) || `user_${signedIn.uid.slice(0, 6)}`;
				const photoUrl = signedIn.photoURL || "";
				const profileRef = Ye(db, "coupleProfiles", signedIn.uid);
				if (!(await getDoc(profileRef).catch(() => null))?.exists()) await setDoc(profileRef, {
					...PROFILE_DEFAULTS,
					name: cleanName,
					email: signedIn.email ?? "",
					photo: photoUrl,
					username: defaultHandle,
					shared: false,
					updatedAt: serverTimestamp()
				}).catch(() => {});
				const dirRef = Ye(db, "userDirectory", signedIn.uid);
				if (!(await getDoc(dirRef).catch(() => null))?.exists()) await setDoc(dirRef, {
					uid: signedIn.uid,
					name: cleanName,
					username: defaultHandle,
					photo: photoUrl,
					bio: "",
					verified: false,
					emailVerified: signedIn.emailVerified,
					phoneVerified: Boolean(signedIn.phoneNumber),
					online: true,
					lastSeen: serverTimestamp()
				}, { merge: true }).catch(() => {});
				else await setDoc(dirRef, {
					emailVerified: signedIn.emailVerified,
					phoneVerified: Boolean(signedIn.phoneNumber),
					online: true,
					lastSeen: serverTimestamp()
				}, { merge: true }).catch(() => {});
				authOverrides.forEach((fn) => fn());
			} catch (error) {
				throw formatAuthError(error, "Could not sign in with Google right now. Please try again.");
			}
		},
		async signUp(fullName, email, password) {
			const cleanName = fullName.trim().slice(0, 100);
			if (!cleanName) throw new Error("Enter your full name.");
			try {
				phoneOnboardingPending = false;
				const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
				await updateProfile(credential.user, { displayName: cleanName }).catch(() => {});
				await sendEmailVerification(credential.user).catch(() => {});
				const defaultHandle = normalizeUsername(cleanName) || `user_${credential.user.uid.slice(0, 6)}`;
				await setDoc(Ye(db, "coupleProfiles", credential.user.uid), {
					...PROFILE_DEFAULTS,
					name: cleanName,
					email: email.trim(),
					username: defaultHandle,
					shared: false,
					updatedAt: serverTimestamp()
				}).catch(() => {});
				await setDoc(Ye(db, "userDirectory", credential.user.uid), {
					uid: credential.user.uid,
					name: cleanName,
					username: defaultHandle,
					photo: "",
					bio: "",
					verified: false,
					emailVerified: false,
					phoneVerified: false,
					online: true,
					lastSeen: serverTimestamp()
				}, { merge: true }).catch(() => {});
			} catch (error) {
				throw formatAuthError(error, "Could not create your account. Please try again.");
			}
		},
		async requestPasswordReset(email) {
			const cleanEmail = email.trim();
			if (!cleanEmail) throw new Error("Enter your email address first.");
			try {
				await sendPasswordResetEmail(auth, cleanEmail);
			} catch (error) {
				if (error?.code === "auth/user-not-found") return;
				throw formatAuthError(error, "Could not send a password reset email.");
			}
		},
		async startPhoneSignIn(e164Phone, recaptchaContainerId) {
			const phoneError = validatePhoneNumber(e164Phone);
			if (phoneError) throw new Error(phoneError);
			try {
				const cfgResp = await fetch(resolveApiUrl("/api/auth/phone-otp/config"));
				if (cfgResp.ok) {
					if ((await cfgResp.json().catch(() => ({}))).customLoginConfigured) {
						const cleanPhone = e164Phone.trim();
						const sendResp = await fetch(resolveApiUrl("/api/auth/phone-login/send"), {
							method: "POST",
							headers: { "Content-Type": "application/json" },
							body: JSON.stringify({ phone: cleanPhone })
						});
						const sendData = await sendResp.json().catch(() => ({}));
						if (!sendResp.ok) throw new Error(sendData.error || "Could not send custom SMS verification code.");
						return `custom:${sendData.phone || cleanPhone}`;
					}
				}
			} catch (customErr) {
				if (customErr instanceof Error && !customErr.message.includes("Failed to fetch")) throw customErr;
			}
			const hostEl = typeof document !== "undefined" ? document.getElementById(recaptchaContainerId) : null;
			const resetRecaptcha = () => {
				if (recaptchaVerifier) {
					try {
						recaptchaVerifier.clear();
					} catch {}
					recaptchaVerifier = null;
				}
				if (hostEl) hostEl.innerHTML = "";
			};
			try {
				resetRecaptcha();
				let mountTarget = recaptchaContainerId;
				if (hostEl) {
					const freshSlot = document.createElement("div");
					hostEl.appendChild(freshSlot);
					mountTarget = freshSlot;
				}
				auth.useDeviceLanguage();
				recaptchaVerifier = new RecaptchaVerifier(auth, mountTarget, {
					size: "invisible",
					callback: () => {},
					"expired-callback": () => resetRecaptcha()
				});
				const confirmation = await signInWithPhoneNumber(auth, e164Phone.trim(), recaptchaVerifier);
				const id = confirmation.verificationId || `ver_${Date.now()}`;
				pendingConfirmations.set(id, confirmation);
				return id;
			} catch (error) {
				resetRecaptcha();
				throw formatAuthError(error, "Could not send SMS verification code. Check your Firebase Phone Auth configuration.");
			}
		},
		async verifyPhoneCode(verificationId, code) {
			const otpError = validateOtpCode(code);
			if (otpError) throw new Error(otpError);
			if (verificationId.startsWith("custom:")) {
				const phone = verificationId.slice(7).trim();
				try {
					phoneOnboardingPending = true;
					const resp = await fetch(resolveApiUrl("/api/auth/phone-login/verify"), {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({
							phone,
							code: code.trim()
						})
					});
					const data = await resp.json().catch(() => ({}));
					if (!resp.ok || !data.customToken) throw new Error(data.error || "Incorrect 6-digit SMS verification code.");
					const credential = await signInWithCustomToken(auth, data.customToken);
					await credential.user.reload().catch(() => {});
					const profileSnap = await getDoc(Ye(db, "coupleProfiles", credential.user.uid)).catch(() => null);
					if (Boolean(credential.user.displayName?.trim() || profileSnap?.exists() && profileSnap.data()?.name)) {
						phoneOnboardingPending = false;
						authOverrides.forEach((fn) => fn());
						return { isNewProfile: false };
					}
					authOverrides.forEach((fn) => fn());
					return { isNewProfile: true };
				} catch (error) {
					phoneOnboardingPending = false;
					throw formatAuthError(error, "Could not verify the code. Please check and try again.");
				}
			}
			const confirmation = pendingConfirmations.get(verificationId);
			if (!confirmation) throw new Error("Verification session expired. Request a fresh SMS code.");
			try {
				phoneOnboardingPending = true;
				const credential = await confirmation.confirm(code.trim());
				pendingConfirmations.delete(verificationId);
				const profileSnap = await getDoc(Ye(db, "coupleProfiles", credential.user.uid)).catch(() => null);
				if (Boolean(credential.user.displayName?.trim() || profileSnap?.exists() && profileSnap.data()?.name)) {
					phoneOnboardingPending = false;
					authOverrides.forEach((fn) => fn());
					return { isNewProfile: false };
				}
				authOverrides.forEach((fn) => fn());
				return { isNewProfile: true };
			} catch (error) {
				phoneOnboardingPending = false;
				throw formatAuthError(error, "Could not verify the code. Please check and try again.");
			}
		},
		async completePhoneOnboarding(displayName, optionalEmail, optionalPassword) {
			const user = auth.currentUser;
			if (!user) throw new Error("Sign in with your phone number first.");
			const cleanName = displayName.trim().slice(0, 100);
			if (!cleanName) throw new Error("Enter your display name to continue.");
			const cleanEmail = (optionalEmail ?? "").trim();
			const cleanPassword = optionalPassword ?? "";
			if (cleanEmail || cleanPassword) {
				if (!cleanEmail) throw new Error("Enter an email address or leave both optional fields empty.");
				if (cleanPassword.length < 6) throw new Error("Optional password must be at least 6 characters (or leave email & password blank).");
				try {
					await linkWithCredential(user, EmailAuthProvider.credential(cleanEmail, cleanPassword));
				} catch (error) {
					throw formatAuthError(error, "Could not link optional email & password.");
				}
			}
			try {
				const defaultHandle = normalizeUsername(cleanName) || `user_${user.uid.slice(0, 6)}`;
				await updateProfile(user, { displayName: cleanName }).catch(() => {});
				await setDoc(Ye(db, "coupleProfiles", user.uid), {
					...PROFILE_DEFAULTS,
					name: cleanName,
					phone: user.phoneNumber ?? "",
					...cleanEmail ? { email: cleanEmail } : {},
					username: defaultHandle,
					shared: false,
					updatedAt: serverTimestamp()
				}, { merge: true }).catch(() => {});
				await setDoc(Ye(db, "userDirectory", user.uid), {
					uid: user.uid,
					name: cleanName,
					username: defaultHandle,
					photo: "",
					bio: "",
					verified: false,
					emailVerified: user.emailVerified,
					phoneVerified: Boolean(user.phoneNumber),
					online: true,
					lastSeen: serverTimestamp()
				}, { merge: true }).catch(() => {});
				phoneOnboardingPending = false;
				authOverrides.forEach((fn) => fn());
			} catch (error) {
				throw formatAuthError(error, "Could not save your profile. Please try again.");
			}
		},
		async linkOptionalEmailPassword(email, password) {
			const user = auth.currentUser;
			if (!user) throw new Error("You must be signed in first.");
			const cleanEmail = email.trim();
			if (!cleanEmail) throw new Error("Enter a valid email address.");
			if (password.length < 6) throw new Error("Use a password with at least 6 characters.");
			try {
				await linkWithCredential(user, EmailAuthProvider.credential(cleanEmail, password));
				await sendEmailVerification(user).catch(() => {});
				authOverrides.forEach((fn) => fn());
			} catch (error) {
				throw formatAuthError(error, "Could not link email & password to your account.");
			}
		},
		async linkGoogleAccount() {
			const user = auth.currentUser;
			if (!user) throw new Error("You must be signed in first.");
			try {
				if (user.providerData.some((p) => p.providerId === "google.com")) {
					await user.reload().catch(() => {});
					await user.getIdToken(true).catch(() => {});
					const latest = auth.currentUser ?? user;
					await setDoc(Ye(db, "userDirectory", latest.uid), {
						emailVerified: latest.emailVerified,
						phoneVerified: Boolean(latest.phoneNumber),
						lastSeen: serverTimestamp()
					}, { merge: true }).catch(() => {});
					authOverrides.forEach((fn) => fn());
					return;
				}
				const provider = new GoogleAuthProvider();
				provider.setCustomParameters({ prompt: "select_account" });
				const credential = await linkWithPopup(user, provider);
				await credential.user.reload().catch(() => {});
				await credential.user.getIdToken(true).catch(() => {});
				const latest = auth.currentUser ?? credential.user;
				if (latest.email) await setDoc(Ye(db, "coupleProfiles", latest.uid), {
					email: latest.email,
					updatedAt: serverTimestamp()
				}, { merge: true }).catch(() => {});
				await setDoc(Ye(db, "userDirectory", latest.uid), {
					emailVerified: latest.emailVerified,
					phoneVerified: Boolean(latest.phoneNumber),
					lastSeen: serverTimestamp()
				}, { merge: true }).catch(() => {});
				authOverrides.forEach((fn) => fn());
			} catch (error) {
				throw formatAuthError(error, "Could not link your Google account right now.");
			}
		},
		async sendEmailVerificationLink() {
			const user = auth.currentUser;
			if (!user) throw new Error("You must be signed in first.");
			if (!user.email) throw new Error("Add an email address to your account before verifying.");
			await user.reload().catch(() => {});
			if (auth.currentUser?.emailVerified) {
				authOverrides.forEach((fn) => fn());
				return;
			}
			try {
				await sendEmailVerification(user);
			} catch (error) {
				throw formatAuthError(error, "Could not send verification email right now.");
			}
		},
		async getCustomVerificationConfig() {
			const fallback = {
				emailConfigured: false,
				emailProvider: null,
				phoneConfigured: false,
				phoneProvider: null,
				firebaseAdminConfigured: false
			};
			try {
				const [emailResp, phoneResp] = await Promise.all([fetch(resolveApiUrl("/api/auth/email-otp/config")), fetch(resolveApiUrl("/api/auth/phone-otp/config"))]);
				const emailData = emailResp.ok ? await emailResp.json().catch(() => ({})) : {};
				const phoneData = phoneResp.ok ? await phoneResp.json().catch(() => ({})) : {};
				return {
					emailConfigured: Boolean(emailData.configured),
					emailProvider: emailData.provider ?? null,
					phoneConfigured: Boolean(phoneData.configured),
					phoneProvider: phoneData.provider ?? null,
					firebaseAdminConfigured: Boolean(emailData.firebaseAdminConfigured || phoneData.firebaseAdminConfigured)
				};
			} catch {
				return fallback;
			}
		},
		async sendEmailVerificationOtp(email) {
			const user = auth.currentUser;
			if (!user) throw new Error("You must be signed in first.");
			const targetEmail = (user.email || email || "").trim();
			if (!targetEmail) throw new Error("Enter an email address to verify.");
			if (!user.email) {
				const emailErr = validateEmailAddress(targetEmail);
				if (emailErr) throw new Error(emailErr);
			} else {
				await user.reload().catch(() => {});
				if (auth.currentUser?.emailVerified) {
					authOverrides.forEach((fn) => fn());
					return {
						sent: false,
						alreadyVerified: true,
						email: user.email
					};
				}
			}
			const payload = user.email ? void 0 : JSON.stringify({ email: targetEmail });
			let token = await user.getIdToken();
			let resp = await fetch(resolveApiUrl("/api/auth/email-otp/send"), {
				method: "POST",
				headers: {
					Authorization: `Bearer ${token}`,
					"Content-Type": "application/json"
				},
				...payload ? { body: payload } : {}
			});
			if (resp.status === 401) {
				token = await user.getIdToken(true);
				resp = await fetch(resolveApiUrl("/api/auth/email-otp/send"), {
					method: "POST",
					headers: {
						Authorization: `Bearer ${token}`,
						"Content-Type": "application/json"
					},
					...payload ? { body: payload } : {}
				});
			}
			const data = await resp.json().catch(() => ({}));
			if (!resp.ok) throw new Error(data.error || "Could not send 6-digit email verification code.");
			if (data.alreadyVerified) authOverrides.forEach((fn) => fn());
			return {
				sent: Boolean(data.sent),
				alreadyVerified: Boolean(data.alreadyVerified),
				email: data.email || targetEmail,
				resendCooldownSec: data.resendCooldownSec ?? 60
			};
		},
		async confirmEmailVerificationOtp(code, email) {
			const otpError = validateOtpCode(code);
			if (otpError) throw new Error(otpError);
			const user = auth.currentUser;
			if (!user) throw new Error("You must be signed in first.");
			const targetEmail = (user.email || email || "").trim();
			if (!targetEmail) throw new Error("Enter an email address to verify.");
			if (!user.email) {
				const emailErr = validateEmailAddress(targetEmail);
				if (emailErr) throw new Error(emailErr);
			}
			const bodyPayload = JSON.stringify({
				code: code.trim(),
				...user.email ? {} : { email: targetEmail }
			});
			let token = await user.getIdToken();
			let resp = await fetch(resolveApiUrl("/api/auth/email-otp/verify"), {
				method: "POST",
				headers: {
					Authorization: `Bearer ${token}`,
					"Content-Type": "application/json"
				},
				body: bodyPayload
			});
			if (resp.status === 401) {
				token = await user.getIdToken(true);
				resp = await fetch(resolveApiUrl("/api/auth/email-otp/verify"), {
					method: "POST",
					headers: {
						Authorization: `Bearer ${token}`,
						"Content-Type": "application/json"
					},
					body: bodyPayload
				});
			}
			const data = await resp.json().catch(() => ({}));
			if (!resp.ok) throw new Error(data.error || "Incorrect 6-digit email verification code.");
			await user.reload().catch(() => {});
			await user.getIdToken(true).catch(() => {});
			await setDoc(Ye(db, "userDirectory", user.uid), {
				emailVerified: Boolean(auth.currentUser?.emailVerified || data.firebaseAuthSynced),
				phoneVerified: Boolean(auth.currentUser?.phoneNumber),
				lastSeen: serverTimestamp()
			}, { merge: true }).catch(() => {});
			authOverrides.forEach((fn) => fn());
			return {
				verified: Boolean(data.verified),
				email: data.email || targetEmail,
				firebaseAuthSynced: Boolean(data.firebaseAuthSynced)
			};
		},
		async sendCustomPhoneOtp(e164Phone) {
			const user = auth.currentUser;
			if (!user) throw new Error("You must be signed in first.");
			const cleanPhone = e164Phone.trim();
			const phoneErr = validatePhoneNumber(cleanPhone);
			if (phoneErr) throw new Error(phoneErr);
			let token = await user.getIdToken();
			let resp = await fetch(resolveApiUrl("/api/auth/phone-otp/send"), {
				method: "POST",
				headers: {
					Authorization: `Bearer ${token}`,
					"Content-Type": "application/json"
				},
				body: JSON.stringify({ phone: cleanPhone })
			});
			if (resp.status === 401) {
				token = await user.getIdToken(true);
				resp = await fetch(resolveApiUrl("/api/auth/phone-otp/send"), {
					method: "POST",
					headers: {
						Authorization: `Bearer ${token}`,
						"Content-Type": "application/json"
					},
					body: JSON.stringify({ phone: cleanPhone })
				});
			}
			const data = await resp.json().catch(() => ({}));
			if (!resp.ok) throw new Error(data.error || "Could not send 6-digit SMS verification code.");
			return {
				sent: Boolean(data.sent),
				phone: data.phone || cleanPhone,
				resendCooldownSec: data.resendCooldownSec ?? 60
			};
		},
		async confirmCustomPhoneOtp(e164Phone, code) {
			const user = auth.currentUser;
			if (!user) throw new Error("You must be signed in first.");
			const cleanPhone = e164Phone.trim();
			const phoneErr = validatePhoneNumber(cleanPhone);
			if (phoneErr) throw new Error(phoneErr);
			const otpError = validateOtpCode(code);
			if (otpError) throw new Error(otpError);
			let token = await user.getIdToken();
			let resp = await fetch(resolveApiUrl("/api/auth/phone-otp/verify"), {
				method: "POST",
				headers: {
					Authorization: `Bearer ${token}`,
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					phone: cleanPhone,
					code: code.trim()
				})
			});
			if (resp.status === 401) {
				token = await user.getIdToken(true);
				resp = await fetch(resolveApiUrl("/api/auth/phone-otp/verify"), {
					method: "POST",
					headers: {
						Authorization: `Bearer ${token}`,
						"Content-Type": "application/json"
					},
					body: JSON.stringify({
						phone: cleanPhone,
						code: code.trim()
					})
				});
			}
			const data = await resp.json().catch(() => ({}));
			if (!resp.ok) throw new Error(data.error || "Incorrect 6-digit SMS verification code.");
			await user.reload().catch(() => {});
			await user.getIdToken(true).catch(() => {});
			const confirmedPhone = data.phone || cleanPhone;
			await setDoc(Ye(db, "userDirectory", user.uid), {
				phone: confirmedPhone,
				phoneVerified: Boolean(auth.currentUser?.phoneNumber || data.firebaseAuthSynced),
				emailVerified: Boolean(auth.currentUser?.emailVerified),
				lastSeen: serverTimestamp()
			}, { merge: true }).catch(() => {});
			authOverrides.forEach((fn) => fn());
			return {
				verified: Boolean(data.verified),
				phone: confirmedPhone,
				firebaseAuthSynced: Boolean(data.firebaseAuthSynced)
			};
		},
		async refreshAuthUser() {
			const user = auth.currentUser;
			if (!user) return null;
			try {
				await user.reload();
				await user.getIdToken(true).catch(() => {});
			} catch {}
			const latest = auth.currentUser;
			if (!latest) return null;
			await setDoc(Ye(db, "userDirectory", latest.uid), {
				emailVerified: latest.emailVerified,
				phoneVerified: Boolean(latest.phoneNumber),
				lastSeen: serverTimestamp()
			}, { merge: true }).catch(() => {});
			authOverrides.forEach((fn) => fn());
			return {
				uid: latest.uid,
				email: latest.email ?? "",
				phoneNumber: latest.phoneNumber ?? null,
				displayName: latest.displayName || latest.phoneNumber || latest.email?.split("@")[0] || "Jaanify member",
				emailVerified: latest.emailVerified,
				providers: latest.providerData.map((p) => p.providerId),
				needsProfileSetup: phoneOnboardingPending
			};
		},
		async startLinkPhoneNumber(e164Phone, recaptchaContainerId) {
			const user = auth.currentUser;
			if (!user) throw new Error("You must be signed in first.");
			const phoneError = validatePhoneNumber(e164Phone);
			if (phoneError) throw new Error(phoneError);
			const hostEl = typeof document !== "undefined" ? document.getElementById(recaptchaContainerId) : null;
			const resetRecaptcha = () => {
				if (recaptchaVerifier) {
					try {
						recaptchaVerifier.clear();
					} catch {}
					recaptchaVerifier = null;
				}
				if (hostEl) hostEl.innerHTML = "";
			};
			try {
				resetRecaptcha();
				let mountTarget = recaptchaContainerId;
				if (hostEl) {
					const freshSlot = document.createElement("div");
					hostEl.appendChild(freshSlot);
					mountTarget = freshSlot;
				}
				auth.useDeviceLanguage();
				recaptchaVerifier = new RecaptchaVerifier(auth, mountTarget, {
					size: "invisible",
					callback: () => {},
					"expired-callback": () => resetRecaptcha()
				});
				const confirmation = await linkWithPhoneNumber(user, e164Phone.trim(), recaptchaVerifier);
				const id = confirmation.verificationId || `link_phone_${Date.now()}`;
				pendingConfirmations.set(id, confirmation);
				return id;
			} catch (error) {
				resetRecaptcha();
				throw formatAuthError(error, "Could not send SMS verification code to link this phone number.");
			}
		},
		async confirmLinkPhoneNumber(verificationId, code) {
			const otpError = validateOtpCode(code);
			if (otpError) throw new Error(otpError);
			const confirmation = pendingConfirmations.get(verificationId);
			if (!confirmation) throw new Error("SMS session expired. Request a new 6-digit code.");
			try {
				const credential = await confirmation.confirm(code.trim());
				pendingConfirmations.delete(verificationId);
				await credential.user.reload().catch(() => {});
				const verifiedPhone = credential.user.phoneNumber ?? "";
				if (verifiedPhone) {
					const profileRef = Ye(db, "coupleProfiles", credential.user.uid);
					const snap = await getDoc(profileRef).catch(() => null);
					const base = snap?.exists() ? mapProfile(snap.data()) : {
						...PROFILE_DEFAULTS,
						name: credential.user.displayName || "Jaanify member"
					};
					await setDoc(profileRef, {
						...base,
						phone: verifiedPhone,
						updatedAt: serverTimestamp()
					}).catch(() => {});
				}
				await setDoc(Ye(db, "userDirectory", credential.user.uid), {
					phoneVerified: Boolean(credential.user.phoneNumber),
					lastSeen: serverTimestamp()
				}, { merge: true }).catch(() => {});
				authOverrides.forEach((fn) => fn());
			} catch (error) {
				throw formatAuthError(error, "Could not verify phone SMS code.");
			}
		},
		async logout() {
			phoneOnboardingPending = false;
			const uid = auth.currentUser?.uid;
			if (uid) await updateDoc(Ye(db, "userDirectory", uid), {
				online: false,
				lastSeen: serverTimestamp()
			}).catch(() => {});
			await signOut(auth);
		},
		async deleteAccount(uid, currentPassword, activeCoupleId) {
			const user = auth.currentUser;
			if (!user || user.uid !== uid) throw new Error("You must be signed in to delete your account.");
			if (user.providerData.some((p) => p.providerId === "password") && user.email) {
				if (!currentPassword) throw new Error("Enter your current password to confirm deletion.");
				try {
					const cred = EmailAuthProvider.credential(user.email, currentPassword);
					await reauthenticateWithCredential(user, cred);
				} catch (error) {
					throw formatAuthError(error, "Password verification failed. Account was not deleted.");
				}
			}
			try {
				if (activeCoupleId) await updateDoc(Ye(db, "couples", activeCoupleId), {
					active: false,
					endedAt: serverTimestamp()
				}).catch(() => {});
				const [remindersSnap, favoritesSnap, outgoingSnap, incomingSnap] = await Promise.all([
					getDocs(query(collection(db, "couplePersonal", uid, "reminders"), limit(100))),
					getDocs(query(collection(db, "couplePersonal", uid, "favorites"), limit(100))),
					getDocs(query(collection(db, "couplePersonal", uid, "outgoingInvites"), limit(50))),
					getDocs(query(collection(db, "coupleInvites", uid, "incoming"), limit(50)))
				]);
				const batch = writeBatch(db);
				remindersSnap.docs.forEach((d) => batch.delete(d.ref));
				favoritesSnap.docs.forEach((d) => batch.delete(d.ref));
				outgoingSnap.docs.forEach((d) => {
					batch.delete(d.ref);
					batch.delete(Ye(db, "coupleInvites", d.id, "incoming", uid));
				});
				incomingSnap.docs.forEach((d) => batch.delete(d.ref));
				batch.delete(Ye(db, "coupleProfiles", uid));
				batch.delete(Ye(db, "userDirectory", uid));
				batch.delete(Ye(db, "userSettings", uid));
				batch.delete(Ye(db, "userVerifications", uid));
				await batch.commit();
				const idToken = await user.getIdToken().catch(() => "");
				if (idToken) await releaseDeviceForAccount(idToken);
				await deleteUser(user);
			} catch (error) {
				throw formatAuthError(error, "Could not complete account deletion. Please try again.");
			}
		},
		async syncDirectoryProfile(uid, profile) {
			try {
				await setDoc(Ye(db, "userDirectory", uid), {
					uid,
					...profile.name !== void 0 ? { name: profile.name.trim().slice(0, 100) } : {},
					...profile.username !== void 0 ? { username: normalizeUsername(profile.username) } : {},
					...profile.phone !== void 0 ? { phone: profile.phone.trim().slice(0, 32) } : {},
					...profile.email !== void 0 ? { email: profile.email.trim().toLowerCase().slice(0, 160) } : {},
					...profile.photo !== void 0 ? { photo: profile.photo } : {},
					...profile.bio !== void 0 ? { bio: profile.bio.trim().slice(0, 200) } : {},
					...profile.verified !== void 0 ? { verified: Boolean(profile.verified) } : {},
					...profile.emailVerified !== void 0 ? { emailVerified: Boolean(profile.emailVerified) } : {},
					...profile.phoneVerified !== void 0 ? { phoneVerified: Boolean(profile.phoneVerified) } : {},
					...profile.hasPartner !== void 0 ? { hasPartner: Boolean(profile.hasPartner) } : {},
					...profile.partnerUid !== void 0 ? { partnerUid: profile.partnerUid.trim().slice(0, 128) } : {},
					...profile.partnerName !== void 0 ? { partnerName: profile.partnerName.trim().slice(0, 100) } : {},
					...profile.partnerPhoto !== void 0 ? { partnerPhoto: profile.partnerPhoto } : {},
					...profile.showPartnerOnProfile !== void 0 ? { showPartnerOnProfile: Boolean(profile.showPartnerOnProfile) } : {},
					...profile.coupleStartDate !== void 0 ? { coupleStartDate: profile.coupleStartDate.trim().slice(0, 16) } : {},
					...profile.online !== void 0 ? {
						online: Boolean(profile.online),
						lastSeen: serverTimestamp()
					} : {}
				}, { merge: true });
			} catch {}
		},
		subscribeDirectoryUsers(currentUid, cb) {
			const q = query(collection(db, "userDirectory"), limit(150));
			return onSnapshot(q, (snap) => {
				cb(snap.docs.map((d) => mapDirectoryUser(d.id, d.data())).filter((u) => u.uid !== currentUid).sort((a, b) => {
					if (a.online !== b.online) return a.online ? -1 : 1;
					return a.name.localeCompare(b.name);
				}));
			}, () => cb([]));
		},
		async searchUsers(queryText, currentUid) {
			const clean = queryText.trim();
			try {
				const users = (await getDocs(query(collection(db, "userDirectory"), limit(150)))).docs.map((d) => mapDirectoryUser(d.id, d.data())).filter((u) => u.uid !== currentUid);
				if (!clean) return users.slice(0, 100);
				return users.filter((u) => matchDirectoryUserByQuery(u, clean));
			} catch {
				return [];
			}
		},
		subscribeDirectChats(uid, cb) {
			const q = query(collection(db, "directChats"), where("participants", "array-contains", uid), limit(60));
			return onSnapshot(q, (snap) => {
				cb(snap.docs.map((item) => mapDirectChat(item.id, item.data())).sort((a, b) => (b.lastMessageAtMs ?? 0) - (a.lastMessageAtMs ?? 0)));
			}, () => cb([]));
		},
		async openOrCreateDirectChat(currentUid, currentName, currentPhoto, target) {
			const chatId = buildDirectChatId(currentUid, target.uid);
			const ref = Ye(db, "directChats", chatId);
			const existing = await getDoc(ref).catch(() => null);
			if (existing && existing.exists()) return mapDirectChat(existing.id, existing.data());
			const participants = currentUid < target.uid ? [currentUid, target.uid] : [target.uid, currentUid];
			const payload = {
				participants,
				participantNames: {
					[currentUid]: currentName || "You",
					[target.uid]: target.name || "Jaanify User"
				},
				participantPhotos: {
					[currentUid]: currentPhoto || "",
					[target.uid]: target.photo || ""
				},
				lastMessageText: "",
				lastMessageAt: serverTimestamp(),
				lastMessageAuthor: "",
				archivedBy: [],
				lockedBy: [],
				hiddenBy: [],
				mutedBy: [],
				pinnedBy: [],
				unreadBy: {
					[currentUid]: 0,
					[target.uid]: 0
				}
			};
			try {
				await setDoc(ref, payload);
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.WRITE, `directChats/${chatId}`);
			}
			return {
				id: chatId,
				participants,
				participantNames: payload.participantNames,
				participantPhotos: payload.participantPhotos,
				lastMessageText: "",
				lastMessageAtMs: Date.now(),
				lastMessageAuthor: "",
				archivedBy: [],
				lockedBy: [],
				hiddenBy: [],
				mutedBy: [],
				pinnedBy: [],
				unreadBy: payload.unreadBy
			};
		},
		subscribeDirectMessages(chatId, cb, onError) {
			const path = `directChats/${chatId}/messages`;
			const q = query(collection(db, path), orderBy("createdAt", "desc"), limit(100));
			return onSnapshot(q, (snap) => {
				cb(snap.docs.map((item) => mapChatMessage(item.id, item.data())).reverse());
			}, () => {
				cb(void 0);
				onError("Could not load messages for this chat.");
			});
		},
		async sendDirectMessage(chatId, authorUid, recipientUid, text, options) {
			const opts = normalizeSendOptions$1(options);
			const err = validateMessageText(text, Boolean(opts.imageUrl || opts.audioUrl));
			if (err) throw new Error(err);
			if (opts.imageUrl && !isAcceptedImageSource(opts.imageUrl)) throw new Error("Invalid image attachment.");
			if (opts.audioUrl && !isAcceptedAudioSource(opts.audioUrl)) throw new Error("Invalid voice note attachment.");
			const path = `directChats/${chatId}/messages`;
			const preview = text.trim() || (opts.audioUrl ? "🎤 Voice message" : opts.imageUrl ? "📷 Photo" : "");
			try {
				await addDoc(collection(db, path), {
					text: text.trim(),
					...opts.imageUrl ? { imageUrl: opts.imageUrl } : {},
					...opts.audioUrl ? {
						audioUrl: opts.audioUrl,
						audioDurationSec: opts.audioDurationSec ?? 0
					} : {},
					...opts.replyTo ? {
						replyToId: opts.replyTo.id,
						replyToText: opts.replyTo.text.slice(0, 140),
						replyToAuthor: opts.replyTo.authorName.slice(0, 80)
					} : {},
					...opts.forwarded ? { forwarded: true } : {},
					author: authorUid,
					createdAt: serverTimestamp(),
					readBy: [authorUid]
				});
				await updateDoc(Ye(db, "directChats", chatId), {
					lastMessageText: preview,
					lastMessageAt: serverTimestamp(),
					lastMessageAuthor: authorUid,
					[`unreadBy.${recipientUid}`]: increment(1)
				}).catch(() => {});
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.CREATE, path);
			}
		},
		async markDirectChatRead(chatId, uid) {
			await updateDoc(Ye(db, "directChats", chatId), { [`unreadBy.${uid}`]: 0 }).catch(() => {});
		},
		async toggleDirectChatArchive(chatId, uid, archived) {
			const path = `directChats/${chatId}`;
			try {
				await updateDoc(Ye(db, path), { archivedBy: archived ? arrayUnion(uid) : arrayRemove(uid) });
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.UPDATE, path);
			}
		},
		async toggleDirectChatLock(chatId, uid, locked) {
			const path = `directChats/${chatId}`;
			try {
				await updateDoc(Ye(db, path), { lockedBy: locked ? arrayUnion(uid) : arrayRemove(uid) });
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.UPDATE, path);
			}
		},
		async toggleDirectChatFlag(chatId, uid, field, enabled) {
			const path = `directChats/${chatId}`;
			try {
				await updateDoc(Ye(db, path), { [field]: enabled ? arrayUnion(uid) : arrayRemove(uid) });
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.UPDATE, path);
			}
		},
		subscribeGroupChats(uid, cb) {
			const q = query(collection(db, "groupChats"), where("memberUids", "array-contains", uid), limit(60));
			return onSnapshot(q, (snap) => {
				cb(snap.docs.map((item) => mapGroupChat(item.id, item.data())).sort((a, b) => (b.lastMessageAtMs ?? b.createdAtMs ?? 0) - (a.lastMessageAtMs ?? a.createdAtMs ?? 0)));
			}, () => cb([]));
		},
		async createGroupChat(params) {
			const nameErr = validateGroupName(params.name);
			if (nameErr) throw new Error(nameErr);
			const uniqueMembers = params.members.filter((m) => m.uid !== params.creatorUid);
			if (uniqueMembers.length === 0) throw new Error("Select at least one member to create a group.");
			const ref = Ye(collection(db, "groupChats"));
			const memberUids = [params.creatorUid, ...uniqueMembers.map((m) => m.uid)];
			const memberNames = { [params.creatorUid]: params.creatorName || "You" };
			const memberPhotos = { [params.creatorUid]: params.creatorPhoto || "" };
			const unreadBy = { [params.creatorUid]: 0 };
			uniqueMembers.forEach((m) => {
				memberNames[m.uid] = m.name || "Jaanify User";
				memberPhotos[m.uid] = m.photo || "";
				unreadBy[m.uid] = 0;
			});
			const payload = {
				name: params.name.trim(),
				description: (params.description || "").trim().slice(0, 240),
				photo: "",
				createdBy: params.creatorUid,
				adminUids: [params.creatorUid],
				memberUids,
				memberNames,
				memberPhotos,
				lastMessageText: `${params.creatorName || "Someone"} created group "${params.name.trim()}"`,
				lastMessageAt: serverTimestamp(),
				lastMessageAuthor: params.creatorUid,
				lastMessageAuthorName: params.creatorName || "You",
				archivedBy: [],
				lockedBy: [],
				hiddenBy: [],
				mutedBy: [],
				pinnedBy: [],
				unreadBy,
				createdAt: serverTimestamp()
			};
			try {
				await setDoc(ref, payload);
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.CREATE, `groupChats/${ref.id}`);
			}
			return {
				id: ref.id,
				name: payload.name,
				description: payload.description,
				photo: "",
				createdBy: params.creatorUid,
				adminUids: payload.adminUids,
				memberUids,
				memberNames,
				memberPhotos,
				lastMessageText: payload.lastMessageText,
				lastMessageAtMs: Date.now(),
				lastMessageAuthor: params.creatorUid,
				lastMessageAuthorName: payload.lastMessageAuthorName,
				archivedBy: [],
				lockedBy: [],
				hiddenBy: [],
				mutedBy: [],
				pinnedBy: [],
				unreadBy,
				createdAtMs: Date.now()
			};
		},
		subscribeGroupMessages(groupId, cb, onError) {
			const path = `groupChats/${groupId}/messages`;
			const q = query(collection(db, path), orderBy("createdAt", "desc"), limit(100));
			return onSnapshot(q, (snap) => {
				cb(snap.docs.map((item) => mapChatMessage(item.id, item.data())).reverse());
			}, () => {
				cb(void 0);
				onError("Could not load group messages.");
			});
		},
		async sendGroupMessage(groupId, authorUid, authorName, text, options) {
			const opts = normalizeSendOptions$1(options);
			const err = validateMessageText(text, Boolean(opts.imageUrl || opts.audioUrl));
			if (err) throw new Error(err);
			if (opts.imageUrl && !isAcceptedImageSource(opts.imageUrl)) throw new Error("Invalid image attachment.");
			if (opts.audioUrl && !isAcceptedAudioSource(opts.audioUrl)) throw new Error("Invalid voice note attachment.");
			const path = `groupChats/${groupId}/messages`;
			const preview = text.trim() || (opts.audioUrl ? "🎤 Voice message" : opts.imageUrl ? "📷 Photo" : "");
			try {
				await addDoc(collection(db, path), {
					text: text.trim(),
					...opts.imageUrl ? { imageUrl: opts.imageUrl } : {},
					...opts.audioUrl ? {
						audioUrl: opts.audioUrl,
						audioDurationSec: opts.audioDurationSec ?? 0
					} : {},
					...opts.replyTo ? {
						replyToId: opts.replyTo.id,
						replyToText: opts.replyTo.text.slice(0, 140),
						replyToAuthor: opts.replyTo.authorName.slice(0, 80)
					} : {},
					...opts.forwarded ? { forwarded: true } : {},
					author: authorUid,
					authorName: authorName.trim().slice(0, 80) || "Member",
					createdAt: serverTimestamp(),
					readBy: [authorUid]
				});
				await updateDoc(Ye(db, "groupChats", groupId), {
					lastMessageText: preview,
					lastMessageAt: serverTimestamp(),
					lastMessageAuthor: authorUid,
					lastMessageAuthorName: authorName.trim().slice(0, 80) || "Member"
				}).catch(() => {});
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.CREATE, path);
			}
		},
		async markGroupChatRead(groupId, uid) {
			await updateDoc(Ye(db, "groupChats", groupId), { [`unreadBy.${uid}`]: 0 }).catch(() => {});
		},
		async toggleGroupFlag(groupId, uid, field, enabled) {
			const path = `groupChats/${groupId}`;
			try {
				await updateDoc(Ye(db, path), { [field]: enabled ? arrayUnion(uid) : arrayRemove(uid) });
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.UPDATE, path);
			}
		},
		async addGroupMember(groupId, member) {
			const path = `groupChats/${groupId}`;
			try {
				await updateDoc(Ye(db, path), {
					memberUids: arrayUnion(member.uid),
					[`memberNames.${member.uid}`]: member.name || "Jaanify User",
					[`memberPhotos.${member.uid}`]: member.photo || "",
					[`unreadBy.${member.uid}`]: 0
				});
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.UPDATE, path);
			}
		},
		async leaveGroupChat(groupId, uid) {
			const path = `groupChats/${groupId}`;
			try {
				await updateDoc(Ye(db, path), {
					memberUids: arrayRemove(uid),
					adminUids: arrayRemove(uid)
				});
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.UPDATE, path);
			}
		},
		async reactToMessage(scope, threadId, messageId, uid, emoji) {
			const path = `${resolveMessageCollectionPath(scope, threadId)}/${messageId}`;
			try {
				await updateDoc(Ye(db, path), { [`reactions.${uid}`]: emoji });
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.UPDATE, path);
			}
		},
		async toggleStarMessage(scope, threadId, messageId, uid, starred) {
			const path = `${resolveMessageCollectionPath(scope, threadId)}/${messageId}`;
			try {
				await updateDoc(Ye(db, path), { starredBy: starred ? arrayUnion(uid) : arrayRemove(uid) });
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.UPDATE, path);
			}
		},
		async toggleHideMessage(scope, threadId, messageId, uid, hidden) {
			const path = `${resolveMessageCollectionPath(scope, threadId)}/${messageId}`;
			try {
				await updateDoc(Ye(db, path), { hiddenBy: hidden ? arrayUnion(uid) : arrayRemove(uid) });
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.UPDATE, path);
			}
		},
		async deleteMessage(scope, threadId, messageId, uid, forEveryone) {
			const path = `${resolveMessageCollectionPath(scope, threadId)}/${messageId}`;
			try {
				if (forEveryone) await updateDoc(Ye(db, path), {
					text: "",
					imageUrl: "",
					audioUrl: "",
					deletedForEveryone: true
				});
				else await updateDoc(Ye(db, path), { deletedFor: arrayUnion(uid) });
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.UPDATE, path);
			}
		},
		async markMessagesRead(scope, threadId, uid, messageIds) {
			if (scope === "self" || !threadId || !uid || messageIds.length === 0) return;
			const basePath = resolveMessageCollectionPath(scope, threadId);
			const uniqueIds = Array.from(new Set(messageIds)).slice(0, 25);
			await Promise.all(uniqueIds.map((messageId) => updateDoc(Ye(db, `${basePath}/${messageId}`), { readBy: arrayUnion(uid) }).catch(() => {})));
		},
		async editMessage(scope, threadId, messageId, _uid, newText) {
			const err = validateMessageText(newText, false);
			if (err) throw new Error(err);
			const path = `${resolveMessageCollectionPath(scope, threadId)}/${messageId}`;
			try {
				await updateDoc(Ye(db, path), {
					text: newText.trim(),
					editedAt: serverTimestamp()
				});
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.UPDATE, path);
			}
		},
		subscribeSelfMessages(uid, cb) {
			const path = `couplePersonal/${uid}/selfMessages`;
			const q = query(collection(db, path), orderBy("createdAt", "desc"), limit(100));
			return onSnapshot(q, (snap) => {
				cb(snap.docs.map((item) => mapChatMessage(item.id, item.data(), uid)).reverse());
			}, () => cb([]));
		},
		async sendSelfMessage(uid, text, options) {
			const opts = normalizeSendOptions$1(options);
			const err = validateMessageText(text, Boolean(opts.imageUrl || opts.audioUrl));
			if (err) throw new Error(err);
			if (opts.imageUrl && !isAcceptedImageSource(opts.imageUrl)) throw new Error("Invalid image attachment.");
			if (opts.audioUrl && !isAcceptedAudioSource(opts.audioUrl)) throw new Error("Invalid voice note attachment.");
			const path = `couplePersonal/${uid}/selfMessages`;
			try {
				await addDoc(collection(db, path), {
					text: text.trim(),
					...opts.imageUrl ? { imageUrl: opts.imageUrl } : {},
					...opts.audioUrl ? {
						audioUrl: opts.audioUrl,
						audioDurationSec: opts.audioDurationSec ?? 0
					} : {},
					...opts.replyTo ? {
						replyToId: opts.replyTo.id,
						replyToText: opts.replyTo.text.slice(0, 140),
						replyToAuthor: opts.replyTo.authorName.slice(0, 80)
					} : {},
					...opts.forwarded ? { forwarded: true } : {},
					author: uid,
					createdAt: serverTimestamp()
				});
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.CREATE, path);
			}
		},
		subscribeCalls(uid, cb) {
			const q = query(collection(db, "calls"), where("participants", "array-contains", uid), limit(50));
			return onSnapshot(q, (snap) => {
				cb(snap.docs.map((item) => mapCallRecord(item.id, item.data())).sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0)));
			}, () => cb([]));
		},
		async startCall(params) {
			const ref = Ye(collection(db, "calls"));
			const participants = Array.from(new Set([
				params.callerUid,
				params.calleeUid,
				...params.extraParticipantUids ?? []
			].filter(Boolean)));
			if (participants.length < 2) throw new Error("Select at least one other person to place a call.");
			const payload = {
				participants,
				callerUid: params.callerUid,
				callerName: params.callerName,
				callerPhoto: params.callerPhoto,
				calleeUid: params.calleeUid,
				calleeName: params.calleeName,
				calleePhoto: params.calleePhoto,
				callType: params.callType,
				status: "ringing",
				isGroupCall: Boolean(params.isGroupCall),
				groupId: params.groupId || "",
				groupName: params.groupName || "",
				offer: params.offer,
				answer: "",
				createdAt: serverTimestamp(),
				durationSec: 0
			};
			try {
				await setDoc(ref, payload);
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.CREATE, `calls/${ref.id}`);
			}
			return {
				id: ref.id,
				participants,
				callerUid: params.callerUid,
				callerName: params.callerName,
				callerPhoto: params.callerPhoto,
				calleeUid: params.calleeUid,
				calleeName: params.calleeName,
				calleePhoto: params.calleePhoto,
				callType: params.callType,
				status: "ringing",
				isGroupCall: Boolean(params.isGroupCall),
				groupId: params.groupId,
				groupName: params.groupName,
				offer: params.offer,
				createdAtMs: Date.now(),
				durationSec: 0
			};
		},
		async answerCall(callId, answer) {
			const path = `calls/${callId}`;
			try {
				await updateDoc(Ye(db, path), {
					status: "active",
					answer,
					startedAt: serverTimestamp()
				});
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.UPDATE, path);
			}
		},
		async endCall(callId, durationSec) {
			const path = `calls/${callId}`;
			try {
				await updateDoc(Ye(db, path), {
					status: durationSec > 0 ? "ended" : "missed",
					durationSec: Math.max(0, Math.round(durationSec)),
					endedAt: serverTimestamp()
				});
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.UPDATE, path);
			}
		},
		async declineCall(callId, missed = false) {
			const path = `calls/${callId}`;
			try {
				await updateDoc(Ye(db, path), {
					status: missed ? "missed" : "declined",
					endedAt: serverTimestamp()
				});
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.UPDATE, path);
			}
		},
		async addCallIceCandidate(callId, senderUid, candidateJson) {
			await addDoc(collection(db, "calls", callId, "candidates"), {
				senderUid,
				candidate: candidateJson,
				createdAt: serverTimestamp()
			}).catch(() => {});
		},
		subscribeCallCandidates(callId, cb) {
			return onSnapshot(query(collection(db, "calls", callId, "candidates"), limit(100)), (snap) => {
				cb(snap.docs.map((d) => ({
					id: d.id,
					senderUid: String(d.data().senderUid ?? ""),
					candidate: String(d.data().candidate ?? "")
				})));
			}, () => cb([]));
		},
		subscribeMembership(uid, cb) {
			const path = `coupleMemberships/${uid}`;
			return onSnapshot(Ye(db, path), { includeMetadataChanges: true }, (snap) => {
				if (snap.metadata.fromCache && !snap.exists()) return;
				if (!snap.exists()) {
					cb(null);
					return;
				}
				const coupleId = String(snap.data().coupleId ?? "");
				cb(coupleId ? { coupleId } : null);
			}, (error) => {
				console.error("Membership listener error:", error);
				cb(null);
			});
		},
		subscribeCouple(coupleId, cb) {
			const path = `couples/${coupleId}`;
			return onSnapshot(Ye(db, path), { includeMetadataChanges: true }, (snap) => {
				if (snap.metadata.fromCache) return;
				if (!snap.exists()) {
					cb(null);
					return;
				}
				const d = snap.data();
				cb({
					id: snap.id,
					first: String(d.first ?? ""),
					second: String(d.second ?? ""),
					active: Boolean(d.active),
					startDate: String(d.startDate ?? ""),
					createdAtMs: toMillis(d.createdAt),
					endedAtMs: toMillis(d.endedAt)
				});
			}, () => cb(null));
		},
		subscribeIncomingInvites(uid, cb, onError) {
			const path = `coupleInvites/${uid}/incoming`;
			const q = query(collection(db, path), limit(25));
			return onSnapshot(q, { includeMetadataChanges: true }, (snap) => {
				if (snap.metadata.fromCache) return;
				cb(snap.docs.map((item) => ({
					senderUid: item.id,
					createdAtMs: toMillis(item.data().createdAt)
				})));
			}, () => {
				cb([]);
				onError("Could not load incoming invitations.");
			});
		},
		subscribeOutgoingInvites(uid, cb, onError) {
			const path = `couplePersonal/${uid}/outgoingInvites`;
			const q = query(collection(db, path), limit(25));
			return onSnapshot(q, { includeMetadataChanges: true }, (snap) => {
				if (snap.metadata.fromCache) return;
				cb(snap.docs.map((item) => ({
					recipientUid: item.id,
					createdAtMs: toMillis(item.data().createdAt)
				})));
			}, () => {
				cb([]);
				onError("Could not load sent invitations.");
			});
		},
		async sendInvitation(senderUid, recipientUid) {
			const to = recipientUid.trim();
			if (!isValidAccountId(to) || to === senderUid) throw new Error("Enter your partner’s valid account ID.");
			const path = `coupleInvites/${to}/incoming/${senderUid}`;
			try {
				const batch = writeBatch(db);
				batch.set(Ye(db, "coupleInvites", to, "incoming", senderUid), { createdAt: serverTimestamp() });
				batch.set(Ye(db, "couplePersonal", senderUid, "outgoingInvites", to), {
					recipientUid: to,
					createdAt: serverTimestamp()
				});
				await batch.commit();
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.WRITE, path);
			}
		},
		async cancelOutgoingInvitation(senderUid, recipientUid) {
			const path = `coupleInvites/${recipientUid}/incoming/${senderUid}`;
			try {
				const batch = writeBatch(db);
				batch.delete(Ye(db, "coupleInvites", recipientUid, "incoming", senderUid));
				batch.delete(Ye(db, "couplePersonal", senderUid, "outgoingInvites", recipientUid));
				await batch.commit();
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.DELETE, path);
			}
		},
		async acceptInvitation(recipientUid, senderUid) {
			const pairRef = Ye(collection(db, "couples"));
			try {
				const batch = writeBatch(db);
				batch.set(pairRef, {
					first: senderUid,
					second: recipientUid,
					active: true,
					createdAt: serverTimestamp(),
					startDate: dateText()
				});
				batch.set(Ye(db, "coupleMemberships", senderUid), { coupleId: pairRef.id });
				batch.set(Ye(db, "coupleMemberships", recipientUid), { coupleId: pairRef.id });
				batch.delete(Ye(db, "coupleInvites", recipientUid, "incoming", senderUid));
				await batch.commit();
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.WRITE, `couples/${pairRef.id}`);
			}
		},
		async declineInvitation(recipientUid, senderUid) {
			const path = `coupleInvites/${recipientUid}/incoming/${senderUid}`;
			try {
				await deleteDoc(Ye(db, path));
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.DELETE, path);
			}
		},
		async disconnectCouple(coupleId) {
			const path = `couples/${coupleId}`;
			try {
				await updateDoc(Ye(db, path), {
					active: false,
					endedAt: serverTimestamp()
				});
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.UPDATE, path);
			}
		},
		subscribeSeparationRequest(coupleId, cb) {
			const path = `couples/${coupleId}/separation/current`;
			return onSnapshot(Ye(db, path), (snap) => {
				if (!snap.exists()) {
					cb(null);
					return;
				}
				const d = snap.data();
				cb({
					coupleId,
					requestedBy: String(d.requestedBy ?? ""),
					status: d.status ?? "pending",
					createdAtMs: toMillis(d.createdAt),
					expiresAtMs: typeof d.expiresAtMs === "number" ? d.expiresAtMs : Date.now() + 6048e5,
					respondedBy: d.respondedBy ? String(d.respondedBy) : null,
					respondedAtMs: toMillis(d.respondedAt)
				});
			}, () => cb(null));
		},
		async sendSeparationRequest(coupleId, requestedByUid) {
			const path = `couples/${coupleId}/separation/current`;
			try {
				await setDoc(Ye(db, path), {
					coupleId,
					requestedBy: requestedByUid,
					status: "pending",
					createdAt: serverTimestamp(),
					expiresAtMs: Date.now() + 6048e5,
					respondedBy: null,
					respondedAt: null
				});
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.WRITE, path);
			}
		},
		async approveSeparationRequest(coupleId, responderUid) {
			try {
				const batch = writeBatch(db);
				batch.update(Ye(db, "couples", coupleId, "separation", "current"), {
					status: "approved",
					respondedBy: responderUid,
					respondedAt: serverTimestamp()
				});
				batch.update(Ye(db, "couples", coupleId), {
					active: false,
					endedAt: serverTimestamp()
				});
				await batch.commit();
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.UPDATE, `couples/${coupleId}`);
			}
		},
		async declineSeparationRequest(coupleId, responderUid) {
			const path = `couples/${coupleId}/separation/current`;
			try {
				await updateDoc(Ye(db, path), {
					status: "declined",
					respondedBy: responderUid,
					respondedAt: serverTimestamp()
				});
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.UPDATE, path);
			}
		},
		async cancelSeparationRequest(coupleId) {
			const path = `couples/${coupleId}/separation/current`;
			try {
				await deleteDoc(Ye(db, path));
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.DELETE, path);
			}
		},
		subscribeProfile(uid, cb) {
			const path = `coupleProfiles/${uid}`;
			return onSnapshot(Ye(db, path), { includeMetadataChanges: true }, (snap) => {
				if (snap.metadata.fromCache && !snap.exists()) return;
				cb(snap.exists() ? mapProfile(snap.data()) : null);
			}, () => cb(null));
		},
		async saveProfile(uid, profile) {
			const err = validateProfile(profile);
			if (err) throw new Error(err);
			const path = `coupleProfiles/${uid}`;
			const cleanUsername = normalizeUsername(profile.username || "");
			try {
				await setDoc(Ye(db, path), {
					name: profile.name.trim(),
					username: cleanUsername,
					nickname: profile.nickname.trim(),
					birthday: profile.birthday.trim(),
					bio: profile.bio.trim(),
					occupation: profile.occupation.trim(),
					hobbies: profile.hobbies.trim(),
					interests: profile.interests.trim(),
					food: profile.food.trim(),
					color: profile.color.trim(),
					music: profile.music.trim(),
					places: profile.places.trim(),
					phone: (profile.phone || "").trim(),
					email: (profile.email || "").trim(),
					city: (profile.city || "").trim(),
					website: (profile.website || "").trim(),
					relationshipStatus: (profile.relationshipStatus || "").trim(),
					photo: profile.photo.trim(),
					coverPhoto: (profile.coverPhoto || "").trim(),
					preferences: profile.preferences,
					shared: Boolean(profile.shared),
					updatedAt: serverTimestamp()
				});
				await setDoc(Ye(db, "userDirectory", uid), {
					uid,
					name: profile.name.trim(),
					username: cleanUsername,
					photo: profile.photo.trim(),
					bio: profile.bio.trim().slice(0, 200)
				}, { merge: true }).catch(() => {});
				const directSnap = await getDocs(query(collection(db, "directChats"), where("participants", "array-contains", uid), limit(30))).catch(() => null);
				if (directSnap && !directSnap.empty) await Promise.all(directSnap.docs.map((chatDoc) => updateDoc(Ye(db, "directChats", chatDoc.id), {
					[`participantNames.${uid}`]: profile.name.trim() || "Jaanify User",
					[`participantPhotos.${uid}`]: profile.photo.trim()
				}).catch(() => {})));
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.WRITE, path);
			}
		},
		async getIdToken(forceRefresh = false) {
			if (typeof auth.authStateReady === "function") await auth.authStateReady().catch(() => {});
			if (!auth.currentUser) return null;
			try {
				return await auth.currentUser.getIdToken(forceRefresh);
			} catch {
				return null;
			}
		},
		subscribeEntitlement(uid, cb) {
			return onSnapshot(Ye(db, "coupleEntitlements", uid), (snap) => {
				if (!snap.exists()) {
					cb(null);
					return;
				}
				const d = snap.data();
				cb({
					active: Boolean(d.active),
					planId: typeof d.planId === "string" ? d.planId : null,
					expiresAtMs: toMillis(d.expiresAt),
					status: typeof d.status === "string" ? d.status : void 0,
					productId: typeof d.productId === "string" ? d.productId : null,
					orderId: typeof d.orderId === "string" ? d.orderId : null,
					autoRenewing: typeof d.autoRenewing === "boolean" ? d.autoRenewing : void 0,
					provider: d.provider === "google_play_billing" || d.provider === "preview" ? d.provider : void 0
				});
			}, () => cb(null));
		},
		subscribeVerification(uid, cb) {
			return onSnapshot(Ye(db, "userVerifications", uid), (snap) => {
				if (!snap.exists()) {
					cb(null);
					return;
				}
				const d = snap.data();
				cb({
					uid: snap.id,
					status: d.status ?? "unverified",
					idDocType: String(d.idDocType ?? "CNIC / National ID"),
					idDocPreview: String(d.idDocPreview ?? ""),
					selfiePreview: String(d.selfiePreview ?? ""),
					submittedAtMs: toMillis(d.submittedAt),
					applicantName: typeof d.applicantName === "string" ? d.applicantName : void 0,
					applicantEmail: typeof d.applicantEmail === "string" ? d.applicantEmail : void 0,
					applicantPhone: typeof d.applicantPhone === "string" ? d.applicantPhone : void 0,
					emailVerified: typeof d.emailVerified === "boolean" ? d.emailVerified : void 0,
					phoneVerified: typeof d.phoneVerified === "boolean" ? d.phoneVerified : void 0,
					reviewedAtMs: toMillis(d.reviewedAt),
					reviewedBy: typeof d.reviewedBy === "string" ? d.reviewedBy : void 0,
					reviewNote: typeof d.reviewNote === "string" ? d.reviewNote : void 0
				});
			}, () => cb(null));
		},
		async submitVerification(uid, idDocType, idDocPreview, selfiePreview, applicantSnapshot) {
			if (!isAcceptedImageSource(idDocPreview) || !isAcceptedImageSource(selfiePreview) || !idDocPreview || !selfiePreview) throw new Error("Please upload valid ID and selfie images.");
			const path = `userVerifications/${uid}`;
			const current = auth.currentUser;
			try {
				await setDoc(Ye(db, path), {
					status: "pending",
					idDocType: idDocType.trim().slice(0, 60) || "CNIC / National ID",
					idDocPreview,
					selfiePreview,
					applicantName: (applicantSnapshot?.name ?? current?.displayName ?? "Jaanify User").trim().slice(0, 100),
					applicantEmail: (applicantSnapshot?.email ?? current?.email ?? "").trim().slice(0, 160),
					applicantPhone: (applicantSnapshot?.phone ?? current?.phoneNumber ?? "").trim().slice(0, 32),
					emailVerified: Boolean(applicantSnapshot?.emailVerified ?? current?.emailVerified),
					phoneVerified: Boolean(applicantSnapshot?.phoneVerified ?? Boolean(current?.phoneNumber)),
					reviewedBy: "",
					reviewNote: "",
					reviewedAt: null,
					submittedAt: serverTimestamp()
				});
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.WRITE, path);
			}
		},
		subscribeAllVerifications(cb, onError) {
			const q = query(collection(db, "userVerifications"), limit(100));
			return onSnapshot(q, (snap) => {
				cb(snap.docs.map((d) => {
					const data = d.data();
					return {
						uid: d.id,
						status: data.status ?? "pending",
						idDocType: String(data.idDocType ?? "CNIC / National ID"),
						idDocPreview: String(data.idDocPreview ?? ""),
						selfiePreview: String(data.selfiePreview ?? ""),
						submittedAtMs: toMillis(data.submittedAt),
						applicantName: typeof data.applicantName === "string" ? data.applicantName : "Jaanify User",
						applicantEmail: typeof data.applicantEmail === "string" ? data.applicantEmail : "",
						applicantPhone: typeof data.applicantPhone === "string" ? data.applicantPhone : "",
						emailVerified: Boolean(data.emailVerified),
						phoneVerified: Boolean(data.phoneVerified),
						reviewedAtMs: toMillis(data.reviewedAt),
						reviewedBy: typeof data.reviewedBy === "string" ? data.reviewedBy : "",
						reviewNote: typeof data.reviewNote === "string" ? data.reviewNote : ""
					};
				}).sort((a, b) => {
					const rank = {
						pending: 0,
						rejected: 1,
						unverified: 2,
						verified: 3
					};
					const diff = (rank[a.status] ?? 9) - (rank[b.status] ?? 9);
					if (diff !== 0) return diff;
					return (b.submittedAtMs ?? 0) - (a.submittedAtMs ?? 0);
				}));
			}, () => {
				cb([]);
				onError("Admin access to KYC queue requires a verified admin email and updated firestore.rules published in Firebase Console (jaanify-prod).");
			});
		},
		async reviewVerification(targetUid, decision, reviewNote = "", reviewerEmail = "") {
			const cleanUid = targetUid.trim();
			if (!isValidAccountId(cleanUid)) throw new Error("Invalid applicant user ID.");
			const cleanNote = reviewNote.trim().slice(0, 400);
			if (decision === "rejected" && cleanNote.length < 3) throw new Error("Enter a brief reason before rejecting a KYC request.");
			const path = `userVerifications/${cleanUid}`;
			try {
				const batch = writeBatch(db);
				batch.update(Ye(db, "userVerifications", cleanUid), {
					status: decision,
					reviewNote: cleanNote,
					reviewedBy: (reviewerEmail || auth.currentUser?.email || "Admin").trim().slice(0, 160),
					reviewedAt: serverTimestamp()
				});
				batch.set(Ye(db, "userDirectory", cleanUid), {
					verified: decision === "verified",
					lastSeen: serverTimestamp()
				}, { merge: true });
				await batch.commit();
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.UPDATE, path);
			}
		},
		subscribePrivacySettings(uid, cb) {
			return onSnapshot(Ye(db, "userSettings", uid), (snap) => {
				if (!snap.exists()) {
					cb(DEFAULT_PRIVACY_SETTINGS);
					return;
				}
				const d = snap.data();
				cb({
					lastSeen: typeof d.lastSeen === "boolean" ? d.lastSeen : true,
					onlineStatus: typeof d.onlineStatus === "boolean" ? d.onlineStatus : true,
					readReceipts: typeof d.readReceipts === "boolean" ? d.readReceipts : true,
					hidePhoneNumber: typeof d.hidePhoneNumber === "boolean" ? d.hidePhoneNumber : false,
					chatAlerts: typeof d.chatAlerts === "boolean" ? d.chatAlerts : true,
					callAlerts: typeof d.callAlerts === "boolean" ? d.callAlerts : true,
					partnerAlerts: typeof d.partnerAlerts === "boolean" ? d.partnerAlerts : true,
					showPhoneOnProfile: typeof d.showPhoneOnProfile === "boolean" ? d.showPhoneOnProfile : true,
					showEmailOnProfile: typeof d.showEmailOnProfile === "boolean" ? d.showEmailOnProfile : true,
					showBioOnProfile: typeof d.showBioOnProfile === "boolean" ? d.showBioOnProfile : true,
					showBirthdayOnProfile: typeof d.showBirthdayOnProfile === "boolean" ? d.showBirthdayOnProfile : true,
					showOccupationOnProfile: typeof d.showOccupationOnProfile === "boolean" ? d.showOccupationOnProfile : true,
					showCityOnProfile: typeof d.showCityOnProfile === "boolean" ? d.showCityOnProfile : true,
					showFavoritesOnProfile: typeof d.showFavoritesOnProfile === "boolean" ? d.showFavoritesOnProfile : true,
					showPartnerOnProfile: typeof d.showPartnerOnProfile === "boolean" ? d.showPartnerOnProfile : true,
					showContactsCount: typeof d.showContactsCount === "boolean" ? d.showContactsCount : true,
					chatLockPin: typeof d.chatLockPin === "string" ? d.chatLockPin.slice(0, 6) : "",
					premiumPlanActive: false,
					premiumPlanId: null,
					premiumActivatedAtMs: null
				});
			}, () => cb(DEFAULT_PRIVACY_SETTINGS));
		},
		async savePrivacySettings(uid, settings) {
			const path = `userSettings/${uid}`;
			try {
				await setDoc(Ye(db, path), {
					...settings,
					updatedAt: serverTimestamp()
				});
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.WRITE, path);
			}
		},
		subscribeMessages(coupleId, cb, onError) {
			const path = `couples/${coupleId}/messages`;
			const q = query(collection(db, path), orderBy("createdAt", "desc"), limit(100));
			return onSnapshot(q, (snap) => {
				cb(snap.docs.map((item) => mapChatMessage(item.id, item.data())).reverse());
			}, () => {
				cb(void 0);
				onError("Could not load conversation. Check your connection and partner status.");
			});
		},
		async sendMessage(coupleId, authorUid, text, options) {
			const opts = normalizeSendOptions$1(options);
			const validationError = validateMessageText(text, Boolean(opts.imageUrl || opts.audioUrl));
			if (validationError) throw new Error(validationError);
			if (opts.imageUrl && !isAcceptedImageSource(opts.imageUrl)) throw new Error("Invalid image attachment.");
			if (opts.audioUrl && !isAcceptedAudioSource(opts.audioUrl)) throw new Error("Invalid voice note attachment.");
			const path = `couples/${coupleId}/messages`;
			try {
				await addDoc(collection(db, path), {
					text: text.trim(),
					...opts.imageUrl ? { imageUrl: opts.imageUrl } : {},
					...opts.audioUrl ? {
						audioUrl: opts.audioUrl,
						audioDurationSec: opts.audioDurationSec ?? 0
					} : {},
					...opts.replyTo ? {
						replyToId: opts.replyTo.id,
						replyToText: opts.replyTo.text.slice(0, 140),
						replyToAuthor: opts.replyTo.authorName.slice(0, 80)
					} : {},
					...opts.forwarded ? { forwarded: true } : {},
					author: authorUid,
					createdAt: serverTimestamp(),
					readBy: [authorUid]
				});
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.CREATE, path);
			}
		},
		subscribeCoupleEntries(coupleId, section, cb, onError) {
			const path = `couples/${coupleId}/${section}`;
			const q = query(collection(db, path), limit(100));
			return onSnapshot(q, (snap) => {
				cb(snap.docs.map((d) => mapEntry(d.id, d.data())).sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0)));
			}, () => {
				cb([]);
				onError("Could not load shared items. Verify your connection and partnership.");
			});
		},
		async createCoupleEntry(coupleId, section, authorUid, payload) {
			const path = `couples/${coupleId}/${section}`;
			try {
				await addDoc(collection(db, path), {
					...payload,
					author: authorUid,
					createdAt: serverTimestamp(),
					updatedAt: serverTimestamp()
				});
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.CREATE, path);
			}
		},
		async updateCoupleEntry(coupleId, section, entryId, expectedUpdatedAtMs, changes) {
			const path = `couples/${coupleId}/${section}/${entryId}`;
			const ref = Ye(db, path);
			try {
				await runTransaction(db, async (tx) => {
					const latestMs = toMillis((await tx.get(ref)).data()?.updatedAt);
					if (expectedUpdatedAtMs !== null && latestMs !== expectedUpdatedAtMs) throw new Error("This item was updated by your partner. Reopen it to edit the latest version.");
					tx.update(ref, {
						...changes,
						updatedAt: serverTimestamp()
					});
				});
			} catch (error) {
				if (error instanceof Error && error.message.includes("updated by your partner")) throw error;
				handleFirestoreError(auth, error, OperationType.UPDATE, path);
			}
		},
		async deleteCoupleEntry(coupleId, section, entryId) {
			const path = `couples/${coupleId}/${section}/${entryId}`;
			try {
				await deleteDoc(Ye(db, path));
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.DELETE, path);
			}
		},
		subscribeReminders(uid, cb, onError) {
			const path = `couplePersonal/${uid}/reminders`;
			const q = query(collection(db, path), limit(100));
			return onSnapshot(q, (snap) => {
				cb(snap.docs.map((item) => {
					const d = item.data();
					return {
						id: item.id,
						title: String(d.title ?? ""),
						description: String(d.description ?? ""),
						author: String(d.author ?? uid),
						createdAtMs: toMillis(d.createdAt),
						updatedAtMs: toMillis(d.updatedAt),
						whenMs: toMillis(d.when) ?? Date.now(),
						snoozeUntilMs: toMillis(d.snoozeUntil),
						repeat: d.repeat ?? "None",
						priority: d.priority ?? "Normal",
						notify: Boolean(d.notify),
						completed: Boolean(d.completed)
					};
				}).sort((a, b) => a.whenMs - b.whenMs));
			}, () => {
				cb([]);
				onError("Could not load private reminders.");
			});
		},
		async createReminder(uid, payload) {
			const path = `couplePersonal/${uid}/reminders`;
			try {
				await addDoc(collection(db, path), {
					title: payload.title.trim(),
					description: payload.description.trim(),
					author: uid,
					when: Timestamp.fromMillis(payload.whenMs),
					snoozeUntil: payload.snoozeUntilMs ? Timestamp.fromMillis(payload.snoozeUntilMs) : null,
					repeat: payload.repeat,
					priority: payload.priority,
					notify: payload.notify,
					completed: payload.completed,
					createdAt: serverTimestamp(),
					updatedAt: serverTimestamp()
				});
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.CREATE, path);
			}
		},
		async updateReminder(uid, reminderId, expectedUpdatedAtMs, changes) {
			const path = `couplePersonal/${uid}/reminders/${reminderId}`;
			const ref = Ye(db, path);
			try {
				const mapped = { ...changes };
				if ("whenMs" in changes && typeof changes.whenMs === "number") {
					mapped.when = Timestamp.fromMillis(changes.whenMs);
					delete mapped.whenMs;
				}
				if ("snoozeUntilMs" in changes) {
					mapped.snoozeUntil = typeof changes.snoozeUntilMs === "number" ? Timestamp.fromMillis(changes.snoozeUntilMs) : null;
					delete mapped.snoozeUntilMs;
				}
				await runTransaction(db, async (tx) => {
					const latestMs = toMillis((await tx.get(ref)).data()?.updatedAt);
					if (expectedUpdatedAtMs !== null && latestMs !== expectedUpdatedAtMs) throw new Error("Reminder changed on another device. Refresh and try again.");
					tx.update(ref, {
						...mapped,
						updatedAt: serverTimestamp()
					});
				});
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.UPDATE, path);
			}
		},
		async deleteReminder(uid, reminderId) {
			const path = `couplePersonal/${uid}/reminders/${reminderId}`;
			try {
				await deleteDoc(Ye(db, path));
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.DELETE, path);
			}
		},
		subscribeFavorites(uid, cb) {
			const path = `couplePersonal/${uid}/favorites`;
			return onSnapshot(query(collection(db, path), limit(100)), (snap) => {
				cb(snap.docs.map((item) => ({
					noteId: item.id,
					coupleId: String(item.data().coupleId ?? ""),
					createdAtMs: toMillis(item.data().createdAt)
				})));
			}, () => cb([]));
		},
		async toggleFavoriteNote(uid, coupleId, noteId, isCurrentlyFavorite) {
			const path = `couplePersonal/${uid}/favorites/${noteId}`;
			try {
				if (isCurrentlyFavorite) await deleteDoc(Ye(db, path));
				else await setDoc(Ye(db, path), {
					coupleId,
					createdAt: serverTimestamp()
				});
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.WRITE, path);
			}
		},
		async submitSupportTicket(uid, category, subject, message) {
			const err = validateSupportTicket(subject, message, category);
			if (err) throw new Error(err);
			const path = "supportTickets";
			try {
				await addDoc(collection(db, path), {
					author: uid,
					category,
					subject: subject.trim(),
					message: message.trim(),
					createdAt: serverTimestamp()
				});
			} catch (error) {
				handleFirestoreError(auth, error, OperationType.CREATE, path);
			}
		}
	};
}
// src/couple/agoraCall.ts
async function fetchAgoraServerStatus() {
	try {
		const resp = await fetch(resolveApiUrl("/api/agora/config"), { method: "GET" });
		if (!resp.ok) return {
			configured: false,
			tokenAuthEnabled: false,
			provider: "agora"
		};
		const data = await resp.json();
		return {
			configured: Boolean(data.configured),
			tokenAuthEnabled: Boolean(data.tokenAuthEnabled),
			provider: "agora"
		};
	} catch {
		return {
			configured: false,
			tokenAuthEnabled: false,
			provider: "agora"
		};
	}
}
async function fetchAgoraJoinConfig(channelName, idToken, refreshIdToken) {
	if (!idToken) return null;
	const requestToken = async (bearer) => fetch(resolveApiUrl("/api/agora/token"), {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${bearer}`
		},
		body: JSON.stringify({ channelName })
	});
	let resp = await requestToken(idToken);
	if (resp.status === 401 && refreshIdToken) {
		const freshToken = await refreshIdToken();
		if (freshToken) resp = await requestToken(freshToken);
	}
	if (resp.status === 503) return null;
	const payload = await resp.json().catch(() => ({}));
	if (!resp.ok) throw new Error(payload.error || "Could not authorize Agora call session.");
	if (!payload.appId || !payload.channelName || !payload.uid) return null;
	return {
		configured: true,
		provider: "agora",
		appId: payload.appId,
		channelName: payload.channelName,
		uid: payload.uid,
		token: payload.token ?? null,
		tokenAuthEnabled: Boolean(payload.tokenAuthEnabled),
		expiresAtSec: Number(payload.expiresAtSec ?? 0)
	};
}
/**
* Lazy-loaded Agora RTC call controller implementing Jaanify's live voice/video interface.
* - Dynamically imports `agora-rtc-sdk-ng` only when a call starts so Chats boot speed stays instant
* - Exposes standard MediaStream tracks to ActiveCallOverlay (zero double-audio echo)
* - Supports instant camera flip, mic mute, camera toggle, and automatic token renewal
*/
var AgoraCallController = class {
	constructor(callbacks) {
		this.agoraSdk = null;
		this.client = null;
		this.localAudioTrack = null;
		this.localVideoTrack = null;
		this.remoteUsers = /* @__PURE__ */ new Map();
		this.extraPlayingAudioUids = /* @__PURE__ */ new Set();
		this.facingMode = "user";
		this.activeCameraDeviceId = null;
		this.activeChannelName = null;
		this.joined = false;
		this.closed = false;
		this.callbacks = callbacks;
	}
	getFacingMode() {
		return this.facingMode;
	}
	async loadSdk() {
		if (this.agoraSdk) return this.agoraSdk;
		const sdk = (await __vitePreload(() => import("./AgoraRTC_N-production-BQVPXMNB.js").then((m) => /* @__PURE__ */ __toESM(m.default, 1)), __vite__mapDeps([0,1]))).default;
		sdk.setLogLevel(3);
		this.agoraSdk = sdk;
		return sdk;
	}
	emitLocalStream() {
		if (this.closed) return;
		const tracks = [];
		const audioTrack = this.localAudioTrack?.getMediaStreamTrack();
		const videoTrack = this.localVideoTrack?.getMediaStreamTrack();
		if (audioTrack && audioTrack.readyState !== "ended") tracks.push(audioTrack);
		if (videoTrack && videoTrack.readyState !== "ended") tracks.push(videoTrack);
		this.callbacks.onLocalStream(tracks.length > 0 ? new MediaStream(tracks) : null);
	}
	emitRemoteStream() {
		if (this.closed) return;
		const tracks = [];
		let primaryAudioAttached = false;
		let primaryVideoAttached = false;
		for (const [remoteUid, media] of this.remoteUsers.entries()) {
			const aTrack = media.audioTrack?.getMediaStreamTrack();
			if (aTrack && aTrack.readyState !== "ended") {
				if (!primaryAudioAttached) {
					tracks.push(aTrack);
					primaryAudioAttached = true;
					if (this.extraPlayingAudioUids.has(remoteUid)) {
						media.audioTrack?.stop();
						this.extraPlayingAudioUids.delete(remoteUid);
					}
				} else if (!this.extraPlayingAudioUids.has(remoteUid)) {
					media.audioTrack?.play();
					this.extraPlayingAudioUids.add(remoteUid);
				}
			}
			const vTrack = media.videoTrack?.getMediaStreamTrack();
			if (!primaryVideoAttached && vTrack && vTrack.readyState !== "ended") {
				tracks.push(vTrack);
				primaryVideoAttached = true;
			}
		}
		this.callbacks.onRemoteStream(tracks.length > 0 ? new MediaStream(tracks) : null);
	}
	async queryMediaPermissionState(kind) {
		try {
			if (typeof navigator === "undefined" || !navigator.permissions?.query) return "unknown";
			return (await navigator.permissions.query({ name: kind })).state;
		} catch {
			return "unknown";
		}
	}
	async prepareLocalMedia(callType) {
		try {
			if (typeof navigator === "undefined" || typeof navigator.mediaDevices?.getUserMedia !== "function") return {
				stream: null,
				warning: "Microphone and camera access is unavailable in this browser. Open Jaanify over HTTPS to share live audio or video."
			};
			const AgoraRTC = await this.loadSdk();
			if (this.closed) return {
				stream: null,
				warning: null
			};
			const [micPerm, camPerm] = await Promise.all([this.queryMediaPermissionState("microphone"), callType === "video" ? this.queryMediaPermissionState("camera") : Promise.resolve("unknown")]);
			let micDenied = micPerm === "denied";
			let camDenied = callType === "video" && camPerm === "denied";
			let warning = null;
			AgoraRTC.setLogLevel(4);
			try {
				if (!micDenied) try {
					this.localAudioTrack = await AgoraRTC.createMicrophoneAudioTrack({
						AEC: true,
						ANS: true,
						AGC: true
					});
				} catch (err) {
					this.localAudioTrack = null;
					const text = err instanceof Error ? `${err.name} ${err.message}` : String(err);
					if (/PERMISSION_DENIED|NotAllowedError|Permission denied/i.test(text)) micDenied = true;
				}
				if (callType === "video" && !camDenied) try {
					this.localVideoTrack = await AgoraRTC.createCameraVideoTrack({
						encoderConfig: "720p_2",
						facingMode: this.facingMode
					});
				} catch (err) {
					const firstErr = err instanceof Error ? `${err.name} ${err.message}` : String(err);
					if (/PERMISSION_DENIED|NotAllowedError|Permission denied/i.test(firstErr)) {
						this.localVideoTrack = null;
						camDenied = true;
					} else try {
						this.localVideoTrack = await AgoraRTC.createCameraVideoTrack();
					} catch (retryErr) {
						this.localVideoTrack = null;
						const retryText = retryErr instanceof Error ? `${retryErr.name} ${retryErr.message}` : String(retryErr);
						if (/PERMISSION_DENIED|NotAllowedError|Permission denied/i.test(retryText)) camDenied = true;
					}
				}
			} finally {
				AgoraRTC.setLogLevel(3);
			}
			if (this.closed) {
				this.disposeLocalTracks();
				return {
					stream: null,
					warning: null
				};
			}
			this.emitLocalStream();
			if (!this.localAudioTrack && !this.localVideoTrack) {
				if (micDenied || camDenied) warning = "Microphone or camera permission is blocked. Enable access in your browser or phone settings to share live audio or video.";
				else warning = "Allow microphone and camera permissions in your browser to share live audio or video.";
				return {
					stream: null,
					warning
				};
			}
			if (!this.localAudioTrack && this.localVideoTrack) warning = micDenied ? "Microphone permission is blocked. Allow microphone access in settings so the other person can hear you." : "Microphone unavailable. Continuing with video only.";
			else if (callType === "video" && !this.localVideoTrack && this.localAudioTrack) warning = camDenied ? "Camera permission is blocked. Continuing with live voice audio." : "Camera unavailable. Continuing with live voice audio.";
			const combined = [];
			const aTrack = this.localAudioTrack?.getMediaStreamTrack();
			const vTrack = this.localVideoTrack?.getMediaStreamTrack();
			if (aTrack) combined.push(aTrack);
			if (vTrack) combined.push(vTrack);
			return {
				stream: combined.length > 0 ? new MediaStream(combined) : null,
				warning
			};
		} catch {
			return {
				stream: null,
				warning: "Allow microphone and camera permissions in your browser to share live audio or video."
			};
		}
	}
	async joinChannel(params) {
		if (this.closed) return;
		const AgoraRTC = await this.loadSdk();
		if (this.closed) return;
		this.activeChannelName = params.channelName;
		const client = AgoraRTC.createClient({
			mode: "rtc",
			codec: "vp8"
		});
		this.client = client;
		client.on("user-published", async (user, mediaType) => {
			if (this.closed || !this.client) return;
			try {
				await this.client.subscribe(user, mediaType);
				const key = String(user.uid);
				const entry = this.remoteUsers.get(key) ?? {};
				if (mediaType === "audio") entry.audioTrack = user.audioTrack;
				if (mediaType === "video") entry.videoTrack = user.videoTrack;
				this.remoteUsers.set(key, entry);
				this.emitRemoteStream();
				this.callbacks.onConnectionStateChange?.("connected");
			} catch {}
		});
		client.on("user-unpublished", (user, mediaType) => {
			const key = String(user.uid);
			const entry = this.remoteUsers.get(key);
			if (!entry) return;
			if (mediaType === "audio") {
				entry.audioTrack?.stop();
				this.extraPlayingAudioUids.delete(key);
				delete entry.audioTrack;
			}
			if (mediaType === "video") delete entry.videoTrack;
			if (!entry.audioTrack && !entry.videoTrack) this.remoteUsers.delete(key);
			else this.remoteUsers.set(key, entry);
			this.emitRemoteStream();
		});
		client.on("user-left", (user) => {
			const key = String(user.uid);
			this.remoteUsers.get(key)?.audioTrack?.stop();
			this.extraPlayingAudioUids.delete(key);
			this.remoteUsers.delete(key);
			this.emitRemoteStream();
		});
		client.on("connection-state-change", (curState) => {
			if (this.closed) return;
			if (curState === "CONNECTED") this.callbacks.onConnectionStateChange?.("connected");
			else if (curState === "CONNECTING") this.callbacks.onConnectionStateChange?.("connecting");
			else if (curState === "RECONNECTING") this.callbacks.onConnectionStateChange?.("disconnected");
			else if (curState === "DISCONNECTED") this.callbacks.onConnectionStateChange?.("closed");
		});
		client.on("token-privilege-will-expire", async () => {
			if (this.closed || !this.client || !this.activeChannelName || !this.callbacks.onRefreshToken) return;
			try {
				const freshToken = await this.callbacks.onRefreshToken(this.activeChannelName);
				if (freshToken && !this.closed && this.client) await this.client.renewToken(freshToken);
			} catch {}
		});
		this.callbacks.onConnectionStateChange?.("connecting");
		await client.join(params.appId, params.channelName, params.token || null, params.uid);
		if (this.closed) {
			await client.leave().catch(() => {});
			return;
		}
		this.joined = true;
		const toPublish = [];
		if (this.localAudioTrack) toPublish.push(this.localAudioTrack);
		if (this.localVideoTrack && this.localVideoTrack.enabled) toPublish.push(this.localVideoTrack);
		if (toPublish.length > 0) await client.publish(toPublish);
	}
	setMuted(muted) {
		if (!this.localAudioTrack) return;
		this.localAudioTrack.setMuted(muted).catch(() => {});
	}
	setVideoEnabled(enabled) {
		if (!this.localVideoTrack) return;
		this.localVideoTrack.setEnabled(enabled).then(async () => {
			if (this.closed) return;
			this.emitLocalStream();
			if (enabled && this.client && this.joined && this.localVideoTrack) {
				if (!this.client.localTracks.includes(this.localVideoTrack)) await this.client.publish(this.localVideoTrack).catch(() => {});
			}
		}).catch(() => {});
	}
	async switchCamera() {
		if (this.closed || !this.localVideoTrack) return null;
		const nextFacing = this.facingMode === "user" ? "environment" : "user";
		try {
			await this.localVideoTrack.setDevice({ facingMode: nextFacing });
			this.facingMode = nextFacing;
			this.emitLocalStream();
			return nextFacing;
		} catch {
			try {
				const cameras = await (await this.loadSdk()).getCameras();
				if (cameras.length < 2) return null;
				const nextCam = cameras[(cameras.findIndex((c) => c.deviceId === this.activeCameraDeviceId) + 1) % cameras.length];
				await this.localVideoTrack.setDevice(nextCam.deviceId);
				this.activeCameraDeviceId = nextCam.deviceId;
				this.facingMode = nextFacing;
				this.emitLocalStream();
				return nextFacing;
			} catch {
				return null;
			}
		}
	}
	disposeLocalTracks() {
		if (this.localAudioTrack) {
			try {
				this.localAudioTrack.stop();
				this.localAudioTrack.close();
			} catch {}
			this.localAudioTrack = null;
		}
		if (this.localVideoTrack) {
			try {
				this.localVideoTrack.stop();
				this.localVideoTrack.close();
			} catch {}
			this.localVideoTrack = null;
		}
	}
	close() {
		this.closed = true;
		this.joined = false;
		this.disposeLocalTracks();
		for (const entry of this.remoteUsers.values()) try {
			entry.audioTrack?.stop();
		} catch {}
		this.remoteUsers.clear();
		this.extraPlayingAudioUids.clear();
		if (this.client) {
			const leavingClient = this.client;
			this.client = null;
			leavingClient.leave().catch(() => {});
		}
		this.callbacks.onLocalStream(null);
		this.callbacks.onRemoteStream(null);
	}
};
// src/couple/agoraChannel.ts
function deriveAgoraChannelName(callId) {
	return `jaanify_call_${callId.replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 48) || "room"}`;
}
// src/couple/testBackend.ts
function normalizeSendOptions(options) {
	if (!options) return {};
	if (typeof options === "string") return { imageUrl: options };
	return options;
}
/**
* Localhost-only in-memory backend activated exclusively via `?testSession=<state>`
* during automated browser verification. Never exposed in production builds or UI.
*/
function resolveTestSessionPreset() {
	if (typeof window === "undefined") return null;
	const host = window.location.hostname;
	if (host !== "localhost" && host !== "127.0.0.1") return null;
	const param = new URLSearchParams(window.location.search).get("testSession");
	if (param === "unconnected" || param === "pending" || param === "connected" || param === "phone_auth" || param === "admin") return param;
	return null;
}
function createTestBackend(preset) {
	const listeners = /* @__PURE__ */ new Set();
	const notify = () => listeners.forEach((fn) => fn());
	const isAdminPreset = preset === "admin";
	const userA = isAdminPreset ? {
		uid: "uid_account_a_7x92",
		email: "wajahaturrehman2395@gmail.com",
		phoneNumber: "+923001234567",
		displayName: "Wajahat Admin",
		emailVerified: true,
		providers: ["password", "phone"]
	} : {
		uid: "uid_account_a_7x92",
		email: "account.a@jaanify.test",
		phoneNumber: null,
		displayName: "Zara",
		emailVerified: false,
		providers: ["password"]
	};
	const partnerUid = "uid_account_b_4k18";
	const friend1Uid = "uid_ayesha_k901";
	const friend2Uid = "uid_ahmed_r552";
	const friend3Uid = "uid_sara_m318";
	let currentUser = preset === "phone_auth" ? null : userA;
	let pendingPhoneVerification = null;
	let pendingLinkPhoneVerification = null;
	const memberships = /* @__PURE__ */ new Map();
	const couples = /* @__PURE__ */ new Map();
	const incomingInvites = /* @__PURE__ */ new Map();
	const outgoingInvites = /* @__PURE__ */ new Map();
	const profiles = /* @__PURE__ */ new Map();
	const directory = /* @__PURE__ */ new Map();
	const directChats = /* @__PURE__ */ new Map();
	const directMessages = /* @__PURE__ */ new Map();
	const groupChats = /* @__PURE__ */ new Map();
	const groupMessages = /* @__PURE__ */ new Map();
	const selfMessages = /* @__PURE__ */ new Map();
	const calls = /* @__PURE__ */ new Map();
	const callCandidates = /* @__PURE__ */ new Map();
	const separationRequests = /* @__PURE__ */ new Map();
	const verifications = /* @__PURE__ */ new Map();
	const privacySettings = /* @__PURE__ */ new Map();
	const messagesByCouple = /* @__PURE__ */ new Map();
	const entriesByCouple = /* @__PURE__ */ new Map();
	const remindersByUser = /* @__PURE__ */ new Map();
	const favoritesByUser = /* @__PURE__ */ new Map();
	const entitlements = /* @__PURE__ */ new Map();
	const now = Date.now();
	profiles.set(userA.uid, {
		...PROFILE_DEFAULTS,
		name: "Zara",
		username: "zara_khan",
		nickname: "Zee",
		birthday: "1998-08-14",
		bio: "Life is better together ✨ Design, chai & weekend road trips.",
		occupation: "Product Designer",
		hobbies: "Photography, sketching, café hopping",
		interests: "UI craft, indie films, travel",
		food: "Biryani & Matcha",
		color: "Rose Pink",
		music: "Acoustic & Lo-fi",
		places: "Hunza & Istanbul",
		phone: "+92 300 1234567",
		email: "zara@jaanify.app",
		city: "Lahore, Pakistan",
		website: "https://zara.design",
		relationshipStatus: "In a relationship",
		shared: true,
		updatedAtMs: now
	});
	profiles.set(partnerUid, {
		...PROFILE_DEFAULTS,
		name: "Hamza",
		username: "hamza_ali",
		nickname: "Ham",
		birthday: "1997-03-22",
		bio: "Building cool apps & making the best late-night chai.",
		occupation: "Software Engineer",
		food: "Ramen & Mango Lassi",
		color: "Deep Plum",
		city: "Lahore, Pakistan",
		phone: "+92 321 9876543",
		email: "hamza@jaanify.app",
		preferences: JSON.stringify([{
			kind: "Like",
			category: "Food",
			text: "Late-night chai runs"
		}, {
			kind: "Dislike",
			category: "Other",
			text: "Spoilers before movie night"
		}]),
		shared: true,
		updatedAtMs: now
	});
	const strangerUid = "uid_omar_z774";
	directory.set(userA.uid, {
		uid: userA.uid,
		name: "Zara",
		username: "zara_khan",
		phone: "+923001234567",
		email: "zara@jaanify.app",
		photo: "",
		bio: "Life is better together ✨ Design, chai & weekend road trips.",
		verified: true,
		online: true,
		lastSeenMs: now,
		hasPartner: preset === "connected",
		partnerUid: preset === "connected" ? partnerUid : void 0,
		partnerName: preset === "connected" ? "Hamza" : void 0,
		showPartnerOnProfile: true
	});
	directory.set(partnerUid, {
		uid: partnerUid,
		name: "Hamza",
		username: "hamza_ali",
		phone: "+923219876543",
		email: "hamza@jaanify.app",
		photo: "",
		bio: "Building cool apps",
		verified: true,
		online: false,
		lastSeenMs: now - 3e5,
		hasPartner: preset === "connected",
		partnerUid: preset === "connected" ? userA.uid : void 0,
		partnerName: preset === "connected" ? "Zara" : void 0,
		showPartnerOnProfile: true
	});
	directory.set(friend1Uid, {
		uid: friend1Uid,
		name: "Ayesha Khan",
		username: "ayesha_k",
		phone: "+923015558899",
		email: "ayesha.khan@jaanify.test",
		photo: "",
		bio: "Coffee & books",
		verified: true,
		online: true,
		lastSeenMs: now,
		hasPartner: true,
		partnerName: "Bilal Ahmed",
		showPartnerOnProfile: true
	});
	directory.set(friend2Uid, {
		uid: friend2Uid,
		name: "Ahmed Raza",
		username: "ahmed_raza",
		phone: "+923215551122",
		email: "ahmed.raza@jaanify.test",
		photo: "",
		bio: "Photography & travel",
		verified: false,
		online: false,
		lastSeenMs: now - 108e5,
		hasPartner: false,
		showPartnerOnProfile: true
	});
	directory.set(friend3Uid, {
		uid: friend3Uid,
		name: "Sara Malik",
		username: "sara_malik",
		phone: "+923335559900",
		email: "sara.malik@jaanify.test",
		photo: "",
		bio: "UX & Design",
		verified: true,
		online: true,
		lastSeenMs: now - 1728e5,
		hasPartner: true,
		partnerName: "Usman Tariq",
		showPartnerOnProfile: true
	});
	directory.set(strangerUid, {
		uid: strangerUid,
		name: "Omar Farooq",
		username: "omar_f",
		phone: "+923455550011",
		email: "omar.farooq@jaanify.test",
		photo: "",
		bio: "Architect & coffee enthusiast",
		verified: true,
		online: true,
		lastSeenMs: now - 6e5,
		hasPartner: true,
		partnerName: "Hina Shah",
		showPartnerOnProfile: true
	});
	const sampleIdImage = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC";
	const sampleSelfieImage = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFElEQVR42mNkYGD4z0AEYBxVCA8AAP//AwB5tQH+QAAAAABJRU5ErkJggg==";
	verifications.set(userA.uid, {
		uid: userA.uid,
		status: isAdminPreset ? "verified" : "unverified",
		idDocType: "CNIC / National ID",
		idDocPreview: isAdminPreset ? sampleIdImage : "",
		selfiePreview: isAdminPreset ? sampleSelfieImage : "",
		submittedAtMs: isAdminPreset ? now - 12096e5 : null,
		applicantName: userA.displayName,
		applicantEmail: userA.email,
		applicantPhone: userA.phoneNumber ?? "",
		emailVerified: userA.emailVerified,
		phoneVerified: Boolean(userA.phoneNumber)
	});
	verifications.set(friend2Uid, {
		uid: friend2Uid,
		status: "pending",
		idDocType: "CNIC / National ID",
		idDocPreview: sampleIdImage,
		selfiePreview: sampleSelfieImage,
		submittedAtMs: now - 36e5,
		applicantName: "Ahmed Raza",
		applicantEmail: "ahmed.raza@jaanify.test",
		applicantPhone: "+923215551122",
		emailVerified: true,
		phoneVerified: true,
		reviewedBy: "",
		reviewNote: ""
	});
	verifications.set(friend1Uid, {
		uid: friend1Uid,
		status: "verified",
		idDocType: "Passport",
		idDocPreview: sampleIdImage,
		selfiePreview: sampleSelfieImage,
		submittedAtMs: now - 5184e5,
		applicantName: "Ayesha Khan",
		applicantEmail: "ayesha.khan@jaanify.test",
		applicantPhone: "+923015558899",
		emailVerified: true,
		phoneVerified: true,
		reviewedAtMs: now - 432e6,
		reviewedBy: "wajahaturrehman2395@gmail.com",
		reviewNote: "Passport photo and selfie match cleanly."
	});
	selfMessages.set(userA.uid, [{
		id: "self-1",
		text: "Book weekend dinner reservation for Saturday night.",
		author: userA.uid,
		createdAtMs: now - 54e5,
		readBy: [userA.uid],
		starredBy: [userA.uid],
		hiddenBy: [],
		deletedFor: []
	}]);
	if (preset === "connected" || preset === "unconnected" || preset === "admin") {
		const chatAyeshaId = buildDirectChatId(userA.uid, friend1Uid);
		directChats.set(chatAyeshaId, {
			id: chatAyeshaId,
			participants: [userA.uid, friend1Uid],
			participantNames: {
				[userA.uid]: "Zara",
				[friend1Uid]: "Ayesha Khan"
			},
			participantPhotos: {
				[userA.uid]: "",
				[friend1Uid]: ""
			},
			lastMessageText: "Ki haal hain? Ready for coffee?",
			lastMessageAtMs: now - 36e5,
			lastMessageAuthor: friend1Uid,
			archivedBy: [],
			lockedBy: [],
			hiddenBy: [],
			mutedBy: [],
			pinnedBy: [],
			unreadBy: {
				[userA.uid]: 2,
				[friend1Uid]: 0
			}
		});
		directMessages.set(chatAyeshaId, [{
			id: "dmsg-1",
			text: "Ki haal hain? Ready for coffee?",
			author: friend1Uid,
			authorName: "Ayesha Khan",
			createdAtMs: now - 36e5,
			readBy: [friend1Uid],
			starredBy: [userA.uid],
			reactions: { [userA.uid]: "❤️" },
			hiddenBy: [],
			deletedFor: []
		}]);
		const chatAhmedId = buildDirectChatId(userA.uid, friend2Uid);
		directChats.set(chatAhmedId, {
			id: chatAhmedId,
			participants: [userA.uid, friend2Uid],
			participantNames: {
				[userA.uid]: "Zara",
				[friend2Uid]: "Ahmed Raza"
			},
			participantPhotos: {
				[userA.uid]: "",
				[friend2Uid]: ""
			},
			lastMessageText: "Hey! How are you doing?",
			lastMessageAtMs: now - 72e5,
			lastMessageAuthor: friend2Uid,
			archivedBy: [],
			lockedBy: [],
			hiddenBy: [],
			mutedBy: [],
			pinnedBy: [],
			unreadBy: {
				[userA.uid]: 1,
				[friend2Uid]: 0
			}
		});
		directMessages.set(chatAhmedId, [{
			id: "dmsg-2",
			text: "Hey! How are you doing?",
			author: friend2Uid,
			authorName: "Ahmed Raza",
			createdAtMs: now - 72e5,
			readBy: [friend2Uid],
			starredBy: [],
			hiddenBy: [],
			deletedFor: []
		}]);
		const groupSquadId = "grp_weekend_squad";
		groupChats.set(groupSquadId, {
			id: groupSquadId,
			name: "Weekend Squad",
			description: "Dinner plans, trips & weekend hangouts",
			photo: "",
			createdBy: userA.uid,
			adminUids: [userA.uid],
			memberUids: [
				userA.uid,
				friend1Uid,
				friend2Uid,
				friend3Uid
			],
			memberNames: {
				[userA.uid]: "Zara",
				[friend1Uid]: "Ayesha Khan",
				[friend2Uid]: "Ahmed Raza",
				[friend3Uid]: "Sara Malik"
			},
			memberPhotos: {
				[userA.uid]: "",
				[friend1Uid]: "",
				[friend2Uid]: "",
				[friend3Uid]: ""
			},
			lastMessageText: "Count me in for Saturday dinner at 8!",
			lastMessageAtMs: now - 24e5,
			lastMessageAuthor: friend3Uid,
			lastMessageAuthorName: "Sara Malik",
			archivedBy: [],
			lockedBy: [],
			hiddenBy: [],
			mutedBy: [],
			pinnedBy: [userA.uid],
			unreadBy: {
				[userA.uid]: 1,
				[friend1Uid]: 0,
				[friend2Uid]: 0,
				[friend3Uid]: 0
			},
			createdAtMs: now - 432e6
		});
		groupMessages.set(groupSquadId, [{
			id: "gmsg-1",
			text: "Hey everyone! Are we still on for dinner this Saturday?",
			author: friend1Uid,
			authorName: "Ayesha Khan",
			createdAtMs: now - 32e5,
			readBy: [friend1Uid, userA.uid],
			starredBy: [],
			hiddenBy: [],
			deletedFor: []
		}, {
			id: "gmsg-2",
			text: "Count me in for Saturday dinner at 8!",
			author: friend3Uid,
			authorName: "Sara Malik",
			createdAtMs: now - 24e5,
			readBy: [friend3Uid],
			replyToId: "gmsg-1",
			replyToAuthor: "Ayesha Khan",
			replyToText: "Hey everyone! Are we still on for dinner this Saturday?",
			reactions: { [userA.uid]: "👍" },
			starredBy: [userA.uid],
			hiddenBy: [],
			deletedFor: []
		}]);
		const groupFamilyId = "grp_family_circle";
		groupChats.set(groupFamilyId, {
			id: groupFamilyId,
			name: "Family Circle",
			description: "Daily check-ins and family updates",
			photo: "",
			createdBy: partnerUid,
			adminUids: [partnerUid, userA.uid],
			memberUids: [
				userA.uid,
				partnerUid,
				friend1Uid
			],
			memberNames: {
				[userA.uid]: "Zara",
				[partnerUid]: "Hamza",
				[friend1Uid]: "Ayesha Khan"
			},
			memberPhotos: {
				[userA.uid]: "",
				[partnerUid]: "",
				[friend1Uid]: ""
			},
			lastMessageText: "Sunday brunch at noon!",
			lastMessageAtMs: now - 96e5,
			lastMessageAuthor: partnerUid,
			lastMessageAuthorName: "Hamza",
			archivedBy: [],
			lockedBy: [],
			hiddenBy: [],
			mutedBy: [],
			pinnedBy: [],
			unreadBy: {
				[userA.uid]: 0,
				[partnerUid]: 0,
				[friend1Uid]: 0
			},
			createdAtMs: now - 10368e5
		});
		groupMessages.set(groupFamilyId, [{
			id: "gmsg-3",
			text: "Sunday brunch at noon!",
			author: partnerUid,
			authorName: "Hamza",
			createdAtMs: now - 96e5,
			readBy: [partnerUid, userA.uid],
			starredBy: [],
			hiddenBy: [],
			deletedFor: []
		}]);
		calls.set("call-1", {
			id: "call-1",
			participants: [partnerUid, userA.uid],
			callerUid: partnerUid,
			callerName: "Hamza",
			callerPhoto: "",
			calleeUid: userA.uid,
			calleeName: "Zara",
			calleePhoto: "",
			callType: "video",
			status: "ended",
			createdAtMs: now - 18e5,
			startedAtMs: now - 179e4,
			endedAtMs: now - 1036e3,
			durationSec: 754
		});
		calls.set("call-2", {
			id: "call-2",
			participants: [
				userA.uid,
				friend1Uid,
				friend2Uid,
				friend3Uid
			],
			callerUid: userA.uid,
			callerName: "Zara",
			callerPhoto: "",
			calleeUid: friend1Uid,
			calleeName: "Weekend Squad",
			calleePhoto: "",
			callType: "audio",
			status: "ended",
			isGroupCall: true,
			groupId: groupSquadId,
			groupName: "Weekend Squad",
			createdAtMs: now - 52e5,
			startedAtMs: now - 519e4,
			endedAtMs: now - 4938e3,
			durationSec: 252
		});
		calls.set("call-3", {
			id: "call-3",
			participants: [friend2Uid, userA.uid],
			callerUid: friend2Uid,
			callerName: "Ahmed Raza",
			callerPhoto: "",
			calleeUid: userA.uid,
			calleeName: "Zara",
			calleePhoto: "",
			callType: "audio",
			status: "missed",
			createdAtMs: now - 124e5,
			durationSec: 0
		});
	}
	remindersByUser.set(userA.uid, [{
		id: "rem-1",
		title: "Renew passport before trip",
		description: "Bring printed photos to the appointment",
		author: userA.uid,
		createdAtMs: now - 36e5,
		updatedAtMs: now - 36e5,
		whenMs: now + 864e5,
		snoozeUntilMs: null,
		repeat: "None",
		priority: "High",
		notify: true,
		completed: false
	}]);
	if (preset === "pending") {
		outgoingInvites.set(userA.uid, [{
			recipientUid: partnerUid,
			createdAtMs: now - 3e5
		}]);
		incomingInvites.set(userA.uid, [{
			senderUid: "uid_partner_c_91m2",
			createdAtMs: now - 12e4
		}]);
	}
	if (preset === "connected") {
		const coupleId = "couple_live_001";
		couples.set(coupleId, {
			id: coupleId,
			first: userA.uid,
			second: partnerUid,
			active: true,
			startDate: "2026-06-14",
			createdAtMs: now - 15552e6
		});
		memberships.set(userA.uid, { coupleId });
		memberships.set(partnerUid, { coupleId });
		messagesByCouple.set(coupleId, [
			{
				id: "msg-1",
				text: "Just landed! Ready to plan our weekend dinner?",
				author: partnerUid,
				authorName: "Hamza",
				createdAtMs: now - 6e5,
				readBy: [partnerUid, userA.uid],
				starredBy: [userA.uid],
				hiddenBy: [],
				deletedFor: []
			},
			{
				id: "msg-2",
				text: "Yes! I added the anniversary date to Couple Space too.",
				author: userA.uid,
				authorName: "Zara",
				createdAtMs: now - 24e4,
				readBy: [userA.uid, partnerUid],
				reactions: { [partnerUid]: "❤️" },
				starredBy: [],
				hiddenBy: [],
				deletedFor: []
			},
			{
				id: "msg-3",
				text: "See you at 8 PM tonight!",
				author: userA.uid,
				authorName: "Zara",
				createdAtMs: now - 9e4,
				readBy: [userA.uid],
				starredBy: [],
				hiddenBy: [],
				deletedFor: []
			}
		]);
		entriesByCouple.set(coupleId, {
			dates: [{
				id: "date-1",
				title: "First Anniversary",
				description: "Dinner at our rooftop spot",
				author: userA.uid,
				category: "Anniversary",
				date: "2027-06-14",
				annual: true,
				reminder: "Week before",
				createdAtMs: now - 5e5,
				updatedAtMs: now - 5e5
			}],
			memories: [{
				id: "mem-1",
				title: "Sunset walk by the lake",
				description: "Talked for three hours straight with warm chai.",
				author: userA.uid,
				date: "2026-10-03",
				location: "Lahore",
				createdAtMs: now - 4e5,
				updatedAtMs: now - 4e5
			}],
			wishlist: [{
				id: "wish-1",
				title: "Weekend trip to Hunza",
				description: "Spring blossom season itinerary",
				author: partnerUid,
				category: "Travel",
				price: "",
				priority: "High",
				date: "2027-04-10",
				completed: false,
				image: "",
				createdAtMs: now - 3e5,
				updatedAtMs: now - 3e5
			}],
			goals: [{
				id: "goal-1",
				title: "Cook 12 new recipes together",
				description: "One homemade dinner every Sunday",
				author: userA.uid,
				category: "Home",
				startDate: "2026-09-01",
				date: "2027-03-01",
				progress: 65,
				status: "In progress",
				milestones: "Completed 8 of 12 dinners",
				completedDate: "",
				createdAtMs: now - 2e5,
				updatedAtMs: now - 2e5
			}],
			notes: [{
				id: "note-1",
				title: "Proud of you today",
				description: "Thank you for always listening and cheering me on.",
				author: partnerUid,
				background: "Rose",
				replyTo: "",
				createdAtMs: now - 15e4,
				updatedAtMs: now - 15e4
			}]
		});
	}
	let seq = 100;
	const nextId = (prefix) => `${prefix}-${++seq}`;
	const subscribe = (emit) => {
		listeners.add(emit);
		emit();
		return () => {
			listeners.delete(emit);
		};
	};
	function getMessageList(scope, threadId) {
		if (scope === "partner") return messagesByCouple.get(threadId) ?? [];
		if (scope === "direct") return directMessages.get(threadId) ?? [];
		if (scope === "group") return groupMessages.get(threadId) ?? [];
		return selfMessages.get(threadId) ?? [];
	}
	function setMessageList(scope, threadId, next) {
		if (scope === "partner") messagesByCouple.set(threadId, next);
		else if (scope === "direct") directMessages.set(threadId, next);
		else if (scope === "group") groupMessages.set(threadId, next);
		else selfMessages.set(threadId, next);
	}
	function buildMessageObject(prefix, authorUid, text, opts) {
		return {
			id: nextId(prefix),
			text: text.trim(),
			imageUrl: opts.imageUrl,
			audioUrl: opts.audioUrl,
			audioDurationSec: opts.audioDurationSec,
			author: authorUid,
			authorName: opts.authorName,
			createdAtMs: Date.now(),
			readBy: [authorUid],
			replyToId: opts.replyTo?.id,
			replyToText: opts.replyTo?.text.slice(0, 140),
			replyToAuthor: opts.replyTo?.authorName.slice(0, 80),
			forwarded: opts.forwarded,
			reactions: {},
			starredBy: [],
			hiddenBy: [],
			deletedFor: [],
			deletedForEveryone: false
		};
	}
	return {
		mode: "test",
		projectId: "jaanify-prod",
		subscribeAuth(cb) {
			return subscribe(() => cb(currentUser));
		},
		async signIn(email) {
			currentUser = {
				...userA,
				email: email.trim() || userA.email,
				needsProfileSetup: false
			};
			notify();
		},
		async signInWithGoogle() {
			currentUser = {
				...userA,
				email: userA.email || "account.a@gmail.com",
				emailVerified: true,
				providers: ["google.com"],
				needsProfileSetup: false
			};
			const dir = directory.get(currentUser.uid);
			if (dir) directory.set(currentUser.uid, {
				...dir,
				emailVerified: true
			});
			notify();
		},
		async signUp(fullName, email) {
			currentUser = {
				...userA,
				displayName: fullName.trim(),
				email: email.trim(),
				providers: ["password"],
				needsProfileSetup: false
			};
			notify();
		},
		async requestPasswordReset() {},
		async startPhoneSignIn(e164Phone) {
			const err = validatePhoneNumber(e164Phone);
			if (err) throw new Error(err);
			const id = `test_ver_${Date.now()}`;
			pendingPhoneVerification = {
				id,
				phone: e164Phone.trim()
			};
			return id;
		},
		async verifyPhoneCode(verificationId, code) {
			const err = validateOtpCode(code);
			if (err) throw new Error(err);
			if (!pendingPhoneVerification || pendingPhoneVerification.id !== verificationId) throw new Error("Verification session expired. Request a fresh SMS code.");
			if (code.trim() === "000000") throw new Error("Incorrect 6-digit verification code. Check the SMS and try again.");
			currentUser = {
				uid: userA.uid,
				email: "",
				phoneNumber: pendingPhoneVerification.phone,
				displayName: "",
				emailVerified: false,
				providers: ["phone"],
				needsProfileSetup: true
			};
			pendingPhoneVerification = null;
			notify();
			return { isNewProfile: true };
		},
		async completePhoneOnboarding(displayName, optionalEmail, optionalPassword) {
			if (!currentUser) throw new Error("Sign in with your phone number first.");
			const cleanName = displayName.trim().slice(0, 100);
			if (!cleanName) throw new Error("Enter your display name to continue.");
			const cleanEmail = (optionalEmail ?? "").trim();
			const cleanPass = optionalPassword ?? "";
			if (cleanEmail || cleanPass) {
				if (!cleanEmail) throw new Error("Enter an email address or leave both optional fields empty.");
				if (cleanPass.length < 6) throw new Error("Optional password must be at least 6 characters.");
			}
			const nextProviders = cleanEmail ? ["phone", "password"] : ["phone"];
			currentUser = {
				...currentUser,
				displayName: cleanName,
				email: cleanEmail,
				providers: nextProviders,
				needsProfileSetup: false
			};
			profiles.set(currentUser.uid, {
				...profiles.get(currentUser.uid) ?? PROFILE_DEFAULTS,
				name: cleanName,
				updatedAtMs: Date.now()
			});
			notify();
		},
		async linkOptionalEmailPassword(email, password) {
			if (!currentUser) throw new Error("You must be signed in first.");
			const cleanEmail = email.trim();
			if (!cleanEmail) throw new Error("Enter a valid email address.");
			if (password.length < 6) throw new Error("Use a password with at least 6 characters.");
			currentUser = {
				...currentUser,
				email: cleanEmail,
				emailVerified: false,
				providers: Array.from(/* @__PURE__ */ new Set([...currentUser.providers, "password"]))
			};
			notify();
		},
		async linkGoogleAccount() {
			if (!currentUser) throw new Error("You must be signed in first.");
			const nextEmail = currentUser.email || "zara.jaanify@gmail.com";
			currentUser = {
				...currentUser,
				email: nextEmail,
				emailVerified: true,
				providers: Array.from(/* @__PURE__ */ new Set([...currentUser.providers, "google.com"]))
			};
			const dir = directory.get(currentUser.uid);
			if (dir) directory.set(currentUser.uid, {
				...dir,
				emailVerified: true
			});
			notify();
		},
		async sendEmailVerificationLink() {
			if (!currentUser) throw new Error("You must be signed in first.");
			if (!currentUser.email) throw new Error("Add an email address to your account first.");
		},
		async getCustomVerificationConfig() {
			return {
				emailConfigured: true,
				emailProvider: "resend",
				phoneConfigured: true,
				phoneProvider: "twilio",
				firebaseAdminConfigured: true
			};
		},
		async sendEmailVerificationOtp(email) {
			if (!currentUser) throw new Error("You must be signed in first.");
			const targetEmail = (currentUser.email || email || "").trim();
			if (!targetEmail) throw new Error("Enter an email address to verify.");
			if (!currentUser.email) {
				const emailErr = validateEmailAddress(targetEmail);
				if (emailErr) throw new Error(emailErr);
			} else if (currentUser.emailVerified) return {
				sent: false,
				alreadyVerified: true,
				email: targetEmail
			};
			return {
				sent: true,
				alreadyVerified: false,
				email: targetEmail,
				resendCooldownSec: 30,
				testPreviewCode: "123456"
			};
		},
		async confirmEmailVerificationOtp(code, email) {
			if (!currentUser) throw new Error("You must be signed in first.");
			const targetEmail = (currentUser.email || email || "").trim();
			if (!targetEmail) throw new Error("Enter an email address to verify.");
			if (!currentUser.email) {
				const emailErr = validateEmailAddress(targetEmail);
				if (emailErr) throw new Error(emailErr);
			}
			const otpError = validateOtpCode(code);
			if (otpError) throw new Error(otpError);
			if (code.trim() !== "123456") throw new Error("Incorrect 6-digit email code. In Test Mode use 123456.");
			currentUser = {
				...currentUser,
				email: currentUser.email || targetEmail,
				emailVerified: true
			};
			const dir = directory.get(currentUser.uid);
			if (dir) directory.set(currentUser.uid, {
				...dir,
				email: currentUser.email,
				emailVerified: true,
				phoneVerified: Boolean(currentUser.phoneNumber)
			});
			notify();
			return {
				verified: true,
				email: targetEmail,
				firebaseAuthSynced: true
			};
		},
		async sendCustomPhoneOtp(e164Phone) {
			if (!currentUser) throw new Error("You must be signed in first.");
			const cleanPhone = e164Phone.trim();
			const err = validatePhoneNumber(cleanPhone);
			if (err) throw new Error(err);
			return {
				sent: true,
				phone: cleanPhone,
				resendCooldownSec: 30,
				testPreviewCode: "123456"
			};
		},
		async confirmCustomPhoneOtp(e164Phone, code) {
			if (!currentUser) throw new Error("You must be signed in first.");
			const cleanPhone = e164Phone.trim();
			const err = validatePhoneNumber(cleanPhone);
			if (err) throw new Error(err);
			const otpError = validateOtpCode(code);
			if (otpError) throw new Error(otpError);
			if (code.trim() !== "123456") throw new Error("Incorrect 6-digit SMS code. In Test Mode use 123456.");
			currentUser = {
				...currentUser,
				phoneNumber: cleanPhone,
				providers: Array.from(/* @__PURE__ */ new Set([...currentUser.providers, "phone"]))
			};
			const dir = directory.get(currentUser.uid);
			if (dir) directory.set(currentUser.uid, {
				...dir,
				phone: cleanPhone,
				phoneVerified: true,
				emailVerified: Boolean(currentUser.emailVerified)
			});
			notify();
			return {
				verified: true,
				phone: cleanPhone,
				firebaseAuthSynced: true
			};
		},
		async refreshAuthUser() {
			if (!currentUser) return null;
			if (currentUser.email) {
				currentUser = {
					...currentUser,
					emailVerified: true
				};
				const dir = directory.get(currentUser.uid);
				if (dir) directory.set(currentUser.uid, {
					...dir,
					emailVerified: true,
					phoneVerified: Boolean(currentUser.phoneNumber)
				});
				notify();
			}
			return currentUser;
		},
		async startLinkPhoneNumber(e164Phone) {
			if (!currentUser) throw new Error("You must be signed in first.");
			const err = validatePhoneNumber(e164Phone);
			if (err) throw new Error(err);
			const id = `test_link_phone_${Date.now()}`;
			pendingLinkPhoneVerification = {
				id,
				phone: e164Phone.trim()
			};
			return id;
		},
		async confirmLinkPhoneNumber(verificationId, code) {
			if (!currentUser) throw new Error("You must be signed in first.");
			const err = validateOtpCode(code);
			if (err) throw new Error(err);
			if (!pendingLinkPhoneVerification || pendingLinkPhoneVerification.id !== verificationId) throw new Error("SMS session expired. Request a fresh 6-digit code.");
			if (code.trim() === "000000") throw new Error("Incorrect 6-digit verification code. Check the SMS and try again.");
			const verifiedPhone = pendingLinkPhoneVerification.phone;
			pendingLinkPhoneVerification = null;
			currentUser = {
				...currentUser,
				phoneNumber: verifiedPhone,
				providers: Array.from(/* @__PURE__ */ new Set([...currentUser.providers, "phone"]))
			};
			const prof = profiles.get(currentUser.uid) ?? {
				...PROFILE_DEFAULTS,
				name: currentUser.displayName
			};
			profiles.set(currentUser.uid, {
				...prof,
				phone: verifiedPhone,
				updatedAtMs: Date.now()
			});
			const dir = directory.get(currentUser.uid);
			if (dir) directory.set(currentUser.uid, {
				...dir,
				phoneVerified: true
			});
			notify();
		},
		async logout() {
			currentUser = null;
			notify();
		},
		async deleteAccount(uid, currentPassword, activeCoupleId) {
			if (currentUser?.providers.includes("password") && !currentPassword) throw new Error("Enter your current password to confirm deletion.");
			if (activeCoupleId) {
				const couple = couples.get(activeCoupleId);
				if (couple) couples.set(activeCoupleId, {
					...couple,
					active: false,
					endedAtMs: Date.now()
				});
			}
			profiles.delete(uid);
			remindersByUser.delete(uid);
			favoritesByUser.delete(uid);
			currentUser = null;
			notify();
		},
		async syncDirectoryProfile(uid, profile) {
			const existing = directory.get(uid) ?? {
				uid,
				name: "Jaanify User",
				username: "",
				photo: "",
				bio: "",
				verified: false,
				online: true,
				lastSeenMs: Date.now()
			};
			directory.set(uid, {
				...existing,
				...profile,
				lastSeenMs: Date.now()
			});
			notify();
		},
		subscribeDirectoryUsers(currentUid, cb) {
			const emit = () => {
				cb(Array.from(directory.values()).filter((u) => u.uid !== currentUid).sort((a, b) => {
					if (a.online !== b.online) return a.online ? -1 : 1;
					return a.name.localeCompare(b.name);
				}));
			};
			emit();
			listeners.add(emit);
			return () => listeners.delete(emit);
		},
		async searchUsers(queryText, currentUid) {
			const clean = queryText.trim();
			const all = Array.from(directory.values()).filter((u) => u.uid !== currentUid);
			if (!clean) return all;
			return all.filter((u) => matchDirectoryUserByQuery(u, clean));
		},
		subscribeDirectChats(uid, cb) {
			return subscribe(() => {
				cb(Array.from(directChats.values()).filter((c) => c.participants.includes(uid)).sort((a, b) => (b.lastMessageAtMs ?? 0) - (a.lastMessageAtMs ?? 0)));
			});
		},
		async openOrCreateDirectChat(currentUid, currentName, currentPhoto, target) {
			const chatId = buildDirectChatId(currentUid, target.uid);
			const existing = directChats.get(chatId);
			if (existing) return existing;
			const chat = {
				id: chatId,
				participants: currentUid < target.uid ? [currentUid, target.uid] : [target.uid, currentUid],
				participantNames: {
					[currentUid]: currentName,
					[target.uid]: target.name
				},
				participantPhotos: {
					[currentUid]: currentPhoto,
					[target.uid]: target.photo
				},
				lastMessageText: "",
				lastMessageAtMs: Date.now(),
				lastMessageAuthor: "",
				archivedBy: [],
				lockedBy: [],
				hiddenBy: [],
				mutedBy: [],
				pinnedBy: [],
				unreadBy: {
					[currentUid]: 0,
					[target.uid]: 0
				}
			};
			directChats.set(chatId, chat);
			directMessages.set(chatId, []);
			notify();
			return chat;
		},
		subscribeDirectMessages(chatId, cb) {
			return subscribe(() => cb([...directMessages.get(chatId) ?? []]));
		},
		async sendDirectMessage(chatId, authorUid, recipientUid, text, options) {
			const opts = normalizeSendOptions(options);
			const err = validateMessageText(text, Boolean(opts.imageUrl || opts.audioUrl));
			if (err) throw new Error(err);
			if (opts.imageUrl && !isAcceptedImageSource(opts.imageUrl)) throw new Error("Invalid image attachment.");
			if (opts.audioUrl && !isAcceptedAudioSource(opts.audioUrl)) throw new Error("Invalid voice note attachment.");
			const list = directMessages.get(chatId) ?? [];
			const created = buildMessageObject("dmsg", authorUid, text, opts);
			directMessages.set(chatId, [...list, created]);
			const chat = directChats.get(chatId);
			if (chat) {
				const preview = text.trim() || (opts.audioUrl ? "🎤 Voice message" : opts.imageUrl ? "📷 Photo" : "");
				directChats.set(chatId, {
					...chat,
					lastMessageText: preview,
					lastMessageAtMs: created.createdAtMs,
					lastMessageAuthor: authorUid,
					unreadBy: {
						...chat.unreadBy,
						[recipientUid]: (chat.unreadBy[recipientUid] ?? 0) + 1
					}
				});
			}
			notify();
		},
		async markDirectChatRead(chatId, uid) {
			const chat = directChats.get(chatId);
			if (!chat) return;
			directChats.set(chatId, {
				...chat,
				unreadBy: {
					...chat.unreadBy,
					[uid]: 0
				}
			});
			notify();
		},
		async toggleDirectChatArchive(chatId, uid, archived) {
			await this.toggleDirectChatFlag(chatId, uid, "archivedBy", archived);
		},
		async toggleDirectChatLock(chatId, uid, locked) {
			await this.toggleDirectChatFlag(chatId, uid, "lockedBy", locked);
		},
		async toggleDirectChatFlag(chatId, uid, field, enabled) {
			const chat = directChats.get(chatId);
			if (!chat) return;
			const current = chat[field] ?? [];
			const next = enabled ? Array.from(/* @__PURE__ */ new Set([...current, uid])) : current.filter((id) => id !== uid);
			directChats.set(chatId, {
				...chat,
				[field]: next
			});
			notify();
		},
		subscribeGroupChats(uid, cb) {
			return subscribe(() => {
				cb(Array.from(groupChats.values()).filter((g) => g.memberUids.includes(uid)).sort((a, b) => (b.lastMessageAtMs ?? b.createdAtMs ?? 0) - (a.lastMessageAtMs ?? a.createdAtMs ?? 0)));
			});
		},
		async createGroupChat(params) {
			const nameErr = validateGroupName(params.name);
			if (nameErr) throw new Error(nameErr);
			const uniqueMembers = params.members.filter((m) => m.uid !== params.creatorUid);
			if (uniqueMembers.length === 0) throw new Error("Select at least one member to create a group.");
			const id = nextId("grp");
			const memberUids = [params.creatorUid, ...uniqueMembers.map((m) => m.uid)];
			const memberNames = { [params.creatorUid]: params.creatorName || "You" };
			const memberPhotos = { [params.creatorUid]: params.creatorPhoto || "" };
			const unreadBy = { [params.creatorUid]: 0 };
			uniqueMembers.forEach((m) => {
				memberNames[m.uid] = m.name || "Jaanify User";
				memberPhotos[m.uid] = m.photo || "";
				unreadBy[m.uid] = 0;
			});
			const created = {
				id,
				name: params.name.trim(),
				description: (params.description || "").trim().slice(0, 240),
				photo: "",
				createdBy: params.creatorUid,
				adminUids: [params.creatorUid],
				memberUids,
				memberNames,
				memberPhotos,
				lastMessageText: `${params.creatorName || "Someone"} created group "${params.name.trim()}"`,
				lastMessageAtMs: Date.now(),
				lastMessageAuthor: params.creatorUid,
				lastMessageAuthorName: params.creatorName || "You",
				archivedBy: [],
				lockedBy: [],
				hiddenBy: [],
				mutedBy: [],
				pinnedBy: [],
				unreadBy,
				createdAtMs: Date.now()
			};
			groupChats.set(id, created);
			groupMessages.set(id, []);
			notify();
			return created;
		},
		subscribeGroupMessages(groupId, cb) {
			return subscribe(() => cb([...groupMessages.get(groupId) ?? []]));
		},
		async sendGroupMessage(groupId, authorUid, authorName, text, options) {
			const opts = normalizeSendOptions(options);
			const err = validateMessageText(text, Boolean(opts.imageUrl || opts.audioUrl));
			if (err) throw new Error(err);
			if (opts.imageUrl && !isAcceptedImageSource(opts.imageUrl)) throw new Error("Invalid image attachment.");
			if (opts.audioUrl && !isAcceptedAudioSource(opts.audioUrl)) throw new Error("Invalid voice note attachment.");
			const list = groupMessages.get(groupId) ?? [];
			const created = buildMessageObject("gmsg", authorUid, text, {
				...opts,
				authorName: authorName || "Member"
			});
			groupMessages.set(groupId, [...list, created]);
			const group = groupChats.get(groupId);
			if (group) {
				const preview = text.trim() || (opts.audioUrl ? "🎤 Voice message" : opts.imageUrl ? "📷 Photo" : "");
				const nextUnread = { ...group.unreadBy };
				group.memberUids.forEach((uid) => {
					if (uid !== authorUid) nextUnread[uid] = (nextUnread[uid] ?? 0) + 1;
				});
				groupChats.set(groupId, {
					...group,
					lastMessageText: preview,
					lastMessageAtMs: created.createdAtMs,
					lastMessageAuthor: authorUid,
					lastMessageAuthorName: authorName || "Member",
					unreadBy: nextUnread
				});
			}
			notify();
		},
		async markGroupChatRead(groupId, uid) {
			const group = groupChats.get(groupId);
			if (!group) return;
			groupChats.set(groupId, {
				...group,
				unreadBy: {
					...group.unreadBy,
					[uid]: 0
				}
			});
			notify();
		},
		async toggleGroupFlag(groupId, uid, field, enabled) {
			const group = groupChats.get(groupId);
			if (!group) return;
			const current = group[field] ?? [];
			const next = enabled ? Array.from(/* @__PURE__ */ new Set([...current, uid])) : current.filter((id) => id !== uid);
			groupChats.set(groupId, {
				...group,
				[field]: next
			});
			notify();
		},
		async addGroupMember(groupId, member) {
			const group = groupChats.get(groupId);
			if (!group) return;
			if (group.memberUids.includes(member.uid)) return;
			groupChats.set(groupId, {
				...group,
				memberUids: [...group.memberUids, member.uid],
				memberNames: {
					...group.memberNames,
					[member.uid]: member.name || "Member"
				},
				memberPhotos: {
					...group.memberPhotos,
					[member.uid]: member.photo || ""
				},
				unreadBy: {
					...group.unreadBy,
					[member.uid]: 0
				}
			});
			notify();
		},
		async leaveGroupChat(groupId, uid) {
			const group = groupChats.get(groupId);
			if (!group) return;
			groupChats.set(groupId, {
				...group,
				memberUids: group.memberUids.filter((id) => id !== uid),
				adminUids: group.adminUids.filter((id) => id !== uid)
			});
			notify();
		},
		async reactToMessage(scope, threadId, messageId, uid, emoji) {
			setMessageList(scope, threadId, getMessageList(scope, threadId).map((msg) => {
				if (msg.id !== messageId) return msg;
				const nextReactions = { ...msg.reactions ?? {} };
				if (!emoji || nextReactions[uid] === emoji) delete nextReactions[uid];
				else nextReactions[uid] = emoji;
				return {
					...msg,
					reactions: nextReactions
				};
			}));
			notify();
		},
		async toggleStarMessage(scope, threadId, messageId, uid, starred) {
			setMessageList(scope, threadId, getMessageList(scope, threadId).map((msg) => {
				if (msg.id !== messageId) return msg;
				const curr = msg.starredBy ?? [];
				const next = starred ? Array.from(/* @__PURE__ */ new Set([...curr, uid])) : curr.filter((id) => id !== uid);
				return {
					...msg,
					starredBy: next
				};
			}));
			notify();
		},
		async toggleHideMessage(scope, threadId, messageId, uid, hidden) {
			setMessageList(scope, threadId, getMessageList(scope, threadId).map((msg) => {
				if (msg.id !== messageId) return msg;
				const curr = msg.hiddenBy ?? [];
				const next = hidden ? Array.from(/* @__PURE__ */ new Set([...curr, uid])) : curr.filter((id) => id !== uid);
				return {
					...msg,
					hiddenBy: next
				};
			}));
			notify();
		},
		async markMessagesRead(scope, threadId, uid, messageIds) {
			if (scope === "self" || messageIds.length === 0) return;
			const targets = new Set(messageIds);
			const list = getMessageList(scope, threadId);
			let changed = false;
			const next = list.map((msg) => {
				if (!targets.has(msg.id) || msg.author === uid) return msg;
				const curr = msg.readBy ?? [];
				if (curr.includes(uid)) return msg;
				changed = true;
				return {
					...msg,
					readBy: [...curr, uid]
				};
			});
			if (changed) {
				setMessageList(scope, threadId, next);
				notify();
			}
		},
		async deleteMessage(scope, threadId, messageId, uid, forEveryone) {
			setMessageList(scope, threadId, getMessageList(scope, threadId).map((msg) => {
				if (msg.id !== messageId) return msg;
				if (forEveryone) return {
					...msg,
					text: "",
					imageUrl: void 0,
					audioUrl: void 0,
					deletedForEveryone: true
				};
				const curr = msg.deletedFor ?? [];
				return {
					...msg,
					deletedFor: Array.from(/* @__PURE__ */ new Set([...curr, uid]))
				};
			}));
			notify();
		},
		async editMessage(scope, threadId, messageId, uid, newText) {
			const err = validateMessageText(newText, false);
			if (err) throw new Error(err);
			setMessageList(scope, threadId, getMessageList(scope, threadId).map((msg) => msg.id === messageId && msg.author === uid ? {
				...msg,
				text: newText.trim(),
				editedAtMs: Date.now()
			} : msg));
			notify();
		},
		subscribeSelfMessages(uid, cb) {
			return subscribe(() => cb([...selfMessages.get(uid) ?? []]));
		},
		async sendSelfMessage(uid, text, options) {
			const opts = normalizeSendOptions(options);
			const err = validateMessageText(text, Boolean(opts.imageUrl || opts.audioUrl));
			if (err) throw new Error(err);
			const list = selfMessages.get(uid) ?? [];
			selfMessages.set(uid, [...list, buildMessageObject("self", uid, text, opts)]);
			notify();
		},
		subscribeCalls(uid, cb) {
			return subscribe(() => {
				cb(Array.from(calls.values()).filter((c) => c.participants.includes(uid)).sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0)));
			});
		},
		async startCall(params) {
			const id = nextId("call");
			const participants = Array.from(/* @__PURE__ */ new Set([
				params.callerUid,
				params.calleeUid,
				...params.extraParticipantUids ?? []
			])).filter(Boolean);
			if (participants.length < 2) throw new Error("A call requires at least one other participant.");
			const record = {
				id,
				participants,
				callerUid: params.callerUid,
				callerName: params.callerName,
				callerPhoto: params.callerPhoto,
				calleeUid: params.calleeUid,
				calleeName: params.calleeName,
				calleePhoto: params.calleePhoto,
				callType: params.callType,
				status: "ringing",
				isGroupCall: Boolean(params.isGroupCall),
				groupId: params.groupId,
				groupName: params.groupName,
				offer: params.offer,
				createdAtMs: Date.now(),
				durationSec: 0
			};
			calls.set(id, record);
			callCandidates.set(id, []);
			notify();
			return record;
		},
		async answerCall(callId, answer) {
			const rec = calls.get(callId);
			if (!rec) return;
			calls.set(callId, {
				...rec,
				status: "active",
				answer,
				startedAtMs: Date.now()
			});
			notify();
		},
		async endCall(callId, durationSec) {
			const rec = calls.get(callId);
			if (!rec) return;
			calls.set(callId, {
				...rec,
				status: durationSec > 0 ? "ended" : "missed",
				durationSec: Math.max(0, Math.round(durationSec)),
				endedAtMs: Date.now()
			});
			notify();
		},
		async declineCall(callId, missed = false) {
			const rec = calls.get(callId);
			if (!rec) return;
			calls.set(callId, {
				...rec,
				status: missed ? "missed" : "declined",
				endedAtMs: Date.now()
			});
			notify();
		},
		async addCallIceCandidate(callId, senderUid, candidateJson) {
			const list = callCandidates.get(callId) ?? [];
			callCandidates.set(callId, [...list, {
				id: nextId("ice"),
				senderUid,
				candidate: candidateJson
			}]);
			notify();
		},
		subscribeCallCandidates(callId, cb) {
			return subscribe(() => cb([...callCandidates.get(callId) ?? []]));
		},
		subscribeMembership(uid, cb) {
			return subscribe(() => cb(memberships.get(uid) ?? null));
		},
		subscribeCouple(coupleId, cb) {
			return subscribe(() => cb(couples.get(coupleId) ?? null));
		},
		subscribeIncomingInvites(uid, cb) {
			return subscribe(() => cb([...incomingInvites.get(uid) ?? []]));
		},
		subscribeOutgoingInvites(uid, cb) {
			return subscribe(() => cb([...outgoingInvites.get(uid) ?? []]));
		},
		async sendInvitation(senderUid, recipientUid) {
			const to = recipientUid.trim();
			if (!isValidAccountId(to) || to === senderUid) throw new Error("Enter your partner’s valid account ID.");
			const list = outgoingInvites.get(senderUid) ?? [];
			if (!list.some((item) => item.recipientUid === to)) outgoingInvites.set(senderUid, [...list, {
				recipientUid: to,
				createdAtMs: Date.now()
			}]);
			notify();
		},
		async cancelOutgoingInvitation(senderUid, recipientUid) {
			outgoingInvites.set(senderUid, (outgoingInvites.get(senderUid) ?? []).filter((item) => item.recipientUid !== recipientUid));
			notify();
		},
		async acceptInvitation(recipientUid, senderUid) {
			const id = nextId("couple");
			couples.set(id, {
				id,
				first: senderUid,
				second: recipientUid,
				active: true,
				startDate: dateText(),
				createdAtMs: Date.now()
			});
			memberships.set(senderUid, { coupleId: id });
			memberships.set(recipientUid, { coupleId: id });
			incomingInvites.set(recipientUid, (incomingInvites.get(recipientUid) ?? []).filter((i) => i.senderUid !== senderUid));
			messagesByCouple.set(id, []);
			entriesByCouple.set(id, {
				dates: [],
				memories: [],
				wishlist: [],
				goals: [],
				notes: []
			});
			notify();
		},
		async declineInvitation(recipientUid, senderUid) {
			incomingInvites.set(recipientUid, (incomingInvites.get(recipientUid) ?? []).filter((i) => i.senderUid !== senderUid));
			notify();
		},
		async disconnectCouple(coupleId) {
			const existing = couples.get(coupleId);
			if (existing) couples.set(coupleId, {
				...existing,
				active: false,
				endedAtMs: Date.now()
			});
			notify();
		},
		subscribeSeparationRequest(coupleId, cb) {
			return subscribe(() => cb(separationRequests.get(coupleId) ?? null));
		},
		async sendSeparationRequest(coupleId, requestedByUid) {
			separationRequests.set(coupleId, {
				coupleId,
				requestedBy: requestedByUid,
				status: "pending",
				createdAtMs: Date.now(),
				expiresAtMs: Date.now() + 6048e5,
				respondedBy: null,
				respondedAtMs: null
			});
			notify();
		},
		async approveSeparationRequest(coupleId, responderUid) {
			const req = separationRequests.get(coupleId);
			if (req) separationRequests.set(coupleId, {
				...req,
				status: "approved",
				respondedBy: responderUid,
				respondedAtMs: Date.now()
			});
			const existing = couples.get(coupleId);
			if (existing) couples.set(coupleId, {
				...existing,
				active: false,
				endedAtMs: Date.now()
			});
			notify();
		},
		async declineSeparationRequest(coupleId, responderUid) {
			const req = separationRequests.get(coupleId);
			if (req) separationRequests.set(coupleId, {
				...req,
				status: "declined",
				respondedBy: responderUid,
				respondedAtMs: Date.now()
			});
			notify();
		},
		async cancelSeparationRequest(coupleId) {
			separationRequests.set(coupleId, null);
			notify();
		},
		subscribeProfile(uid, cb) {
			return subscribe(() => {
				const p = profiles.get(uid) ?? null;
				if (!p) {
					cb(null);
					return;
				}
				if (currentUser && uid !== currentUser.uid && !p.shared) {
					cb(null);
					return;
				}
				cb({ ...p });
			});
		},
		async saveProfile(uid, profile) {
			const err = validateProfile(profile);
			if (err) throw new Error(err);
			const cleanUsername = normalizeUsername(profile.username || "");
			profiles.set(uid, {
				...profile,
				username: cleanUsername,
				updatedAtMs: Date.now()
			});
			const dir = directory.get(uid);
			if (dir) directory.set(uid, {
				...dir,
				name: profile.name.trim() || dir.name,
				username: cleanUsername || dir.username,
				photo: profile.photo,
				bio: profile.bio
			});
			notify();
		},
		async getIdToken(_forceRefresh = false) {
			return currentUser ? `test-token-${currentUser.uid}` : null;
		},
		subscribeEntitlement(uid, cb) {
			return subscribe(() => cb(entitlements.get(uid) ?? null));
		},
		subscribeVerification(uid, cb) {
			return subscribe(() => cb(verifications.get(uid) ?? null));
		},
		async submitVerification(uid, idDocType, idDocPreview, selfiePreview, applicantSnapshot) {
			verifications.set(uid, {
				uid,
				status: "pending",
				idDocType,
				idDocPreview,
				selfiePreview,
				submittedAtMs: Date.now(),
				applicantName: applicantSnapshot?.name ?? currentUser?.displayName ?? "Jaanify User",
				applicantEmail: applicantSnapshot?.email ?? currentUser?.email ?? "",
				applicantPhone: applicantSnapshot?.phone ?? currentUser?.phoneNumber ?? "",
				emailVerified: Boolean(applicantSnapshot?.emailVerified ?? currentUser?.emailVerified),
				phoneVerified: Boolean(applicantSnapshot?.phoneVerified ?? Boolean(currentUser?.phoneNumber)),
				reviewedAtMs: null,
				reviewedBy: "",
				reviewNote: ""
			});
			notify();
		},
		subscribeAllVerifications(cb) {
			return subscribe(() => {
				cb(Array.from(verifications.values()).sort((a, b) => {
					const rank = {
						pending: 0,
						rejected: 1,
						unverified: 2,
						verified: 3
					};
					const diff = (rank[a.status] ?? 9) - (rank[b.status] ?? 9);
					if (diff !== 0) return diff;
					return (b.submittedAtMs ?? 0) - (a.submittedAtMs ?? 0);
				}));
			});
		},
		async reviewVerification(targetUid, decision, reviewNote = "", reviewerEmail = "") {
			const existing = verifications.get(targetUid);
			if (!existing) throw new Error("Applicant verification record not found.");
			const cleanNote = reviewNote.trim().slice(0, 400);
			if (decision === "rejected" && cleanNote.length < 3) throw new Error("Enter a brief reason before rejecting a KYC request.");
			verifications.set(targetUid, {
				...existing,
				uid: targetUid,
				status: decision,
				reviewNote: cleanNote,
				reviewedBy: reviewerEmail || currentUser?.email || "Admin",
				reviewedAtMs: Date.now()
			});
			const dir = directory.get(targetUid);
			if (dir) directory.set(targetUid, {
				...dir,
				verified: decision === "verified"
			});
			notify();
		},
		subscribePrivacySettings(uid, cb) {
			return subscribe(() => cb({
				...DEFAULT_PRIVACY_SETTINGS,
				...privacySettings.get(uid) ?? {}
			}));
		},
		async savePrivacySettings(uid, settings) {
			privacySettings.set(uid, {
				...DEFAULT_PRIVACY_SETTINGS,
				...settings
			});
			notify();
		},
		subscribeMessages(coupleId, cb) {
			return subscribe(() => cb([...messagesByCouple.get(coupleId) ?? []]));
		},
		async sendMessage(coupleId, authorUid, text, options) {
			const opts = normalizeSendOptions(options);
			const err = validateMessageText(text, Boolean(opts.imageUrl || opts.audioUrl));
			if (err) throw new Error(err);
			if (opts.imageUrl && !isAcceptedImageSource(opts.imageUrl)) throw new Error("Invalid image attachment.");
			if (opts.audioUrl && !isAcceptedAudioSource(opts.audioUrl)) throw new Error("Invalid voice note attachment.");
			const list = messagesByCouple.get(coupleId) ?? [];
			messagesByCouple.set(coupleId, [...list, buildMessageObject("msg", authorUid, text, opts)]);
			notify();
		},
		subscribeCoupleEntries(coupleId, section, cb) {
			return subscribe(() => {
				cb([...entriesByCouple.get(coupleId)?.[section] ?? []].sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0)));
			});
		},
		async createCoupleEntry(coupleId, section, authorUid, payload) {
			const map = entriesByCouple.get(coupleId) ?? {
				dates: [],
				memories: [],
				wishlist: [],
				goals: [],
				notes: []
			};
			const nowMs = Date.now();
			map[section] = [{
				id: nextId(section),
				title: String(payload.title ?? ""),
				description: String(payload.description ?? ""),
				author: authorUid,
				createdAtMs: nowMs,
				updatedAtMs: nowMs,
				...payload
			}, ...map[section] ?? []];
			entriesByCouple.set(coupleId, map);
			notify();
		},
		async updateCoupleEntry(coupleId, section, entryId, _expected, changes) {
			const map = entriesByCouple.get(coupleId);
			if (!map) return;
			map[section] = (map[section] ?? []).map((item) => item.id === entryId ? {
				...item,
				...changes,
				updatedAtMs: Date.now()
			} : item);
			notify();
		},
		async deleteCoupleEntry(coupleId, section, entryId) {
			const map = entriesByCouple.get(coupleId);
			if (!map) return;
			map[section] = (map[section] ?? []).filter((item) => item.id !== entryId);
			notify();
		},
		subscribeReminders(uid, cb) {
			return subscribe(() => cb([...remindersByUser.get(uid) ?? []].sort((a, b) => a.whenMs - b.whenMs)));
		},
		async createReminder(uid, payload) {
			const nowMs = Date.now();
			const list = remindersByUser.get(uid) ?? [];
			remindersByUser.set(uid, [...list, {
				id: nextId("rem"),
				...payload,
				author: uid,
				createdAtMs: nowMs,
				updatedAtMs: nowMs
			}]);
			notify();
		},
		async updateReminder(uid, reminderId, _expected, changes) {
			remindersByUser.set(uid, (remindersByUser.get(uid) ?? []).map((item) => item.id === reminderId ? {
				...item,
				...changes,
				updatedAtMs: Date.now()
			} : item));
			notify();
		},
		async deleteReminder(uid, reminderId) {
			remindersByUser.set(uid, (remindersByUser.get(uid) ?? []).filter((item) => item.id !== reminderId));
			notify();
		},
		subscribeFavorites(uid, cb) {
			return subscribe(() => cb([...favoritesByUser.get(uid) ?? []]));
		},
		async toggleFavoriteNote(uid, coupleId, noteId, isCurrentlyFavorite) {
			const list = favoritesByUser.get(uid) ?? [];
			favoritesByUser.set(uid, isCurrentlyFavorite ? list.filter((item) => item.noteId !== noteId) : [...list, {
				noteId,
				coupleId,
				createdAtMs: Date.now()
			}]);
			notify();
		},
		async submitSupportTicket(_uid, category, subject, message) {
			const err = validateSupportTicket(subject, message, category);
			if (err) throw new Error(err);
		}
	};
}
// src/couple/webrtc.ts
function buildRtcConfiguration() {
	const iceServers = [{ urls: [
		"stun:stun.l.google.com:19302",
		"stun:stun1.l.google.com:19302",
		"stun:stun2.l.google.com:19302",
		"stun:stun3.l.google.com:19302",
		"stun:stun4.l.google.com:19302"
	] }];
	const env = {
		"BASE_URL": "/",
		"DEV": false,
		"MODE": "production",
		"PROD": true,
		"SSR": false
	};
	const turnUrl = env.VITE_TURN_URL?.trim();
	const turnUsername = env.VITE_TURN_USERNAME?.trim();
	const turnCredential = env.VITE_TURN_CREDENTIAL?.trim();
	if (turnUrl) {
		const urls = turnUrl.split(",").map((u) => u.trim()).filter(Boolean);
		if (urls.length > 0) iceServers.push({
			urls,
			...turnUsername ? { username: turnUsername } : {},
			...turnCredential ? { credential: turnCredential } : {}
		});
	}
	return {
		iceServers,
		iceCandidatePoolSize: 6
	};
}
/**
* Production browser WebRTC peer controller signaled via real-time Firestore call documents.
* - Supports live HD video with front/back camera switching (replaceTrack without dropping call)
* - Negotiates recvonly audio & video transceivers even when local camera/mic is denied
* - Queues remote ICE candidates until setRemoteDescription resolves
* - Automatically triggers ICE restart on transient connection drops
*/
var WebRtcCallController = class {
	constructor(callbacks) {
		this.pc = null;
		this.localStream = null;
		this.remoteTracks = /* @__PURE__ */ new Map();
		this.addedCandidates = /* @__PURE__ */ new Set();
		this.pendingRemoteCandidates = [];
		this.facingMode = "user";
		this.activeCallType = "audio";
		this.closed = false;
		this.callbacks = callbacks;
	}
	getFacingMode() {
		return this.facingMode;
	}
	async prepareLocalMedia(callType) {
		this.activeCallType = callType;
		if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) return {
			stream: null,
			warning: "Camera and microphone access is unavailable in this browser."
		};
		const audioConstraints = {
			echoCancellation: true,
			noiseSuppression: true,
			autoGainControl: true
		};
		try {
			const stream = await navigator.mediaDevices.getUserMedia({
				audio: audioConstraints,
				video: callType === "video" ? {
					facingMode: { ideal: this.facingMode },
					width: {
						ideal: 1280,
						max: 1920
					},
					height: {
						ideal: 720,
						max: 1080
					},
					frameRate: {
						ideal: 30,
						max: 30
					}
				} : false
			});
			if (this.closed) {
				stream.getTracks().forEach((t) => t.stop());
				return {
					stream: null,
					warning: null
				};
			}
			this.localStream = stream;
			this.callbacks.onLocalStream(new MediaStream(stream.getTracks()));
			return {
				stream,
				warning: null
			};
		} catch {
			if (callType === "video") try {
				const basicVideo = await navigator.mediaDevices.getUserMedia({
					audio: audioConstraints,
					video: true
				});
				if (this.closed) {
					basicVideo.getTracks().forEach((t) => t.stop());
					return {
						stream: null,
						warning: null
					};
				}
				this.localStream = basicVideo;
				this.callbacks.onLocalStream(new MediaStream(basicVideo.getTracks()));
				return {
					stream: basicVideo,
					warning: null
				};
			} catch {
				try {
					const audioOnly = await navigator.mediaDevices.getUserMedia({
						audio: audioConstraints,
						video: false
					});
					if (this.closed) {
						audioOnly.getTracks().forEach((t) => t.stop());
						return {
							stream: null,
							warning: null
						};
					}
					this.localStream = audioOnly;
					this.callbacks.onLocalStream(new MediaStream(audioOnly.getTracks()));
					return {
						stream: audioOnly,
						warning: "Camera unavailable. Continuing with live voice audio."
					};
				} catch {}
			}
			return {
				stream: null,
				warning: "Allow microphone and camera permissions in your browser to share live audio or video."
			};
		}
	}
	emitRemoteStream() {
		if (this.closed) return;
		const liveTracks = Array.from(this.remoteTracks.values()).filter((t) => t.readyState !== "ended");
		if (liveTracks.length === 0) {
			this.callbacks.onRemoteStream(null);
			return;
		}
		this.callbacks.onRemoteStream(new MediaStream(liveTracks));
	}
	ensurePeerConnection(callType = this.activeCallType) {
		if (typeof RTCPeerConnection === "undefined") return null;
		if (this.pc) return this.pc;
		const pc = new RTCPeerConnection(buildRtcConfiguration());
		const localAudioTracks = this.localStream?.getAudioTracks() ?? [];
		const localVideoTracks = this.localStream?.getVideoTracks() ?? [];
		if (localAudioTracks.length > 0 && this.localStream) localAudioTracks.forEach((track) => pc.addTrack(track, this.localStream));
		else try {
			pc.addTransceiver("audio", { direction: "recvonly" });
		} catch {}
		if (localVideoTracks.length > 0 && this.localStream) localVideoTracks.forEach((track) => pc.addTrack(track, this.localStream));
		else if (callType === "video") try {
			pc.addTransceiver("video", { direction: "recvonly" });
		} catch {}
		pc.ontrack = (event) => {
			const incomingTracks = event.streams && event.streams[0] ? event.streams[0].getTracks() : [event.track];
			for (const track of incomingTracks) {
				if (!track) continue;
				this.remoteTracks.set(track.id, track);
				track.onunmute = () => {
					this.emitRemoteStream();
				};
				track.onended = () => {
					this.remoteTracks.delete(track.id);
					this.emitRemoteStream();
				};
			}
			this.emitRemoteStream();
		};
		pc.onicecandidate = (event) => {
			if (event.candidate) this.callbacks.onIceCandidate(event.candidate.toJSON()).catch(() => {});
		};
		pc.onconnectionstatechange = () => {
			this.callbacks.onConnectionStateChange?.(pc.connectionState);
			if (pc.connectionState === "failed" && typeof pc.restartIce === "function") try {
				pc.restartIce();
			} catch {}
		};
		pc.oniceconnectionstatechange = () => {
			if (pc.iceConnectionState === "connected" || pc.iceConnectionState === "completed") this.callbacks.onConnectionStateChange?.("connected");
			else if (pc.iceConnectionState === "disconnected") this.callbacks.onConnectionStateChange?.("disconnected");
			else if (pc.iceConnectionState === "failed") {
				this.callbacks.onConnectionStateChange?.("failed");
				if (typeof pc.restartIce === "function") try {
					pc.restartIce();
				} catch {}
			}
		};
		this.pc = pc;
		return pc;
	}
	async flushPendingRemoteCandidates() {
		if (!this.pc || !this.pc.remoteDescription || this.pendingRemoteCandidates.length === 0) return;
		const queue = this.pendingRemoteCandidates;
		this.pendingRemoteCandidates = [];
		for (const item of queue) {
			if (this.addedCandidates.has(item.id)) continue;
			this.addedCandidates.add(item.id);
			try {
				const init = JSON.parse(item.candidate);
				await this.pc.addIceCandidate(new RTCIceCandidate(init));
			} catch {}
		}
	}
	async createOfferSdp(callType = "audio") {
		this.activeCallType = callType;
		const pc = this.ensurePeerConnection(callType);
		if (!pc) return "";
		const offer = await pc.createOffer({
			offerToReceiveAudio: true,
			offerToReceiveVideo: callType === "video"
		});
		await pc.setLocalDescription(offer);
		return JSON.stringify(offer);
	}
	async acceptOfferAndCreateAnswer(offerJson, callType) {
		const resolvedType = callType ?? this.activeCallType;
		const pc = this.ensurePeerConnection(resolvedType);
		if (!pc || !offerJson) return "";
		const offerDesc = JSON.parse(offerJson);
		await pc.setRemoteDescription(new RTCSessionDescription(offerDesc));
		await this.flushPendingRemoteCandidates();
		const answer = await pc.createAnswer();
		await pc.setLocalDescription(answer);
		return JSON.stringify(answer);
	}
	async applyRemoteAnswer(answerJson) {
		if (!this.pc || !answerJson || this.pc.currentRemoteDescription) return;
		const answerDesc = JSON.parse(answerJson);
		await this.pc.setRemoteDescription(new RTCSessionDescription(answerDesc));
		await this.flushPendingRemoteCandidates();
	}
	async addRemoteCandidates(candidates) {
		for (const item of candidates) {
			if (this.addedCandidates.has(item.id)) continue;
			if (!this.pc || !this.pc.remoteDescription) {
				if (!this.pendingRemoteCandidates.some((c) => c.id === item.id)) this.pendingRemoteCandidates.push(item);
				continue;
			}
			this.addedCandidates.add(item.id);
			try {
				const init = JSON.parse(item.candidate);
				await this.pc.addIceCandidate(new RTCIceCandidate(init));
			} catch {}
		}
	}
	setMuted(muted) {
		this.localStream?.getAudioTracks().forEach((track) => {
			track.enabled = !muted;
		});
	}
	setVideoEnabled(enabled) {
		this.localStream?.getVideoTracks().forEach((track) => {
			track.enabled = enabled;
		});
	}
	async switchCamera() {
		if (this.closed || typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) return null;
		const nextFacing = this.facingMode === "user" ? "environment" : "user";
		try {
			const newVideoTrack = (await navigator.mediaDevices.getUserMedia({
				video: {
					facingMode: { ideal: nextFacing },
					width: {
						ideal: 1280,
						max: 1920
					},
					height: {
						ideal: 720,
						max: 1080
					}
				},
				audio: false
			})).getVideoTracks()[0];
			if (!newVideoTrack) return null;
			if (this.closed) {
				newVideoTrack.stop();
				return null;
			}
			const videoSender = this.pc?.getSenders().find((s) => s.track?.kind === "video");
			if (videoSender) await videoSender.replaceTrack(newVideoTrack);
			const audioTracks = this.localStream?.getAudioTracks() ?? [];
			this.localStream?.getVideoTracks().forEach((oldTrack) => oldTrack.stop());
			this.localStream = new MediaStream([...audioTracks, newVideoTrack]);
			this.facingMode = nextFacing;
			this.callbacks.onLocalStream(new MediaStream(this.localStream.getTracks()));
			return nextFacing;
		} catch {
			return null;
		}
	}
	close() {
		this.closed = true;
		this.pendingRemoteCandidates = [];
		this.addedCandidates.clear();
		this.localStream?.getTracks().forEach((track) => track.stop());
		this.localStream = null;
		this.remoteTracks.forEach((track) => track.stop());
		this.remoteTracks.clear();
		if (this.pc) {
			try {
				this.pc.close();
			} catch {}
			this.pc = null;
		}
		this.callbacks.onLocalStream(null);
		this.callbacks.onRemoteStream(null);
	}
};
// src/App.tsx
var PublicLegalView = (0, import_react.lazy)(() => __vitePreload(() => import("./PublicLegalView-DOQ1eeS_.js").then((m) => ({ default: m.PublicLegalView })), __vite__mapDeps([2,3,1,4,5])));
var ActiveCallOverlay = (0, import_react.lazy)(() => __vitePreload(() => import("./ActiveCallOverlay-DcGSwNQ8.js").then((m) => ({ default: m.ActiveCallOverlay })), __vite__mapDeps([6,3,1,5])));
var CoupleSpaceView = (0, import_react.lazy)(() => __vitePreload(() => import("./CoupleSpaceView-BdezTMGh.js").then((m) => ({ default: m.CoupleSpaceView })), __vite__mapDeps([7,3,1,5])));
var NotificationsView = (0, import_react.lazy)(() => __vitePreload(() => import("./NotificationsView-Dx_HcoEj.js").then((m) => ({ default: m.NotificationsView })), __vite__mapDeps([8,3,1,5])));
var PaymentPolicyView = (0, import_react.lazy)(() => __vitePreload(() => import("./PaymentPolicyView-CCmaOhc2.js").then((m) => ({ default: m.PaymentPolicyView })), __vite__mapDeps([4,3,1,5])));
var PeerProfileModal = (0, import_react.lazy)(() => __vitePreload(() => import("./PeerProfileModal-qcCKndNT.js").then((m) => ({ default: m.PeerProfileModal })), __vite__mapDeps([9,3,1,5])));
var PremiumModal = (0, import_react.lazy)(() => __vitePreload(() => import("./PremiumModal-DvEFCbaJ.js").then((m) => ({ default: m.PremiumModal })), __vite__mapDeps([10,3,1,5])));
var ProfileSettingsView = (0, import_react.lazy)(() => __vitePreload(() => import("./ProfileSettingsView-CVhJYE1t.js").then((m) => ({ default: m.ProfileSettingsView })), __vite__mapDeps([11,3,1,5])));
var RemindersView = (0, import_react.lazy)(() => __vitePreload(() => import("./RemindersView-B46CV309.js").then((m) => ({ default: m.RemindersView })), __vite__mapDeps([12,3,1,5])));
var SeparationView = (0, import_react.lazy)(() => __vitePreload(() => import("./SeparationView-BG6vw9sQ.js").then((m) => ({ default: m.SeparationView })), __vite__mapDeps([13,3,1,5])));
var SettingsView = (0, import_react.lazy)(() => __vitePreload(() => import("./SettingsView-1VzhvnlS.js").then((m) => ({ default: m.SettingsView })), __vite__mapDeps([14,3,1,5])));
var VerificationView = (0, import_react.lazy)(() => __vitePreload(() => import("./VerificationView-DvwE4wc3.js").then((m) => ({ default: m.VerificationView })), __vite__mapDeps([15,3,1,5])));
var AdminVerificationView = (0, import_react.lazy)(() => __vitePreload(() => import("./AdminVerificationView-CW7rokha.js").then((m) => ({ default: m.AdminVerificationView })), __vite__mapDeps([16,3,1,5])));
var EMPTY_ENTRIES = {
	dates: [],
	memories: [],
	wishlist: [],
	goals: [],
	notes: []
};
function createBackendInstance() {
	const testPreset = resolveTestSessionPreset();
	if (testPreset) return createTestBackend(testPreset);
	return createFirebaseBackend();
}
function JaanifyShell() {
	const backend = (0, import_react.useMemo)(() => createBackendInstance(), []);
	const [authReady, setAuthReady] = (0, import_react.useState)(false);
	const [user, setUser] = (0, import_react.useState)(null);
	const [activeTab, setActiveTab] = (0, import_react.useState)("chats");
	const [overlayView, setOverlayView] = (0, import_react.useState)("none");
	const [profileSubTab, setProfileSubTab] = (0, import_react.useState)("profile");
	const [settingsInitialPanel, setSettingsInitialPanel] = (0, import_react.useState)("root");
	const [premiumModalOpen, setPremiumModalOpen] = (0, import_react.useState)(false);
	const [deviceLockNotice, setDeviceLockNotice] = (0, import_react.useState)("");
	const [publicRoute, setPublicRoute] = (0, import_react.useState)(() => typeof window !== "undefined" ? resolvePublicComplianceRoute(window.location.pathname) : null);
	(0, import_react.useEffect)(() => {
		const syncRoute = () => {
			setPublicRoute(resolvePublicComplianceRoute(window.location.pathname));
		};
		window.addEventListener("popstate", syncRoute);
		return () => window.removeEventListener("popstate", syncRoute);
	}, []);
	function navigatePublicRoute(next) {
		const targetPath = next === "privacy_policy" ? "/privacy-policy" : next === "terms_of_service" ? "/terms-of-service" : next === "payment_policy" ? "/payment-policy" : next === "delete_account" ? "/delete-account" : "/";
		if (window.location.pathname !== targetPath) window.history.pushState(null, "", targetPath + window.location.search);
		setPublicRoute(next);
	}
	const [membership, setMembership] = (0, import_react.useState)(void 0);
	const [couple, setCouple] = (0, import_react.useState)(void 0);
	const [incomingInvites, setIncomingInvites] = (0, import_react.useState)([]);
	const [outgoingInvites, setOutgoingInvites] = (0, import_react.useState)([]);
	const [separationRequest, setSeparationRequest] = (0, import_react.useState)(null);
	const [pairingBusy, setPairingBusy] = (0, import_react.useState)(false);
	const [coupleError, setCoupleError] = (0, import_react.useState)("");
	const [ownProfile, setOwnProfile] = (0, import_react.useState)(null);
	const [partnerProfile, setPartnerProfile] = (0, import_react.useState)(null);
	const [entitlement, setEntitlement] = (0, import_react.useState)(null);
	const [complimentaryPremium, setComplimentaryPremium] = (0, import_react.useState)({
		active: false,
		needsEmailVerification: false,
		planId: null
	});
	const [verification, setVerification] = (0, import_react.useState)(null);
	const [allVerifications, setAllVerifications] = (0, import_react.useState)([]);
	const [adminStatus, setAdminStatus] = (0, import_react.useState)({
		isAdmin: false,
		needsEmailVerification: false
	});
	const [adminQueueError, setAdminQueueError] = (0, import_react.useState)("");
	const [privacySettings, setPrivacySettings] = (0, import_react.useState)(DEFAULT_PRIVACY_SETTINGS);
	const [partnerMessages, setPartnerMessages] = (0, import_react.useState)(void 0);
	const [partnerChatError, setPartnerChatError] = (0, import_react.useState)("");
	const [directChats, setDirectChats] = (0, import_react.useState)([]);
	const [activeDirectChatId, setActiveDirectChatId] = (0, import_react.useState)(null);
	const [directMessages, setDirectMessages] = (0, import_react.useState)(void 0);
	const [directMessagesByChatId, setDirectMessagesByChatId] = (0, import_react.useState)({});
	const [directChatError, setDirectChatError] = (0, import_react.useState)("");
	const [groupChats, setGroupChats] = (0, import_react.useState)([]);
	const [activeGroupId, setActiveGroupId] = (0, import_react.useState)(null);
	const [groupMessages, setGroupMessages] = (0, import_react.useState)(void 0);
	const [groupMessagesByGroupId, setGroupMessagesByGroupId] = (0, import_react.useState)({});
	const [groupChatError, setGroupChatError] = (0, import_react.useState)("");
	const [selfMessages, setSelfMessages] = (0, import_react.useState)([]);
	const [directoryUsers, setDirectoryUsers] = (0, import_react.useState)([]);
	const [presenceNowMs, setPresenceNowMs] = (0, import_react.useState)(() => Date.now());
	const [savedContacts, setSavedContacts] = (0, import_react.useState)([]);
	const [peerProfileTarget, setPeerProfileTarget] = (0, import_react.useState)(null);
	const [calls, setCalls] = (0, import_react.useState)([]);
	const [activeCallId, setActiveCallId] = (0, import_react.useState)(null);
	const [localStream, setLocalStream] = (0, import_react.useState)(null);
	const [remoteStream, setRemoteStream] = (0, import_react.useState)(null);
	const [mediaWarning, setMediaWarning] = (0, import_react.useState)(null);
	const [callConnectionState, setCallConnectionState] = (0, import_react.useState)(null);
	const [callError, setCallError] = (0, import_react.useState)("");
	const [callMuted, setCallMuted] = (0, import_react.useState)(false);
	const [callVideoOn, setCallVideoOn] = (0, import_react.useState)(true);
	const [callFacingMode, setCallFacingMode] = (0, import_react.useState)("user");
	const [callEngineLabel, setCallEngineLabel] = (0, import_react.useState)("WebRTC");
	const [callMinimized, setCallMinimized] = (0, import_react.useState)(false);
	const [popupAlerts, setPopupAlerts] = (0, import_react.useState)([]);
	const rtcRef = (0, import_react.useRef)(null);
	const alertStateRef = (0, import_react.useRef)(createInitialAlertSnapshotState());
	const prevLiveCallIdRef = (0, import_react.useRef)(null);
	const alertTimersRef = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const [entriesBySection, setEntriesBySection] = (0, import_react.useState)(EMPTY_ENTRIES);
	const [reminders, setReminders] = (0, import_react.useState)([]);
	const [remindersError, setRemindersError] = (0, import_react.useState)("");
	const [favorites, setFavorites] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		return installAudioUnlockListener();
	}, []);
	(0, import_react.useEffect)(() => {
		return backend.subscribeAuth((nextUser) => {
			setUser(nextUser);
			setAuthReady(true);
			if (!nextUser) {
				setOverlayView("none");
				setPremiumModalOpen(false);
				setMembership(void 0);
				setCouple(void 0);
				setIncomingInvites([]);
				setOutgoingInvites([]);
				setSeparationRequest(null);
				setOwnProfile(null);
				setPartnerProfile(null);
				setEntitlement(null);
				setComplimentaryPremium({
					active: false,
					needsEmailVerification: false,
					planId: null
				});
				setVerification(null);
				setAllVerifications([]);
				setAdminStatus({
					isAdmin: false,
					needsEmailVerification: false
				});
				setAdminQueueError("");
				setPrivacySettings(DEFAULT_PRIVACY_SETTINGS);
				setPartnerMessages(void 0);
				setDirectChats([]);
				setActiveDirectChatId(null);
				setDirectMessages(void 0);
				setDirectMessagesByChatId({});
				setGroupChats([]);
				setActiveGroupId(null);
				setGroupMessages(void 0);
				setGroupMessagesByGroupId({});
				setSelfMessages([]);
				setDirectoryUsers([]);
				setSavedContacts([]);
				setPeerProfileTarget(null);
				setCalls([]);
				setActiveCallId(null);
				setCallConnectionState(null);
				setCallError("");
				setEntriesBySection(EMPTY_ENTRIES);
				setReminders([]);
				setFavorites([]);
				setCoupleError("");
				setPartnerChatError("");
				setDirectChatError("");
				setGroupChatError("");
				setRemindersError("");
				setCallMinimized(false);
				setPopupAlerts([]);
				alertStateRef.current = createInitialAlertSnapshotState();
				prevLiveCallIdRef.current = null;
				for (const timer of alertTimersRef.current.values()) window.clearTimeout(timer);
				alertTimersRef.current.clear();
				rtcRef.current?.close();
				rtcRef.current = null;
			}
		});
	}, [backend]);
	const uid = user?.uid ?? null;
	(0, import_react.useEffect)(() => {
		if (!authReady || !uid) return;
		setSavedContacts(loadSavedContacts(uid));
		setMembership(void 0);
		const unsubMembership = backend.subscribeMembership(uid, setMembership);
		const unsubIncoming = backend.subscribeIncomingInvites(uid, setIncomingInvites, setCoupleError);
		const unsubOutgoing = backend.subscribeOutgoingInvites(uid, setOutgoingInvites, setCoupleError);
		const unsubProfile = backend.subscribeProfile(uid, setOwnProfile);
		const unsubEntitlement = backend.subscribeEntitlement(uid, setEntitlement);
		const unsubVerification = backend.subscribeVerification(uid, setVerification);
		const unsubSettings = backend.subscribePrivacySettings(uid, setPrivacySettings);
		const unsubDirectChats = backend.subscribeDirectChats(uid, setDirectChats);
		const unsubGroupChats = backend.subscribeGroupChats(uid, setGroupChats);
		const unsubSelfMessages = backend.subscribeSelfMessages(uid, setSelfMessages);
		const unsubCalls = backend.subscribeCalls(uid, setCalls);
		const unsubDirectory = backend.subscribeDirectoryUsers(uid, setDirectoryUsers);
		const unsubReminders = backend.subscribeReminders(uid, setReminders, setRemindersError);
		const unsubFavorites = backend.subscribeFavorites(uid, setFavorites);
		backend.syncDirectoryProfile(uid, { name: user?.displayName || "Jaanify User" });
		return () => {
			unsubMembership();
			unsubIncoming();
			unsubOutgoing();
			unsubProfile();
			unsubEntitlement();
			unsubVerification();
			unsubSettings();
			unsubDirectChats();
			unsubGroupChats();
			unsubSelfMessages();
			unsubCalls();
			unsubDirectory();
			unsubReminders();
			unsubFavorites();
		};
	}, [
		authReady,
		backend,
		uid,
		user?.displayName
	]);
	(0, import_react.useEffect)(() => {
		if (!authReady || !uid) return;
		const tickPresenceClock = () => setPresenceNowMs(Date.now());
		const clockInterval = window.setInterval(tickPresenceClock, 3e4);
		const publishOnline = (online) => {
			backend.syncDirectoryProfile(uid, { online });
		};
		const syncVisibility = () => {
			const isVisible = typeof document === "undefined" || document.visibilityState === "visible";
			publishOnline(isVisible && privacySettings.onlineStatus);
		};
		syncVisibility();
		const heartbeat = window.setInterval(() => {
			if ((typeof document === "undefined" || document.visibilityState === "visible") && privacySettings.onlineStatus) publishOnline(true);
		}, 45e3);
		const markOffline = () => publishOnline(false);
		document.addEventListener("visibilitychange", syncVisibility);
		window.addEventListener("pagehide", markOffline);
		window.addEventListener("beforeunload", markOffline);
		return () => {
			window.clearInterval(clockInterval);
			window.clearInterval(heartbeat);
			document.removeEventListener("visibilitychange", syncVisibility);
			window.removeEventListener("pagehide", markOffline);
			window.removeEventListener("beforeunload", markOffline);
		};
	}, [
		authReady,
		backend,
		privacySettings.onlineStatus,
		uid
	]);
	(0, import_react.useEffect)(() => {
		if (!authReady || !uid) return;
		if (!ownProfile && !verification && !user) return;
		backend.syncDirectoryProfile(uid, {
			name: ownProfile?.name?.trim() || user?.displayName || "Jaanify User",
			username: ownProfile?.username || "",
			photo: ownProfile?.photo || "",
			bio: ownProfile?.bio || "",
			verified: verification?.status === "verified",
			emailVerified: Boolean(user?.email && user?.emailVerified),
			phoneVerified: Boolean(user?.phoneNumber)
		});
	}, [
		authReady,
		backend,
		ownProfile?.bio,
		ownProfile?.name,
		ownProfile?.photo,
		ownProfile?.username,
		uid,
		user?.displayName,
		user?.email,
		user?.emailVerified,
		user?.phoneNumber,
		verification?.status
	]);
	(0, import_react.useEffect)(() => {
		if (!authReady || !user) {
			setAdminStatus({
				isAdmin: false,
				needsEmailVerification: false
			});
			return;
		}
		let cancelled = false;
		if (backend.mode === "test") {
			const listed = user.email.trim().toLowerCase() === "wajahaturrehman2395@gmail.com";
			setAdminStatus({
				isAdmin: listed && user.emailVerified,
				needsEmailVerification: listed && !user.emailVerified
			});
			return;
		}
		(async () => {
			try {
				const token = await backend.getIdToken();
				if (!token || cancelled) return;
				let resp = await fetch(resolveApiUrl("/api/admin/status"), { headers: { Authorization: `Bearer ${token}` } });
				if (resp.status === 401 && !cancelled) {
					const refreshedToken = await backend.getIdToken(true);
					if (refreshedToken && !cancelled) resp = await fetch(resolveApiUrl("/api/admin/status"), { headers: { Authorization: `Bearer ${refreshedToken}` } });
				}
				if (!resp.ok || cancelled) return;
				const data = await resp.json();
				if (!cancelled) setAdminStatus({
					isAdmin: Boolean(data.isAdmin),
					needsEmailVerification: Boolean(data.needsEmailVerification)
				});
			} catch {
				if (!cancelled) setAdminStatus({
					isAdmin: false,
					needsEmailVerification: false
				});
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [
		authReady,
		backend,
		user,
		user?.email,
		user?.emailVerified,
		user?.uid
	]);
	(0, import_react.useEffect)(() => {
		if (!authReady || !user || backend.mode !== "firebase") return;
		let cancelled = false;
		(async () => {
			try {
				const token = await backend.getIdToken();
				if (!token || cancelled) return;
				const result = await claimDeviceForAccount(token);
				if (cancelled) return;
				if (result.blocked) {
					setDeviceLockNotice(result.error || "Only 1 Jaanify account is allowed per device. Please sign in with the account originally created on this phone.");
					await backend.logout().catch(() => {});
				} else setDeviceLockNotice("");
			} catch {}
		})();
		return () => {
			cancelled = true;
		};
	}, [
		authReady,
		backend,
		user,
		user?.uid
	]);
	(0, import_react.useEffect)(() => {
		if (!authReady || !user || backend.mode === "test") {
			setComplimentaryPremium({
				active: false,
				needsEmailVerification: false,
				planId: null
			});
			return;
		}
		let cancelled = false;
		(async () => {
			try {
				const token = await backend.getIdToken();
				if (!token || cancelled) return;
				let resp = await fetch(resolveApiUrl("/api/billing/complimentary-status"), { headers: { Authorization: `Bearer ${token}` } });
				if (resp.status === 401 && !cancelled) {
					const refreshedToken = await backend.getIdToken(true);
					if (refreshedToken && !cancelled) resp = await fetch(resolveApiUrl("/api/billing/complimentary-status"), { headers: { Authorization: `Bearer ${refreshedToken}` } });
				}
				if (!resp.ok || cancelled) return;
				const data = await resp.json();
				if (!cancelled) setComplimentaryPremium({
					active: Boolean(data.complimentary),
					needsEmailVerification: Boolean(data.needsEmailVerification),
					planId: data.complimentary && typeof data.planId === "string" ? data.planId : null
				});
			} catch {
				if (!cancelled) setComplimentaryPremium({
					active: false,
					needsEmailVerification: false,
					planId: null
				});
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [
		authReady,
		backend,
		user,
		user?.email,
		user?.emailVerified,
		user?.uid
	]);
	(0, import_react.useEffect)(() => {
		if (!authReady || !uid || !adminStatus.isAdmin) {
			setAllVerifications([]);
			setAdminQueueError("");
			return;
		}
		return backend.subscribeAllVerifications(setAllVerifications, setAdminQueueError);
	}, [
		adminStatus.isAdmin,
		authReady,
		backend,
		uid
	]);
	const membershipCoupleId = membership?.coupleId ?? null;
	(0, import_react.useEffect)(() => {
		if (!authReady || !uid || !membershipCoupleId) {
			setCouple(null);
			return;
		}
		setCouple(void 0);
		return backend.subscribeCouple(membershipCoupleId, setCouple);
	}, [
		authReady,
		backend,
		membershipCoupleId,
		uid
	]);
	const pairing = (0, import_react.useMemo)(() => {
		if (!uid) return { status: "checking" };
		return derivePairingState(uid, membership, couple, outgoingInvites, incomingInvites);
	}, [
		uid,
		membership,
		couple,
		outgoingInvites,
		incomingInvites
	]);
	const activeCoupleId = pairing.status === "connected" ? pairing.couple.id : null;
	const partnerUid = pairing.status === "connected" ? pairing.partnerUid : null;
	(0, import_react.useEffect)(() => {
		if (!authReady || !activeCoupleId || !partnerUid) {
			setPartnerProfile(null);
			setPartnerMessages(void 0);
			setSeparationRequest(null);
			setEntriesBySection(EMPTY_ENTRIES);
			setPartnerChatError("");
			setOverlayView((prev) => prev === "partner_chat" || prev === "separation" ? "none" : prev);
			return;
		}
		setPartnerMessages(void 0);
		setPartnerChatError("");
		const unsubPartnerProfile = backend.subscribeProfile(partnerUid, setPartnerProfile);
		const unsubMessages = backend.subscribeMessages(activeCoupleId, setPartnerMessages, setPartnerChatError);
		const unsubSeparation = backend.subscribeSeparationRequest(activeCoupleId, setSeparationRequest);
		const unsubSections = [
			"dates",
			"memories",
			"wishlist",
			"goals",
			"notes"
		].map((section) => backend.subscribeCoupleEntries(activeCoupleId, section, (items) => {
			setEntriesBySection((prev) => ({
				...prev,
				[section]: items
			}));
		}, setCoupleError));
		return () => {
			unsubPartnerProfile();
			unsubMessages();
			unsubSeparation();
			unsubSections.forEach((fn) => fn());
		};
	}, [
		activeCoupleId,
		authReady,
		backend,
		partnerUid
	]);
	(0, import_react.useEffect)(() => {
		if (!authReady || !uid) return;
		const rawPhone = ownProfile?.phone?.trim() || user?.phoneNumber || "";
		const rawEmail = ownProfile?.email?.trim() || user?.email || "";
		const isPaired = pairing.status === "connected" && Boolean(partnerUid);
		const resolvedPartnerName = isPaired && partnerProfile?.shared && partnerProfile.name ? partnerProfile.name : isPaired ? "Partner" : "";
		const resolvedPartnerPhoto = isPaired && partnerProfile?.shared ? partnerProfile.photo || "" : "";
		backend.syncDirectoryProfile(uid, {
			phone: privacySettings.hidePhoneNumber ? "" : rawPhone,
			email: privacySettings.showEmailOnProfile === false ? "" : rawEmail,
			hasPartner: isPaired,
			partnerUid: isPaired && partnerUid ? partnerUid : "",
			partnerName: resolvedPartnerName,
			partnerPhoto: resolvedPartnerPhoto,
			showPartnerOnProfile: privacySettings.showPartnerOnProfile,
			coupleStartDate: isPaired && couple?.startDate ? couple.startDate : ""
		});
	}, [
		authReady,
		backend,
		couple?.startDate,
		ownProfile?.email,
		ownProfile?.phone,
		pairing.status,
		partnerProfile?.name,
		partnerProfile?.photo,
		partnerProfile?.shared,
		partnerUid,
		privacySettings.hidePhoneNumber,
		privacySettings.showEmailOnProfile,
		privacySettings.showPartnerOnProfile,
		uid,
		user?.email,
		user?.phoneNumber
	]);
	(0, import_react.useEffect)(() => {
		if (!authReady || !uid || !activeDirectChatId || overlayView !== "direct_chat") {
			setDirectMessages(void 0);
			setDirectChatError("");
			return;
		}
		setDirectMessages((prev) => directMessagesByChatId[activeDirectChatId] ?? prev);
		setDirectChatError("");
		backend.markDirectChatRead(activeDirectChatId, uid);
		return backend.subscribeDirectMessages(activeDirectChatId, (list) => {
			setDirectMessages(list);
			if (list) setDirectMessagesByChatId((prev) => ({
				...prev,
				[activeDirectChatId]: list
			}));
		}, setDirectChatError);
	}, [
		activeDirectChatId,
		authReady,
		backend,
		overlayView,
		uid
	]);
	(0, import_react.useEffect)(() => {
		if (!authReady || !uid || !activeGroupId || overlayView !== "group_chat") {
			setGroupMessages(void 0);
			setGroupChatError("");
			return;
		}
		setGroupMessages((prev) => groupMessagesByGroupId[activeGroupId] ?? prev);
		setGroupChatError("");
		backend.markGroupChatRead(activeGroupId, uid);
		return backend.subscribeGroupMessages(activeGroupId, (list) => {
			setGroupMessages(list);
			if (list) setGroupMessagesByGroupId((prev) => ({
				...prev,
				[activeGroupId]: list
			}));
		}, setGroupChatError);
	}, [
		activeGroupId,
		authReady,
		backend,
		overlayView,
		uid
	]);
	(0, import_react.useEffect)(() => {
		if (!authReady || !uid || !privacySettings.readReceipts) return;
		if (overlayView === "partner_chat" && activeCoupleId && partnerMessages?.length) {
			const ids = getUnreadPeerMessageIds(partnerMessages, uid);
			if (ids.length > 0) backend.markMessagesRead("partner", activeCoupleId, uid, ids);
		} else if (overlayView === "direct_chat" && activeDirectChatId && directMessages?.length) {
			const ids = getUnreadPeerMessageIds(directMessages, uid);
			if (ids.length > 0) backend.markMessagesRead("direct", activeDirectChatId, uid, ids);
		} else if (overlayView === "group_chat" && activeGroupId && groupMessages?.length) {
			const ids = getUnreadPeerMessageIds(groupMessages, uid);
			if (ids.length > 0) backend.markMessagesRead("group", activeGroupId, uid, ids);
		}
	}, [
		activeCoupleId,
		activeDirectChatId,
		activeGroupId,
		authReady,
		backend,
		directMessages,
		groupMessages,
		overlayView,
		partnerMessages,
		privacySettings.readReceipts,
		uid
	]);
	const liveCall = (0, import_react.useMemo)(() => {
		if (!uid) return null;
		if (activeCallId) {
			const found = calls.find((c) => c.id === activeCallId);
			if (found && (found.status === "ringing" || found.status === "active")) return found;
		}
		return calls.find((c) => (c.status === "ringing" || c.status === "active") && c.callerUid !== uid && (c.calleeUid === uid || c.participants.includes(uid)) && (c.createdAtMs === null || Date.now() - c.createdAtMs < 12e4)) ?? null;
	}, [
		activeCallId,
		calls,
		uid
	]);
	(0, import_react.useEffect)(() => {
		if (!liveCall || !uid) return;
		if (liveCall.offer === "agora_rtc" || !(rtcRef.current instanceof WebRtcCallController)) return;
		if (liveCall.callerUid === uid && liveCall.answer) rtcRef.current.applyRemoteAnswer(liveCall.answer);
		return backend.subscribeCallCandidates(liveCall.id, (candidates) => {
			const remoteOnly = candidates.filter((c) => c.senderUid !== uid);
			if (remoteOnly.length > 0 && rtcRef.current instanceof WebRtcCallController) rtcRef.current.addRemoteCandidates(remoteOnly);
		});
	}, [
		backend,
		liveCall,
		uid
	]);
	(0, import_react.useEffect)(() => {
		if (!liveCall || !uid) return;
		if (liveCall.callerUid !== uid || liveCall.status !== "ringing") return;
		const callId = liveCall.id;
		const timer = window.setTimeout(() => {
			rtcRef.current?.close();
			rtcRef.current = null;
			setActiveCallId(null);
			setCallConnectionState(null);
			backend.declineCall(callId, true);
		}, 45e3);
		return () => window.clearTimeout(timer);
	}, [
		backend,
		liveCall,
		uid
	]);
	(0, import_react.useEffect)(() => {
		const nextCallId = liveCall?.id ?? null;
		if (nextCallId !== prevLiveCallIdRef.current) {
			prevLiveCallIdRef.current = nextCallId;
			setCallMinimized(false);
		}
		if (!liveCall && rtcRef.current) {
			rtcRef.current.close();
			rtcRef.current = null;
			setActiveCallId(null);
			setLocalStream(null);
			setRemoteStream(null);
			setMediaWarning(null);
			setCallConnectionState(null);
			setCallMuted(false);
			setCallVideoOn(true);
		}
	}, [liveCall]);
	function dismissPopupAlert(id) {
		const existingTimer = alertTimersRef.current.get(id);
		if (existingTimer !== void 0) {
			window.clearTimeout(existingTimer);
			alertTimersRef.current.delete(id);
		}
		setPopupAlerts((prev) => prev.filter((item) => item.id !== id));
	}
	function pushPopupAlert(alert) {
		setPopupAlerts((prev) => {
			return [alert, ...prev.filter((item) => item.tag !== alert.tag)].slice(0, 3);
		});
		const timer = window.setTimeout(() => {
			alertTimersRef.current.delete(alert.id);
			setPopupAlerts((prev) => prev.filter((item) => item.id !== alert.id));
		}, 5500);
		alertTimersRef.current.set(alert.id, timer);
	}
	function navigateNotificationTarget(target) {
		if (!target) return;
		if (target.kind === "incoming_call") {
			setCallMinimized(false);
			return;
		}
		if (target.kind === "direct_chat") {
			setActiveDirectChatId(target.chatId);
			setOverlayView("direct_chat");
			return;
		}
		if (target.kind === "group_chat") {
			setActiveGroupId(target.groupId);
			setOverlayView("group_chat");
			return;
		}
		if (target.kind === "partner_chat") {
			setOverlayView("partner_chat");
			return;
		}
		if (target.kind === "separation") {
			setOverlayView("separation");
			return;
		}
		if (target.kind === "reminders") {
			if (resolveHasPremium(backend.mode, Boolean(entitlement?.active || complimentaryPremium.active), privacySettings.premiumPlanActive)) setOverlayView("reminders");
			else setPremiumModalOpen(true);
			return;
		}
		setOverlayView("notifications");
	}
	function handleOpenPopupAlert(alert) {
		dismissPopupAlert(alert.id);
		navigateNotificationTarget(alert.target);
	}
	function handleSendTestPopup() {
		const testAlert = {
			id: `test-popup-${Date.now()}`,
			tag: "jaanify-test-popup",
			kind: "partner_message",
			title: "Jaanify Alerts Active",
			body: "Incoming calls, messages, and reminders will pop up right here.",
			vibrate: [
				160,
				80,
				160
			],
			target: { kind: "notifications" },
			createdAtMs: Date.now()
		};
		pushPopupAlert(testAlert);
		playMessageChime("alert");
		if (testAlert.vibrate) triggerDeviceVibration(testAlert.vibrate);
		showSystemNotification(testAlert, () => handleOpenPopupAlert(testAlert));
	}
	const swClickHandlerRef = (0, import_react.useRef)(() => {});
	swClickHandlerRef.current = (event) => {
		const payload = event.data;
		if (!payload || payload.type !== "JAANIFY_NOTIFICATION_CLICK") return;
		navigateNotificationTarget(payload.target);
		if (payload.action === "answer" && liveCall && liveCall.status === "ringing" && liveCall.callerUid !== uid) handleAcceptIncomingCall();
	};
	(0, import_react.useEffect)(() => {
		if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
		const listener = (event) => swClickHandlerRef.current(event);
		navigator.serviceWorker.addEventListener("message", listener);
		return () => navigator.serviceWorker.removeEventListener("message", listener);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!authReady || !uid) return;
		const resolvedPartnerName = partnerProfile?.shared && partnerProfile.name ? partnerProfile.name : "Your Partner";
		const { next, alerts } = diffIncomingAlerts(alertStateRef.current, {
			currentUid: uid,
			privacySettings,
			calls,
			directChats,
			groupChats,
			partnerMessages,
			partnerDisplayName: resolvedPartnerName,
			incomingInvites,
			separationRequest,
			reminders,
			activeOverlayView: overlayView,
			activeDirectChatId,
			activeGroupId
		});
		alertStateRef.current = next;
		if (alerts.length === 0) return;
		for (const alert of alerts) if (alert.kind === "incoming_call") {
			if (alert.vibrate) triggerDeviceVibration(alert.vibrate);
			showSystemNotification(alert, () => handleOpenPopupAlert(alert));
		} else {
			pushPopupAlert(alert);
			playMessageChime(alert.kind === "reminder" || alert.kind === "separation_request" ? "alert" : "message");
			if (alert.vibrate) triggerDeviceVibration(alert.vibrate);
			if (typeof document !== "undefined" && document.hidden) showSystemNotification(alert, () => handleOpenPopupAlert(alert));
		}
	}, [
		activeDirectChatId,
		activeGroupId,
		authReady,
		calls,
		directChats,
		groupChats,
		incomingInvites,
		overlayView,
		partnerMessages,
		partnerProfile?.name,
		partnerProfile?.shared,
		privacySettings,
		reminders,
		separationRequest,
		uid
	]);
	if (publicRoute) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicLegalView, {
		route: publicRoute,
		onNavigateApp: () => navigatePublicRoute(null),
		onNavigateRoute: (next) => navigatePublicRoute(next)
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OfflineIndicator, {})] });
	if (!authReady) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "min-h-[100dvh] jaanify-auth-canvas flex items-center justify-center p-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "jaanify-card rounded-[24px] px-7 py-5 flex flex-col items-center gap-2.5 text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-12 w-12 rounded-[14px] overflow-hidden shadow-[0_6px_18px_rgba(227,0,118,0.24)]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: "/assets/aistudio/WhatsApp_Image_2026-12-10_at_3.14.19_PM_19dccda3.jpeg",
					alt: "Jaanify",
					className: "h-full w-full object-cover scale-[1.06]"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-bold text-[#E30076]",
				children: "Opening Jaanify…"
			})]
		})
	});
	if (!user || user.needsProfileSetup) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthGate, {
		backend,
		pendingPhoneUser: user?.needsProfileSetup ? user : null,
		initialError: deviceLockNotice,
		onClearInitialError: () => setDeviceLockNotice(""),
		onOpenPublicRoute: (next) => navigatePublicRoute(next)
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OfflineIndicator, {})] });
	const hasPremium = resolveHasPremium(backend.mode, Boolean(entitlement?.active || complimentaryPremium.active), privacySettings.premiumPlanActive);
	const activePlanId = resolveActivePlanId(backend.mode, entitlement?.planId ?? complimentaryPremium.planId, privacySettings.premiumPlanId);
	const upcomingRemindersCount = reminders.filter((r) => !r.completed).length;
	const pendingInvitesCount = pairing.status === "invitation_pending" ? pairing.incoming.length + pairing.outgoing.length : 0;
	const pendingSeparationAlert = separationRequest?.status === "pending" ? 1 : 0;
	const totalAlerts = upcomingRemindersCount + pendingInvitesCount + pendingSeparationAlert;
	const myDisplayName = ownProfile?.name?.trim() || user.displayName || "You";
	const myPhoto = ownProfile?.photo || "";
	const partnerDisplayName = partnerProfile?.shared && partnerProfile.name ? partnerProfile.name : "Your Partner";
	const partnerPhoto = partnerProfile?.shared ? partnerProfile.photo : "";
	const activeDirectChat = activeDirectChatId ? directChats.find((c) => c.id === activeDirectChatId) ?? null : null;
	const activeGroup = activeGroupId ? groupChats.find((g) => g.id === activeGroupId) ?? null : null;
	const forwardTargets = {
		hasPartner: pairing.status === "connected" && Boolean(activeCoupleId),
		partnerLabel: `${myDisplayName} & ${partnerDisplayName}`,
		directChats,
		groupChats
	};
	function openSettings(panel = "root") {
		setSettingsInitialPanel(panel);
		setOverlayView("settings");
	}
	function handleImportContacts(incoming) {
		if (!uid || incoming.length === 0) return;
		setSavedContacts((prev) => {
			const merged = mergeSavedContacts(prev, incoming);
			saveSavedContacts(uid, merged);
			return merged;
		});
	}
	function handleViewMemberProfileByUid(targetUid, fallbackName = "Jaanify User", fallbackPhoto = "") {
		if (!targetUid) return;
		const found = directoryUsers.find((u) => u.uid === targetUid);
		if (found) {
			setPeerProfileTarget(found);
			return;
		}
		setPeerProfileTarget({
			uid: targetUid,
			name: fallbackName,
			username: "",
			photo: fallbackPhoto,
			bio: "",
			verified: false,
			online: false,
			lastSeenMs: null,
			showPartnerOnProfile: true
		});
	}
	async function handleActivatePremium(planId) {
		if (!uid || backend.mode !== "test") return;
		await backend.savePrivacySettings(uid, {
			...privacySettings,
			premiumPlanActive: true,
			premiumPlanId: planId,
			premiumActivatedAtMs: Date.now()
		});
	}
	async function handleCancelPremium() {
		if (!uid || backend.mode !== "test") return;
		await backend.savePrivacySettings(uid, {
			...privacySettings,
			premiumPlanActive: false,
			premiumPlanId: null,
			premiumActivatedAtMs: null
		});
	}
	async function refreshAgoraTokenForChannel(channelName) {
		return (await fetchAgoraJoinConfig(channelName, await backend.getIdToken(), () => backend.getIdToken(true)).catch(() => null))?.token ?? null;
	}
	async function handleStartCall(target, callType) {
		if (!uid) return;
		setCallError("");
		rtcRef.current?.close();
		setMediaWarning(null);
		setCallConnectionState(null);
		setCallMuted(false);
		setCallVideoOn(callType === "video");
		setCallFacingMode("user");
		let createdCallId = "";
		if ((backend.mode === "firebase" ? await fetchAgoraServerStatus() : {
			configured: false,
			tokenAuthEnabled: false,
			provider: "agora"
		}).configured && backend.mode === "firebase") {
			setCallEngineLabel("Agora HD");
			const controller = new AgoraCallController({
				onLocalStream: setLocalStream,
				onRemoteStream: setRemoteStream,
				onConnectionStateChange: setCallConnectionState,
				onRefreshToken: refreshAgoraTokenForChannel
			});
			rtcRef.current = controller;
			try {
				const { warning } = await controller.prepareLocalMedia(callType);
				if (warning) setMediaWarning(warning);
				const record = await backend.startCall({
					callerUid: uid,
					callerName: myDisplayName,
					callerPhoto: myPhoto,
					calleeUid: target.uid,
					calleeName: target.name,
					calleePhoto: target.photo,
					callType,
					offer: "agora_rtc"
				});
				createdCallId = record.id;
				setActiveCallId(record.id);
				const idToken = await backend.getIdToken();
				const joinCfg = await fetchAgoraJoinConfig(deriveAgoraChannelName(record.id), idToken, () => backend.getIdToken(true));
				if (!joinCfg) throw new Error("Could not initialize Agora voice/video token for this call.");
				await controller.joinChannel({
					appId: joinCfg.appId,
					channelName: joinCfg.channelName,
					token: joinCfg.token,
					uid: joinCfg.uid
				});
			} catch (cause) {
				controller.close();
				rtcRef.current = null;
				setActiveCallId(null);
				setCallConnectionState(null);
				if (createdCallId) backend.endCall(createdCallId, 0).catch(() => {});
				setCallError(cause instanceof Error ? cause.message : "Could not place Agora call. Please try again.");
			}
			return;
		}
		setCallEngineLabel("WebRTC");
		const pendingLocalCandidates = [];
		const controller = new WebRtcCallController({
			onLocalStream: setLocalStream,
			onRemoteStream: setRemoteStream,
			onConnectionStateChange: setCallConnectionState,
			onIceCandidate: async (cand) => {
				if (createdCallId) await backend.addCallIceCandidate(createdCallId, uid, JSON.stringify(cand));
				else pendingLocalCandidates.push(cand);
			}
		});
		rtcRef.current = controller;
		try {
			const { warning } = await controller.prepareLocalMedia(callType);
			if (warning) setMediaWarning(warning);
			const offer = await controller.createOfferSdp(callType).catch(() => "");
			const record = await backend.startCall({
				callerUid: uid,
				callerName: myDisplayName,
				callerPhoto: myPhoto,
				calleeUid: target.uid,
				calleeName: target.name,
				calleePhoto: target.photo,
				callType,
				offer
			});
			createdCallId = record.id;
			setActiveCallId(record.id);
			if (pendingLocalCandidates.length > 0) {
				const queued = pendingLocalCandidates.splice(0, pendingLocalCandidates.length);
				await Promise.all(queued.map((cand) => backend.addCallIceCandidate(createdCallId, uid, JSON.stringify(cand)).catch(() => {})));
			}
		} catch (cause) {
			controller.close();
			rtcRef.current = null;
			setActiveCallId(null);
			setCallConnectionState(null);
			setCallError(cause instanceof Error ? cause.message : "Could not place call. Please try again.");
		}
	}
	async function handleStartGroupCall(params) {
		if (!uid) return;
		const others = params.participantUids.filter((id) => id && id !== uid);
		if (others.length === 0) {
			setCallError("Add at least one other member before starting a group call.");
			return;
		}
		const primaryCallee = others[0];
		setCallError("");
		rtcRef.current?.close();
		setMediaWarning(null);
		setCallConnectionState(null);
		setCallMuted(false);
		setCallVideoOn(params.callType === "video");
		setCallFacingMode("user");
		let createdCallId = "";
		if ((backend.mode === "firebase" ? await fetchAgoraServerStatus() : {
			configured: false,
			tokenAuthEnabled: false,
			provider: "agora"
		}).configured && backend.mode === "firebase") {
			setCallEngineLabel("Agora HD");
			const controller = new AgoraCallController({
				onLocalStream: setLocalStream,
				onRemoteStream: setRemoteStream,
				onConnectionStateChange: setCallConnectionState,
				onRefreshToken: refreshAgoraTokenForChannel
			});
			rtcRef.current = controller;
			try {
				const { warning } = await controller.prepareLocalMedia(params.callType);
				if (warning) setMediaWarning(warning);
				const record = await backend.startCall({
					callerUid: uid,
					callerName: myDisplayName,
					callerPhoto: myPhoto,
					calleeUid: primaryCallee,
					calleeName: params.groupName,
					calleePhoto: "",
					callType: params.callType,
					offer: "agora_rtc",
					isGroupCall: true,
					groupId: params.groupId,
					groupName: params.groupName,
					extraParticipantUids: others.slice(1)
				});
				createdCallId = record.id;
				setActiveCallId(record.id);
				const idToken = await backend.getIdToken();
				const joinCfg = await fetchAgoraJoinConfig(deriveAgoraChannelName(record.id), idToken, () => backend.getIdToken(true));
				if (!joinCfg) throw new Error("Could not initialize Agora voice/video token for this group call.");
				await controller.joinChannel({
					appId: joinCfg.appId,
					channelName: joinCfg.channelName,
					token: joinCfg.token,
					uid: joinCfg.uid
				});
			} catch (cause) {
				controller.close();
				rtcRef.current = null;
				setActiveCallId(null);
				setCallConnectionState(null);
				if (createdCallId) backend.endCall(createdCallId, 0).catch(() => {});
				setCallError(cause instanceof Error ? cause.message : "Could not start Agora group call. Please try again.");
			}
			return;
		}
		setCallEngineLabel("WebRTC");
		const pendingLocalCandidates = [];
		const controller = new WebRtcCallController({
			onLocalStream: setLocalStream,
			onRemoteStream: setRemoteStream,
			onConnectionStateChange: setCallConnectionState,
			onIceCandidate: async (cand) => {
				if (createdCallId) await backend.addCallIceCandidate(createdCallId, uid, JSON.stringify(cand));
				else pendingLocalCandidates.push(cand);
			}
		});
		rtcRef.current = controller;
		try {
			const { warning } = await controller.prepareLocalMedia(params.callType);
			if (warning) setMediaWarning(warning);
			const offer = await controller.createOfferSdp(params.callType).catch(() => "");
			const record = await backend.startCall({
				callerUid: uid,
				callerName: myDisplayName,
				callerPhoto: myPhoto,
				calleeUid: primaryCallee,
				calleeName: params.groupName,
				calleePhoto: "",
				callType: params.callType,
				offer,
				isGroupCall: true,
				groupId: params.groupId,
				groupName: params.groupName,
				extraParticipantUids: others.slice(1)
			});
			createdCallId = record.id;
			setActiveCallId(record.id);
			if (pendingLocalCandidates.length > 0) {
				const queued = pendingLocalCandidates.splice(0, pendingLocalCandidates.length);
				await Promise.all(queued.map((cand) => backend.addCallIceCandidate(createdCallId, uid, JSON.stringify(cand)).catch(() => {})));
			}
		} catch (cause) {
			controller.close();
			rtcRef.current = null;
			setActiveCallId(null);
			setCallConnectionState(null);
			setCallError(cause instanceof Error ? cause.message : "Could not start group call. Please try again.");
		}
	}
	async function handleAcceptIncomingCall() {
		if (!liveCall || !uid) return;
		setCallError("");
		rtcRef.current?.close();
		setMediaWarning(null);
		setCallConnectionState(null);
		setCallMuted(false);
		setCallVideoOn(liveCall.callType === "video");
		setCallFacingMode("user");
		if (liveCall.offer === "agora_rtc" || backend.mode === "firebase" && !liveCall.offer && (await fetchAgoraServerStatus()).configured) {
			setCallEngineLabel("Agora HD");
			const controller = new AgoraCallController({
				onLocalStream: setLocalStream,
				onRemoteStream: setRemoteStream,
				onConnectionStateChange: setCallConnectionState,
				onRefreshToken: refreshAgoraTokenForChannel
			});
			rtcRef.current = controller;
			try {
				const { warning } = await controller.prepareLocalMedia(liveCall.callType);
				if (warning) setMediaWarning(warning);
				const idToken = await backend.getIdToken();
				const joinCfg = await fetchAgoraJoinConfig(deriveAgoraChannelName(liveCall.id), idToken, () => backend.getIdToken(true));
				if (!joinCfg) throw new Error("Agora is not configured on this server yet. Add AGORA_APP_ID in server secrets.");
				setActiveCallId(liveCall.id);
				await Promise.all([backend.answerCall(liveCall.id, "agora_rtc"), controller.joinChannel({
					appId: joinCfg.appId,
					channelName: joinCfg.channelName,
					token: joinCfg.token,
					uid: joinCfg.uid
				})]);
			} catch (cause) {
				controller.close();
				rtcRef.current = null;
				setCallConnectionState(null);
				setCallError(cause instanceof Error ? cause.message : "Could not answer Agora call. Please try again.");
			}
			return;
		}
		setCallEngineLabel("WebRTC");
		const controller = new WebRtcCallController({
			onLocalStream: setLocalStream,
			onRemoteStream: setRemoteStream,
			onConnectionStateChange: setCallConnectionState,
			onIceCandidate: async (cand) => {
				await backend.addCallIceCandidate(liveCall.id, uid, JSON.stringify(cand));
			}
		});
		rtcRef.current = controller;
		try {
			const { warning } = await controller.prepareLocalMedia(liveCall.callType);
			if (warning) setMediaWarning(warning);
			const answer = liveCall.offer ? await controller.acceptOfferAndCreateAnswer(liveCall.offer, liveCall.callType).catch(() => "") : "";
			setActiveCallId(liveCall.id);
			await backend.answerCall(liveCall.id, answer);
		} catch (cause) {
			controller.close();
			rtcRef.current = null;
			setCallConnectionState(null);
			setCallError(cause instanceof Error ? cause.message : "Could not answer call. Please check permissions.");
		}
	}
	async function handleEndCall(durationSec) {
		if (!liveCall) return;
		const id = liveCall.id;
		rtcRef.current?.close();
		rtcRef.current = null;
		setActiveCallId(null);
		setCallConnectionState(null);
		try {
			await backend.endCall(id, durationSec);
		} catch {}
	}
	async function handleDeclineCall() {
		if (!liveCall) return;
		const id = liveCall.id;
		rtcRef.current?.close();
		rtcRef.current = null;
		setActiveCallId(null);
		setCallConnectionState(null);
		try {
			await backend.declineCall(id, false);
		} catch {}
	}
	async function handleSendInvite(recipientUid) {
		if (!uid) return;
		setPairingBusy(true);
		setCoupleError("");
		try {
			await backend.sendInvitation(uid, recipientUid);
		} catch (cause) {
			setCoupleError(cause instanceof Error ? cause.message : "Could not send invitation.");
		} finally {
			setPairingBusy(false);
		}
	}
	async function handleCancelInvite(recipientUid) {
		if (!uid) return;
		setPairingBusy(true);
		setCoupleError("");
		try {
			await backend.cancelOutgoingInvitation(uid, recipientUid);
		} catch (cause) {
			setCoupleError(cause instanceof Error ? cause.message : "Could not cancel invitation.");
		} finally {
			setPairingBusy(false);
		}
	}
	async function handleAcceptInvite(senderUid) {
		if (!uid) return;
		setPairingBusy(true);
		setCoupleError("");
		try {
			await backend.acceptInvitation(uid, senderUid);
		} catch (cause) {
			setCoupleError(cause instanceof Error ? cause.message : "Could not accept invitation.");
		} finally {
			setPairingBusy(false);
		}
	}
	async function handleDeclineInvite(senderUid) {
		if (!uid) return;
		setPairingBusy(true);
		setCoupleError("");
		try {
			await backend.declineInvitation(uid, senderUid);
		} catch (cause) {
			setCoupleError(cause instanceof Error ? cause.message : "Could not decline invitation.");
		} finally {
			setPairingBusy(false);
		}
	}
	async function handleSendSeparation(coupleId) {
		if (!uid) return;
		setPairingBusy(true);
		setCoupleError("");
		try {
			await backend.sendSeparationRequest(coupleId, uid);
		} catch (cause) {
			setCoupleError(cause instanceof Error ? cause.message : "Could not send separation request.");
		} finally {
			setPairingBusy(false);
		}
	}
	async function handleApproveSeparation(coupleId) {
		if (!uid) return;
		setPairingBusy(true);
		setCoupleError("");
		try {
			await backend.approveSeparationRequest(coupleId, uid);
			setOverlayView("none");
			setActiveTab("partner");
		} catch (cause) {
			setCoupleError(cause instanceof Error ? cause.message : "Could not complete separation.");
		} finally {
			setPairingBusy(false);
		}
	}
	async function handleDeclineSeparation(coupleId) {
		if (!uid) return;
		setPairingBusy(true);
		setCoupleError("");
		try {
			await backend.declineSeparationRequest(coupleId, uid);
			setOverlayView("none");
		} catch (cause) {
			setCoupleError(cause instanceof Error ? cause.message : "Could not decline separation request.");
		} finally {
			setPairingBusy(false);
		}
	}
	async function handleCancelSeparation(coupleId) {
		setPairingBusy(true);
		setCoupleError("");
		try {
			await backend.cancelSeparationRequest(coupleId);
		} catch (cause) {
			setCoupleError(cause instanceof Error ? cause.message : "Could not cancel separation request.");
		} finally {
			setPairingBusy(false);
		}
	}
	async function handleStartDirectChat(target) {
		if (!uid) return;
		const chat = await backend.openOrCreateDirectChat(uid, myDisplayName, myPhoto, target);
		setActiveDirectChatId(chat.id);
		setOverlayView("direct_chat");
	}
	async function handleCreateGroupChat(name, description, members) {
		if (!uid) return;
		const created = await backend.createGroupChat({
			creatorUid: uid,
			creatorName: myDisplayName,
			creatorPhoto: myPhoto,
			name,
			description,
			members
		});
		setActiveGroupId(created.id);
		setOverlayView("group_chat");
	}
	async function handleForwardMessage(target, msg) {
		if (!uid) return;
		const opts = {
			imageUrl: msg.imageUrl,
			audioUrl: msg.audioUrl,
			audioDurationSec: msg.audioDurationSec,
			forwarded: true
		};
		if (target.scope === "partner" && activeCoupleId) await backend.sendMessage(activeCoupleId, uid, msg.text, opts);
		else if (target.scope === "direct" && target.recipientUid) await backend.sendDirectMessage(target.id, uid, target.recipientUid, msg.text, opts);
		else if (target.scope === "group") await backend.sendGroupMessage(target.id, uid, myDisplayName, msg.text, opts);
	}
	const navItems = [
		{
			id: "chats",
			label: "Chats",
			icon: MessageCircle
		},
		{
			id: "calls",
			label: "Calls",
			icon: Phone
		},
		{
			id: "partner",
			label: "Partner",
			icon: Heart
		},
		{
			id: "profile",
			label: "Profile",
			icon: User
		}
	];
	const callOverlay = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotificationBannerHost, {
		alerts: popupAlerts,
		onOpenAlert: handleOpenPopupAlert,
		onDismissAlert: dismissPopupAlert
	}), liveCall ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
		fallback: null,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActiveCallOverlay, {
			currentUid: user.uid,
			call: liveCall,
			localStream,
			remoteStream,
			mediaWarning,
			connectionState: callConnectionState,
			muted: callMuted,
			videoEnabled: callVideoOn,
			facingMode: callFacingMode,
			engineLabel: callEngineLabel,
			minimized: callMinimized,
			onToggleMinimize: () => setCallMinimized((prev) => !prev),
			onToggleMute: () => {
				const next = !callMuted;
				setCallMuted(next);
				rtcRef.current?.setMuted(next);
			},
			onToggleVideo: () => {
				const next = !callVideoOn;
				setCallVideoOn(next);
				rtcRef.current?.setVideoEnabled(next);
			},
			onSwitchCamera: async () => {
				const nextMode = await rtcRef.current?.switchCamera();
				if (nextMode) setCallFacingMode(nextMode);
			},
			onAccept: handleAcceptIncomingCall,
			onDecline: handleDeclineCall,
			onEnd: handleEndCall
		})
	}) : callError && overlayView !== "none" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "alert",
		className: "fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[min(92vw,32rem)] rounded-2xl border border-[#FFD1E3] bg-white px-4 py-3 shadow-[0_14px_34px_rgba(227,0,118,0.18)] flex items-start justify-between gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs font-semibold text-[#C4005C] leading-relaxed",
			children: callError
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			onClick: () => setCallError(""),
			"aria-label": "Dismiss call error",
			className: "text-xs font-bold text-[#6A7282] hover:text-[#101828] shrink-0 cursor-pointer",
			children: "Dismiss"
		})]
	}) : null] });
	const premiumModal = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PremiumModal, {
		open: premiumModalOpen,
		userId: user.uid,
		hasPremium,
		activePlanId,
		entitlement,
		complimentaryActive: complimentaryPremium.active,
		complimentaryNeedsVerification: complimentaryPremium.needsEmailVerification,
		allowPreviewSandbox: backend.mode === "test",
		onGetIdToken: () => backend.getIdToken(true),
		onVerifiedEntitlement: async (verified) => {
			setEntitlement(verified);
		},
		onActivateSandboxPlan: backend.mode === "test" ? handleActivatePremium : void 0,
		onCancelSandboxPlan: backend.mode === "test" && !entitlement?.active && !complimentaryPremium.active ? handleCancelPremium : void 0,
		onOpenPaymentPolicy: () => setOverlayView("payment_policy"),
		onClose: () => setPremiumModalOpen(false)
	});
	const peerProfileModal = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PeerProfileModal, {
		target: peerProfileTarget,
		currentUid: user.uid,
		hasPremium,
		onClose: () => setPeerProfileTarget(null),
		onOpenPremium: () => setPremiumModalOpen(true),
		onStartChat: (target) => {
			handleStartDirectChat(target);
		},
		onStartCall: (target, callType) => {
			handleStartCall({
				uid: target.uid,
				name: target.name,
				photo: target.photo
			}, callType);
		}
	});
	if (overlayView === "partner_chat" && pairing.status === "connected" && activeCoupleId) {
		const partnerPresence = resolvePeerPresence({
			user: directoryUsers.find((u) => u.uid === partnerUid),
			nowMs: presenceNowMs,
			showOnlineStatus: privacySettings.onlineStatus,
			showLastSeen: privacySettings.lastSeen
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-[100dvh] w-full flex flex-col overflow-hidden jaanify-canvas",
				"data-pairing-state": pairing.status,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto w-full max-w-3xl flex-1 min-h-0 flex flex-col bg-[#FFF8FB] lg:shadow-[0_0_40px_-14px_rgba(227,0,118,0.14)]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PartnerChatView, {
						mode: "partner",
						currentUid: user.uid,
						threadTitle: `${myDisplayName} & ${partnerDisplayName}`,
						threadSubtitle: partnerPresence.text,
						peerIsOnline: partnerPresence.isOnline,
						peerName: partnerDisplayName,
						peerPhoto: partnerPhoto,
						messages: partnerMessages,
						error: partnerChatError,
						readReceiptsEnabled: privacySettings.readReceipts,
						forwardTargets,
						onSendMessage: async (text, opts) => {
							await backend.sendMessage(activeCoupleId, user.uid, text, opts);
						},
						onReactMessage: (msgId, emoji) => backend.reactToMessage("partner", activeCoupleId, msgId, user.uid, emoji),
						onToggleStarMessage: (msgId, starred) => backend.toggleStarMessage("partner", activeCoupleId, msgId, user.uid, starred),
						onToggleHideMessage: (msgId, hidden) => backend.toggleHideMessage("partner", activeCoupleId, msgId, user.uid, hidden),
						onEditMessage: (msgId, newText) => backend.editMessage("partner", activeCoupleId, msgId, user.uid, newText),
						onDeleteMessage: (msgId, forEveryone) => backend.deleteMessage("partner", activeCoupleId, msgId, user.uid, forEveryone),
						onForwardMessage: handleForwardMessage,
						onStartCall: async (callType) => {
							if (!partnerUid) return;
							await handleStartCall({
								uid: partnerUid,
								name: partnerDisplayName,
								photo: partnerPhoto
							}, callType);
						},
						onOpenCoupleSpace: () => {
							setOverlayView("none");
							setActiveTab("partner");
						},
						onOpenSeparation: () => setOverlayView("separation"),
						onBack: () => setOverlayView("none")
					})
				})
			}),
			callOverlay,
			premiumModal
		] });
	}
	if (overlayView === "direct_chat" && activeDirectChat) {
		const peerUid = activeDirectChat.participants.find((id) => id !== user.uid) ?? "";
		const peerName = activeDirectChat.participantNames[peerUid] || "Jaanify User";
		const peerPhoto = activeDirectChat.participantPhotos[peerUid] || "";
		const peerPresence = resolvePeerPresence({
			user: directoryUsers.find((u) => u.uid === peerUid),
			nowMs: presenceNowMs,
			showOnlineStatus: privacySettings.onlineStatus,
			showLastSeen: privacySettings.lastSeen
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-[100dvh] w-full flex flex-col overflow-hidden jaanify-canvas",
				"data-pairing-state": pairing.status,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto w-full max-w-3xl flex-1 min-h-0 flex flex-col bg-[#FFF8FB] lg:shadow-[0_0_40px_-14px_rgba(227,0,118,0.14)]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PartnerChatView, {
						mode: "direct",
						currentUid: user.uid,
						threadTitle: peerName,
						threadSubtitle: peerPresence.text,
						peerIsOnline: peerPresence.isOnline,
						peerName,
						peerPhoto,
						messages: directMessages,
						error: directChatError,
						isArchived: activeDirectChat.archivedBy.includes(user.uid),
						isLocked: activeDirectChat.lockedBy.includes(user.uid),
						isHidden: (activeDirectChat.hiddenBy ?? []).includes(user.uid),
						isMuted: (activeDirectChat.mutedBy ?? []).includes(user.uid),
						isPinned: (activeDirectChat.pinnedBy ?? []).includes(user.uid),
						readReceiptsEnabled: privacySettings.readReceipts,
						forwardTargets,
						onSendMessage: async (text, opts) => {
							await backend.sendDirectMessage(activeDirectChat.id, user.uid, peerUid, text, opts);
						},
						onReactMessage: (msgId, emoji) => backend.reactToMessage("direct", activeDirectChat.id, msgId, user.uid, emoji),
						onToggleStarMessage: (msgId, starred) => backend.toggleStarMessage("direct", activeDirectChat.id, msgId, user.uid, starred),
						onToggleHideMessage: (msgId, hidden) => backend.toggleHideMessage("direct", activeDirectChat.id, msgId, user.uid, hidden),
						onEditMessage: (msgId, newText) => backend.editMessage("direct", activeDirectChat.id, msgId, user.uid, newText),
						onDeleteMessage: (msgId, forEveryone) => backend.deleteMessage("direct", activeDirectChat.id, msgId, user.uid, forEveryone),
						onForwardMessage: handleForwardMessage,
						onStartCall: async (callType) => {
							await handleStartCall({
								uid: peerUid,
								name: peerName,
								photo: peerPhoto
							}, callType);
						},
						onToggleFlag: (field, enabled) => backend.toggleDirectChatFlag(activeDirectChat.id, user.uid, field, enabled),
						onViewPeerProfile: () => handleViewMemberProfileByUid(peerUid, peerName, peerPhoto),
						onBack: () => {
							setOverlayView("none");
							setActiveDirectChatId(null);
						}
					})
				})
			}),
			callOverlay,
			peerProfileModal,
			premiumModal
		] });
	}
	if (overlayView === "group_chat" && activeGroup) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-[100dvh] w-full flex flex-col overflow-hidden jaanify-canvas",
			"data-pairing-state": pairing.status,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mx-auto w-full max-w-3xl flex-1 min-h-0 flex flex-col bg-[#FFF8FB] lg:shadow-[0_0_40px_-14px_rgba(227,0,118,0.14)]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PartnerChatView, {
					mode: "group",
					currentUid: user.uid,
					threadTitle: activeGroup.name,
					threadSubtitle: `${activeGroup.memberUids.length} members · tap for group info`,
					peerName: activeGroup.name,
					peerPhoto: activeGroup.photo,
					messages: groupMessages,
					error: groupChatError,
					isArchived: activeGroup.archivedBy.includes(user.uid),
					isLocked: activeGroup.lockedBy.includes(user.uid),
					isHidden: (activeGroup.hiddenBy ?? []).includes(user.uid),
					isMuted: (activeGroup.mutedBy ?? []).includes(user.uid),
					isPinned: (activeGroup.pinnedBy ?? []).includes(user.uid),
					readReceiptsEnabled: privacySettings.readReceipts,
					group: activeGroup,
					forwardTargets,
					onSendMessage: async (text, opts) => {
						await backend.sendGroupMessage(activeGroup.id, user.uid, myDisplayName, text, opts);
					},
					onReactMessage: (msgId, emoji) => backend.reactToMessage("group", activeGroup.id, msgId, user.uid, emoji),
					onToggleStarMessage: (msgId, starred) => backend.toggleStarMessage("group", activeGroup.id, msgId, user.uid, starred),
					onToggleHideMessage: (msgId, hidden) => backend.toggleHideMessage("group", activeGroup.id, msgId, user.uid, hidden),
					onEditMessage: (msgId, newText) => backend.editMessage("group", activeGroup.id, msgId, user.uid, newText),
					onDeleteMessage: (msgId, forEveryone) => backend.deleteMessage("group", activeGroup.id, msgId, user.uid, forEveryone),
					onForwardMessage: handleForwardMessage,
					onStartCall: async (callType) => {
						await handleStartGroupCall({
							groupId: activeGroup.id,
							groupName: activeGroup.name,
							participantUids: activeGroup.memberUids.filter((id) => id !== user.uid),
							callType
						});
					},
					onToggleFlag: (field, enabled) => backend.toggleGroupFlag(activeGroup.id, user.uid, field, enabled),
					onAddGroupMember: (member) => backend.addGroupMember(activeGroup.id, member),
					onLeaveGroup: async () => {
						await backend.leaveGroupChat(activeGroup.id, user.uid);
						setOverlayView("none");
						setActiveGroupId(null);
					},
					onSearchUsers: (q) => backend.searchUsers(q, user.uid),
					onViewMemberProfile: (memberUid) => handleViewMemberProfileByUid(memberUid, activeGroup.memberNames[memberUid] || "Member", activeGroup.memberPhotos[memberUid] || ""),
					savedContacts,
					existingChatPeerUids: new Set(directChats.map((c) => c.participants.find((id) => id !== user.uid) ?? "").filter(Boolean)),
					partnerUid,
					onBack: () => {
						setOverlayView("none");
						setActiveGroupId(null);
					}
				})
			})
		}),
		callOverlay,
		peerProfileModal,
		premiumModal
	] });
	if (overlayView === "self_chat") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-[100dvh] w-full flex flex-col overflow-hidden jaanify-canvas",
			"data-pairing-state": pairing.status,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mx-auto w-full max-w-3xl flex-1 min-h-0 flex flex-col bg-[#FFF8FB] lg:shadow-[0_0_40px_-14px_rgba(227,0,118,0.14)]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PartnerChatView, {
					mode: "self",
					currentUid: user.uid,
					threadTitle: "Message yourself",
					threadSubtitle: "Personal notes & files",
					peerName: myDisplayName,
					peerPhoto: myPhoto,
					messages: selfMessages,
					error: "",
					forwardTargets,
					onSendMessage: async (text, opts) => {
						await backend.sendSelfMessage(user.uid, text, opts);
					},
					onReactMessage: (msgId, emoji) => backend.reactToMessage("self", user.uid, msgId, user.uid, emoji),
					onToggleStarMessage: (msgId, starred) => backend.toggleStarMessage("self", user.uid, msgId, user.uid, starred),
					onToggleHideMessage: (msgId, hidden) => backend.toggleHideMessage("self", user.uid, msgId, user.uid, hidden),
					onEditMessage: (msgId, newText) => backend.editMessage("self", user.uid, msgId, user.uid, newText),
					onDeleteMessage: (msgId, forEveryone) => backend.deleteMessage("self", user.uid, msgId, user.uid, forEveryone),
					onForwardMessage: handleForwardMessage,
					onBack: () => setOverlayView("none")
				})
			})
		}),
		callOverlay,
		premiumModal
	] });
	if (overlayView === "separation" && pairing.status === "connected") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeparationView, {
			coupleId: pairing.couple.id,
			currentUid: user.uid,
			myName: myDisplayName,
			partnerName: partnerDisplayName,
			ownProfile,
			partnerProfile,
			separationRequest,
			busy: pairingBusy,
			error: coupleError,
			onSendRequest: handleSendSeparation,
			onApproveRequest: handleApproveSeparation,
			onDeclineRequest: handleDeclineSeparation,
			onCancelRequest: handleCancelSeparation,
			onCancel: () => setOverlayView("none")
		}),
		callOverlay,
		premiumModal
	] });
	if (overlayView === "verification") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerificationView, {
			user,
			verification,
			onGetCustomVerificationConfig: () => backend.getCustomVerificationConfig(),
			onSendEmailVerification: () => backend.sendEmailVerificationLink(),
			onSendEmailOtp: (email) => backend.sendEmailVerificationOtp(email),
			onConfirmEmailOtp: (code, email) => backend.confirmEmailVerificationOtp(code, email),
			onSendCustomPhoneOtp: (e164Phone) => backend.sendCustomPhoneOtp(e164Phone),
			onConfirmCustomPhoneOtp: (e164Phone, code) => backend.confirmCustomPhoneOtp(e164Phone, code),
			onRefreshAuthUser: () => backend.refreshAuthUser(),
			onLinkEmailPassword: (nextEmail, nextPassword) => backend.linkOptionalEmailPassword(nextEmail, nextPassword),
			onLinkGoogle: () => backend.linkGoogleAccount(),
			onStartLinkPhone: (e164Phone, containerId) => backend.startLinkPhoneNumber(e164Phone, containerId),
			onConfirmLinkPhone: (vid, code) => backend.confirmLinkPhoneNumber(vid, code),
			onSubmitVerification: (docType, idImg, selfieImg) => backend.submitVerification(user.uid, docType, idImg, selfieImg, {
				name: myDisplayName,
				email: user.email,
				phone: user.phoneNumber || ownProfile?.phone || "",
				emailVerified: user.emailVerified,
				phoneVerified: Boolean(user.phoneNumber)
			}),
			onBack: () => setOverlayView("none")
		}),
		callOverlay,
		premiumModal
	] });
	if (overlayView === "admin_verification" && adminStatus.isAdmin) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminVerificationView, {
			records: allVerifications,
			error: adminQueueError,
			reviewerEmail: user.email,
			onReview: async (targetUid, decision, reviewNote) => {
				if (backend.mode === "firebase") {
					const token = await backend.getIdToken();
					if (!token) throw new Error("Please sign in again before reviewing KYC submissions.");
					let resp = await fetch(resolveApiUrl("/api/admin/verifications/review"), {
						method: "POST",
						headers: {
							"Content-Type": "application/json",
							Authorization: `Bearer ${token}`
						},
						body: JSON.stringify({
							targetUid,
							decision,
							reviewNote
						})
					});
					if (resp.status === 401) {
						const freshToken = await backend.getIdToken(true);
						if (freshToken) resp = await fetch(resolveApiUrl("/api/admin/verifications/review"), {
							method: "POST",
							headers: {
								"Content-Type": "application/json",
								Authorization: `Bearer ${freshToken}`
							},
							body: JSON.stringify({
								targetUid,
								decision,
								reviewNote
							})
						});
					}
					const payload = await resp.json().catch(() => ({}));
					if (!resp.ok) throw new Error(payload.error || "Admin verification authorization failed.");
				}
				await backend.reviewVerification(targetUid, decision, reviewNote, user.email);
			},
			onBack: () => setOverlayView("settings")
		}),
		callOverlay,
		premiumModal
	] });
	const starredItems = [
		...(partnerMessages ?? []).filter((m) => (m.starredBy ?? []).includes(user.uid) && !m.deletedForEveryone).map((msg) => ({
			source: `${myDisplayName} & ${partnerDisplayName}`,
			msg
		})),
		...selfMessages.filter((m) => (m.starredBy ?? []).includes(user.uid) && !m.deletedForEveryone).map((msg) => ({
			source: "Message yourself",
			msg
		})),
		...Object.entries(directMessagesByChatId).flatMap(([chatId, msgs]) => {
			const chat = directChats.find((c) => c.id === chatId);
			const otherId = chat?.participants.find((id) => id !== user.uid) ?? "";
			const label = otherId && chat?.participantNames[otherId] || "Direct Chat";
			return msgs.filter((m) => (m.starredBy ?? []).includes(user.uid) && !m.deletedForEveryone).map((msg) => ({
				source: label,
				msg
			}));
		}),
		...Object.entries(groupMessagesByGroupId).flatMap(([groupId, msgs]) => {
			const label = groupChats.find((g) => g.id === groupId)?.name || "Group Chat";
			return msgs.filter((m) => (m.starredBy ?? []).includes(user.uid) && !m.deletedForEveryone).map((msg) => ({
				source: label,
				msg
			}));
		})
	];
	const contactsCount = directChats.length + groupChats.length + (pairing.status === "connected" ? 1 : 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "h-[100dvh] w-full flex flex-col overflow-hidden jaanify-canvas text-[#101828]",
		"data-pairing-state": pairing.status,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "flex-1 min-h-0 overflow-y-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto w-full max-w-3xl min-h-full",
					children: overlayView === "notifications" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotificationsView, {
						currentUid: user.uid,
						pairing,
						calls,
						separationRequest,
						verification,
						reminders,
						busy: pairingBusy,
						onBack: () => setOverlayView("none"),
						onAcceptInvite: handleAcceptInvite,
						onDeclineInvite: handleDeclineInvite,
						onOpenPartnerHub: () => {
							setOverlayView("none");
							setActiveTab("partner");
						},
						onOpenCalls: () => {
							setOverlayView("none");
							setActiveTab("calls");
						},
						onOpenSeparation: () => setOverlayView("separation"),
						onOpenReminders: () => {
							if (!hasPremium) {
								setPremiumModalOpen(true);
								return;
							}
							setOverlayView("reminders");
						},
						onOpenVerification: () => setOverlayView("verification")
					}) : overlayView === "settings" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsView, {
						user,
						profile: ownProfile,
						activeCoupleId,
						hasPremium,
						privacySettings,
						isAdmin: adminStatus.isAdmin,
						adminNeedsEmailVerification: adminStatus.needsEmailVerification,
						pendingKycCount: allVerifications.filter((r) => r.status === "pending").length,
						initialPanel: settingsInitialPanel,
						onSaveProfile: (next) => backend.saveProfile(user.uid, next),
						onSavePrivacySettings: (next) => backend.savePrivacySettings(user.uid, next),
						onLinkEmailPassword: (nextEmail, nextPass) => backend.linkOptionalEmailPassword(nextEmail, nextPass),
						onDeleteAccount: (currentPassword) => backend.deleteAccount(user.uid, currentPassword, activeCoupleId),
						onBack: () => setOverlayView("none"),
						onOpenPrivacyPolicy: () => {
							setOverlayView("none");
							setProfileSubTab("privacy");
							setActiveTab("profile");
						},
						onOpenReminders: () => {
							if (!hasPremium) {
								setPremiumModalOpen(true);
								return;
							}
							setOverlayView("reminders");
						},
						onOpenPreferences: () => {
							setOverlayView("none");
							setProfileSubTab("preferences");
							setActiveTab("profile");
						},
						onOpenVerification: () => setOverlayView("verification"),
						onOpenAdminVerification: () => setOverlayView("admin_verification"),
						onOpenHelpCenter: () => {
							setOverlayView("none");
							setProfileSubTab("support");
							setActiveTab("profile");
						},
						onOpenPremium: () => setPremiumModalOpen(true),
						onOpenPaymentPolicy: () => setOverlayView("payment_policy"),
						onOpenTermsOfService: () => navigatePublicRoute("terms_of_service"),
						onOpenFullPrivacyPolicy: () => navigatePublicRoute("privacy_policy"),
						onOpenStarredMessages: () => setOverlayView("starred"),
						onTestNotification: handleSendTestPopup,
						onLogout: async () => {
							await backend.syncDirectoryProfile(user.uid, { online: false }).catch(() => {});
							await backend.logout();
						}
					}) : overlayView === "payment_policy" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentPolicyView, { onBack: () => setOverlayView("none") }) : overlayView === "starred" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-4 sm:px-6 pt-3.5 pb-6 space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
							className: "flex items-center gap-3.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setOverlayView("none"),
								"aria-label": "Back",
								className: "h-11 w-11 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center shrink-0 cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
									className: "h-5 w-5",
									"aria-hidden": "true"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "text-[22px] font-extrabold tracking-tight text-[#101828]",
								children: "Starred Messages"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-[#6A7282]",
								children: "Bookmarked messages across your chats"
							})] })]
						}), starredItems.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "jaanify-card rounded-[24px] p-7 text-center space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mx-auto h-12 w-12 rounded-full bg-[#FFF0F7] text-[#E30076] flex items-center justify-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
										className: "h-5 w-5",
										"aria-hidden": "true"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-extrabold text-[#101828]",
									children: "No starred messages yet"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-[#6A7282]",
									children: "Tap the options button next to any message in a chat or group and choose Star Message."
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2.5",
							children: starredItems.map(({ source, msg }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
								className: "jaanify-card rounded-2xl p-4 space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-extrabold text-[#C4005C]",
										children: source
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1 text-[#6A7282]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
											className: "h-3.5 w-3.5 text-[#E30076] fill-[#E30076]",
											"aria-hidden": "true"
										}), "Starred"]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-[#101828] leading-relaxed",
									children: msg.text || (msg.audioUrl ? "🎤 Voice note" : "📷 Shared photo")
								})]
							}, `${source}-${msg.id}`))
						})]
					}) : overlayView === "reminders" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "px-4 sm:px-6 pt-3.5 flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setOverlayView("none"),
								"aria-label": "Back",
								className: "h-10 w-10 rounded-full bg-white shadow-sm text-[#E30076] flex items-center justify-center cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
									className: "h-5 w-5",
									"aria-hidden": "true"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-bold text-[#6A7282]",
								children: "Back"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RemindersView, {
							reminders,
							error: remindersError,
							onCreateReminder: (payload) => backend.createReminder(user.uid, payload),
							onUpdateReminder: (id, expectedMs, changes) => backend.updateReminder(user.uid, id, expectedMs, changes),
							onDeleteReminder: (id) => backend.deleteReminder(user.uid, id)
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						activeTab === "chats" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChatsHomeView, {
							currentUid: user.uid,
							currentUserName: user.displayName,
							ownProfile,
							partnerProfile,
							pairing,
							separationRequest,
							verification,
							partnerMessages,
							selfMessages,
							directChats,
							groupChats,
							liveDirectoryUsers: directoryUsers,
							presenceNowMs,
							onlineStatusEnabled: privacySettings.onlineStatus,
							savedContacts,
							chatLockPin: privacySettings.chatLockPin,
							alertCount: totalAlerts,
							onImportContacts: handleImportContacts,
							onViewUserProfile: (target) => setPeerProfileTarget(target),
							onSearchUsers: (q) => backend.searchUsers(q, user.uid),
							onStartDirectChat: handleStartDirectChat,
							onCreateGroupChat: handleCreateGroupChat,
							onOpenDirectChat: (chat) => {
								setActiveDirectChatId(chat.id);
								setOverlayView("direct_chat");
							},
							onOpenGroupChat: (group) => {
								setActiveGroupId(group.id);
								setOverlayView("group_chat");
							},
							onOpenSelfChat: () => setOverlayView("self_chat"),
							onOpenPartnerChat: () => setOverlayView("partner_chat"),
							onOpenPartnerHub: () => setActiveTab("partner"),
							onOpenSeparation: () => setOverlayView("separation"),
							onOpenVerification: () => setOverlayView("verification"),
							onOpenNotifications: () => setOverlayView("notifications"),
							onOpenSettings: () => openSettings("root"),
							onOpenStarredMessages: () => setOverlayView("starred")
						}),
						activeTab === "calls" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CallsView, {
							currentUid: user.uid,
							calls,
							groupChats,
							liveDirectoryUsers: directoryUsers,
							savedContacts,
							existingChatPeerUids: new Set(directChats.map((c) => c.participants.find((id) => id !== user.uid) ?? "").filter(Boolean)),
							callError,
							onClearCallError: () => setCallError(""),
							alertCount: totalAlerts,
							partnerContact: pairing.status === "connected" && partnerUid ? {
								uid: partnerUid,
								name: partnerDisplayName,
								photo: partnerPhoto
							} : null,
							onImportContacts: handleImportContacts,
							onStartCall: handleStartCall,
							onStartGroupCall: handleStartGroupCall,
							onSearchUsers: (q) => backend.searchUsers(q, user.uid),
							onOpenNotifications: () => setOverlayView("notifications"),
							onOpenSettings: () => openSettings("root")
						}),
						activeTab === "partner" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoupleSpaceView, {
							currentUid: user.uid,
							pairing,
							ownProfile,
							partnerProfile,
							entriesBySection,
							favorites,
							remindersCount: upcomingRemindersCount,
							busy: pairingBusy,
							error: coupleError,
							hasPremium,
							onOpenPremium: () => setPremiumModalOpen(true),
							onSendInvite: handleSendInvite,
							onCancelInvite: handleCancelInvite,
							onAcceptInvite: handleAcceptInvite,
							onDeclineInvite: handleDeclineInvite,
							onSearchUsers: (q) => backend.searchUsers(q, user.uid),
							onOpenSeparation: () => setOverlayView("separation"),
							onCreateEntry: async (section, payload) => {
								if (!activeCoupleId) return;
								await backend.createCoupleEntry(activeCoupleId, section, user.uid, payload);
							},
							onUpdateEntry: async (section, entryId, expectedUpdatedAtMs, changes) => {
								if (!activeCoupleId) return;
								await backend.updateCoupleEntry(activeCoupleId, section, entryId, expectedUpdatedAtMs, changes);
							},
							onDeleteEntry: async (section, entryId) => {
								if (!activeCoupleId) return;
								await backend.deleteCoupleEntry(activeCoupleId, section, entryId);
							},
							onToggleFavoriteNote: async (noteId, isFav) => {
								if (!activeCoupleId) return;
								await backend.toggleFavoriteNote(user.uid, activeCoupleId, noteId, isFav);
							},
							onOpenReminders: () => {
								if (!hasPremium) {
									setPremiumModalOpen(true);
									return;
								}
								setOverlayView("reminders");
							},
							onOpenProfile: (sub = "profile") => {
								if (sub === "profile") {
									openSettings("edit_profile");
									return;
								}
								setProfileSubTab(sub);
								setActiveTab("profile");
							}
						}),
						activeTab === "profile" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileSettingsView, {
							user,
							profile: ownProfile,
							partnerProfile,
							pairing,
							verification,
							privacySettings,
							hasPremium,
							contactsCount,
							remindersCount: upcomingRemindersCount,
							activeCoupleId,
							initialSubTab: profileSubTab,
							onBack: () => setActiveTab("chats"),
							onOpenSettings: (panel = "root") => openSettings(panel),
							onOpenPartnerHub: () => setActiveTab("partner"),
							onOpenVerification: () => setOverlayView("verification"),
							onOpenPremium: () => setPremiumModalOpen(true),
							onSaveProfile: (next) => backend.saveProfile(user.uid, next),
							onSubmitSupport: (category, subject, message) => backend.submitSupportTicket(user.uid, category, subject, message),
							onLogout: async () => {
								await backend.syncDirectoryProfile(user.uid, { online: false }).catch(() => {});
								await backend.logout();
							}
						})
					] })
				})
			}),
			overlayView === "none" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				"aria-label": "Main navigation",
				className: "shrink-0 bg-white border-t border-pink-100/80 pb-safe z-30",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto max-w-md grid grid-cols-4 h-[62px]",
					children: navItems.map((item) => {
						const Icon = item.icon;
						const active = activeTab === item.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"aria-current": active ? "page" : void 0,
							onClick: () => {
								setOverlayView("none");
								if (item.id === "profile") setProfileSubTab("profile");
								setActiveTab(item.id);
							},
							className: `min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${active ? "text-[#E30076]" : "text-[#4B5563] hover:text-[#101828]"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
								className: `h-[22px] w-[22px] ${active ? "stroke-[2.3]" : "stroke-[1.9]"}`,
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `text-[11px] leading-none whitespace-nowrap ${active ? "font-bold" : "font-semibold"}`,
								children: item.label
							})]
						}, item.id);
					})
				})
			}),
			callOverlay,
			peerProfileModal,
			premiumModal,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OfflineIndicator, {})
		]
	});
}
function App() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorBoundary, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
			className: "min-h-[100dvh] jaanify-canvas flex items-center justify-center p-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "jaanify-card rounded-[24px] px-7 py-5 flex flex-col items-center gap-2.5 text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-12 w-12 rounded-[14px] overflow-hidden shadow-[0_6px_18px_rgba(227,0,118,0.24)]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: "/assets/aistudio/WhatsApp_Image_2026-12-10_at_3.14.19_PM_19dccda3.jpeg",
						alt: "Jaanify",
						className: "h-full w-full object-cover scale-[1.06]"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-bold text-[#E30076]",
					children: "Opening Jaanify…"
				})]
			})
		}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JaanifyShell, {})
	}) });
}
// src/main.tsx
if (typeof window !== "undefined" && "serviceWorker" in navigator && !Capacitor.isNativePlatform()) registerSW({ immediate: true });
(0, import_client.createRoot)(document.getElementById("root")).render(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(App, {}));
export { validateProfile as A, normalizePhoneNumber as C, validateEmailAddress as D, serializePreferences as E, validateOtpCode as O, isPartnerFacilityLocked as S, parsePreferences as T, canApproveSeparation as _, triggerDeviceVibration as a, daysUntil as b, isUserEffectivelyOnline as c, normalizeUsernameQuery as d, resolveApiUrl as f, PROFILE_DEFAULTS as g, PREFERENCE_CATEGORIES as h, stopDeviceVibration as i, validateSupportTicket as j, validatePhoneNumber as k, UserAvatar as l, COUPLE_SECTIONS as m, playCallRingPulse as n, compressImageFileToDataUrl as o, COUNTRY_DIAL_CODES as p, requestBrowserNotificationPermission as r, formatWhatsAppLastSeen as s, getBrowserNotificationPermission as t, canViewOtherUsersPartner as u, dateText as v, normalizeUsername as w, deriveGoalState as x, daysTogether as y };
