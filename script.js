// William's first JavaScript experiment: change what happens on a click!
let experiments = 0;
const counter = document.querySelector('#count');
document.querySelector('#experiment').addEventListener('click', () => {
  experiments += 1;
  counter.textContent = experiments;
});
document.querySelector('#reset').addEventListener('click', () => {
  experiments = 0;
  counter.textContent = experiments;
});
document.querySelector('#year').textContent = new Date().getFullYear();
