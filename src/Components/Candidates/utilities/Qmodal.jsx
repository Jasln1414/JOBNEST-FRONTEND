import React, { useEffect, useRef, useState } from 'react';

const MAX_TEXT = 5000;

const isAnswered = (answer) => (Array.isArray(answer) ? answer.length > 0 : Boolean(answer?.trim()));

function AnswerField({ question, answer, onChange }) {
  const { id, question_type: type, text } = question;

  if (['SINGLE', 'MULTIPLE', 'YES_NO'].includes(type)) {
    const many = type === 'MULTIPLE';
    const choices = type === 'YES_NO' ? ['Yes', 'No'] : question.options || [];
    const chosen = many ? answer || [] : [answer];
    const choose = (choice) => {
      if (!many) return onChange(choice);
      return onChange(chosen.includes(choice) ? chosen.filter((item) => item !== choice) : [...chosen, choice]);
    };
    return (
      <div className={`answer-choices ${type === 'YES_NO' ? 'answer-choices--row' : ''}`}>
        {choices.map((choice) => (
          <label key={choice} className={`answer-choice ${chosen.includes(choice) ? 'is-active' : ''}`}>
            <input
              type={many ? 'checkbox' : 'radio'}
              name={`question-${id}`}
              checked={chosen.includes(choice)}
              onChange={() => choose(choice)}
            />
            <span>{choice}</span>
          </label>
        ))}
      </div>
    );
  }

  if (type === 'NUMBER') {
    return (
      <input
        type="number"
        step="any"
        className="option-input"
        value={answer || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter a number"
        aria-label={`Answer for ${text}`}
      />
    );
  }

  return (
    <>
      <textarea
        value={answer || ''}
        maxLength={MAX_TEXT}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Type your answer here..."
        aria-label={`Answer for ${text}`}
      />
      {(answer || '').length > MAX_TEXT - 500 && <p className="wn-muted">{MAX_TEXT - answer.length} characters left</p>}
    </>
  );
}

const Qmodal = ({ setModal, questions, setAnswers, answers, handleApply }) => {
  const modalRef = useRef(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    modalRef.current?.focus();
  }, []);

  const answered = questions.filter(({ id }) => isAnswered(answers[id])).length;
  const isReady = questions.every(({ id, required }) => required === false || isAnswered(answers[id]));

  const handleSubmit = async () => {
    setSending(true);
    // The page closes this window once the application is saved, so a failed one keeps its answers.
    await handleApply(questions
      .filter(({ id }) => isAnswered(answers[id]))
      .map(({ id }) => ({ question: id, answer_text: answers[id] })));
    setSending(false);
  };

  return (
    <div
      className="modal-overlay"
      ref={modalRef}
      tabIndex={-1}
      onKeyDown={(e) => e.key === 'Escape' && setModal(false)}
      role="dialog"
      aria-labelledby="modal-title"
    >
      <div className="modal-content">
        <h2 id="modal-title">Application Questions</h2>
        <div className="answer-progress">
          <p className="wn-muted">{answered} of {questions.length} answered</p>
          <progress max={questions.length} value={answered} aria-label="Questions answered" />
        </div>
        {questions.map((question, index) => (
          <fieldset key={question.id} className="question-item">
            <legend>
              {index + 1}. {question.text}
              {question.required === false && <span className="wn-muted"> (optional)</span>}
            </legend>
            {question.help_text && <p className="wn-muted question-hint">{question.help_text}</p>}
            <AnswerField
              question={question}
              answer={answers[question.id]}
              onChange={(value) => setAnswers((all) => ({ ...all, [question.id]: value }))}
            />
          </fieldset>
        ))}
        <div className="modal-buttons">
          <button type="button" onClick={() => setModal(false)} className="cancel-btn">Cancel</button>
          <button type="button" onClick={handleSubmit} disabled={!isReady || sending} className="submit-btn">
            {sending ? 'Sending...' : 'Submit Application'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Qmodal;
