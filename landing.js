function goTo(path) {
    window.location.href = path;
}

/* Keyboard shortcuts */
document.addEventListener('keydown', (e) => {
    if (e.key === 'f' || e.key === 'F') goTo('fluid.html');
    if (e.key === 'd' || e.key === 'D') goTo('index.html');
});

/* Dark mode toggle */
const toggle = document.getElementById('darkToggle');

/* Load saved mode */
if (localStorage.getItem('darkMode') === 'on') {
    document.body.classList.add('dark');
    toggle.checked = true;
}

/* Toggle handler */
toggle.addEventListener('change', () => {
    if (toggle.checked) {
        document.body.classList.add('dark');
        localStorage.setItem('darkMode', 'on');
    } else {
        document.body.classList.remove('dark');
        localStorage.setItem('darkMode', 'off');
    }
});
