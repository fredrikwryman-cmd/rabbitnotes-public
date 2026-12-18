(function () {
  'use strict';

  const host = document.querySelector('.rn-desktop-ticket');
  if (!host) return;
  const desktop = matchMedia('(min-width: 1024px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const assets = '/landing/assets/desktop-ticket/';
  const width = 1550;
  const height = 1046;
  // The working prototype closes the lock at 15,096 ms, then presses the button.
  const lockAt = 15096;
  const cycle = lockAt + 11000;
  const revealStep = 75;
  const settleTime = 520;
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
  const lines = [
    'yx9bx0xe0popHnceB8uHzNwnRXxAy0qA0g7PZtYpz9V',
    'sL5ppdtYuIgI0T4EauwsyfhcMJhg=L0=Zupbr=PVjn3',
    'iCqm=YsBmZBaILmVoxbI5CmLdKDVzuI8sD+SPKFyzP8',
    '75Hhr=sR4.Ddn'
  ];
  const stubLines = [
    'Mh=3qBBSVhLPiXG6rWL6K', 'H9HU2Reb+m9GGbCk5+dDe',
    'wYEtnLMAg=5wukgdrZgaG', 'cNGYpr0aNJ08/s4jVOQGe',
    'AnDJEaQ0USXK1npF0NG/v', 'W43Bj=y3Kp81H=KghUiI2',
    'I01IBLHM96jmBatJ0ECvQ', 'dLz8sYSEeziEYTMt2A7ET',
    'qyR35bLuesIPVQwdP+dS/', 'xB+5uQ0=YfYzBN9GVd'
  ];
  const code = '7F3A-21C9-B04E';
  const hex = '0123456789ABCDEF';
  const chainOffset = [0, 82, 35, 130, 65, 152, 22, 108, 50, 140, 78, 118];
  const chainStart = (group, index) => (group * 4 + index) * 4 * 225 + chainOffset[group * 4 + index];
  const chainEnd = chainStart(2, 3) + 17 * 225;
  function chainReflips() {
    let seed = 2654435761 >>> 0;
    const random = () => ((seed = (Math.imul(seed ^ (seed >>> 15), 2246822519) + 0x9E3779B9) >>> 0) / 4294967296);
    const result = [];
    const pick = (base, count, from, to, maxFlips) => {
      const positions = [0, 1, 2, 3].sort(() => random() - .5).slice(0, count);
      positions.forEach(index => result.push({index: base + index, at: Math.round(from + random() * (to - from)), turns: 1 + Math.floor(random() * maxFlips)}));
    };
    const third = chainStart(2, 0);
    pick(0, 1 + Math.floor(random() * 3), third + 150, third + 1900, 3);
    pick(5, 1 + Math.floor(random() * 3), chainStart(2, 3) + 250, chainStart(2, 3) + 2400, 3);
    pick(10, 1 + Math.floor(random() * 2), chainEnd + 100, chainEnd + 500, 2);
    pick(0, 1, chainEnd + 800, chainEnd + 1000, 1);
    pick(5, 1, chainEnd + 1300, chainEnd + 1500, 1);
    return result;
  }
  const reflips = chainReflips();
  const total = lines.reduce((sum, line) => sum + line.length, 0);
  function snakeOrder(content) {
    const sizes = content.map(line => line.length);
    const center = (sizes.length - 1) / 2;
    const middle = sizes.map((_, index) => index).sort((a, b) => Math.abs(a - center) - Math.abs(b - center) || a - b)[0];
    const horizontalCenter = (sizes[middle] - 1) / 2;
    const order = new Map();
    let right = 0, left = 0;
    for (let column = 0; column < sizes[middle]; column++) {
      const step = Math.floor(Math.abs(column - horizontalCenter));
      order.set(middle + ',' + column, step);
      if (column >= horizontalCenter) right = Math.max(right, step + 1);
      else left = Math.max(left, step + 1);
    }
    let direction = -1;
    for (let row = middle + 1; row < sizes.length; row++, direction = -direction)
      for (let column = 0; column < sizes[row]; column++)
        order.set(row + ',' + (direction < 0 ? sizes[row] - 1 - column : column), right++);
    direction = 1;
    for (let row = middle - 1; row >= 0; row--, direction = -direction)
      for (let column = 0; column < sizes[row]; column++)
        order.set(row + ',' + (direction > 0 ? column : sizes[row] - 1 - column), left++);
    return {order, max: Math.max(right, left, 1)};
  }
  const mainSnake = snakeOrder(lines);
  let stage, intact, main, stub, shade, buttonText, rows, stubRows, codeCells, shackle, lockBody, key, check, sent, received;
  let start, frame, lastTextTick, pausedAt;
  let settled, visible;

  function element(tag, classes, parent) {
    const node = document.createElement(tag);
    node.className = classes;
    parent.append(node);
    return node;
  }

  function picture(name, classes, parent) {
    const node = element('img', classes, parent);
    node.alt = '';
    node.src = assets + name;
    return node;
  }

  function svgNode(tag, attrs, parent) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
    parent.append(node);
    return node;
  }

  function mount() {
    stage = element('div', 'rn-desktop-ticket-stage', host);
    intact = picture('intact.webp', 'rn-desktop-ticket-layer rn-desktop-intact', stage);
    main = picture('main.webp', 'rn-desktop-ticket-layer rn-desktop-torn', stage);
    stub = picture('stub.webp', 'rn-desktop-ticket-layer rn-desktop-torn rn-desktop-ticket-stub', stage);
    const button = picture('button.webp', 'rn-desktop-ticket-layer', stage);
    shade = element('div', 'rn-desktop-ticket-layer rn-desktop-ticket-shade', stage);
    buttonText = element('div', 'rn-desktop-ticket-layer', stage);
    const label = picture('open-label.svg', 'rn-desktop-ticket-label', buttonText);
    const arrow = picture('open-arrow.svg', 'rn-desktop-ticket-arrow', buttonText);
    const cipher = element('div', 'rn-desktop-ticket-cipher', stage);
    let order = 0;
    rows = lines.map((line, rowIndex) => {
      const row = element('div', '', cipher);
      return Array.from(line, (char, column) => {
        const node = element('span', '', row);
        node.textContent = ' ';
        return {char, node, order: order++, at: mainSnake.order.get(rowIndex + ',' + column) * revealStep};
      });
    });
    const stubCipher = element('div', 'rn-desktop-ticket-stub-cipher', stage);
    stubRows = stubLines.map(line => {
      const row = element('div', '', stubCipher);
      return Array.from(line, char => {
        const node = element('span', '', row);
        node.textContent = ' ';
        return {char, node};
      });
    });
    const codeBox = element('div', 'rn-desktop-ticket-code', stage);
    const lock = element('span', 'rn-desktop-ticket-lock', codeBox);
    const lockSvg = svgNode('svg', {width: 33, height: 43, viewBox: '0 -2 26 34', 'aria-hidden': 'true'}, lock);
    shackle = svgNode('path', {d: 'M6.5 15 V9.5 a6.5 6.5 0 0 1 13 0 V15', fill: 'none', stroke: '#0D1F07', 'stroke-width': 4.1}, lockSvg);
    lockBody = svgNode('g', {}, lockSvg);
    svgNode('rect', {x: 2, y: 14, width: 22, height: 17, rx: 3, fill: 'none', stroke: '#0D1F07', 'stroke-width': 4.1}, lockBody);
    key = svgNode('rect', {x: 11.6, y: 18.3, width: 2.8, height: 8.6, rx: 1.4, fill: '#0D1F07', class: 'rn-code-key'}, lockBody);
    const digits = element('span', 'rn-desktop-ticket-digits', codeBox);
    codeCells = Array.from(code, () => element('span', '', digits));
    check = svgNode('svg', {class: 'rn-desktop-ticket-check'}, stage);
    check.setAttribute('viewBox', '0 0 1504 1046');
    for (const [color, stroke] of [['#D8F24A', 9.5], ['#0B0B0B', 6.5]])
      svgNode('path', {d: 'M370 291.5 L381.5 305.5 L397 281', pathLength: 100, fill: 'none', stroke: color, 'stroke-width': stroke}, check);
    sent = picture('stamp-sent.png', 'rn-desktop-ticket-stamp rn-desktop-ticket-sent', stage);
    received = picture('stamp-received.png', 'rn-desktop-ticket-stamp rn-desktop-ticket-received', stage);
    const section = host.parentElement;
    new ResizeObserver(() => {
      const scale = Math.min(section.clientWidth / width, section.clientHeight / height);
      stage.style.setProperty('--rn-ticket-scale', String(scale));
    }).observe(section);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(section);
    Promise.all([intact, main, stub, button, label, arrow, sent, received].map(image => image.decode())).then(() => {
      settled = true;
      section.classList.add('rn-ticket-ready');
      sync();
    }).catch(() => {
      stage.remove();
    });
  }

  function draw(time) {
    const sincePress = time - lockAt - 65;
    stage.toggleAttribute('data-torn', sincePress >= 0);
    let stubX = 0;
    if (sincePress >= 0) {
      const progress = Math.min(1, sincePress / 300);
      stubX = 19 + 27 * (1 - (1 - progress) ** 3);
      stage.style.setProperty('--rn-stub-x', stubX.toFixed(2) + 'px');
    }
    received.style.translate = stubX.toFixed(2) + 'px 0';
    sent.style.opacity = time >= 16350 ? '.54' : '0';
    received.style.opacity = time >= 19210 ? '.85' : '0';

    // The source file draws the green check as the lock settles.
    const clamp = x => Math.max(0, Math.min(1, x));
    const down = clamp((time - lockAt) / 720);
    const up = clamp((time - lockAt - 960) / 110);
    const amount = time < lockAt ? 0 : .384 * (down * down * (3 - 2 * down)) + .616 * (1 - (1 - up) ** 2);
    for (const path of check.children) {
      path.style.strokeDasharray = '100 100';
      path.style.strokeDashoffset = String(100 - amount * 100);
      path.style.opacity = amount ? '1' : '0';
    }

    // A one-shot chain of flipping characters and its closing padlock.
    const chainTime = time * 1.125;
    codeCells.forEach((cell, index) => {
      const character = code[index];
      const group = Math.floor(index / 5), within = index % 5;
      const begin = chainStart(group, within);
      if (character === '-') {
        cell.textContent = chainTime >= chainStart(group + 1, 0) ? '-' : '';
        cell.style.transform = '';
        return;
      }
      const flips = group < 2 ? Math.ceil((chainStart(group + 1, within) - begin) / 225) : 16;
      if (chainTime < begin) cell.textContent = '';
      else if (chainTime < begin + (flips + 1) * 225) {
        const step = Math.floor((chainTime - begin) / 225);
        cell.textContent = step === flips ? character : hex[(index * 7 + step * 5 + 3) % 16];
        cell.style.transform = 'perspective(160px) rotateX(' + (-90 * (1 - Math.min(1, ((chainTime - begin) % 225) / 112))).toFixed(1) + 'deg)';
        return;
      } else {
        const extra = reflips.find(item => item.index === index && chainTime >= item.at && chainTime < item.at + item.turns * 225);
        if (extra) {
          const step = Math.floor((chainTime - extra.at) / 225);
          cell.textContent = step === extra.turns - 1 ? character : hex[(index * 7 + (step + 40) * 5 + 3) % 16];
          cell.style.transform = 'perspective(160px) rotateX(' + (-90 * (1 - Math.min(1, ((chainTime - extra.at) % 225) / 112))).toFixed(1) + 'deg)';
          return;
        }
        cell.textContent = character;
      }
      cell.style.transform = '';
    });
    const lockProgress = clamp((chainTime - chainEnd - 2740) / 140);
    const keyProgress = 1 - (x => x * x * (3 - 2 * x))(clamp((chainTime - chainEnd - 2920) / 220));
    shackle.style.transform = 'translateY(' + (-3.5 * (1 - lockProgress)).toFixed(2) + 'px)';
    lockBody.style.transform = 'translateY(' + (3.5 * (1 - lockProgress)).toFixed(2) + 'px)';
    key.style.transform = 'rotate(' + (90 * keyProgress).toFixed(1) + 'deg)';

    const pulse = ms => ms < 0 || ms >= 300 ? 0 : ms < 65 ? ms / 65 : 1 - (ms - 65) / 235;
    const press = Math.max(pulse(time - lockAt), pulse(time - lockAt - 350));
    buttonText.style.transform = 'translate(' + 1.5 * press + 'px,' + 3 * press + 'px)';
    shade.style.opacity = String(.2 * press);

    const tick = Math.floor(time / 50);
    if (tick === lastTextTick) return;
    lastTextTick = tick;
    const end = mainSnake.max * revealStep + settleTime;
    const reveal = time < lockAt ? time : Math.max(-1, (1 - (time - lockAt) / 1200) * end - settleTime);
    const head = time > end + 200 && time < lockAt ?
      Math.floor((time - end - 200) / (55 / 1.953)) % (total + 9) : -99;
    for (const row of rows) {
      for (const cell of row) {
        const rolling = reveal >= cell.at && reveal < cell.at + settleTime;
        const lit = rolling || (reveal >= cell.at + settleTime &&
          [cell.order, total - 1 - cell.order].some(index => index <= head && index > head - 9));
        const sample = (Math.imul(cell.order + 1, 2654435761) + tick * 13) & 63;
        const next = reveal < cell.at ? ' ' : lit ? characters[sample] : cell.char;
        if (cell.node.textContent !== next) cell.node.textContent = next;
        cell.node.classList.toggle('rn-desktop-cipher-lit', lit);
      }
    }
    // The ten lines on the detached stub emerge from their centre in 3 s,
    // then retract over 1.2 s, matching the latest Codex artifact.
    const stubTime = time - lockAt - 65;
    let position = 0;
    for (const row of stubRows) for (const cell of row) {
      const mid = (stubLines.reduce((sum, line) => sum + line.length, 0) - 1) / 2;
      const span = 3000 - settleTime;
      const at = Math.abs(position - mid) / (mid + .5) * span;
      const t = stubTime < 3000 ? stubTime : Math.max(-1, (1 - (stubTime - 3000) / 1200) * 3000 - settleTime);
      const rolling = t >= at && t < at + settleTime;
      const next = t < at ? ' ' : rolling ? characters[(Math.imul(position + 501, 2654435761) + tick * 13) & 63] : cell.char;
      if (cell.node.textContent !== next) cell.node.textContent = next;
      cell.node.classList.toggle('rn-desktop-cipher-lit', rolling);
      position++;
    }
  }

  function advance(now) {
    draw((now - start) % cycle);
    frame = requestAnimationFrame(advance);
  }

  function sync() {
    if (!stage && desktop.matches) mount();
    if (!settled) return;
    if (frame) {
      cancelAnimationFrame(frame);
      frame = undefined;
      pausedAt = performance.now() - start;
    }
    if (desktop.matches && reducedMotion.matches) {
      draw(0);
    } else if (desktop.matches && visible && !document.hidden) {
      start = performance.now() - (pausedAt ?? 0);
      frame = requestAnimationFrame(advance);
    }
  }

  desktop.addEventListener('change', sync);
  reducedMotion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  sync();
})();
