(async function bootstrapLetterBuilder() {
  const version = Date.now();

  function loadScript(file) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.async = false;
      script.src = `${file}?v=${version}`;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`Unable to load ${file}`));
      document.body.appendChild(script);
    });
  }

  async function loadQuestions(letterId) {
    const file = `./letters/${letterId}/questions.html`;
    const response = await fetch(`${file}?v=${version}`, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`Unable to load ${file}: ${response.status}`);
    }

    const fragment = document.createElement('template');
    fragment.innerHTML = await response.text();
    const questions = fragment.content.querySelector('template[data-letter-questions]');
    const samples = fragment.content.querySelector('template[data-letter-preview-samples]');
    if (!questions || !samples) {
      throw new Error(`Missing question or preview template in ${file}`);
    }
    return { questions: questions.content, samples: samples.content };
  }

  try {
    await loadScript('./letters/registry.js');
    const fragments = await Promise.all(window.letterIds.map(loadQuestions));
    const questionMount = document.getElementById('letter-specific-questions');
    const sampleMount = document.getElementById('preview-sample-actions');
    fragments.forEach(({ questions, samples }) => {
      questionMount.appendChild(questions);
      sampleMount.appendChild(samples);
    });

    for (const letterId of window.letterIds) {
      await loadScript(`./letters/${letterId}/letter-module.js`);
      if (!window.letterModules?.[letterId]) {
        throw new Error(`The module for ${letterId} did not register.`);
      }
    }
    await loadScript('./app.js');
  } catch (error) {
    console.error('Unable to initialize the letter builder.', error);
    const message = document.getElementById('builder-load-error');
    message.textContent = 'The letter builder could not load. Please refresh the page and try again.';
    message.hidden = false;
  }
}());
