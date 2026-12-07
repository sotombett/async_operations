// Вспомогательные функции
function displayOutput(elementId, data, isError = false) {
  const output = document.getElementById(elementId);
  if (!output) return;

  const timestamp = new Date().toLocaleTimeString();
  let content;
  if (data instanceof Error) {
    content = `${data.name}: ${data.message}`;
  } else if (typeof data === 'object' && data !== null) {
    content = JSON.stringify(data, null, 2);
  } else {
    content = String(data);
  }

  output.textContent = `[${timestamp}] ${content}`;

  if (isError === 'warning') {
    output.className = 'output warning';
  } else if (isError === 'neutral') {
    output.className = 'output';
  } else {
    output.className = `output ${isError ? 'error' : 'success'}`;
  }
}

function updateProgress(percentage) {
  const progressFill = document.getElementById('progress-fill');
  if (progressFill) {
    const clamped = Math.max(0, Math.min(100, Number(percentage) || 0));
    progressFill.style.width = `${clamped}%`;
  }
}

function setLoadingState(buttonId, isLoading) {
  const button = document.getElementById(buttonId);
  if (!button) return;

  if (isLoading) {
    if (!button.dataset.originalText) {
      button.dataset.originalText = button.textContent.trim();
    }
    button.disabled = true;
    button.innerHTML = '<span class="spinner"></span>Загрузка...';
  } else {
    button.disabled = false;
    button.textContent = button.dataset.originalText || button.textContent;
  }
}

// Задание 1: основы промисов
function createBasicPromise(shouldResolve = true) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldResolve) resolve('Успех!');
      else reject(new Error('Ошибка!'));
    }, 1000);
  });
}

function handleBasicPromise() {
  setLoadingState('basic-promise', true);
  displayOutput('promise-output', 'Выполнение базового промиса (1с)...', 'neutral');

  return createBasicPromise(true)
    .then((result) => {
      displayOutput('promise-output', `Базовый промис выполнен: ${result}`);
      return result;
    })
    .catch((error) => {
      displayOutput('promise-output', `Ошибка промиса: ${error.message || error}`, true);
    })
    .finally(() => setLoadingState('basic-promise', false));
}

function createPromiseChain() {
  setLoadingState('promise-chain', true);
  const log = [];
  displayOutput('promise-output', 'Запуск цепочки из 3 промисов...', 'neutral');

  return new Promise((resolve) => {
    setTimeout(() => {
      const value = 10;
      log.push(`Шаг 1 (0.5с): начальное значение ${value}`);
      displayOutput('promise-output', log.join('\n'), 'neutral');
      resolve(value);
    }, 500);
  })
    .then((prev) => new Promise((resolve) => {
      setTimeout(() => {
        const next = prev * 2;
        log.push(`Шаг 2 (0.5с): ${prev} * 2 = ${next}`);
        displayOutput('promise-output', log.join('\n'), 'neutral');
        resolve(next);
      }, 500);
    }))
    .then((prev) => new Promise((resolve) => {
      setTimeout(() => {
        const finalValue = prev + 5;
        log.push(`Шаг 3 (0.5с): ${prev} + 5 = ${finalValue}`);
        log.push(`Итог цепочки: ${finalValue}`);
        displayOutput('promise-output', log.join('\n'));
        resolve(finalValue);
      }, 500);
    }))
    .catch((error) => {
      displayOutput('promise-output', `Сбой в цепочке: ${error.message || error}`, true);
    })
    .finally(() => setLoadingState('promise-chain', false));
}

function handlePromiseError() {
  setLoadingState('promise-error', true);
  displayOutput('promise-output', 'Запуск промиса с ошибкой...', 'neutral');

  return createBasicPromise(false)
    .then((result) => displayOutput('promise-output', `Неожиданный успех: ${result}`))
    .catch((error) => {
      const msg = error instanceof Error ? error.message : String(error);
      displayOutput('promise-output', `Перехвачена ошибка в .catch(): ${msg}`, true);
      return msg;
    })
    .finally(() => setLoadingState('promise-error', false));
}

