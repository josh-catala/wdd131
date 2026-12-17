const character = {
  name: 'Snortleblat',
  image: 'snortleblat.webp',
  imageAlt: 'Snortleblat',
  level: 1,
  health: 100,
  class: 'Swamp Beast Diplomat',

  attacked: function () {
    this.health -= 20;

    if(this.health <= 0) {
        this.health = 0;
        alert(`${this.name} has died.`)
    }

    document.querySelector('.health').textContent =
  `Health: ${character.health}`;
  },

  levelUp: function () {
    this.level += 1;

    document.querySelector('.level').textContent = `Level: ${character.level}`;
  }
};

document.querySelector('img').setAttribute('src', character.image);
document.querySelector('img').setAttribute('alt' ,character.imageAlt);

document.querySelector('.name').textContent = character.name;
document.querySelector('.class').textContent = `Class: ${character.class}`;
document.querySelector('.level').textContent = `Level: ${character.level}`;
document.querySelector('.health').textContent =
  `Health: ${character.health}`;

document.querySelector("#attack").addEventListener('click', function () {
    character.attacked();
})

document.querySelector('#level-up').addEventListener('click', function () {
    character.levelUp();
})