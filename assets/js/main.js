// import { IntersectionObservers, translationObserver, setHeaderShadow, fadeObserver, revealObserver, validate_email, toggleDarkMode } from './fonctions/fonctions.js?v=61ed3f1f53';
import { CustomObserver, handleSectionIntersect, handleScrollUpIntersect, validate_email, toggleDarkMode } from './fonctions/fonctions.js?v=61ed3f1f53';

const btnThemeToggler = document.querySelector("#toggle-mode");
const navMenu = document.getElementById('nav-menu');
const navToggle = document.getElementById('nav-toggle');
const navClose = document.getElementById('nav-close');
const navLinks = document.querySelectorAll('.nav__link')
const allSections = document.querySelectorAll('section[id]');
/**Contact form */
const contactForm = document.querySelector('#contact-form'),
    senderName = document.querySelector('#contact-form-name'),
    senderMail = document.querySelector('#contact-form-email'),
    senderMessage = document.querySelector('#contact-form-message'),
    report = document.querySelector('#contact-report'),
    btnSend = document.querySelector('#contact-form-submit');
const mainContent = document.querySelector('#main');
const topHeader = document.querySelector('#header');
/**Elements to observe */
const skillContent = document.querySelector('#skills .skills__container');
const qualification_element = document.querySelector('.qualification__container');
const projects_elements = document.querySelectorAll('#projects .projects__container .project__content');
const servicesCards = document.querySelectorAll('#services .services__card');

/**
 * EmailJS : chargé seulement quand le visiteur commence à remplir le formulaire
 * (ou l'envoie), au lieu de charger un script tiers à chaque visite.
 */
// Copie locale de @emailjs/browser (plus de CDN tiers). Chemin résolu depuis ce module,
// donc valable pour / et /en/.
const EMAILJS_SRC = new URL('./vendor/emailjs-4.4.1.min.js', import.meta.url).href;
// Trusted Types (en-tête CSP "require-trusted-types-for 'script'") : seule cette URL est autorisée
const scriptUrlPolicy = window.trustedTypes?.createPolicy('emailjs-loader', {
    createScriptURL: (url) => {
        if (url !== EMAILJS_SRC) throw new TypeError('Script URL not allowed: ' + url);
        return url;
    },
});
let emailjsPromise = null;
const loadEmailJS = () => {
    if (emailjsPromise) return emailjsPromise;
    emailjsPromise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = scriptUrlPolicy ? scriptUrlPolicy.createScriptURL(EMAILJS_SRC) : EMAILJS_SRC;
        script.async = true;
        script.onload = () => {
            window.emailjs.init({ publicKey: "Vp1AX-aslbvjjPVe5" });
            resolve(window.emailjs);
        };
        script.onerror = () => {
            emailjsPromise = null; // permet de réessayer
            reject(new Error('EmailJS could not be loaded'));
        };
        document.head.appendChild(script);
    });
    return emailjsPromise;
};
contactForm.addEventListener('focusin', () => loadEmailJS().catch(() => {}), { once: true });

/* Menu show */
if (navToggle) {
    navToggle.addEventListener('click', () => {
        navMenu.classList.add('show-menu')
    })
}
/* hid menu */
if (navClose) {
    navClose.addEventListener('click', () => {
        navMenu.classList.remove('show-menu')
    })
}
/*remove menu mobile while clicking each link in the menu*/
const linkAction = () => {
    const navMenu = document.getElementById('nav-menu')
    navMenu.classList.remove('show-menu')
}
navLinks.forEach(n => n.addEventListener('click', linkAction))

const sectionObserver = new IntersectionObserver(handleSectionIntersect, {
    root: null,
    threshold: 0.5,
});
allSections.forEach(section => sectionObserver.observe(section));

const scrollUpObserver = new IntersectionObserver(handleScrollUpIntersect, {
    root: null,
    threshold: 0,
});
scrollUpObserver.observe(allSections[0]);


