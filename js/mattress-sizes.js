(function (window) {
    // Size configuration block — edit here to adjust available mattress sizes or large-size lengths
    const LARGE_SIZE_LENGTHS = []; // Example when ready: [72, 75, 78]
    const CUSTOM_LIMITS = { min: 20, max: 120 };

    const MATTRESS_SIZE_CONFIG = {
        singleWidth: 36,
        singleOptions: [
            { id: "72x36", length: 72, width: 36, label: '72" × 36"', hint: "6 ft × 3 ft" },
            { id: "75x36", length: 75, width: 36, label: '75" × 36"', hint: "" },
            { id: "78x36", length: 78, width: 36, label: '78" × 36"', hint: "" }
        ],
        mainSizes: [
            { id: "single", name: "Single", width: 36, subtitle: '36" wide (3 ft)', type: "single" },
            { id: "double", name: "Double", width: 48, subtitle: '48" wide (4 ft)', type: "large" },
            { id: "queen", name: "Queen", width: 60, subtitle: '60" wide (5 ft)', type: "large" },
            { id: "king", name: "King", width: 72, subtitle: '72" wide (6 ft)', type: "large" },
            { id: "custom", name: "Custom Size", width: null, subtitle: "Enter your measurements", type: "custom" }
        ]
    };

    function parseDimensionInput(val) {
        if (val === null || val === undefined) return null;
        const s = String(val).trim();
        if (!s) return null;
        if (!/^\d+(\.\d+)?$/.test(s)) return NaN;
        return Number(s);
    }

    function isDimensionValid(num) {
        return typeof num === "number" && Number.isFinite(num) && num >= CUSTOM_LIMITS.min && num <= CUSTOM_LIMITS.max;
    }

    function createMattressSizeSelectionState() {
        return {
            mainSizes: MATTRESS_SIZE_CONFIG.mainSizes,
            singleOptions: MATTRESS_SIZE_CONFIG.singleOptions,
            largeLengths: LARGE_SIZE_LENGTHS,
            customLimits: CUSTOM_LIMITS,
            selectedSizeId: "",
            selectedSingleId: "",
            selectedLargeLength: "",
            customLength: "",
            customWidth: "",

            resetSelection() {
                this.selectedSizeId = "";
                this.selectedSingleId = "";
                this.selectedLargeLength = "";
                this.customLength = "";
                this.customWidth = "";
            },

            selectMainSize(id) {
                this.selectedSizeId = id;
                if (id !== "single") this.selectedSingleId = "";
                if (id !== "double" && id !== "queen" && id !== "king") this.selectedLargeLength = "";
                if (id === "double" || id === "queen" || id === "king") {
                    this.selectedLargeLength = "";
                }
            },

            get activeMainSize() {
                return this.mainSizes.find((s) => s.id === this.selectedSizeId) || null;
            },

            get largeSubOptions() {
                const main = this.activeMainSize;
                if (!main || main.type !== "large" || !Array.isArray(LARGE_SIZE_LENGTHS) || LARGE_SIZE_LENGTHS.length === 0) {
                    return [];
                }
                return LARGE_SIZE_LENGTHS.map((len) => ({
                    length: len,
                    width: main.width,
                    label: len + '" × ' + main.width + '"'
                }));
            },

            get customValidationError() {
                if (this.selectedSizeId !== "custom") return "";
                const rawL = String(this.customLength || "").trim();
                const rawW = String(this.customWidth || "").trim();
                if (!rawL && !rawW) return "";
                const lNum = parseDimensionInput(rawL);
                const wNum = parseDimensionInput(rawW);
                if (!isDimensionValid(lNum) || !isDimensionValid(wNum)) {
                    return "Please enter Length and Width as numbers between " + CUSTOM_LIMITS.min + " and " + CUSTOM_LIMITS.max + " inches.";
                }
                return "";
            },

            evaluate(mattress) {
                if (!mattress || !mattress.name) {
                    return { valid: false, summary: "", whatsappUrl: "", message: "" };
                }
                const main = this.activeMainSize;
                if (!main) {
                    return { valid: false, summary: "", whatsappUrl: "", message: "" };
                }

                const phone = window.BACKSPACE_WHATSAPP_NUMBER || "916300946652";
                let valid = false;
                let summary = "";
                let message = "";

                if (main.type === "single") {
                    const opt = this.singleOptions.find((o) => o.id === this.selectedSingleId);
                    if (opt) {
                        valid = true;
                        const optDisplay = opt.hint ? opt.label + " (" + opt.hint + ")" : opt.label;
                        summary = mattress.name + " · Single · " + opt.label;
                        message = "Hi, I'd like to order: " + mattress.name + ". Size: Single (" + optDisplay + "). Please share the details.";
                    }
                } else if (main.type === "large") {
                    if (Array.isArray(LARGE_SIZE_LENGTHS) && LARGE_SIZE_LENGTHS.length > 0) {
                        const len = Number(this.selectedLargeLength);
                        if (Number.isFinite(len) && len > 0) {
                            valid = true;
                            const dims = len + '" × ' + main.width + '"';
                            summary = mattress.name + " · " + main.name + " · " + dims;
                            message = "Hi, I'd like to order: " + mattress.name + ". Size: " + main.name + " (" + dims + "). Please share the details.";
                        }
                    } else {
                        valid = true;
                        summary = mattress.name + " · " + main.name + " · " + main.subtitle;
                        message = "Hi, I'd like to order: " + mattress.name + ". Size: " + main.name + ' (' + main.width + '" wide). Please share the details.\nLength: we\'ll confirm with you on WhatsApp';
                    }
                } else if (main.type === "custom") {
                    const lNum = parseDimensionInput(this.customLength);
                    const wNum = parseDimensionInput(this.customWidth);
                    if (isDimensionValid(lNum) && isDimensionValid(wNum)) {
                        valid = true;
                        summary = mattress.name + ' · Custom · ' + lNum + '" × ' + wNum + '"';
                        message = "Hi, I'd like to order: " + mattress.name + ". Size: Custom, Length " + lNum + " inches x Width " + wNum + " inches. Please share the details.";
                    }
                }

                const whatsappUrl = valid ? ("https://wa.me/" + phone + "?text=" + encodeURIComponent(message)) : "";
                return { valid, summary, whatsappUrl, message };
            },

            orderOnWhatsApp(mattress) {
                const res = this.evaluate(mattress);
                if (!res.valid || !res.whatsappUrl) return;
                window.open(res.whatsappUrl, "_blank", "noopener,noreferrer");
            }
        };
    }

    window.LARGE_SIZE_LENGTHS = LARGE_SIZE_LENGTHS;
    window.CUSTOM_SIZE_LIMITS = CUSTOM_LIMITS;
    window.MATTRESS_SIZE_CONFIG = MATTRESS_SIZE_CONFIG;
    window.createMattressSizeSelectionState = createMattressSizeSelectionState;
})(window);
