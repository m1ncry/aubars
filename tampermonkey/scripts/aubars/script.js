// ==UserScript==
// @name         set-registration-type-for-many-cards
// @namespace    http://tampermonkey.net/
// @version      1.0.0
// @description  Sets registration type for many cards.
// @author       managanemeke@gmail.com
// @match        *://*/*
// @noframes
// @grant        GM_registerMenuCommand
// ==/UserScript==

(async () => {
  'use strict';

  const project = async () => {
    const script = async () => {
      const REGISTRATION_TYPE_TERRITORY = 1;
      const CARDS = [
        '18/033663',
        '18/000001',
        '18/000002',
      ];
      const run = async () => {
        for (let i = 0; i < CARDS.length; i++) {
          try {
            console.log(
              '=== Обработка карты:',
              CARDS[i],
              '===',
            );
            await processCard(CARDS[i]);
            console.log(
              `Карта ${CARDS[i]} обработана`,
              `(${i + 1}/${CARDS.length})`,
            );
          } catch (e) {
            console.error(
              `Ошибка на карте ${CARDS[i]}:`,
              e,
            );
          }
        }
        console.log('Все карты обработаны.');
      }

      const addRunToMenu = () => {
        GM_registerMenuCommand(
          'Установить тип привязки для множества карт',
          run,
        );
      }
      addRunToMenu();

      const processCard = async (card) => {
        const setCard = async (card) => {
          const input = await waitForElement(
            'input[placeholder="Номер карты"]',
          );
          input.value = card;
        }
        const clickOnFindButton = async () => {
          const button = await waitForElement(
            'table[name="ButSearchPatient"]',
          );
          button.click();
        }
        const clickOnEditCardLink = async () => {
          const link = await waitForElement(
            'td[name="CARD_NUMBER_COL"] a',
          );
          link.click();
        }
        const clickOnMedicalOrganizationTab = async () => {
          const tab = await waitForElement(
            [
              'div[name="PMC_AnketaPageControl2"]',
              '.TabCenter',
            ].join(" "),
          );
          tab.click();
        }
        const clickOnEditRegistrationButton = async () => {
          const button = await waitForElement(
            [
              '#PopUp_Menu_P_AGENT_REGISTRATION_GRID',
              'tr.item-base',
              'img.edit',
            ].join(" "),
          );
          button.click();
        }
        const selectRegistrationType = async () => {
          await selectOptionWithValue(
            'REG_TYPE',
            REGISTRATION_TYPE_TERRITORY,
          );
        }
        const clickOnSaveRegistrationButton = async () => {
          const button = await waitForElement(
            'table[name="BUTTON_OK"]',
          );
          button.click();
        }
        const clickOnSaveCardButton = async () => {
          const button = await waitForElement(
            [
              'table[cmptype="Button"]',
              '[onclick*="closeWindow"]',
            ].join(""),
          );
          button.click();
        }

        await setCard(card);
        await clickOnFindButton();
        await clickOnEditCardLink();
        await clickOnMedicalOrganizationTab();
        await clickOnEditRegistrationButton();
        await selectRegistrationType();
        await clickOnSaveRegistrationButton();
        await clickOnSaveCardButton();
      }
    };
    await script();

    const selectOptionWithValue = async (name, value) => {
      const select = await waitForElement(
        `table[name="${name}"]`,
      );
      const input = select.querySelector(
        'input.input-ctrl'
      );
      const option = select.querySelector(
        [
          'tr[cmptype="ComboItem"]',
          `[comboboxname="${name}"]`,
          `[value="${value}"]`,
          ':not([sample="true"])',
        ].join("")
      );

      if (!option) {
        console.warn(
          `Can not find option with value = ${value}`,
        );
        return;
      }

      select.setAttribute('keyvalue', value);

      select
        .querySelectorAll('tr[cmptype="ComboItem"]')
        .forEach((tr) => {
          tr.classList.remove('combo-item-selected');
          tr.removeAttribute('selected');
        });
      option.classList.add('combo-item-selected');
      option.setAttribute('selected', 'true');

      const caption = option.querySelector(
        'span[cont="itemcaption"]',
      );
      input.value = caption
        ? caption.textContent.trim()
        : '';

      input.dispatchEvent(
        new Event('change', {bubbles: true}),
      );
      select.dispatchEvent(
        new Event('change', {bubbles: true}),
      );
      input.dispatchEvent(
        new Event('input', {bubbles: true}),
      );
      input.dispatchEvent(
        new Event('blur', {bubbles: true}),
      );
    }
  };
  await project();

  // static
  /**
   * Waits for an element
   * matching the selector to appear in the DOM.
   * @param {string} selector - CSS selector to wait for.
   * @param {number} duration - Timeout in milliseconds.
   * @returns {Promise<HTMLElement>} Resolves with element.
   * @throws {Error} If the element is not found
   * within `duration` ms.
   */
  const waitForElement = (selector, duration = 5000) => {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(selector);
      if (existing) {
        resolve(existing);
        return;
      }

      const observer = new MutationObserver(() => {
        const element = document.querySelector(selector);
        if (element) {
          cleanup();
          resolve(element);
        }
      });

      let timeout = null;
      const cleanup = () => {
        observer.disconnect();
        if (timeout !== null) {
          clearTimeout(timeout);
        }
      };
      observer.observe(
        document.documentElement || document.body,
        {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: undefined,
        },
      );
      timeout = setTimeout(() => {
        cleanup();
        reject(
          new Error(
            'waitForElement: ' +
            `"${selector}" not found within ${duration} ms`,
          ),
        );
      }, duration);
    });
  };
})();
