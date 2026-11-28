const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const input = {
    keys: {},
    mouse: {
        x: 0, y: 0, isDown: false
    }
};

window.addEventListener("keydown", (e) => {
    input.keys[e.code] = true;
});
window.addEventListener("keyup", (e) => {
    input.keys[e.code] = false;
});

canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    input.mouse.x = (e.clientX - rect.left) * scaleX;
    input.mouse.y = (e.clientY - rect.top) * scaleY;
});

canvas.addEventListener("mousedown", (e) => {
    if (e.button === 0) {
        input.mouse.isDown = true;
    }
});
canvas.addEventListener("mouseup", (e) => {
    if (e.button === 0) {
        input.mouse.isDown = false;
    }
}); 