function setupPromiseEvents() {
  document.getElementById('basic-promise')?.addEventListener('click', handleBasicPromise);
  document.getElementById('promise-chain')?.addEventListener('click', createPromiseChain);
  document.getElementById('promise-error')?.addEventListener('click', handlePromiseError);
}

// Задание 2: async/await
async function basicAsyncAwait() {
  setLoadingState('basic-async', true);
  displayOutput('async-output', 'Ожидание createBasicPromise(true)...', 'neutral');

  try {
    const result = await createBasicPromise(true);
    displayOutput('async-output', 'Результат получен, дополнительная задержка 300мс...', 'neutral');
    await delayWithPromise(300);
    displayOutput('async-output', `Async/Await завершен: ${result}`);
    return result;
  } catch (error) {
    displayOutput('async-output', `Ошибка: ${error.message || error}`, true);
  } finally {
    setLoadingState('basic-async', false);
  }
}

async function handleAsyncError() {
  setLoadingState('async-error', true);
  displayOutput('async-output', 'Запуск createBasicPromise(false) в try/catch...', 'neutral');

  try {
    await createBasicPromise(false);
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    displayOutput('async-output', `Ошибка перехвачена в catch: ${msg}`, true);
    return msg;
  } finally {
    setLoadingState('async-error', false);
  }
}

async function parallelAsyncExecution() {
  setLoadingState('async-parallel', true);
  displayOutput('async-output', 'Запуск 3 промисов параллельно...', 'neutral');

  const start = performance.now();
  try {
    const results = await Promise.all([
      delayWithPromise(400).then(() => 'Задача A (400мс)'),
      delayWithPromise(700).then(() => 'Задача B (700мс)'),
      delayWithPromise(500).then(() => 'Задача C (500мс)')
    ]);

    const elapsed = Math.round(performance.now() - start);
    displayOutput(
      'async-output',
      `Параллельное выполнение за ${elapsed}мс (последовательно ~1600мс):\n- ${results.join('\n- ')}`
    );
    return { results, elapsed };
  } catch (error) {
    displayOutput('async-output', `Ошибка параллельного выполнения: ${error.message}`, true);
  } finally {
    setLoadingState('async-parallel', false);
  }
}

function setupAsyncEvents() {
  document.getElementById('basic-async')?.addEventListener('click', basicAsyncAwait);
  document.getElementById('async-error')?.addEventListener('click', handleAsyncError);
  document.getElementById('async-parallel')?.addEventListener('click', parallelAsyncExecution);
}

// Задание 3: работа с API
async function fetchUsers() {
  const dataContainer = document.getElementById('api-data');
  setLoadingState('fetch-users', true);
  displayOutput('api-output', 'Загрузка списка пользователей...', 'neutral');

  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/users');
    if (!response.ok) throw new Error(`HTTP ошибка: ${response.status} ${response.statusText}`);

    const users = await response.json();

    if (dataContainer) {
      dataContainer.innerHTML = '';
      users.forEach((user) => {
        const card = document.createElement('div');
        card.className = 'user-card';

        const nameEl = document.createElement('h4');
        nameEl.textContent = `${user.id}. ${user.name} (@${user.username})`;

        const emailEl = document.createElement('p');
        emailEl.textContent = `Email: ${user.email}`;

        const companyEl = document.createElement('p');
        companyEl.textContent = `Компания: ${user.company?.name || 'не указана'} | Город: ${user.address?.city || 'не указан'}`;

        card.append(nameEl, emailEl, companyEl);
        dataContainer.appendChild(card);
      });
    }

    displayOutput('api-output', `Загружено пользователей: ${users.length}`);
    return users;
  } catch (error) {
    displayOutput('api-output', `Ошибка загрузки пользователей: ${error.message}`, true);
    return null;
  } finally {
    setLoadingState('fetch-users', false);
  }
}

async function createPost() {
  setLoadingState('fetch-post', true);
  displayOutput('api-output', 'Отправка POST-запроса...', 'neutral');

  const payload = {
    title: 'Тестовый пост из ПР13',
    body: 'Проверка асинхронного POST-запроса через Fetch API',
    userId: 1
  };

  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) throw new Error(`HTTP ошибка: ${response.status}`);

    const created = await response.json();
    displayOutput('api-output', { status: response.status, message: 'Пост успешно создан', data: created });
    return created;
  } catch (error) {
    displayOutput('api-output', `Ошибка создания поста: ${error.message}`, true);
    return null;
  } finally {
    setLoadingState('fetch-post', false);
  }
}

