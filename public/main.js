/**
 * Main JavaScript - Inicializaciones y lógica de la página
 */
$(function () {
    const MOBILE_BREAKPOINT_PX = 768;
    const NAV_SCROLL_OFFSET_PX = 102;
    const SCROLL_DURATION_MS = 1500;
    const $mainNav = $('.main-nav');

    const initNavbar = () => {
        $('#navbar').scrollToFixed();

        $('.res-nav_click').on('click', (event) => {
            event.preventDefault();
            $mainNav.slideToggle();
        });
    };

    const initSmoothScroll = () => {
        $('.main-nav li a, .servicelink').on('click', function (event) {
            event.preventDefault();

            $('html, body').stop().animate({
                scrollTop: $($(this).attr('href')).offset().top - NAV_SCROLL_OFFSET_PX,
            }, SCROLL_DURATION_MS, 'easeInOutExpo');

            if ($(window).width() < MOBILE_BREAKPOINT_PX) {
                $mainNav.hide();
            }
        });
    };

    const initPortfolio = () => {
        const $track = $('.portfolio-track');
        const $allProjects = $('.Portfolio-box');
        const $modal = $('#portfolio-modal');
        if (!$track.length || !$allProjects.length) return;

        let carouselIndex = 0;
        let activeFilter = '*';
        let dragging = false;
        let dragStartX = 0;
        let dragDistance = 0;
        let dragged = false;
        let activePointerId = null;
        let $lastProject = null;

        const visibleProjects = () => $allProjects.filter(function () {
            return activeFilter === '*' || $(this).is(activeFilter);
        });

        const projectsPerPage = () => {
            if ($(window).width() < 768) return 1;
            if ($(window).width() < 1100) return 2;
            return 3;
        };

        const cardWidth = () => {
            const $visibleProjects = visibleProjects();
            return $visibleProjects.length ? $track.width() / $visibleProjects.length : 0;
        };

        const renderCarousel = () => {
            const $visibleProjects = visibleProjects();
            const perPage = projectsPerPage();
            const maxIndex = Math.max(0, $visibleProjects.length - perPage);
            carouselIndex = Math.min(carouselIndex, maxIndex);

            $allProjects.hide();
            $visibleProjects.show();
            if ($visibleProjects.length) {
                $track.css('width', `${($visibleProjects.length / perPage) * 100}%`);
                $visibleProjects.css('width', `${100 / $visibleProjects.length}%`);
                $track.css('transform', `translate3d(-${carouselIndex * cardWidth()}px, 0, 0)`);
            }

            $('.portfolio-carousel-prev').prop('disabled', carouselIndex === 0);
            $('.portfolio-carousel-next').prop('disabled', carouselIndex >= maxIndex);
            $('.portfolio-carousel-status').text($visibleProjects.length
                ? `${carouselIndex + 1}–${Math.min(carouselIndex + perPage, $visibleProjects.length)} de ${$visibleProjects.length} proyectos`
                : '');
        };

        $('.portfolioFilter a').on('click', function (event) {
            event.preventDefault();
            $('.portfolioFilter .current').removeClass('current');
            $(this).addClass('current');
            activeFilter = $(this).attr('data-filter');
            carouselIndex = 0;
            renderCarousel();
        });

        $('.portfolio-carousel-prev').on('click', () => {
            carouselIndex = Math.max(0, carouselIndex - 1);
            renderCarousel();
        });

        $('.portfolio-carousel-next').on('click', () => {
            const maxIndex = Math.max(0, visibleProjects().length - projectsPerPage());
            carouselIndex = Math.min(maxIndex, carouselIndex + 1);
            renderCarousel();
        });

        $('.portfolioContainer').on('pointerdown', (event) => {
            if (event.button !== 0 || activePointerId !== null) return;
            dragging = true;
            dragged = false;
            activePointerId = event.pointerId;
            dragStartX = event.pageX;
            dragDistance = 0;
            $track.addClass('is-dragging');
            if (event.pointerType === 'mouse') event.preventDefault();
        });

        $(document).on('pointermove.portfolioCarousel', (event) => {
            if (!dragging || event.pointerId !== activePointerId) return;
            dragDistance = event.pageX - dragStartX;
            if (Math.abs(dragDistance) > 5) dragged = true;

            const maxIndex = Math.max(0, visibleProjects().length - projectsPerPage());
            const atEdge = (carouselIndex === 0 && dragDistance > 0)
                || (carouselIndex >= maxIndex && dragDistance < 0);
            const adjustedDistance = dragDistance * (atEdge ? .28 : 1);
            $track.css('transform', `translate3d(${(-carouselIndex * cardWidth()) + adjustedDistance}px, 0, 0)`);
        });

        $(document).on('pointerup.portfolioCarousel pointercancel.portfolioCarousel', (event) => {
            if (!dragging || event.pointerId !== activePointerId) return;
            dragging = false;
            activePointerId = null;
            $track.removeClass('is-dragging');

            const threshold = Math.min(90, cardWidth() * .18);
            if (dragDistance < -threshold) {
                carouselIndex = Math.min(visibleProjects().length - projectsPerPage(), carouselIndex + 1);
            } else if (dragDistance > threshold) {
                carouselIndex = Math.max(0, carouselIndex - 1);
            }
            renderCarousel();
            window.setTimeout(() => { dragged = false; }, 0);
        });

        const closeModal = () => {
            $modal.removeClass('is-open').attr('aria-hidden', 'true');
            $('body').removeClass('portfolio-modal-open');
            if ($lastProject) $lastProject.trigger('focus');
        };

        $('.portfolio-card').on('click', function (event) {
            if (dragged) {
                dragged = false;
                event.preventDefault();
                return;
            }

            const $project = $(this);
            const technologies = ($project.attr('data-technologies') || '').split('|');
            $lastProject = $project;
            $('#portfolio-modal-category').text($project.attr('data-category'));
            $('#portfolio-modal-title').text($project.attr('data-title'));
            $('#portfolio-modal-summary').text($project.attr('data-summary'));
            $('#portfolio-modal-details').text($project.attr('data-details'));
            $('#portfolio-modal-github').attr('href', $project.attr('data-github'));
            $('#portfolio-modal-technologies').empty();

            technologies.filter(Boolean).forEach((technology) => {
                $('<span>').text(technology).appendTo('#portfolio-modal-technologies');
            });

            if ($project.attr('data-demo')) {
                $('#portfolio-modal-demo').attr('href', $project.attr('data-demo')).show();
            } else {
                $('#portfolio-modal-demo').removeAttr('href').hide();
            }

            $modal.addClass('is-open').attr('aria-hidden', 'false');
            $('body').addClass('portfolio-modal-open');
            $('.portfolio-modal-close').trigger('focus');
        });

        $('.portfolio-modal-close').on('click', closeModal);
        $modal.on('click', (event) => {
            if (event.target === $modal[0]) closeModal();
        });
        $(document).on('keyup.portfolioModal', (event) => {
            if (event.key === 'Escape' && $modal.hasClass('is-open')) closeModal();
        });

        $(window).on('resize.portfolioCarousel', renderCarousel);
        renderCarousel();
    };

    initNavbar();
    initSmoothScroll();
    initPortfolio();
});
