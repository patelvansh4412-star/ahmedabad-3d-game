// game.js — Player, Family/Friends NPCs, 10th Std Study Quizzes, Rapido & Controls

function createPerson(shirtColor, pantsColor) {
  const person = new THREE.Group();
  const legMat = new THREE.MeshLambertMaterial({ color: pantsColor });
  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.3, 0.45), legMat);
  leftLeg.position.set(-0.28, 0.65, 0);
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.3, 0.45), legMat);
  rightLeg.position.set(0.28, 0.65, 0);

  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 1.4, 0.6),
    new THREE.MeshLambertMaterial({ color: shirtColor })
  );
  torso.position.y = 2.0;

  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.75, 0.75),
    new THREE.MeshLambertMaterial({ color: 0xf1c27d })
  );
  head.position.y = 3.15;

  person.add(leftLeg, rightLeg, torso, head);
  person.traverse(obj => { if (obj.isMesh) obj.castShadow = true; });
  return person;
}

// Player (Vansh)
const player = createPerson(0x38bdf8, 0x1e293b);
player.position.set(-6, 0, -4);
scene.add(player);

// Rapido Yellow Bike Mesh
const rapidoBike = new THREE.Group();
const bikeBody = new THREE.Mesh(
  new THREE.BoxGeometry(0.8, 0.9, 2.4),
  new THREE.MeshLambertMaterial({ color: 0xfacc15 })
);
bikeBody.position.y = 0.8;
rapidoBike.add(bikeBody);
rapidoBike.visible = false;
player.add(rapidoBike);

// NPCs & Study Desks
const interactables = [
  {
    type: "npc", role: "family",
    name: "Father (Kalpeshbhai)",
    pos: new THREE.Vector3(-16, 0, -12),
    color: 0x1d4ed8,
    dialog: "Good morning Vansh! Score 95%+ in 10th Board Exams. Have a great day at Bhavna School!"
  },
  {
    type: "npc", role: "family",
    name: "Mother (Reshmaben)",
    pos: new THREE.Vector3(-22, 0, -12),
    color: 0xdb2777,
    dialog: "I packed paneer tikka & cucumber salad for lunch. Message me once your Rapido reaches Maninagar tuition!"
  },
  {
    type: "npc", role: "family",
    name: "Grandmother (Ba)",
    pos: new THREE.Vector3(-19, 0, -10),
    color: 0xd97706,
    dialog: "Jai Shri Krishna beta! Stay focused in school and tuition."
  },
  {
    type: "npc", role: "school",
    name: "Bhavna School Teacher",
    pos: new THREE.Vector3(145, 0, -162),
    color: 0x059669,
    dialog: "Welcome to Bhavna Higher Secondary School! Sit at the classroom desk inside to solve today's 10th Std Maths question."
  },
  {
    type: "npc", role: "tuition",
    name: "Man (Friend • Shree Sai Academy)",
    pos: new THREE.Vector3(-165, 0, 170),
    color: 0x7c3aed,
    dialog: "Hey Vansh! Good thing you took Rapido to Balvatika. Sit at the tuition desk inside for our English & Science test!"
  },
  {
    type: "desk",
    name: "Bhavna School Study Desk (Std 10 Maths)",
    pos: new THREE.Vector3(150, 0, -166),
    quizIndex: 0
  },
  {
    type: "desk",
    name: "Shree Sai Tuition Desk (Std 10 Science)",
    pos: new THREE.Vector3(-170, 0, 176),
    quizIndex: 1
  },
  {
    type: "desk",
    name: "Home Study Desk (Board Revision)",
    pos: new THREE.Vector3(-20, 0, -15.5),
    quizIndex: 2
  }
];

interactables.forEach(item => {
  if (item.type === "npc") {
    const mesh = createPerson(item.color, 0x334155);
    mesh.position.copy(item.pos);
    scene.add(mesh);
  }
});