// Ombre du header : une vérification par image au lieu d'un nouvel
// IntersectionObserver créé à chaque événement scroll.
let shadowTicking = false;
const updateHeaderShadow = () => {
    if (shadowTicking) return;
    shadowTicking = true;
    requestAnimationFrame(() => {
        topHeader.classList.toggle('set-shadow', mainContent.getBoundingClientRect().top < -120);
        shadowTicking = false;
    });
};
window.addEventListener('scroll', updateHeaderShadow, { passive: true });
updateHeaderShadow();

/**
 * show menu on up scroll up and hide on scroll down
*/
let lastScrollPosition = 0;
window.addEventListener("scroll", () => {
    // Get the current scroll position
    let currentScrollPosition = window.scrollY;

    if (currentScrollPosition > lastScrollPosition) {
        // topHeader.classList.add("hide");
    } else {
        topHeader.classList.remove("hide");
    }
    // Set the last scroll position to the current scroll position
    lastScrollPosition = currentScrollPosition;
}, { passive: true })
// Dark and light theme
const darkTheme = "dark-theme";
const getCurrentTheme = () => document.body.classList.contains(darkTheme);
const selectedTheme = localStorage.getItem('dark-theme-set');

if (selectedTheme) {
    document.body.classList.add(darkTheme);
    btnThemeToggler.checked = true;
}
btnThemeToggler.addEventListener('click', () => toggleDarkMode(document.body, btnThemeToggler, darkTheme, getCurrentTheme));

// Sending e-mail
const isEnglish = document.documentElement.lang === 'en';
const MESSAGES = isEnglish ? {
    invalid: 'Please fill in every field with a valid email address.',
    success: 'Thank you, your message has been sent. I will get back to you soon.',
    failure: 'Sending failed. You can email me directly at awwillem@gmail.com.',
} : {
    invalid: 'Merci de remplir tous les champs avec une adresse e-mail valide.',
    success: 'Merci, votre message a bien été envoyé. Je vous réponds rapidement.',
    failure: "L'envoi a échoué. Vous pouvez m'écrire directement à awwillem@gmail.com.",
};
const showReport = (message, isError = false) => {
    report.innerText = message
    report.classList.toggle('error', isError)
    report.classList.add('show')
}

function sendMail(e) {
    e.preventDefault()
    const name = senderName.value.trim()
    const mail = senderMail.value.trim()
    const message = senderMessage.value.trim()

    // Tous les champs sont obligatoires et l'e-mail doit être valide
    if (!name || !message || !validate_email(mail)) {
        showReport(MESSAGES.invalid, true)
        return
    }

    btnSend.disabled = true
    loadEmailJS().then((emailjs) => emailjs.sendForm('service_t738uba', 'template_o69ay3u', '#contact-form')).then(() => {
        showReport(MESSAGES.success)
        contactForm.reset()
        setTimeout(() => {
            report.classList.remove('show')
            report.innerText = ''
        }, 6000)
    }, (error) => {
        console.log('EmailJS error: ', error)
        showReport(MESSAGES.failure, true)
    }).finally(() => {
        btnSend.disabled = false
    })
}
contactForm.addEventListener('submit', sendMail)

