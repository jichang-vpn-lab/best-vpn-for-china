'use strict';

const en = document.documentElement.lang === 'en';
const calc = document.querySelector('#estimate');
if (calc) {
  const show = (id, value) => { document.getElementById(id).textContent = value; };
  const refresh = () => {
    const { minutes, rate, other } = calc.elements;
    const video = minutes.valueAsNumber * 30 / 60 * Number(rate.value);
    const base = other.valueAsNumber;
    const total = base + video;
    const display = value => Number(value.toFixed(2)).toLocaleString(en ? 'en-US' : 'zh-CN');
    show('duration', minutes.value + (en ? ' min' : ' 分钟'));
    show('extra', display(base) + ' GB');
    show('sum', display(total));
    show('margin', display(Math.ceil(total * 1.2)) + ' GB');
    show('breakdown', en ? 'Video ' + display(video) + ' GB + other traffic ' + display(base) + ' GB'
                         : '视频 ' + display(video) + ' GB + 其他用量 ' + display(base) + ' GB');
    const meter = calc.querySelector('.meter');
    meter.firstElementChild.style.width = (total ? video / total * 100 : 0) + '%';
    meter.lastElementChild.style.width = (total ? base / total * 100 : 0) + '%';
    meter.style.gap = video && base ? '4px' : '0';
  };
  calc.addEventListener('input', refresh);
  calc.addEventListener('change', refresh);
  refresh();
}

const log = document.querySelector('#log');
if (log) {
  const result = log.querySelector('output');
  const button = log.querySelector('button[type=button]');
  const rows = [...log.querySelectorAll('fieldset')];
  const labels = [...rows[0].querySelectorAll('label')].map(el => el.textContent.trim());
  const helper = en ? 'Enter both runs. Use 0 to record no interruptions.' : '填完两组记录即可比较。没有中断时填写 0。';
  function update() {
    button.disabled = true;
    if (!log.checkValidity()) {
      result.textContent = helper;
      return;
    }
    const data = rows.map(row => [...row.querySelectorAll('input')].map(input => input.valueAsNumber));
    const delta = data[1][0] - data[0][0];
    const signed = (delta > 0 ? '+' : '') + delta;
    result.textContent = en
      ? 'Evening vs. daytime: ' + signed + ' completed tasks out of 5. Interruptions: ' + data[0][1] + ' → ' + data[1][1] + '.'
      : '晚高峰与白天相比，完成次数变化为 ' + signed + '（每组 5 次）。中断次数从 ' + data[0][1] + ' 变为 ' + data[1][1] + '。';
    button.disabled = false;
  }
  log.addEventListener('input', update);
  log.addEventListener('reset', () => setTimeout(update, 0));
  button.addEventListener('click', () => {
    if (!log.reportValidity()) return;
    const csv = [[en ? 'Time' : '时段', ...labels], ...rows.map(row => [
      row.querySelector('legend').textContent, ...[...row.querySelectorAll('input')].map(el => el.valueAsNumber)
    ])].map(row => row.join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff', csv], {type: 'text/csv;charset=utf-8'}));
    a.download = 'connection-test.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  update();
}