// 10th Std Board Exam Mini-Quizzes
const quizzes = [
  {
    subject: "STD 10 • MATHEMATICS (STANDARD)",
    question: "If sin A = 3/5, what is the value of cos A?",
    options: ["4/5", "3/4", "5/3", "1/2"],
    answer: 0
  },
  {
    subject: "STD 10 • SCIENCE (ELECTRICITY)",
    question: "What is the SI unit of electrical resistance?",
    options: ["Volt", "Ampere", "Ohm (Ω)", "Watt"],
    answer: 2
  },
  {
    subject: "STD 10 • MATHEMATICS (QUADRATIC EQUATIONS)",
    question: "What is the discriminant (D) of x² - 5x + 6 = 0?",
    options: ["25", "1", "-1", "49"],
    answer: 1
  }
];

let studyXP = 0;
let onRapido = false;
let missionStep = 0;
let activeTarget = null;
const keys = {};
let joyX = 0, joyY = 0;

// Keyboard Controls
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  keys[k] = true;
  if (k === 'e') triggerAction();
  if (k === 'p') togglePhone();
});
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

// Mobile Touch Joystick
const joyZone = document.getElementById('joystick-zone');
const joyKnob = document.getElementById('joystick-knob');
let draggingJoy = false;

joyZone.addEventListener('touchstart', e => { draggingJoy = true; updateJoy(e.touches[0]); });
joyZone.addEventListener('touchmove', e => { if (draggingJoy) { e.preventDefault(); updateJoy(e.touches[0]); } });
joyZone.addEventListener('touchend', () => {
  draggingJoy = false; joyX = 0; joyY = 0;
  joyKnob.style.transform = `translate(0px, 0px)`;
});

function updateJoy(touch) {
  const rect = joyZone.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = touch.clientX - cx;
  const dy = touch.clientY - cy;
  const dist = Math.min(Math.hypot(dx, dy), 34);
  const angle = Math.atan2(dy, dx);
  joyX = (Math.cos(angle) * dist) / 34;
  joyY = (Math.sin(angle) * dist) / 34;
  joyKnob.style.transform = `translate(${Math.cos(angle)*dist}px, ${Math.sin(angle)*dist}px)`;
}

// Smartphone Functions
function togglePhone() {
  const phone = document.getElementById('phone-ui');
  phone.style.display = phone.style.display === 'block' ? 'none' : 'block';
}

function switchPhoneTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.phone-tab-content').forEach(c => c.classList.remove('active'));
  event.target.classList.add('active');
  document.getElementById('tab-' + tabName).classList.add('active');
}

function useRapido(dest) {
  onRapido = true;
  rapidoBike.visible = true;
  document.getElementById('mode-status').innerText = "Mode: Riding Rapido Bike 🏍️";

  if (dest === 'school') {
    player.position.set(145, 0, -148);
    togglePhone();
  } else if (dest === 'tuition') {
    player.position.set(-165, 0, 158);
    togglePhone();
  } else if (dest === 'home') {
    player.position.set(-6, 0, -4);
    togglePhone();
  } else {
    onRapido = !rapidoBike.visible ? true : false;
    // Toggle properly
    if (document.getElementById('phone-ui').style.display === 'block') togglePhone();
  }
}

// Override simple toggle when button pressed directly
const origUseRapido = useRapido;
useRapido = function(dest) {
  if (dest === 'toggle') {
    onRapido = !onRapido;
    rapidoBike.visible = onRapido;
    document.getElementById('mode-status').innerText = onRapido
      ? "Mode: Riding Rapido Bike 🏍️"
      : "Mode: Walking 🚶";
    return;
  }
  origUseRapido(dest);
};

