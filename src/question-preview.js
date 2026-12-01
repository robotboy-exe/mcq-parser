(function (root, factory) {
  'use strict';

  var api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (!root || !root.document) {
    return;
  }
  if (root.document.readyState === 'loading') {
    root.document.addEventListener('DOMContentLoaded', function () {
      api.init(root);
    });
  } else {
    api.init(root);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function appendTextElement(document, parent, tagName, className, text) {
    var element = document.createElement(tagName);
    element.className = className;
    element.textContent = text;
    parent.appendChild(element);
    return element;
  }

  function init(root) {
    var document = root.document;
    if (document.getElementById('owner_tool_preview_panel')) {
      return null;
    }

    var action = document.querySelector('input[name=action][value=save_question]')
      || document.querySelector('input[name=action][value=update_question]');
    var form = action && action.form;
    var constantText = document.getElementById('constant_text');
    var questionText = document.getElementById('question_text');
    var textApi = root.CBTText;
    if (!form || !questionText || !questionText.parentNode || !textApi || typeof textApi.render !== 'function') {
      return null;
    }

    var panel = document.createElement('section');
    panel.id = 'owner_tool_preview_panel';
    panel.className = 'owner-tool-preview-wrap';
    panel.setAttribute('aria-labelledby', 'owner_tool_preview_heading');

    var heading = appendTextElement(document, panel, 'span', 'owner-tool-preview-heading', 'What students will see');
    heading.id = 'owner_tool_preview_heading';

    var constantBlock = document.createElement('div');
    constantBlock.className = 'owner-tool-preview-block owner-tool-preview-constant';
    appendTextElement(document, constantBlock, 'span', 'owner-tool-preview-label', 'Constant Text');
    var constantPreview = appendTextElement(document, constantBlock, 'div', 'owner-tool-preview', '');
    constantPreview.id = 'owner_tool_constant_preview';
    panel.appendChild(constantBlock);

    var questionBlock = document.createElement('div');
    questionBlock.className = 'owner-tool-preview-block';
    appendTextElement(document, questionBlock, 'span', 'owner-tool-preview-label', 'Question');
    var questionPreview = appendTextElement(document, questionBlock, 'div', 'owner-tool-preview', '');
    questionPreview.id = 'owner_tool_preview';
    panel.appendChild(questionBlock);

    if (questionText.nextSibling) {
      questionText.parentNode.insertBefore(panel, questionText.nextSibling);
    } else {
      questionText.parentNode.appendChild(panel);
    }

    var optionItems = [];
    ['a', 'b', 'c', 'd'].forEach(function (letter) {
      var input = document.getElementById('option_' + letter);
      if (!input || !input.parentNode) {
        return;
      }
      var previewNode = appendTextElement(
        document,
        input.parentNode,
        'div',
        'owner-tool-preview owner-tool-option-preview',
        ''
      );
      previewNode.id = 'owner_tool_option_' + letter + '_preview';
      previewNode.setAttribute('aria-label', 'Option ' + letter.toUpperCase() + ' preview');
      previewNode.hidden = true;
      if (input.nextSibling && input.nextSibling !== previewNode) {
        input.parentNode.insertBefore(previewNode, input.nextSibling);
      }
      optionItems.push({ input: input, preview: previewNode });
    });

    function update() {
      var constantValue = constantText ? String(constantText.value || '') : '';
      var questionValue = String(questionText.value || '');
      var constantEmpty = constantValue.trim() === '';
      var questionEmpty = questionValue.trim() === '';
      constantBlock.hidden = constantEmpty;
      questionBlock.hidden = questionEmpty;
      panel.hidden = constantEmpty && questionEmpty;
      textApi.render(constantPreview, constantEmpty ? '' : constantValue);
      textApi.render(questionPreview, questionEmpty ? '' : questionValue);
      for (var index = 0; index < optionItems.length; index += 1) {
        var optionItem = optionItems[index];
        var optionValue = String(optionItem.input.value || '');
        var optionEmpty = optionValue.trim() === '';
        optionItem.preview.hidden = optionEmpty;
        textApi.render(optionItem.preview, optionEmpty ? '' : optionValue);
      }
    }

    if (constantText) {
      constantText.addEventListener('input', update);
      constantText.addEventListener('change', update);
    }
    questionText.addEventListener('input', update);
    questionText.addEventListener('change', update);
    optionItems.forEach(function (optionItem) {
      optionItem.input.addEventListener('input', update);
      optionItem.input.addEventListener('change', update);
    });
    form.addEventListener('reset', function () {
      root.setTimeout(update, 0);
    });

    var actionIds = ['ocr_load', 'ocr_skip', 'ocr_clear', 'ocr_reset', 'ocr_goto', 'ocr_clear_text'];
    actionIds.forEach(function (id) {
      var button = document.getElementById(id);
      if (button) {
        button.addEventListener('click', function () {
          root.setTimeout(update, 0);
        });
      }
    });
    if (typeof document.addEventListener === 'function') {
      document.addEventListener('click', function (event) {
        var target = event && event.target;
        var matched = target && typeof target.closest === 'function'
          ? target.closest('#ocr_load, #ocr_skip, #ocr_clear, #ocr_reset, #ocr_goto, #ocr_clear_text')
          : (target && actionIds.indexOf(target.id) !== -1 ? target : null);
        if (matched) {
          root.setTimeout(update, 0);
        }
      });
    }

    update();
    return { panel: panel, options: optionItems, update: update };
  }

  return { init: init };
});
