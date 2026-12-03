let boxes = [];
let dynamicText = "импровизация";
let staticText = "перфоманс          Никита Шишкин             ";

let dynamicIndex = 0;
let staticIndex = 0;
let lastDropTime = 0;     
let dropDelay = 100; 

let world;

function setup() {
  createCanvas(1350, 380); 
  frameRate(30);
  
  // 🎯 1. Возвращаем нормальную гравитацию (как в Processing)
  world = planck.World({
    gravity: planck.Vec2(0, 9.8) 
  });
  
  makeBoundary();
}

function draw() {
  background(0);

  // 🌧️ Дождь (левая кнопка)
  if (mouseIsPressed && (mouseButton === LEFT || touches.length > 0)) {
    if (millis() - lastDropTime > dropDelay) {
      let p = new Box(mouseX, mouseY, dynamicText.charAt(dynamicIndex), 0, 38);
      boxes.push(p);
      dynamicIndex++;
      if (dynamicIndex >= dynamicText.length) dynamicIndex = 0; // Убрали () у length
      
      if (boxes.length >= 2) pair();
      lastDropTime = millis();
    }
  }

  // 🧱 Заборчик (правая кнопка)
  if (mouseIsPressed && mouseButton === RIGHT) {
    let canPlace = true; 

    if (boxes.length > 0) {
      let last = boxes[boxes.length - 1]; 
      let d = dist(mouseX, mouseY, last.startX, last.startY); 
      if (d < 7) {
        canPlace = false; 
      }
    }

    if (canPlace) {
      let p = new Box(mouseX, mouseY, staticText.charAt(staticIndex), 1, 16);
      boxes.push(p);
      staticIndex++;
      if (staticIndex >= staticText.length) staticIndex = 0; // Убрали () у length
    }
  }

  world.step(1/60);
  
  for (let i = 0; i < boxes.length; i++) {
    boxes[i].display();
  }
}

// 🔗 Связка верёвочкой
function pair() {
  if (boxes.length < 2) return;
  
  let p1 = boxes[boxes.length - 1];
  let p2 = boxes[boxes.length - 2];

  if (p1.type === 1 || p2.type === 1) return;

  // 🎯 2. Делаем верёвочку мягкой и эластичной (как frequencyHz и dampingRatio)
  world.createJoint(planck.DistanceJoint({
    bodyA: p1.body,
    bodyB: p2.body,
    length: 16,
    frequencyHz: 3.0,   // Эластичность
    dampingRatio: 0.1   // Трение (чтобы не болтались вечно)
  }));
}

class Box {
  constructor(x, y, letter, type, size) {
    this.letter = letter;
    this.startX = x;
    this.startY = y;
    this.type = type; 
    this.size = size;

    // 🎯 3. В Processing размер физического тела был = размеру текста (w = size)
    let physicalSize = size; 

    this.body = world.createBody({
      type: (type === 0) ? 'dynamic' : 'static',
      position: planck.Vec2(x, y)
    });

    this.body.createFixture(planck.Box(physicalSize/2, physicalSize/2), {
      density: 1.0,
      friction: 0.9,
      restitution: 1
    });
  }

  display() {
    let pos = this.body.getPosition();
    let angle = this.body.getAngle();

    push();
    translate(pos.x, pos.y);
    rotate(-angle);
    
    fill(255); 
    noStroke();
    
    if (this.type === 0) {
      textFont('MyFontDynamic'); // 🏀 Используем первый шрифт
    } else {
      textFont('MyFontStatic');  // 🧱 Используем второй шрифт
    }

    textSize(this.size);
    textAlign(CENTER, CENTER);

    text(this.letter, 0, 0);
    pop();
  }
}

// 🎯 4. Делаем стены тонкими (как линия границы в Processing)
function makeBoundary() {
  let t = 10; // Тонкие стенки
  createWall(width/2, -t/2, width, t); // Верх
  createWall(width/2, height + t/2, width, t); // Низ
  createWall(-t/2, height/2, t, height); // Лево
  createWall(width + t/2, height/2, t, height); // Право
}

function createWall(x, y, w, h) {
  let wall = world.createBody({
    type: 'static',
    position: planck.Vec2(x, y)
  });
  wall.createFixture(planck.Box(w/2, h/2));
}