async function testApiError() {
  setLoadingState('fetch-error', true);
  displayOutput('api-output', 'Тестирование обработки ошибок API...', 'neutral');

  const report = [];

  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/nonexistent-endpoint-404');
    if (!response.ok) throw new Error(`HTTP ${response.status} (${response.statusText || 'Not Found'})`);
  } catch (error) {
    report.push(`1) Ошибка статуса ответа: ${error.message}`);
  }

  try {
    await fetch('https://non-existent-domain-pr13.invalid/data');
  } catch (error) {
    const errorType = error instanceof TypeError ? 'NetworkError / CORS (TypeError)' : error.name;
    report.push(`2) Сетевая ошибка [${errorType}]: ${error.message}`);
  }

  displayOutput('api-output', report.join('\n'), true);
  setLoadingState('fetch-error', false);
  return report;
}

function setupApiEvents() {
  document.getElementById('fetch-users')?.addEventListener('click', fetchUsers);
  document.getElementById('fetch-post')?.addEventListener('click', createPost);
  document.getElementById('fetch-error')?.addEventListener('click', testApiError);
}

// Задание 4: асинхронные таймеры
let intervalId = null;
let intervalCount = 0;

async function startAsyncInterval() {
  if (intervalId !== null) return;

  const output = document.getElementById('interval-output');
  intervalId = setInterval(async () => {
    await delayWithPromise(50);
    if (intervalId === null) return;
    intervalCount += 1;
    if (output) {
      output.textContent = `Интервал: ${intervalCount}`;
      output.className = 'output success';
    }
  }, 1000);
}

function stopAsyncInterval() {
  if (intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }

  intervalCount = 0;
  const output = document.getElementById('interval-output');
  if (output) {
    output.textContent = 'Интервал: 0';
    output.className = 'output';
  }
}

function delayWithPromise(ms) {
  const safeMs = Math.max(0, Number(ms) || 0);
  return new Promise((resolve) => setTimeout(() => resolve(safeMs), safeMs));
}

async function testDelay() {
  setLoadingState('delay-promise', true);
  const steps = [300, 500, 400];
  const log = ['Старт последовательности задержек:'];
  displayOutput('timer-output', log.join('\n'), 'neutral');

  try {
    for (let i = 0; i < steps.length; i += 1) {
      const ms = steps[i];
      await delayWithPromise(ms);
      log.push(`Шаг ${i + 1}/${steps.length}: пауза ${ms}мс`);
      displayOutput('timer-output', log.join('\n'), 'neutral');
    }
    log.push('Последовательность задержек завершена.');
    displayOutput('timer-output', log.join('\n'));
    return true;
  } finally {
    setLoadingState('delay-promise', false);
  }
}

function setupTimerEvents() {
  document.getElementById('start-interval')?.addEventListener('click', startAsyncInterval);
  document.getElementById('stop-interval')?.addEventListener('click', stopAsyncInterval);
  document.getElementById('delay-promise')?.addEventListener('click', testDelay);
}

// Задание 5: обработка ошибок
async function asyncTryCatch() {
  setLoadingState('try-catch', true);
  const logs = [];

  const riskyOperation = async (type) => {
    await delayWithPromise(150);
    if (type === 'syntax') throw new SyntaxError('Некорректный JSON-формат');
    if (type === 'range') throw new RangeError('Значение вне допустимого диапазона');
    throw new TypeError('Неожиданный тип аргумента');
  };

  try {
    logs.push('Внешний try: запуск операций...');

    try {
      await riskyOperation('syntax');
    } catch (innerError) {
      if (innerError instanceof SyntaxError) {
        logs.push(`[Внутренний catch / SyntaxError]: ${innerError.message} -> данные по умолчанию`);
      } else {
        throw innerError;
      }
    }

    try {
      await riskyOperation('range');
    } catch (innerError) {
      if (innerError instanceof RangeError) {
        logs.push(`[Внутренний catch / RangeError]: ${innerError.message} -> проброс выше`);
        throw innerError;
      }
    }
  } catch (outerError) {
    if (outerError instanceof RangeError) {
      logs.push(`[Внешний catch / RangeError]: обработано: ${outerError.message}`);
    } else if (outerError instanceof TypeError) {
      logs.push(`[Внешний catch / TypeError]: ${outerError.message}`);
    } else {
      logs.push(`[Внешний catch / Unknown]: ${outerError.message}`);
    }
    displayOutput('error-output', logs.join('\n'), 'warning');
  } finally {
    setLoadingState('try-catch', false);
  }

  return logs;
}

