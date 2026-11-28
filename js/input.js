const canva = document.getElementById("canvas");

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
    input.mouse.x = e.clientX - rect.left;
    input.mouse.y = e.clientY - rect.top;
});

canvas.addEventListener("mousedown", (e) => {
    if(e.button === 0) { 
        input.mouse.isDown = true;
    }
});
canvas.addEventListener("mouseup", (e) => {
    if(e.button === 0) {
        input.mouse.isDown = false;
    }
}); 
