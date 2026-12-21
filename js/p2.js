$(function () {
    const $lightbox = $('#lightbox');
    const $inner = $('.lightbox-inner');
    const $img = $('#lightbox-img');
    const $caption = $('#lightbox-caption');
    const $prev = $('.lightbox-prev');
    const $next = $('.lightbox-next');
    const $dots = $('.lightbox-dots');

    let images = [];
    let currentIndex = 0;
    let currentTitle = '';

    function renderDots() {
        $dots.empty();
        if (images.length <= 1) return;

        images.forEach((_, idx) => {
            const $dot = $('<button type="button" class="lightbox-dot"></button>')
                .toggleClass('is-active', idx === currentIndex)
                .on('click', function (e) {
                    e.stopPropagation();
                    currentIndex = idx;
                    renderImage();
                });
            $dots.append($dot);
        });
    }

    function renderImage() {
        const hasGallery = images.length > 1;
        $img.attr('src', images[currentIndex]);
        $img.attr('alt', currentTitle);
        $caption.text(currentTitle);

        $inner.toggleClass('has-gallery', hasGallery);
        $prev.toggle(hasGallery);
        $next.toggle(hasGallery);
        renderDots();
    }

    function stepImage(delta) {
        if (images.length <= 1) return;
        currentIndex = (currentIndex + delta + images.length) % images.length;
        renderImage();
    }

    function closeLightbox() {
        $lightbox.removeClass('is-open').attr('aria-hidden', 'true');
        $img.attr('src', '');
        $dots.empty();
        $inner.removeClass('has-gallery');
    }

    $('.fancybox').on('click', function (e) {
        e.preventDefault();
        const raw = $(this).data('images');
        images = raw
            ? String(raw).split(',').map(s => s.trim()).filter(Boolean)
            : [$(this).attr('href')];
        currentIndex = 0;
        currentTitle = $(this).attr('title') || '';

        renderImage();
        $lightbox.addClass('is-open').attr('aria-hidden', 'false');
    });

    $prev.on('click', function (e) {
        e.stopPropagation();
        stepImage(-1);
    });

    $next.on('click', function (e) {
        e.stopPropagation();
        stepImage(1);
    });

    $img.on('click', function (e) {
        e.stopPropagation();
        stepImage(1);
    });

    $('.lightbox-close').on('click', closeLightbox);
    $lightbox.on('click', function (e) {
        if (e.target === this) closeLightbox();
    });

    $(document).on('keydown', function (e) {
        if (!$lightbox.hasClass('is-open')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') stepImage(-1);
        if (e.key === 'ArrowRight') stepImage(1);
    });

    const $trigger = $('#draw-trigger');
    const fortuneImage = 'images/no.jpeg';
    const fortuneTitle = '今日宜休憩';
    let isShaking = false;

    $trigger.on('click', function () {
        if (isShaking) return;
        isShaking = true;

        $trigger.removeClass('is-shaking');
        void $trigger[0].offsetWidth;
        $trigger.addClass('is-shaking');

        setTimeout(function () {
            $trigger.removeClass('is-shaking');
            isShaking = false;

            images = [fortuneImage];
            currentIndex = 0;
            currentTitle = fortuneTitle;
            renderImage();

            $lightbox.addClass('is-open').attr('aria-hidden', 'false');
        }, 600);
    });
});