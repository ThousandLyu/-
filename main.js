// 全局变量
let particles = [];
let mouseX = 0;
let mouseY = 0;

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    initHeroAnimation();
    initScrollAnimations();
    initStatsCounter();
    initCarousel();
    initParticleBackground();
    initSmoothScrolling();
});

// 英雄区域动画初始化
function initHeroAnimation() {
    // 标题动画
    anime({
        targets: '#main-title',
        opacity: [0, 1],
        translateY: [50, 0],
        duration: 1000,
        easing: 'easeOutExpo',
        delay: 500
    });
    
    // 副标题动画
    anime({
        targets: '#subtitle',
        opacity: [0, 1],
        translateY: [30, 0],
        duration: 800,
        easing: 'easeOutExpo',
        delay: 800
    });
    
    // 描述文字动画
    anime({
        targets: '#description',
        opacity: [0, 1],
        translateY: [20, 0],
        duration: 600,
        easing: 'easeOutExpo',
        delay: 1100
    });
    
    // CTA按钮动画
    anime({
        targets: '#cta-buttons',
        opacity: [0, 1],
        translateY: [20, 0],
        duration: 600,
        easing: 'easeOutExpo',
        delay: 1400
    });
}

// 滚动动画初始化
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                
                // 为卡片添加交错动画
                if (entry.target.classList.contains('feature-card')) {
                    const cards = document.querySelectorAll('.feature-card');
                    cards.forEach((card, index) => {
                        if (card === entry.target) {
                            anime({
                                targets: card,
                                opacity: [0, 1],
                                translateY: [50, 0],
                                duration: 600,
                                easing: 'easeOutExpo',
                                delay: index * 200
                            });
                        }
                    });
                }
            }
        });
    }, observerOptions);
    
    // 观察所有需要滚动动画的元素
    document.querySelectorAll('.scroll-reveal').forEach(el => {
        observer.observe(el);
    });
}

// 数字计数动画
function initStatsCounter() {
    const statsNumbers = document.querySelectorAll('.stats-number');
    
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const finalValue = parseInt(target.dataset.count);
                
                anime({
                    targets: target,
                    innerHTML: [0, finalValue],
                    duration: 2000,
                    easing: 'easeOutExpo',
                    round: 1
                });
                
                counterObserver.unobserve(target);
            }
        });
    });
    
    statsNumbers.forEach(stat => {
        counterObserver.observe(stat);
    });
}

// 轮播图初始化
function initCarousel() {
    if (document.getElementById('works-carousel')) {
        new Splide('#works-carousel', {
            type: 'loop',
            perPage: 3,
            perMove: 1,
            gap: '2rem',
            autoplay: true,
            interval: 4000,
            pauseOnHover: true,
            breakpoints: {
                768: {
                    perPage: 1,
                },
                1024: {
                    perPage: 2,
                }
            }
        }).mount();
    }
}