// Interaction Logic
function triggerAction() {
  if (!activeTarget) return;

  if (activeTarget.type === 'npc') {
    document.getElementById('dialog-speaker').innerText = activeTarget.name;
    document.getElementById('dialog-text').innerText = activeTarget.dialog;
    document.getElementById('dialog-box').style.display = 'block';

    if (activeTarget.role === 'family' && missionStep === 0) {
      missionStep = 1;
      document.getElementById('mission-text').innerText =
        "Mission 2: Go to Bhavna Higher Secondary School (Vastral Rd) and sit at the study desk.";
      document.getElementById('clock').innerText = "07:20 AM • SCHOOL TIME";
    } else if (activeTarget.role === 'school' && missionStep <= 1) {
      missionStep = 2;
      document.getElementById('mission-text').innerText =
        "Mission 3: Open Phone [P] -> Book Rapido to Shree Sai English Academy (Balvatika, Maninagar).";
      document.getElementById('clock').innerText = "01:30 PM • TUITION TIME";
    } else if (activeTarget.role === 'tuition' && missionStep <= 2) {
      missionStep = 3;
      document.getElementById('mission-text').innerText =
        "Mission 4: Complete tuition test & return to your Amraiwadi Home Desk for board revision!";
      document.getElementById('clock').innerText = "05:30 PM • EVENING";
    }
  } else if (activeTarget.type === 'desk') {
    openStudyModal(activeTarget.quizIndex);
  }
}

function closeDialog() {
  document.getElementById('dialog-box').style.display = 'none';
}

// Study Desk Quiz Logic
function openStudyModal(idx) {
  const q = quizzes[idx];
  document.getElementById('study-subject').innerText = q.subject;
  document.getElementById('study-question').innerText = q.question;
  document.getElementById('study-feedback').innerText = "";

  const optContainer = document.getElementById('study-options');
  optContainer.innerHTML = "";
  q.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'opt-btn';
    btn.innerText = opt;
    btn.onclick = () => {
      if (i === q.answer) {
        studyXP += 35;
        document.getElementById('study-score').innerText = `Board Prep XP: ${Math.min(studyXP, 100)} / 100`;
        document.getElementById('study-feedback').innerText = "✅ Correct! +35 Board Prep XP earned!";
      } else {
        document.getElementById('study-feedback').innerText = "❌ Try again! Review your 10th Std formula.";
      }
    };
    optContainer.appendChild(btn);
  });

  document.getElementById('study-modal').style.display = 'flex';
}

function closeStudyModal() {
  document.getElementById('study-modal').style.display = 'none';
}