async function handleMultipleErrors() {
  setLoadingState('multiple-errors', true);
  displayOutput('error-output', 'Запуск 5 операций с частичными сбоями...', 'neutral');

  const tasks = [
    delayWithPromise(150).then(() => 'Данные профиля загружены'),
    delayWithPromise(200).then(() => Promise.reject(new Error('Таймаут сервиса аналитики'))),
    delayWithPromise(100).then(() => 'Настройки загружены'),
    delayWithPromise(250).then(() => Promise.reject(new Error('Ошибка авторизации (401)'))),
    delayWithPromise(180).then(() => 'Уведомления загружены')
  ];

  const results = await Promise.allSettled(tasks);
  const fulfilled = results.filter((r) => r.status === 'fulfilled');
  const rejected = results.filter((r) => r.status === 'rejected');

  const summary = [
    `Статистика: всего = ${results.length} | успешно = ${fulfilled.length} | с ошибкой = ${rejected.length}`,
    'Успешные:',
    ...fulfilled.map((r, idx) => `  ${idx + 1}. ${r.value}`),
    'Ошибки:',
    ...rejected.map((r, idx) => `  ${idx + 1}. ${r.reason?.message || r.reason}`)
  ].join('\n');

  displayOutput('error-output', summary, rejected.length > 0 ? 'warning' : false);
  setLoadingState('multiple-errors', false);
  return { total: results.length, fulfilled: fulfilled.length, rejected: rejected.length, results };
}

async function retryWithBackoff(operation, maxRetries = 3, baseDelay = 200) {
  const totalAttempts = Math.max(1, Number(maxRetries) || 1);
  let lastError;

  for (let attempt = 1; attempt <= totalAttempts; attempt += 1) {
    try {
      return await operation(attempt);
    } catch (error) {
      lastError = error;
      if (attempt < totalAttempts) {
        await delayWithPromise(baseDelay * Math.pow(2, attempt - 1));
      }
    }
  }

  throw lastError;
}

async function testRetryPattern() {
  setLoadingState('retry-pattern', true);
  const log = ['Запуск retryWithBackoff (макс. 4 попытки, база 200мс):'];
  displayOutput('error-output', log.join('\n'), 'neutral');

  try {
    const result = await retryWithBackoff(async (attempt) => {
      log.push(`Попытка #${attempt}...`);
      displayOutput('error-output', log.join('\n'), 'neutral');
      if (attempt < 3) throw new Error(`Временный сбой на попытке #${attempt}`);
      return `Ответ получен на попытке #${attempt}`;
    }, 4, 200);

    log.push(`Успех: ${result}`);
    displayOutput('error-output', log.join('\n'));
    return result;
  } catch (error) {
    log.push(`Все попытки исчерпаны: ${error.message}`);
    displayOutput('error-output', log.join('\n'), true);
  } finally {
    setLoadingState('retry-pattern', false);
  }
}

function setupErrorEvents() {
  document.getElementById('try-catch')?.addEventListener('click', asyncTryCatch);
  document.getElementById('multiple-errors')?.addEventListener('click', handleMultipleErrors);
  document.getElementById('retry-pattern')?.addEventListener('click', testRetryPattern);
}

