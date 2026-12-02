const hamburger = document.querySelector('.hamburger');
const nav = document.querySelector('nav');

if (hamburger && nav) {
    hamburger.addEventListener('click', () => {
        nav.classList.toggle('active');
    });
}

function getCarouselState(carousel) {
    if (!carousel) return null;

    const slides = Array.from(carousel.querySelectorAll('img'));
    if (!slides.length) return null;

    return {
        carousel,
        slides,
        currentSlide: Number(carousel.dataset.currentSlide || 0)
    };
}

function updateCarousel(carousel) {
    const state = getCarouselState(carousel);
    if (!state) return;

    const slideWidth = state.slides[0].getBoundingClientRect().width;
    state.carousel.style.transition = 'transform 0.5s ease-in-out';
    state.carousel.style.transform = `translateX(-${state.currentSlide * slideWidth}px)`;
}

function moveSlide(step, carousel) {
    const state = getCarouselState(carousel);
    if (!state) return;

    state.currentSlide = (state.currentSlide + step + state.slides.length) % state.slides.length;
    state.carousel.dataset.currentSlide = String(state.currentSlide);
    updateCarousel(state.carousel);
}

function moveSlideMobile(step) {
    const button = (typeof event !== 'undefined' && event.target)
        ? event.target.closest('.prev, .next')
        : document.activeElement && document.activeElement.closest('.prev, .next');
    const carousel = button
        ? button.closest('.carousel-container')?.querySelector('.carousel')
        : document.querySelector('.carousel');

    moveSlide(step, carousel);
}

document.querySelectorAll('.carousel').forEach((carousel) => {
    const slides = Array.from(carousel.querySelectorAll('img'));

    slides.forEach((img, index) => {
        if (img.parentElement?.tagName === 'FIGURE') return;

        const figure = document.createElement('figure');
        const caption = document.createElement('figcaption');
        const label = (img.alt && img.alt.trim()) || `Screen ${index + 1}`;

        figure.className = 'project-slide';
        caption.textContent = label;

        img.parentNode.insertBefore(figure, img);
        figure.appendChild(img);
        figure.appendChild(caption);
    });

    carousel.dataset.currentSlide = '0';
    updateCarousel(carousel);
});

document.querySelectorAll('.prev, .next').forEach((button) => {
    button.onclick = null;

    button.addEventListener('click', () => {
        const carousel = button.closest('.carousel-container')?.querySelector('.carousel');
        const direction = button.classList.contains('next') ? 1 : -1;
        moveSlide(direction, carousel);
    });
});

window.addEventListener('resize', () => {
    document.querySelectorAll('.carousel').forEach(updateCarousel);
});

document.addEventListener('DOMContentLoaded', () => {
    const storyPicker = document.querySelector('.story-picker');
    if (!storyPicker) return;

    const inputs = Array.from(storyPicker.querySelectorAll('input[type="radio"]'));
    inputs.forEach((input) => {
        input.addEventListener('change', () => {
            inputs.forEach((otherInput) => {
                const label = storyPicker.querySelector(`label[for="${otherInput.id}"]`);
                if (label) label.setAttribute('aria-selected', otherInput.checked ? 'true' : 'false');
            });
        });
    });
});

window.addEventListener('load', () => {
    document.querySelectorAll('.carousel').forEach(updateCarousel);
});

const galleryModal = document.getElementById('galleryModal');
const galleryModalImage = document.getElementById('galleryModalImage');
const galleryModalTitle = document.getElementById('galleryModalTitle');
const galleryModalText = document.getElementById('galleryModalText');
const galleryCloseButton = document.querySelector('.gallery-modal-close');

if (galleryModal && galleryModalImage && galleryModalTitle && galleryModalText) {
    const openGalleryModal = (card) => {
        const image = card.querySelector('img');
        const title = card.dataset.title || 'Untitled';
        const story = card.dataset.story || '';

        galleryModalImage.src = image ? image.src : '';
        galleryModalImage.alt = image ? image.alt : '';
        galleryModalTitle.textContent = title;
        galleryModalText.textContent = story;
        galleryModal.classList.add('is-open');
        galleryModal.setAttribute('aria-hidden', 'false');
    };

    document.querySelectorAll('.gallery-card').forEach((card) => {
        card.addEventListener('click', (event) => {
            if (event.target.closest('.gallery-open-btn')) {
                return;
            }
            openGalleryModal(card);
        });

        const openButton = card.querySelector('.gallery-open-btn');
        if (openButton) {
            openButton.addEventListener('click', (event) => {
                event.stopPropagation();
                openGalleryModal(card);
            });
        }
    });

    const closeGalleryModal = () => {
        galleryModal.classList.remove('is-open');
        galleryModal.setAttribute('aria-hidden', 'true');
    };

    if (galleryCloseButton) {
        galleryCloseButton.addEventListener('click', closeGalleryModal);
    }

    galleryModal.addEventListener('click', (event) => {
        if (event.target === galleryModal) {
            closeGalleryModal();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && galleryModal.classList.contains('is-open')) {
            closeGalleryModal();
        }
    });
}

const moodButtons = document.querySelectorAll('.mood-button');

if (moodButtons.length) {
    const savedMood = localStorage.getItem('pien-visual-mood');

    const setVisualMood = (mood, persist = true) => {
        document.body.classList.remove('mood-picture', 'mood-polaroid', 'mood-field');
        document.body.classList.add(`mood-${mood}`);

        moodButtons.forEach((button) => {
            const isActive = button.dataset.mood === mood;
            button.classList.toggle('is-active', isActive);
            button.setAttribute('aria-pressed', String(isActive));
        });

        if (persist) {
            localStorage.setItem('pien-visual-mood', mood);
        }
    };

    moodButtons.forEach((button) => {
        button.addEventListener('click', () => setVisualMood(button.dataset.mood));
    });

    if (savedMood && ['picture', 'polaroid', 'field'].includes(savedMood)) {
        setVisualMood(savedMood, false);
    }
}

const heroCollage = document.querySelector('.hero-collage');
const heroPhotoButtons = document.querySelectorAll('.hero-photo-dot');

if (heroCollage && heroPhotoButtons.length) {
    const setHeroPhoto = (photo) => {
        heroCollage.classList.toggle('show-one', photo === 'one');
        heroCollage.classList.toggle('show-two', photo === 'two');

        heroPhotoButtons.forEach((button) => {
            const isActive = button.dataset.photo === photo;
            button.classList.toggle('is-active', isActive);
            button.setAttribute('aria-pressed', String(isActive));
        });
    };

    heroPhotoButtons.forEach((button) => {
        button.addEventListener('click', () => setHeroPhoto(button.dataset.photo));
    });

    let swipeStartX = null;

    heroCollage.addEventListener('touchstart', (event) => {
        swipeStartX = event.changedTouches[0].clientX;
    }, { passive: true });

    heroCollage.addEventListener('touchend', (event) => {
        if (swipeStartX === null) return;

        const swipeDistance = event.changedTouches[0].clientX - swipeStartX;
        if (Math.abs(swipeDistance) > 45) {
            setHeroPhoto(swipeDistance > 0 ? 'one' : 'two');
        }
        swipeStartX = null;
    }, { passive: true });
}