// Main Animation Loop
function animate() {
  requestAnimationFrame(animate);

  // Move Traffic
  vehicles.forEach(v => {
    if (v.axis === 'z') {
      v.mesh.position.z += v.dir * v.speed;
      if (v.mesh.position.z > 200) v.mesh.position.z = -200;
      if (v.mesh.position.z < -200) v.mesh.position.z = 200;
    } else {
      v.mesh.position.x += v.dir * v.speed;
      if (v.mesh.position.x > 200) v.mesh.position.x = -200;
      if (v.mesh.position.x < -200) v.mesh.position.x = 200;
    }
  });

  // Player Movement
  let moveX = joyX;
  let moveZ = joyY;
  if (keys['w'] || keys['arrowup']) moveZ -= 1;
  if (keys['s'] || keys['arrowdown']) moveZ += 1;
  if (keys['a'] || keys['arrowleft']) moveX -= 1;
  if (keys['d'] || keys['arrowright']) moveX += 1;

  const speed = onRapido ? 0.9 : 0.34;
  if (moveX !== 0 || moveZ !== 0) {
    const len = Math.hypot(moveX, moveZ);
    moveX /= len; moveZ /= len;
    player.position.x += moveX * speed;
    player.position.z += moveZ * speed;
    player.rotation.y = Math.atan2(moveX, moveZ);
  }

  // Location Detection
  const px = player.position.x;
  const pz = player.position.z;
  const locTitle = document.getElementById('location-title');
  if (px > 100 && pz < -110) {
    locTitle.innerText = "🏫 Bhavna Higher Sec. School (Vastral Rd, Mahadev Nagar Tekra)";
  } else if (px < -120 && pz > 110) {
    locTitle.innerText = "📚 Shree Sai English Academy (Ravish Complex, Balvatika)";
  } else if (Math.abs(px) < 45 && Math.abs(pz) < 45) {
    locTitle.innerText = "🏠 Amraiwadi Home (23°00'17.6\"N 72°38'29.8\"E)";
  } else {
    locTitle.innerText = "🛣️ Ahmedabad City Road (AMTS & Auto Route)";
  }

  // Proximity Check
  activeTarget = null;
  for (const item of interactables) {
    if (player.position.distanceTo(item.pos) < 5.0) {
      activeTarget = item;
      break;
    }
  }

  const prompt = document.getElementById('action-prompt');
  if (activeTarget) {
    prompt.style.display = 'block';
    prompt.innerText = activeTarget.type === 'desk'
      ? `Sit & Study: ${activeTarget.name} [E]`
      : `Talk to ${activeTarget.name} [E]`;
  } else {
    prompt.style.display = 'none';
  }

  // Camera Follow
  const camOffset = new THREE.Vector3(0, onRapido ? 11 : 7.5, onRapido ? 18 : 12.5);
  camera.position.lerp(player.position.clone().add(camOffset), 0.12);
  camera.lookAt(player.position.x, player.position.y + 1.8, player.position.z);

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
const MISSIONS = [
  {
    id: 1,
    title: "Morning Fresh Up",
    desc: "Go from your Bedroom to the Living Room/Kitchen.",
    target: "home_kitchen",
    xp: 15,
    cash: 50,
    completed: false
  },
  {
    id: 2,
    title: "School Check-In",
    desc: "Arrive at School for morning classes.",
    target: "school",
    xp: 25,
    cash: 100,
    completed: false
  },
  {
    id: 3,
    title: "Std 10 Quick Quiz",
    desc: "Complete 1 quiz at your Study Desk.",
    target: "study_quiz",
    xp: 30,
    cash: 150,
    completed: false
  },
  {
    id: 4,
    title: "First Rapido Ride",
    desc: "Book a Rapido ride to Maninagar.",
    target: "maninagar",
    xp: 20,
    cash: 80,
    completed: false
  },
  {
    id: 5,
    title: "Sabarmati Sightseeing",
    desc: "Visit Sabarmati Ashram & the Riverfront.",
    target: "sabarmati_ashram",
    xp: 35,
    cash: 200,
    completed: false
  },
  {
    id: 6,
    title: "Kankaria Evening Walk",
    desc: "Reach the Kankaria Lake checkpoint.",
    target: "kankaria_lake",
    xp: 30,
    cash: 150,
    completed: false
  },
  {
    id: 7,
    title: "Campus Tour",
    desc: "Visit LJ College main gate.",
    target: "lj_college",
    xp: 40,
    cash: 250,
    completed: false
  },
  {
    id: 8,
    title: "Home Makeover",
    desc: "Upload a custom photo for your avatar or wall frame.",
    target: "photo_upload",
    xp: 25,
    cash: 120,
    completed: false
  },
  {
    id: 9,
    title: "Afternoon Tuition",
    desc: "Check in at the Coaching Academy / Tuition.",
    target: "tuition",
    xp: 30,
    cash: 150,
    completed: false
  },
  {
    id: 10,
    title: "Wallet Smart",
    desc: "Use your student credit card to pay for a ride.",
    target: "use_credit_card",
    xp: 20,
    cash: 100,
    completed: false
  },
  {
    id: 11,
    title: "East to West Express",
    desc: "Travel from East Ahmedabad (Home) to LJ College.",
    target: "east_to_west",
    xp: 50,
    cash: 350,
    completed: false
  },
  {
    id: 12,
    title: "Ahmedabad Explorer",
    desc: "Unlock every major city landmark on the map.",
    target: "all_landmarks",
    xp: 100,
    cash: 1000,
    completed: false
  }
];

function completeMission(targetId) {
  const mission = MISSIONS.find(m => m.target === targetId && !m.completed);
  if (!mission) return;

  mission.completed = true;
  player.xp += mission.xp;
  player.cash += mission.cash;

  alert(`Mission Complete: ${mission.title}!\n+${mission.xp} XP | +₹${mission.cash}`);
  updateHUD();
}