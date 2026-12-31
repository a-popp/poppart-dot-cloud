"use strict";

(() => {
	const storageKey = "theme";
	const root = document.documentElement;

	// localStorage can throw in restrictive browsing contexts; degrade quietly.
	const storage = {
		get() {
			try {
				return localStorage.getItem(storageKey);
			} catch {
				return null;
			}
		},
		set(value) {
			try {
				localStorage.setItem(storageKey, value);
			} catch {
				// Preference is simply not persisted.
			}
		},
	};

	const prefersDark = () =>
		window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;

	/** Applies a theme name to the root element and syncs the toggle button. */
	const applyTheme = (theme, toggle) => {
		root.setAttribute("data-theme", theme);
		if (!toggle) {
			return;
		}
		toggle.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
		const label = toggle.querySelector("span");
		if (label) {
			label.textContent = theme === "dark" ? "Theme: Dark" : "Theme: Light";
		}
	};

	/** Restores the saved theme and wires the header theme toggle. */
	const initThemeToggle = () => {
		const toggle = document.querySelector("[data-theme-toggle]");
		const stored = storage.get();
		applyTheme(
			stored === "dark" || stored === "light" ? stored : prefersDark() ? "dark" : "light",
			toggle
		);
		if (!toggle) {
			return;
		}
		toggle.addEventListener("click", () => {
			const current = root.getAttribute("data-theme") || (prefersDark() ? "dark" : "light");
			const next = current === "dark" ? "light" : "dark";
			storage.set(next);
			applyTheme(next, toggle);
		});
	};

	/** Marks the nav link for the current page with aria-current. */
	const setActiveNav = () => {
		const links = document.querySelectorAll(".nav-links a");
		if (!links.length) {
			return;
		}
		const path = window.location.pathname.split("/").pop() || "index.html";
		links.forEach((link) => {
			const target = link.getAttribute("href") || "index.html";
			if (target === path) {
				link.setAttribute("aria-current", "page");
			} else {
				link.removeAttribute("aria-current");
			}
		});
	};

	/** Builds the mailto link on the contact page from data attributes. */
	const initContactLink = () => {
		const link = document.querySelector("[data-contact-link]");
		if (!link) {
			return;
		}

		const user = link.getAttribute("data-user");
		const domain = link.getAttribute("data-domain");
		const subject = link.getAttribute("data-subject") || "Submission From Poppart Website";
		const emailTarget = document.querySelector("[data-contact-email]");

		if (!user || !domain) {
			return;
		}

		const safeUser = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(user) ? user : null;
		const safeDomain = /^(?=.{1,253}$)(?:[A-Za-z0-9-]{1,63}\.)+[A-Za-z]{2,63}$/.test(domain)
			? domain
			: null;
		if (!safeUser || !safeDomain) {
			return;
		}

		const address = `${safeUser}@${safeDomain}`;
		const params = new URLSearchParams({
			subject,
			body: "Hi Alex,\r\n\r\n",
		});
		const target = `mailto:${address}?${params.toString()}`;

		link.addEventListener("click", () => {
			window.location.href = target;
		});
		if (emailTarget) {
			emailTarget.textContent = address;
		}
	};

	/**
	 * Wires the "Start here" dropdown on the home page: a button that opens a
	 * menu of real links. Implemented in-page (not a native <select>) so the
	 * popup renders in embedded webviews where native pickers may not appear.
	 */
	const initChooser = () => {
		const chooser = document.querySelector("[data-chooser]");
		if (!chooser) {
			return;
		}
		const trigger = chooser.querySelector("[data-chooser-trigger]");
		const menu = chooser.querySelector("[data-chooser-menu]");
		if (!trigger || !menu) {
			return;
		}
		const items = Array.from(menu.querySelectorAll("a"));

		const openMenu = () => {
			menu.classList.add("open");
			trigger.setAttribute("aria-expanded", "true");
			// The menu's visibility transitions in; it needs a frame to start,
			// so the links are only focusable after two frames.
			requestAnimationFrame(() => {
				requestAnimationFrame(() => {
					items[0]?.focus();
				});
			});
		};

		const closeMenu = (restoreFocus = false) => {
			menu.classList.remove("open");
			trigger.setAttribute("aria-expanded", "false");
			if (restoreFocus) {
				trigger.focus();
			}
		};

		trigger.addEventListener("click", () => {
			if (menu.classList.contains("open")) {
				closeMenu(true);
			} else {
				openMenu();
			}
		});

		trigger.addEventListener("keydown", (event) => {
			if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
				event.preventDefault();
				openMenu();
			} else if (event.key === "Escape") {
				closeMenu(true);
			}
		});

		menu.addEventListener("keydown", (event) => {
			const index = items.indexOf(document.activeElement);
			if (event.key === "ArrowDown") {
				event.preventDefault();
				(items[index + 1] || items[0])?.focus();
			} else if (event.key === "ArrowUp") {
				event.preventDefault();
				(items[index - 1] || items[items.length - 1])?.focus();
			} else if (event.key === "Home") {
				event.preventDefault();
				items[0]?.focus();
			} else if (event.key === "End") {
				event.preventDefault();
				items[items.length - 1]?.focus();
			} else if (event.key === "Escape") {
				event.preventDefault();
				closeMenu(true);
			}
		});

		document.addEventListener("click", (event) => {
			if (!chooser.contains(event.target)) {
				closeMenu();
			}
		});
	};

	/** Wires a [data-tabs] tablist: click and left/right arrow navigation. */
	const initTabs = () => {
		const tabs = document.querySelector("[data-tabs]");
		if (!tabs) {
			return;
		}
		const tabButtons = Array.from(tabs.querySelectorAll("[role=tab]"));
		const tabPanels = Array.from(tabs.querySelectorAll("[data-tab-panel]"));

		const setActiveTab = (target) => {
			tabButtons.forEach((button) => {
				const isActive = button.getAttribute("data-tab") === target;
				button.setAttribute("aria-selected", isActive ? "true" : "false");
				button.setAttribute("tabindex", isActive ? "0" : "-1");
			});
			tabPanels.forEach((panel) => {
				panel.hidden = panel.getAttribute("data-tab-panel") !== target;
			});
		};

		tabButtons.forEach((button) => {
			button.addEventListener("click", () => {
				const target = button.getAttribute("data-tab");
				if (target) {
					setActiveTab(target);
				}
			});
		});

		// Arrow keys move focus between tabs and activate on focus (APG pattern);
		// Home/End jump to the first/last tab.
		tabs.addEventListener("keydown", (event) => {
			const currentIndex = tabButtons.indexOf(document.activeElement);
			if (currentIndex === -1) {
				return;
			}
			let next;
			if (event.key === "ArrowRight") {
				next = tabButtons[(currentIndex + 1) % tabButtons.length];
			} else if (event.key === "ArrowLeft") {
				next = tabButtons[(currentIndex - 1 + tabButtons.length) % tabButtons.length];
			} else if (event.key === "Home") {
				next = tabButtons[0];
			} else if (event.key === "End") {
				next = tabButtons[tabButtons.length - 1];
			} else {
				return;
			}
			event.preventDefault();
			next.focus();
			const target = next.getAttribute("data-tab");
			if (target) {
				setActiveTab(target);
			}
		});

		const initial = tabButtons.find(
			(button) => button.getAttribute("aria-selected") === "true"
		);
		setActiveTab(initial?.getAttribute("data-tab") || tabButtons[0]?.getAttribute("data-tab"));
	};

	/** Returns the URL only if it is an http(s) link, otherwise null. */
	const safeHttpUrl = (value) => {
		try {
			const url = new URL(value, window.location.href);
			return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
		} catch {
			return null;
		}
	};

	/**
	 * Wires the music browser on the life page: paginated track list backed by the
	 * OutSystems REST API, with search, type filter, sorting, and a detail panel
	 * that lazy-loads audio as a base64 data URI.
	 */
	const initMusicBrowser = async (musicBrowser) => {
		const apiBase = "https://poppart.outsystemscloud.com/Poppart/rest/Read";
		const searchInput = musicBrowser.querySelector("[data-music-search]");
		const typeSelect = musicBrowser.querySelector("[data-music-type]");
		const status = musicBrowser.querySelector("[data-music-status]");
		const tableBody = musicBrowser.querySelector("[data-music-body]");
		const detail = musicBrowser.querySelector("[data-music-detail]");
		const detailTitle = musicBrowser.querySelector("[data-music-title]");
		const detailMeta = musicBrowser.querySelector("[data-music-meta]");
		const detailDescription = musicBrowser.querySelector("[data-music-description]");
		const detailAudio = musicBrowser.querySelector("[data-music-audio]");
		const detailFields = musicBrowser.querySelector("[data-music-fields]");
		const detailSources = musicBrowser.querySelector("[data-music-sources]");
		const pageSizeSelect = musicBrowser.querySelector("[data-music-page-size]");
		const pagePrev = musicBrowser.querySelector("[data-page-prev]");
		const pageNext = musicBrowser.querySelector("[data-page-next]");
		const pageStatus = musicBrowser.querySelector("[data-page-status]");
		const clearFilters = musicBrowser.querySelector("[data-clear-filters]");
		const sortButtons = Array.from(musicBrowser.querySelectorAll("[data-sort]"));
		const state = {
			tracks: [],
			loading: false,
			loadQueued: false,
			audioRequest: 0,
			pageSize: 10,
			pageIndex: 0,
			totalRecords: 0,
			sortKey: "PublishDate",
			sortDir: "desc",
		};

		const setStatus = (message) => {
			if (status) {
				status.textContent = message;
			}
		};

		const fetchJson = async (url) => {
			const response = await fetch(url);
			if (!response.ok) {
				throw new Error(`Request failed: ${response.status}`);
			}
			return response.json();
		};

		const getTrackId = (item) =>
			item?.TrackId ?? item?.trackId ?? item?.Id ?? item?.TrackID ?? null;

		const getTotalRecords = (data) =>
			data?.TotalRecords ??
			data?.TotalCount ??
			data?.FilteredRecords ??
			data?.FilteredCount ??
			data?.RecordCount ??
			data?.Count ??
			0;

		const sortMap = {
			Title: "TITLE",
			Type: "TYPE",
			PublishDate: "PUBLISHDATE",
		};

		const updateSortUI = () => {
			sortButtons.forEach((button) => {
				const key = button.getAttribute("data-sort");
				const header = button.closest("th");
				const indicator = button.querySelector(".sort-indicator");
				if (!key || !header) {
					return;
				}
				const active = key === state.sortKey;
				const dir = active ? state.sortDir : "none";
				button.setAttribute("data-sort-dir", dir);
				if (indicator) {
					indicator.textContent = active ? (state.sortDir === "asc" ? "▲" : "▼") : "";
				}
				header.setAttribute(
					"aria-sort",
					active ? (state.sortDir === "asc" ? "ascending" : "descending") : "none"
				);
			});
		};

		const updatePaginationUI = () => {
			const total = state.totalRecords || 0;
			const totalPages = Math.max(1, Math.ceil(total / state.pageSize));
			const currentPage = Math.min(state.pageIndex + 1, totalPages);
			if (pageStatus) {
				const start = total === 0 ? 0 : state.pageIndex * state.pageSize + 1;
				const end = Math.min(state.pageIndex * state.pageSize + state.tracks.length, total);
				pageStatus.textContent = `Page ${currentPage} of ${totalPages} (${start}-${end} of ${total})`;
			}
			if (pagePrev) {
				pagePrev.disabled = state.pageIndex <= 0;
			}
			if (pageNext) {
				pageNext.disabled = currentPage >= totalPages;
			}
			if (pageSizeSelect) {
				pageSizeSelect.value = String(state.pageSize);
			}
		};

		const renderTracks = () => {
			if (!tableBody) {
				return;
			}
			tableBody.innerHTML = "";
			if (!state.tracks.length) {
				setStatus("No mixes found.");
				return;
			}
			setStatus("");
			state.tracks.forEach((track) => {
				const row = document.createElement("tr");
				const titleCell = document.createElement("td");
				const titleButton = document.createElement("button");
				titleButton.type = "button";
				titleButton.className = "music-title-button";
				titleButton.textContent = track.Title || "Untitled mix";
				titleButton.addEventListener("click", () => selectTrack(track));
				titleCell.appendChild(titleButton);
				const typeCell = document.createElement("td");
				typeCell.textContent = track.Type || "";
				const dateCell = document.createElement("td");
				dateCell.textContent = track.PublishDate || "";
				row.appendChild(titleCell);
				row.appendChild(typeCell);
				row.appendChild(dateCell);
				tableBody.appendChild(row);
			});
			updatePaginationUI();
		};

		const renderFields = (track) => {
			if (!detailFields) {
				return;
			}
			detailFields.innerHTML = "";
			const fields = [
				{ label: "File name", value: track.FileName },
				{ label: "File type", value: track.FileType },
				{
					label: "Original lyrics",
					value:
						typeof track.IncludesOriginalLyrics === "boolean"
							? track.IncludesOriginalLyrics
								? "Yes"
								: "No"
							: "",
				},
				{
					label: "Original audio",
					value:
						typeof track.IncludesOriginalAudio === "boolean"
							? track.IncludesOriginalAudio
								? "Yes"
								: "No"
							: "",
				},
				{ label: "Generation tool", value: track.GenerationTool },
				{ label: "Prompt", value: track.Prompt },
			];
			fields
				.filter((field) => field.value)
				.forEach((field) => {
					const item = document.createElement("div");
					item.className = "music-field";
					const label = document.createElement("span");
					label.textContent = field.label;
					const value = document.createElement("div");
					value.textContent = field.value;
					item.appendChild(label);
					item.appendChild(value);
					detailFields.appendChild(item);
				});
		};

		const renderSources = (sources) => {
			if (!detailSources) {
				return;
			}
			detailSources.innerHTML = "";
			if (!sources || !sources.length) {
				return;
			}
			const header = document.createElement("strong");
			header.textContent = "Sources";
			detailSources.appendChild(header);
			sources.forEach((source) => {
				const line = document.createElement("div");
				const parts = [source.Title, source.Artist, source.Album, source.Year]
					.filter(Boolean)
					.join(" / ");
				const url = safeHttpUrl(source.URL);
				if (url) {
					line.textContent = `${parts} / `;
					const link = document.createElement("a");
					link.href = url;
					link.target = "_blank";
					link.rel = "noreferrer";
					link.textContent = "Link";
					line.appendChild(link);
				} else {
					line.textContent = parts;
				}
				detailSources.appendChild(line);
			});
		};

		const renderDetail = (track, trackId, options = {}) => {
			if (!detail || !detailTitle || !detailMeta || !detailDescription) {
				return;
			}
			detail.hidden = false;
			detailTitle.textContent = track.Title || "Untitled mix";
			detailMeta.textContent = [track.Type, track.PublishDate].filter(Boolean).join(" - ");
			detailDescription.textContent = track.Description || "";
			if (detailAudio && !options.preserveAudio) {
				detailAudio.removeAttribute("src");
				detailAudio.load();
			}
			renderFields(track);
			renderSources(track.TrackSourceCollection);
		};

		const loadAudio = async (trackId, track) => {
			if (!trackId || !detailAudio) {
				return;
			}
			// Guard against a slow response overwriting a newer selection.
			const requestId = ++state.audioRequest;
			setStatus("Loading audio...");
			try {
				const url = new URL(`${apiBase}/GetTrack`);
				url.searchParams.set("TrackId", trackId);
				const data = await fetchJson(url.toString());
				if (requestId !== state.audioRequest) {
					return;
				}
				const item = data?.TrackItem;
				const fileContent = item?.FileContent;
				const fileType = item?.FileType || "audio/mpeg";
				if (!fileContent) {
					throw new Error("No audio data available");
				}
				const src = fileContent.startsWith("data:")
					? fileContent
					: `data:${fileType};base64,${fileContent}`;
				if (!src.startsWith("data:audio/")) {
					throw new Error("Unexpected audio content type");
				}
				detailAudio.src = src;
				detailAudio.play()?.catch(() => {});
				if (item && track) {
					renderDetail({ ...track, ...item }, trackId, { preserveAudio: true });
				}
				setStatus("");
			} catch (error) {
				console.warn("Failed to load track audio", error);
				if (requestId === state.audioRequest) {
					setStatus("Unable to load audio for this mix.");
				}
			}
		};

		const selectTrack = (track) => {
			const trackId = getTrackId(track);
			renderDetail(track, trackId);
			loadAudio(trackId, track);
		};

		const loadTracks = async () => {
			// If a request is in flight, queue one re-run so the latest filter wins.
			if (state.loading) {
				state.loadQueued = true;
				return;
			}
			state.loading = true;
			state.loadQueued = false;
			setStatus("Loading mixes...");
			try {
				const url = new URL(`${apiBase}/GetTracks`);
				const search = searchInput?.value?.trim();
				const typeId = typeSelect?.value;
				if (search) {
					url.searchParams.set("SearchFilter", search);
				}
				if (typeId) {
					url.searchParams.set("TrackTypeId", typeId);
				}
				if (state.sortKey) {
					const sortLabel = sortMap[state.sortKey] || sortMap.PublishDate;
					const sortDir = state.sortDir.toUpperCase();
					url.searchParams.set("SortForAggregate", `${sortLabel} ${sortDir}`);
				}
				url.searchParams.set("MaxRecords", String(state.pageSize));
				url.searchParams.set("StartIndex", String(state.pageIndex * state.pageSize));
				const data = await fetchJson(url.toString());
				state.tracks = data?.TrackCollection || [];
				state.totalRecords = getTotalRecords(data) || state.tracks.length;
				renderTracks();
			} catch (error) {
				console.warn("Failed to load mixes", error);
				setStatus("Unable to load mixes right now.");
			} finally {
				state.loading = false;
				if (state.loadQueued) {
					loadTracks();
				}
			}
		};

		const loadTypes = async () => {
			if (!typeSelect) {
				return;
			}
			try {
				const data = await fetchJson(`${apiBase}/GetTrackTypes`);
				const types = data?.TrackTypeItems || [];
				types.forEach((type) => {
					const option = document.createElement("option");
					option.value = type.Id;
					option.textContent = type.Label || "Type";
					typeSelect.appendChild(option);
				});
			} catch (error) {
				console.warn("Failed to load mix types", error);
				setStatus("Unable to load mix types.");
			}
		};

		if (searchInput) {
			let searchTimer;
			searchInput.addEventListener("input", () => {
				clearTimeout(searchTimer);
				searchTimer = setTimeout(() => {
					state.pageIndex = 0;
					loadTracks();
				}, 250);
			});
		}
		if (typeSelect) {
			typeSelect.addEventListener("change", () => {
				state.pageIndex = 0;
				loadTracks();
			});
		}

		sortButtons.forEach((button) => {
			button.addEventListener("click", () => {
				const key = button.getAttribute("data-sort");
				if (!key) {
					return;
				}
				if (state.sortKey === key) {
					state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
				} else {
					state.sortKey = key;
					state.sortDir = "asc";
				}
				state.pageIndex = 0;
				updateSortUI();
				loadTracks();
			});
		});

		if (clearFilters) {
			clearFilters.addEventListener("click", () => {
				if (searchInput) {
					searchInput.value = "";
				}
				if (typeSelect) {
					typeSelect.value = "";
				}
				state.pageSize = 10;
				state.pageIndex = 0;
				state.totalRecords = 0;
				state.sortKey = "PublishDate";
				state.sortDir = "desc";
				updateSortUI();
				loadTracks();
			});
		}

		if (pagePrev) {
			pagePrev.addEventListener("click", () => {
				if (state.pageIndex > 0) {
					state.pageIndex -= 1;
					loadTracks();
				}
			});
		}
		if (pageNext) {
			pageNext.addEventListener("click", () => {
				const totalPages = Math.max(1, Math.ceil(state.totalRecords / state.pageSize));
				if (state.pageIndex + 1 < totalPages) {
					state.pageIndex += 1;
					loadTracks();
				}
			});
		}
		if (pageSizeSelect) {
			pageSizeSelect.addEventListener("change", () => {
				const nextSize = Number.parseInt(pageSizeSelect.value, 10);
				state.pageSize = Number.isNaN(nextSize) ? 10 : nextSize;
				state.pageIndex = 0;
				loadTracks();
			});
		}

		await loadTypes();
		updateSortUI();
		await loadTracks();
	};

	/** Entry point: wire up whatever widgets exist on the page. */
	const init = async () => {
		setActiveNav();
		initThemeToggle();
		initContactLink();
		initChooser();
		initTabs();
		const musicBrowser = document.querySelector("[data-music-browser]");
		if (musicBrowser) {
			await initMusicBrowser(musicBrowser);
		}
	};

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", init);
	} else {
		init();
	}
})();
