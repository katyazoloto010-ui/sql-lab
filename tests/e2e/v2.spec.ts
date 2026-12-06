import {test,expect} from '@playwright/test';
test('Теория: отдельные примеры, закрепление и вопросы без автоматической отметки изучения',async({page})=>{
 await page.goto('#theory?topic=9');
 const example=page.locator('.interactive-example').first(),practice=page.locator('.interactive-example').last();
 await example.getByRole('button',{name:'Выполнить пример',exact:true}).click();
 await expect(example.getByRole('cell',{name:'Основы SQL',exact:true})).toBeVisible();
 await practice.locator('.cm-content').fill('SELECT * FROM readers WHERE city IS NULL');
 await practice.getByRole('button',{name:'Проверить закрепление'}).click();await expect(practice.getByRole('status')).toContainText('выполнено верно');
 for(const [i,answer] of [1,0,2].entries())await page.locator('fieldset').nth(i).getByRole('radio').nth(answer).check();
 await page.getByRole('button',{name:'Проверить ответы',exact:true}).click();
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('sql-lab-v1')!).topics)).toEqual([]);
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('sql-lab-v1')!).quizzes['9'].score)).toBe(3);
 await page.getByRole('button',{name:'Отметить изученной'}).click();await page.reload();await expect(page.getByRole('button',{name:'Тема изучена'})).toBeVisible();
});
test('SQL-среды: вкладки, история и изоляция от теории',async({page})=>{
 await page.goto('#sandbox');const run=page.getByRole('button',{name:'Выполнить',exact:true});await expect(run).toBeEnabled();await page.locator('.cm-content').fill('UPDATE books SET price=0; SELECT price FROM books;');await run.click();await expect(page.locator('.execution-meta')).toContainText('Строк: 6');
 await page.getByRole('button',{name:'Добавить вкладку запроса'}).click();await expect(page.getByRole('tab',{name:'Запрос 2'})).toHaveAttribute('aria-selected','true');await page.locator('.cm-content').fill('SELECT name FROM books');await page.getByRole('tab',{name:'Запрос 1'}).click();await expect(page.locator('.cm-content')).toContainText('UPDATE books');
 await page.getByRole('button',{name:'Полноэкранный режим',exact:true}).click();await expect(page.locator('.workspace-fullscreen')).toBeVisible();await page.keyboard.press('Escape');await expect(page.locator('.workspace-fullscreen')).toHaveCount(0);
 await page.getByRole('link',{name:'Теория',exact:true}).click();const ex=page.locator('.interactive-example').first();await ex.locator('.cm-content').fill('SELECT SUM(price) FROM books');await ex.getByRole('button',{name:'Выполнить пример',exact:true}).click();await expect(ex.getByRole('cell',{name:'5000',exact:true})).toBeVisible();
 await page.getByRole('link',{name:'SQL-песочница',exact:true}).click();await expect(run).toBeEnabled();await page.locator('.cm-content').fill('SELECT SUM(price) FROM books');await run.click();await expect(page.getByRole('cell',{name:'0',exact:true})).toBeVisible();await page.locator('.query-history summary').click();await expect(page.locator('.query-history button').first()).toContainText('SUM(price)');
});
test('Навигация и настройки: клавиатура и восстановление',async({page})=>{
 await page.goto('');await page.getByRole('button',{name:'Свернуть навигацию',exact:true}).click();await expect(page.locator('.app')).toHaveClass(/nav-collapsed/);await page.getByRole('button',{name:'Настройки',exact:true}).click();await page.getByLabel('Размер учебного текста').selectOption('large');await page.getByRole('button',{name:'Закрыть настройки'}).click();await page.getByRole('link',{name:'Теория',exact:true}).click();await page.reload();expect(await page.evaluate(()=>document.documentElement.style.getPropertyValue('--lesson-size'))).toBe('21px');await page.goto('');await expect(page.getByRole('heading',{name:'Теория',exact:true})).toBeVisible();await page.keyboard.press('Tab');await expect(page.locator(':focus')).toBeVisible();
});