// 粒子背景初始化
function initParticleBackground() {
    const heroCanvas = document.getElementById('hero-canvas');
    if (!heroCanvas) return;
    
    // 使用p5.js创建粒子背景
    new p5((p) => {
        let particles = [];
        let numParticles = 50;
        
        p.setup = function() {
            const canvas = p.createCanvas(p.windowWidth, p.windowHeight);
            canvas.parent('hero-canvas');
            
            // 初始化粒子
            for (let i = 0; i < numParticles; i++) {
                particles.push(new Particle(p));
            }
        };
        
        p.draw = function() {
            p.clear();
            
            // 更新和绘制粒子
            particles.forEach(particle => {
                particle.update();
                particle.display();
                particle.connect(particles);
            });
        };
        
        p.windowResized = function() {
            p.resizeCanvas(p.windowWidth, p.windowHeight);
        };
        
        p.mouseMoved = function() {
            mouseX = p.mouseX;
            mouseY = p.mouseY;
        };
        
        // 粒子类
        class Particle {
            constructor(p) {
                this.p = p;
                this.x = p.random(p.width);
                this.y = p.random(p.height);
                this.vx = p.random(-0.5, 0.5);
                this.vy = p.random(-0.5, 0.5);
                this.size = p.random(2, 4);
                this.alpha = p.random(50, 150);
            }
            
            update() {
                this.x += this.vx;
                this.y += this.vy;
                
                // 鼠标交互
                const distance = this.p.dist(this.x, this.y, mouseX, mouseY);
                if (distance < 100) {
                    const force = (100 - distance) / 100;
                    this.vx += (this.x - mouseX) * force * 0.001;
                    this.vy += (this.y - mouseY) * force * 0.001;
                }
                
                // 边界检测
                if (this.x < 0 || this.x > this.p.width) this.vx *= -1;
                if (this.y < 0 || this.y > this.p.height) this.vy *= -1;
                
                // 速度限制
                this.vx = this.p.constrain(this.vx, -1, 1);
                this.vy = this.p.constrain(this.vy, -1, 1);
            }
            
            display() {
                this.p.noStroke();
                this.p.fill(44, 62, 80, this.alpha);
                this.p.ellipse(this.x, this.y, this.size);
            }
            
            connect(particles) {
                particles.forEach(other => {
                    const distance = this.p.dist(this.x, this.y, other.x, other.y);
                    if (distance < 80) {
                        const alpha = this.p.map(distance, 0, 80, 100, 0);
                        this.p.stroke(44, 62, 80, alpha);
                        this.p.strokeWeight(0.5);
                        this.p.line(this.x, this.y, other.x, other.y);
                    }
                });
            }
        }
    });
}

// 平滑滚动初始化
function initSmoothScrolling() {
    // 导航链接平滑滚动
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // 返回顶部按钮
    const backToTop = document.createElement('button');
    backToTop.innerHTML = '↑';
    backToTop.className = 'fixed bottom-8 right-8 w-12 h-12 bg-red-600 text-white rounded-full shadow-lg opacity-0 transition-all duration-300 hover:bg-red-700 hover:scale-110 z-40';
    backToTop.style.transform = 'translateY(100px)';
    document.body.appendChild(backToTop);
    
    // 滚动时显示/隐藏返回顶部按钮
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 500) {
            backToTop.style.opacity = '1';
            backToTop.style.transform = 'translateY(0)';
        } else {
            backToTop.style.opacity = '0';
            backToTop.style.transform = 'translateY(100px)';
        }
    });
    
    // 点击返回顶部
    backToTop.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// 按钮交互效果
function initButtonEffects() {
    // CTA按钮悬停效果
    const ctaButtons = document.querySelectorAll('.cta-button');
    ctaButtons.forEach(button => {
        button.addEventListener('mouseenter', function() {
            anime({
                targets: this,
                scale: 1.05,
                duration: 200,
                easing: 'easeOutQuad'
            });
        });
        
        button.addEventListener('mouseleave', function() {
            anime({
                targets: this,
                scale: 1,
                duration: 200,
                easing: 'easeOutQuad'
            });
        });
    });
    
    // 功能卡片悬停效果
    const featureCards = document.querySelectorAll('.feature-card');
    featureCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            anime({
                targets: this,
                translateY: -8,
                duration: 300,
                easing: 'easeOutQuad'
            });
        });
        
        card.addEventListener('mouseleave', function() {
            anime({
                targets: this,
                translateY: 0,
                duration: 300,
                easing: 'easeOutQuad'
            });
        });
    });
}

// 图片懒加载
function initLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
}

// 移动端菜单切换
function initMobileMenu() {
    const mobileMenuButton = document.querySelector('.mobile-menu-button');
    const mobileMenu = document.querySelector('.mobile-menu');
    
    if (mobileMenuButton && mobileMenu) {
        mobileMenuButton.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }
}

// 错误处理
window.addEventListener('error', function(e) {
    console.error('页面错误:', e.error);
});

// 性能监控
if ('performance' in window) {
    window.addEventListener('load', function() {
        setTimeout(function() {
            const perfData = performance.getEntriesByType('navigation')[0];
            console.log('页面加载时间:', perfData.loadEventEnd - perfData.loadEventStart, 'ms');
        }, 0);
    });
}

// 初始化所有交互效果
document.addEventListener('DOMContentLoaded', function() {
    initButtonEffects();
    initLazyLoading();
    initMobileMenu();
});