(function (window) {
    // Settings: Edit only these two lines to update heading and description on Mattresses pages
    const HEADING = "Mattress Combinations";
    const DESCRIPTION = "Choose the mattress type that suits the way you sleep.";

    const WHATSAPP_NUMBER = "916300946652";

    const MATTRESS_COLLECTIONS = [
        {
            id: "orthopedic",
            name: "BACKSPACE Orthopedic Mattresses",
            image: "./public/images/mattresses/orthopedic-support/main.jpg",
            alt: "White tufted BACKSPACE Orthopedic Mattress providing firm spinal support on a beige bed frame",
            message: "Hi, I'm interested in BACKSPACE Orthopedic Mattresses from BACKSPACE. Please share the details."
        },
        {
            id: "latex",
            name: "BACKSPACE Latex Mattresses",
            image: "./public/images/mattresses/mattress-latex.webp",
            alt: "Breathable natural white tufted BACKSPACE Latex Mattress with quilted knit surface",
            message: "Hi, I'm interested in BACKSPACE Latex Mattresses from BACKSPACE. Please share the details."
        },
        {
            id: "memory-foam",
            name: "BACKSPACE Memory Foam Mattresses",
            image: "./public/images/mattresses/cloud-memory-foam/detail.jpg",
            alt: "Close-up of plush quilted BACKSPACE Memory Foam Mattress top layer and piped border",
            message: "Hi, I'm interested in BACKSPACE Memory Foam Mattresses from BACKSPACE. Please share the details."
        },
        {
            id: "childrens",
            name: "BACKSPACE Children's Mattresses",
            image: "./public/images/mattresses/mattress-childrens.webp",
            alt: "Children's bedroom featuring comfortable white kids mattresses on a white wooden bunk bed",
            message: "Hi, I'm interested in BACKSPACE Children's Mattresses from BACKSPACE. Please share the details."
        }
    ];

    function getMattressCollectionById(id) {
        if (!id) return null;
        const target = String(id).trim().toLowerCase();
        return MATTRESS_COLLECTIONS.find((item) => item.id.toLowerCase() === target) || null;
    }

    function buildMattressCollectionWhatsAppUrl(item) {
        const title = (item && item.name) ? item.name : HEADING;
        const msg = (item && item.message) ? item.message : ("Hi, I'm interested in " + title + " from BACKSPACE. Please share the details.");
        return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(msg);
    }

    function openMattressCollectionWhatsApp(item) {
        const url = buildMattressCollectionWhatsAppUrl(item);
        window.open(url, "_blank", "noopener,noreferrer");
    }

    window.BACKSPACE_WHATSAPP_NUMBER = WHATSAPP_NUMBER;
    window.MATTRESS_COLLECTIONS_HEADING = HEADING;
    window.MATTRESS_COLLECTIONS_DESCRIPTION = DESCRIPTION;
    window.MATTRESS_COLLECTIONS = MATTRESS_COLLECTIONS;
    window.getMattressCollectionById = getMattressCollectionById;
    window.buildMattressCollectionWhatsAppUrl = buildMattressCollectionWhatsAppUrl;
    window.openMattressCollectionWhatsApp = openMattressCollectionWhatsApp;
})(window);