// Задание 6: параллельные операции
async function demonstratePromiseAll() {
  setLoadingState('promise-all', true);
  displayOutput('parallel-output', 'Запуск 5 промисов через Promise.all...', 'neutral');

  const durations = [200, 500, 350, 650, 400];
  const start = performance.now();

  try {
    const promises = durations.map((ms, i) => delayWithPromise(ms).then(() => `Промис #${i + 1} (${ms}мс)`));
    const results = await Promise.all(promises);
    const elapsed = Math.round(performance.now() - start);
    const sum = durations.reduce((acc, v) => acc + v, 0);

    displayOutput(
      'parallel-output',
      `Promise.all за ${elapsed}мс (последовательно ~${sum}мс):\n- ${results.join('\n- ')}`
    );
    return { results, elapsed };
  } catch (error) {
    displayOutput('parallel-output', `Promise.all прерван ошибкой: ${error.message}`, true);
  } finally {
    setLoadingState('promise-all', false);
  }
}

async function demonstratePromiseRace() {
  setLoadingState('promise-race', true);
  displayOutput('parallel-output', 'Запуск Promise.race...', 'neutral');

  const start = performance.now();
  const tasks = [
    delayWithPromise(600).then(() => 'Сервер A (600мс)'),
    delayWithPromise(200).then(() => 'Сервер B (200мс)'),
    delayWithPromise(450).then(() => 'Сервер C (450мс)')
  ];

  try {
    const winner = await Promise.race(tasks);
    const raceTime = Math.round(performance.now() - start);
    await Promise.all(tasks);
    const allTime = Math.round(performance.now() - start);

    displayOutput(
      'parallel-output',
      `Promise.race победитель: ${winner} за ${raceTime}мс\nДля сравнения: Promise.all тех же промисов занял ${allTime}мс.`
    );
    return { winner, raceTime, allTime };
  } catch (error) {
    displayOutput('parallel-output', `Ошибка в Promise.race: ${error.message}`, true);
  } finally {
    setLoadingState('promise-race', false);
  }
}

async function demonstratePromiseAllSettled() {
  setLoadingState('promise-allSettled', true);
  displayOutput('parallel-output', 'Запуск Promise.allSettled...', 'neutral');

  const promises = [
    delayWithPromise(200).then(() => 'Запрос 1: OK'),
    delayWithPromise(300).then(() => Promise.reject(new Error('Запрос 2: 500 Internal Error'))),
    delayWithPromise(150).then(() => 'Запрос 3: OK'),
    delayWithPromise(350).then(() => Promise.reject(new Error('Запрос 4: Timeout'))),
    delayWithPromise(250).then(() => 'Запрос 5: OK')
  ];

  const results = await Promise.allSettled(promises);
  const fulfilledCount = results.filter((r) => r.status === 'fulfilled').length;
  const rejectedCount = results.filter((r) => r.status === 'rejected').length;

  const lines = results.map((res, i) =>
    res.status === 'fulfilled'
      ? `#${i + 1} [fulfilled]: ${res.value}`
      : `#${i + 1} [rejected]: ${res.reason?.message || res.reason}`
  );

  displayOutput(
    'parallel-output',
    `Promise.allSettled: fulfilled = ${fulfilledCount}, rejected = ${rejectedCount}\n${lines.join('\n')}`,
    'warning'
  );
  setLoadingState('promise-allSettled', false);
  return { fulfilledCount, rejectedCount, results };
}

function setupParallelEvents() {
  document.getElementById('promise-all')?.addEventListener('click', demonstratePromiseAll);
  document.getElementById('promise-race')?.addEventListener('click', demonstratePromiseRace);
  document.getElementById('promise-allSettled')?.addEventListener('click', demonstratePromiseAllSettled);
}