/* Scroll Event in project */
document.addEventListener('DOMContentLoaded', function () {
    const leftItems = document.querySelectorAll('#projects [data-left] [item]');
    const rightItems = document.querySelectorAll('#projects [data-right] [item]');
    const leftContainer = document.querySelector('#projects [data-left]');

    // Function to update active item
    function updateActiveItem() {
        const containerRect = leftContainer.getBoundingClientRect();
        const containerTop = containerRect.top;
        const containerHeight = containerRect.height;

        let closestItem = null;
        let closestDistance = Infinity;
        let closestIndex = -1;

        // Find which item is closest to the middle of the viewport
        leftItems.forEach((item, index) => {
            const itemRect = item.getBoundingClientRect();
            const itemMiddle = itemRect.top + (itemRect.height / 2);
            const viewportMiddle = window.innerHeight / 2;
            const distance = Math.abs(viewportMiddle - itemMiddle);

            if (distance < closestDistance) {
                closestDistance = distance;
                closestItem = item;
                closestIndex = index;
            }
        });

        // Update active class
        if (closestItem) {
            leftItems.forEach(item => item.classList.remove('active'));
            closestItem.classList.add('active');

            // Get the active item ID (1-based)
            const activeItemId = parseInt(closestItem.getAttribute('data-leftitem'));

            // Update right items with animation classes
            updateRightItemsAnimation(activeItemId);
        }
    }

    // Dynamic function to update right items animation
    function updateRightItemsAnimation(activeItemId) {
        const totalItems = rightItems.length;

        rightItems.forEach(item => {
            const itemId = parseInt(item.getAttribute('data-rightitem'));
            item.classList.remove('prev', 'active', 'next');

            if (itemId === activeItemId) {
                item.classList.add('active');
            }
            // Handle previous item (with wrap-around)
            else if (itemId === (activeItemId - 1 > 0 ? activeItemId - 1 : totalItems)) {
                item.classList.add('prev');
            }
            // Handle next item (with wrap-around)
            else if (itemId === (activeItemId + 1 <= totalItems ? activeItemId + 1 : 1)) {
                item.classList.add('next');
            }
        });
    }

    // Une seule mise à jour par image affichée : on lit les positions
    // (getBoundingClientRect) au bon moment, sans forcer de recalcul de mise en page.
    let ticking = false;
    const scheduleUpdate = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            updateActiveItem();
            ticking = false;
        });
    };

    // Initial setup
    scheduleUpdate();

    // Update on scroll
    window.addEventListener('scroll', scheduleUpdate, { passive: true });

    // Also update on window resize
    window.addEventListener('resize', scheduleUpdate);

    // Add click functionality to items
    // leftItems.forEach(item => {
    //     item.addEventListener('click', function (e) {
    //         e.stopPropagation();
    //         // e.preventDefault();
    //         // Scroll to make this item centered in the viewport
    //         const itemTop = this.offsetTop;
    //         const itemHeight = this.clientHeight;
    //         const containerTop = leftContainer.offsetTop;

    //         window.scrollTo({
    //             top: containerTop + itemTop - (window.innerHeight / 2) + (itemHeight / 2),
    //             behavior: 'smooth'
    //         });
    //         // debugger;
    //         // item.scrollTo({
    //         //     behavior: 'smooth',
    //         //     top: 0
    //         // });
    //     });
    // });
});

const configs = {
    translation: {
        threshold: 0.3
    },
    fade: {
        threshold: 0.5
    },
    reveal: {
        threshold: 0.2
    }
};

const customObserver = new CustomObserver(configs);

customObserver.observeElement(skillContent, 'translation');
customObserver.observeElement(qualification_element, 'fade');
customObserver.observeElements(projects_elements, 'reveal');
customObserver.observeElements(servicesCards, 'fade');

/* Année du copyright à jour automatiquement */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* FAQ : animation d'ouverture/fermeture avec grid-template-rows (0fr -> 1fr).
   <details> ferme son contenu instantanément ; on garde donc l'attribut "open"
   jusqu'à la fin de la transition de fermeture. */
document.querySelectorAll('.faq__item').forEach(item => {
    const summary = item.querySelector('summary');
    const answer = item.querySelector('.faq__answer');
    if (!summary || !answer) return;

    item.classList.add('is-ready');
    if (item.open) item.classList.add('is-open');

    summary.addEventListener('click', (e) => {
        e.preventDefault();

        if (!item.classList.contains('is-open')) {
            // Ouverture : on affiche le contenu, puis on lance la transition à l'image suivante
            item.open = true;
            requestAnimationFrame(() => item.classList.add('is-open'));
            return;
        }

        // Fermeture : on anime d'abord, puis on retire "open"
        item.classList.remove('is-open');
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduceMotion) {
            item.open = false;
            return;
        }
        answer.addEventListener('transitionend', function onEnd(ev) {
            if (ev.propertyName !== 'grid-template-rows') return;
            answer.removeEventListener('transitionend', onEnd);
            if (!item.classList.contains('is-open')) item.open = false;
        });
    });
});