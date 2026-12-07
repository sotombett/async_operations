(function () {
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function assert(condition, message) {
    if (!condition) throw new Error(message || 'Утверждение ложно');
  }

  function assertEqual(actual, expected, message) {
    if (actual !== expected) {
      throw new Error(`${message || 'Несовпадение'}: ожидалось "${expected}", получено "${actual}"`);
    }
  }

  // Временная подмена fetch для стабильных тестов API
  async function withMockedFetch(mockFn, callback) {
    const originalFetch = window.fetch;
    window.fetch = mockFn;
    try {
      return await callback();
    } finally {
      window.fetch = originalFetch;
    }
  }

  function createTestUI() {
    let section = document.getElementById('tests-section');
    if (section) section.remove();

    section = document.createElement('section');
    section.id = 'tests-section';
    section.className = 'task-area';
    section.innerHTML =
      '<h3>Результаты автоматического тестирования</h3>' +
      '<div id="test-summary" class="output">Запуск тестов...</div>' +
      '<div id="test-list"></div>';

    const footer = document.getElementById('main-footer');
    if (footer?.parentNode) {
      footer.parentNode.insertBefore(section, footer);
    } else {
      document.body.appendChild(section);
    }

    return {
      summary: document.getElementById('test-summary'),
      list: document.getElementById('test-list')
    };
  }

  function renderResult(container, name, passed, error) {
    const div = document.createElement('div');
    div.className = `test-result ${passed ? 'test-success' : 'test-failure'}`;
    div.textContent = passed ? `[PASS] ${name}` : `[FAIL] ${name} — ${error.message}`;
    container.appendChild(div);
  }

  async function runAllTests() {
    const ui = createTestUI();
    const tests = [];
    const test = (name, fn) => tests.push({ name, fn });

    test('Все требуемые функции объявлены', () => {
      const requiredFunctions = [
        'createBasicPromise', 'handleBasicPromise', 'createPromiseChain',
        'handlePromiseError', 'setupPromiseEvents',
        'basicAsyncAwait', 'handleAsyncError', 'parallelAsyncExecution', 'setupAsyncEvents',
        'fetchUsers', 'createPost', 'testApiError', 'setupApiEvents',
        'startAsyncInterval', 'stopAsyncInterval', 'delayWithPromise', 'testDelay', 'setupTimerEvents',
        'asyncTryCatch', 'handleMultipleErrors', 'retryWithBackoff', 'setupErrorEvents',
        'demonstratePromiseAll', 'demonstratePromiseRace', 'demonstratePromiseAllSettled', 'setupParallelEvents',
        'sequentialApiRequests', 'simulateFileUpload', 'createRequestCache', 'setupRealScenarioEvents',
        'displayOutput', 'updateProgress', 'setLoadingState', 'initializeAsyncOperations'
      ];
      requiredFunctions.forEach((fn) => assert(typeof window[fn] === 'function', `Нет функции ${fn}`));
    });

    test('Вспомогательные функции: updateProgress и setLoadingState', () => {
      const fill = document.getElementById('progress-fill');
      updateProgress(150);
      assertEqual(fill.style.width, '100%', 'Клампинг сверху');
      updateProgress(-25);
      assertEqual(fill.style.width, '0%', 'Клампинг снизу');

      const btn = document.getElementById('basic-promise');
      const originalText = btn.textContent.trim();
      setLoadingState('basic-promise', true);
      assert(btn.disabled && btn.querySelector('.spinner'), 'Должны быть disabled и spinner');
      setLoadingState('basic-promise', false);
      assert(!btn.disabled, 'Кнопка должна разблокироваться');
      assertEqual(btn.textContent.trim(), originalText, 'Текст кнопки должен восстановиться');
    });

    test('Задача 1: createBasicPromise(true) и createBasicPromise(false)', async () => {
      const [okRes, errRes] = await Promise.allSettled([
        createBasicPromise(true),
        createBasicPromise(false)
      ]);
      assertEqual(okRes.status, 'fulfilled');
      assertEqual(okRes.value, 'Успех!');
      assertEqual(errRes.status, 'rejected');
      const errMsg = errRes.reason instanceof Error ? errRes.reason.message : String(errRes.reason);
      assertEqual(errMsg, 'Ошибка!');
    });

    test('Задача 1: createPromiseChain последовательно преобразует данные', async () => {
      const finalValue = await createPromiseChain();
      const output = document.getElementById('promise-output');
      assertEqual(finalValue, 25, 'Итог (10 * 2 + 5) должен быть 25');
      assert(output.textContent.includes('Шаг 3'), 'В выводе должны быть шаги цепочки');
    });

    test('Задача 2: parallelAsyncExecution выполняется параллельно', async () => {
      const res = await parallelAsyncExecution();
      const output = document.getElementById('async-output');
      assert(Array.isArray(res.results) && res.results.length === 3);
      assert(res.elapsed < 1300, `Слишком долго: ${res.elapsed}мс`);
      assert(output.textContent.includes('Задача B'));
    });

    test('Задача 2: handleAsyncError перехватывает ошибку', async () => {
      const errMsg = await handleAsyncError();
      const output = document.getElementById('async-output');
      assertEqual(errMsg, 'Ошибка!');
      assert(output.classList.contains('error'));
    });

    test('Задача 3: fetchUsers, createPost и testApiError', async () => {
      let postRequestInfo = null;

      await withMockedFetch(async (url, options = {}) => {
        if (url.endsWith('/users')) {
          return {
            ok: true,
            status: 200,
            json: async () => [
              { id: 1, name: 'Иван', username: 'ivan', email: 'i@test.com', company: { name: 'A' }, address: { city: 'МСК' } },
              { id: 2, name: 'Анна', username: 'anna', email: 'a@test.com', company: { name: 'B' }, address: { city: 'СПБ' } }
            ]
          };
        }
        if (url.endsWith('/posts') && options.method === 'POST') {
          postRequestInfo = { method: options.method, headers: options.headers, body: JSON.parse(options.body) };
          return { ok: true, status: 201, json: async () => ({ id: 101, ...postRequestInfo.body }) };
        }
        if (url.includes('nonexistent-endpoint-404')) {
          return { ok: false, status: 404, statusText: 'Not Found', json: async () => ({}) };
        }
        throw new TypeError('Failed to fetch');
      }, async () => {
        const users = await fetchUsers();
        assertEqual(users.length, 2);
        assertEqual(document.querySelectorAll('#api-data .user-card').length, 2);

        const created = await createPost();
        assertEqual(postRequestInfo.method, 'POST');
        assert(postRequestInfo.headers['Content-Type'].includes('application/json'));
        assertEqual(created.id, 101);

        const report = await testApiError();
        assertEqual(report.length, 2);
        assert(report[0].includes('404') && report[1].includes('TypeError'));
      });

      const apiData = document.getElementById('api-data');
      if (apiData) apiData.innerHTML = '';
    });

    test('Задача 4: delayWithPromise (обычный и отрицательный аргумент)', async () => {
      const start = performance.now();
      await delayWithPromise(120);
      assert(performance.now() - start >= 100);
      assertEqual(await delayWithPromise(-50), 0);
    });

    test('Задача 4: startAsyncInterval и stopAsyncInterval', async () => {
      const output = document.getElementById('interval-output');
      stopAsyncInterval();
      assertEqual(output.textContent, 'Интервал: 0');

      startAsyncInterval();
      startAsyncInterval();
      await wait(1200);
      assertEqual(output.textContent, 'Интервал: 1');

      stopAsyncInterval();
      assertEqual(output.textContent, 'Интервал: 0');
    });

    test('Задача 5: asyncTryCatch и handleMultipleErrors', async () => {
      const logs = await asyncTryCatch();
      assert(logs.some((l) => l.includes('SyntaxError')));
      assert(logs.some((l) => l.includes('RangeError')));

      const stats = await handleMultipleErrors();
      assertEqual(stats.total, 5);
      assertEqual(stats.fulfilled, 3);
      assertEqual(stats.rejected, 2);
    });

    test('Задача 5: retryWithBackoff (3-я попытка, 1-я попытка, исчерпание)', async () => {
      let attempts = 0;
      const start = performance.now();
      const val = await retryWithBackoff(async () => {
        attempts += 1;
        if (attempts < 3) throw new Error(`fail ${attempts}`);
        return 'ok';
      }, 3, 25);
      assertEqual(val, 'ok');
      assertEqual(attempts, 3);
      assert(performance.now() - start >= 60);

      let quick = 0;
      assertEqual(await retryWithBackoff(async () => (++quick, 42), 3, 50), 42);
      assertEqual(quick, 1);

      let fails = 0;
      let errMsg = '';
      try {
        await retryWithBackoff(async () => {
          fails += 1;
          throw new Error(`critical ${fails}`);
        }, 2, 15);
      } catch (err) {
        errMsg = err.message;
      }
      assertEqual(fails, 2);
      assertEqual(errMsg, 'critical 2');
    });

    test('Задача 6: Promise.all, Promise.race и Promise.allSettled', async () => {
      const allRes = await demonstratePromiseAll();
      assertEqual(allRes.results.length, 5);

      const raceRes = await demonstratePromiseRace();
      assert(raceRes.winner.includes('Сервер B'));
      assert(raceRes.raceTime <= raceRes.allTime);

      const settledRes = await demonstratePromiseAllSettled();
      assertEqual(settledRes.fulfilledCount, 3);
      assertEqual(settledRes.rejectedCount, 2);
    });

    test('Задача 7: sequentialApiRequests (цепочка и случай без постов)', async () => {
      const callOrder = [];
      await withMockedFetch(async (url) => {
        callOrder.push(url);
        if (url.includes('/users/1')) return { ok: true, status: 200, json: async () => ({ id: 1, name: 'Test', email: 'u@test.com' }) };
        if (url.includes('/posts?userId=1')) return { ok: true, status: 200, json: async () => [{ id: 10, title: 'First Post' }] };
        if (url.includes('/comments?postId=10')) return { ok: true, status: 200, json: async () => [{ id: 100, email: 'c@test.com', name: 'Ok' }] };
        return { ok: false, status: 404, json: async () => ({}) };
      }, async () => {
        const res = await sequentialApiRequests();
        assertEqual(callOrder.length, 3);
        assert(callOrder[0].includes('/users/1') && callOrder[1].includes('/posts') && callOrder[2].includes('/comments'));
        assertEqual(res.comments.length, 1);
      });

      let commentsRequested = false;
      await withMockedFetch(async (url) => {
        if (url.includes('/users/1')) return { ok: true, status: 200, json: async () => ({ id: 1, name: 'Empty', email: 'e@test.com' }) };
        if (url.includes('/posts?userId=1')) return { ok: true, status: 200, json: async () => [] };
        if (url.includes('/comments')) commentsRequested = true;
        return { ok: true, status: 200, json: async () => [] };
      }, async () => {
        const res = await sequentialApiRequests();
        assertEqual(res.posts.length, 0);
        assert(!commentsRequested, 'При пустых постах комментарии запрашиваться не должны');
      });
    });

    test('Задача 7: simulateFileUpload доводит прогресс до 100%', async () => {
      const done = await simulateFileUpload();
      assert(done === true);
      assertEqual(document.getElementById('progress-fill').style.width, '100%');
      updateProgress(0);
    });

    test('Задача 7: createRequestCache кэширует успех и не кэширует ошибки', async () => {
      let fetchCalls = 0;
      await withMockedFetch(async (url) => {
        fetchCalls += 1;
        if (url.includes('/fail')) return { ok: false, status: 500, json: async () => ({}) };
        return { ok: true, status: 200, json: async () => ({ url, callNumber: fetchCalls }) };
      }, async () => {
        const cachedFetch = createRequestCache();

        const r1 = await cachedFetch('https://api.test/item/1');
        const r2 = await cachedFetch('https://api.test/item/1');
        assertEqual(fetchCalls, 1);
        assertEqual(r1, r2);

        const r3 = await cachedFetch('https://api.test/item/2');
        assertEqual(fetchCalls, 2);
        assertEqual(r3.url, 'https://api.test/item/2');

        let failed = false;
        try {
          await cachedFetch('https://api.test/fail');
        } catch {
          failed = true;
        }
        assert(failed);
        assert(!cachedFetch.cache.has('https://api.test/fail'));
      });
    });

    let passedCount = 0;
    console.group('Автотесты Практической работы №13');

    for (const t of tests) {
      try {
        await t.fn();
        passedCount += 1;
        console.log(`%c[PASS] ${t.name}`, 'color: #34b37e; font-weight: bold;');
        renderResult(ui.list, t.name, true);
      } catch (err) {
        console.error(`[FAIL] ${t.name}`, err);
        renderResult(ui.list, t.name, false, err);
      }
    }

    const summaryText = `Пройдено тестов: ${passedCount} из ${tests.length}`;
    ui.summary.textContent = summaryText;
    ui.summary.className = `output ${passedCount === tests.length ? 'success' : 'error'}`;
    console.log(`Итог: ${summaryText}`);
    console.groupEnd();
  }

  document.addEventListener('DOMContentLoaded', () => setTimeout(runAllTests, 50));
})();