// Задание 7: реальные сценарии
async function sequentialApiRequests() {
  setLoadingState('sequential-requests', true);
  displayOutput('scenario-output', 'Шаг 1/3: загрузка пользователя...', 'neutral');

  try {
    const userRes = await fetch('https://jsonplaceholder.typicode.com/users/1');
    if (!userRes.ok) throw new Error(`Ошибка загрузки пользователя: ${userRes.status}`);
    const user = await userRes.json();

    displayOutput('scenario-output', `Шаг 2/3: загрузка постов пользователя ${user.name}...`, 'neutral');
    const postsRes = await fetch(`https://jsonplaceholder.typicode.com/posts?userId=${user.id}`);
    if (!postsRes.ok) throw new Error(`Ошибка загрузки постов: ${postsRes.status}`);
    const posts = await postsRes.json();

    if (!Array.isArray(posts) || posts.length === 0) {
      displayOutput('scenario-output', `У пользователя ${user.name} нет постов.`, 'warning');
      return { user, posts: [], comments: [] };
    }

    const firstPost = posts[0];
    displayOutput('scenario-output', `Шаг 3/3: загрузка комментариев к посту #${firstPost.id}...`, 'neutral');
    const commentsRes = await fetch(`https://jsonplaceholder.typicode.com/comments?postId=${firstPost.id}`);
    if (!commentsRes.ok) throw new Error(`Ошибка загрузки комментариев: ${commentsRes.status}`);
    const comments = await commentsRes.json();

    const summary = [
      `1. Пользователь: ${user.name} (${user.email})`,
      `2. Постов: ${posts.length}. Первый (#${firstPost.id}): "${firstPost.title}"`,
      `3. Комментариев к первому посту: ${comments.length}`,
      comments[0] ? `   Пример от ${comments[0].email}: "${comments[0].name}"` : ''
    ].filter(Boolean).join('\n');

    displayOutput('scenario-output', summary);
    return { user, posts, comments };
  } catch (error) {
    displayOutput('scenario-output', `Ошибка в цепочке запросов: ${error.message}`, true);
    return null;
  } finally {
    setLoadingState('sequential-requests', false);
  }
}

let isUploading = false;

async function simulateFileUpload() {
  if (isUploading) return false;
  isUploading = true;
  setLoadingState('upload-simulation', true);
  updateProgress(0);

  try {
    let progress = 0;
    await new Promise((resolve) => {
      const uploadTimer = setInterval(() => {
        progress = Math.min(100, progress + 10);
        updateProgress(progress);
        displayOutput('scenario-output', `Загрузка файла: ${progress}%`, 'neutral');

        if (progress >= 100) {
          clearInterval(uploadTimer);
          resolve();
        }
      }, 100);
    });

    displayOutput('scenario-output', 'Файл успешно загружен (100%).');
    return true;
  } finally {
    isUploading = false;
    setLoadingState('upload-simulation', false);
  }
}

function createRequestCache() {
  const cache = new Map();

  async function cachedRequest(url) {
    if (cache.has(url)) return cache.get(url);

    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ошибка ${response.status} при запросе ${url}`);

    const data = await response.json();
    cache.set(url, data);
    return data;
  }

  cachedRequest.cache = cache;
  cachedRequest.clear = () => cache.clear();
  return cachedRequest;
}

const demoCachedFetch = createRequestCache();

async function testRequestCache() {
  setLoadingState('cache-requests', true);
  const url = 'https://jsonplaceholder.typicode.com/todos/1';

  try {
    demoCachedFetch.clear();

    const t1 = performance.now();
    const firstData = await demoCachedFetch(url);
    const firstTime = (performance.now() - t1).toFixed(2);

    const t2 = performance.now();
    const secondData = await demoCachedFetch(url);
    const secondTime = (performance.now() - t2).toFixed(2);

    displayOutput(
      'scenario-output',
      [
        `URL: ${url}`,
        `1-й запрос (сеть): ${firstTime}мс | title: "${firstData.title}"`,
        `2-й запрос (кэш):  ${secondTime}мс | совпадение объекта: ${firstData === secondData}`,
        `Записей в кэше: ${demoCachedFetch.cache.size}`
      ].join('\n')
    );
  } catch (error) {
    displayOutput('scenario-output', `Ошибка тестирования кэша: ${error.message}`, true);
  } finally {
    setLoadingState('cache-requests', false);
  }
}

function setupRealScenarioEvents() {
  document.getElementById('sequential-requests')?.addEventListener('click', sequentialApiRequests);
  document.getElementById('upload-simulation')?.addEventListener('click', simulateFileUpload);
  document.getElementById('cache-requests')?.addEventListener('click', testRequestCache);
}

// Инициализация
function initializeAsyncOperations() {
  setupPromiseEvents();
  setupAsyncEvents();
  setupApiEvents();
  setupTimerEvents();
  setupErrorEvents();
  setupParallelEvents();
  setupRealScenarioEvents();
  console.log('Все асинхронные обработчики инициализированы!');
}

document.addEventListener('DOMContentLoaded', initializeAsyncOperations);