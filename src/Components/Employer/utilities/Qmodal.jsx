import React, { useState } from "react";
import { IoMdClose } from "react-icons/io";
import {
  MAX_OPTIONS, MAX_QUESTIONS, QUESTION_TYPES, SUGGESTIONS, hasOptions, newQuestion, questionProblem,
} from '../../../utils/questionTypes';

// Works on a copy: only "Save Questions" changes the job.
const Qmodal = ({ setModal, questions, setQuestions }) => {
  const [draft, setDraft] = useState(() => (questions.length ? questions : [newQuestion()]));
  const [showProblems, setShowProblems] = useState(false);

  const change = (index, fields) =>
    setDraft((all) => all.map((question, i) => (i === index ? { ...question, ...fields } : question)));
  const changeOption = (index, position, value) =>
    change(index, { options: draft[index].options.map((option, i) => (i === position ? value : option)) });
  const add = (question) =>
    // A suggestion takes the place of an empty question.
    setDraft((all) => [...all.filter((item) => question.text === '' || item.text.trim()), question]);
  const remove = (index) => setDraft((all) => all.filter((_, i) => i !== index));

  const save = () => {
    const filled = draft.filter((question) => question.text.trim() || question.options.some((option) => option.trim()));
    if (filled.some(questionProblem)) {
      setDraft(filled);
      setShowProblems(true);
      return;
    }
    setQuestions(filled);
    setModal(false);
  };

  const suggestions = SUGGESTIONS.filter(({ text }) => !draft.some((question) => question.text === text));
  const isFull = draft.length >= MAX_QUESTIONS;

  return (
    <div className="modal-overlay" role="dialog" aria-labelledby="questions-title">
      <div className="modal-content question-builder">
        <div className="modal-header">
          <h2 className="modal-title" id="questions-title">Screening Questions</h2>
          <button type="button" className="modal-close-button" onClick={() => setModal(false)} aria-label="Close">
            <IoMdClose size={24} />
          </button>
        </div>
        <p className="wn-muted">Candidates answer these when they apply.</p>

        <div className="question-form">
          {draft.map((question, index) => {
            const problem = showProblems && questionProblem(question);
            return (
              <div className="question-input-group question-card" key={index}>
                <div className="question-header">
                  <label className="question-label" htmlFor={`question-${index}`}>Question {index + 1}</label>
                  {draft.length > 1 && (
                    <button className="question-remove-button" type="button" onClick={() => remove(index)} aria-label={`Remove question ${index + 1}`}>
                      <IoMdClose size={16} />
                    </button>
                  )}
                </div>
                <input
                  id={`question-${index}`}
                  type="text"
                  value={question.text}
                  onChange={(e) => change(index, { text: e.target.value })}
                  className="question-input"
                  placeholder="Enter your question here"
                  maxLength={300}
                />

                <div className="question-types" role="group" aria-label={`Kind of answer for question ${index + 1}`}>
                  {QUESTION_TYPES.map(({ value, label }) => (
                    <button
                      key={value}
                      type="button"
                      className={`question-type ${question.question_type === value ? 'is-active' : ''}`}
                      aria-pressed={question.question_type === value}
                      onClick={() => change(index, { question_type: value })}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <p className="wn-muted question-hint">{QUESTION_TYPES.find(({ value }) => value === question.question_type).hint}</p>

                {hasOptions(question.question_type) && (
                  <div className="question-options">
                    {question.options.map((option, position) => (
                      <div className="question-option" key={position}>
                        <input
                          type="text"
                          className="option-input"
                          value={option}
                          maxLength={200}
                          placeholder={`Option ${position + 1}`}
                          aria-label={`Option ${position + 1} of question ${index + 1}`}
                          onChange={(e) => changeOption(index, position, e.target.value)}
                        />
                        {question.options.length > 2 && (
                          <button
                            type="button"
                            className="question-remove-button"
                            aria-label={`Remove option ${position + 1}`}
                            onClick={() => change(index, { options: question.options.filter((_, i) => i !== position) })}
                          >
                            <IoMdClose size={16} />
                          </button>
                        )}
                      </div>
                    ))}
                    {question.options.length < MAX_OPTIONS && (
                      <button type="button" className="question-link" onClick={() => change(index, { options: [...question.options, ''] })}>
                        + Add option
                      </button>
                    )}
                  </div>
                )}

                <input
                  type="text"
                  className="option-input"
                  value={question.help_text}
                  maxLength={200}
                  placeholder="Help text for the candidate (optional)"
                  aria-label={`Help text for question ${index + 1}`}
                  onChange={(e) => change(index, { help_text: e.target.value })}
                />
                <label className="question-required">
                  <input type="checkbox" checked={question.required} onChange={(e) => change(index, { required: e.target.checked })} />
                  Must be answered
                </label>
                {problem && <p className="error-message" role="alert">{problem}</p>}
              </div>
            );
          })}

          {isFull ? (
            <p className="wn-muted">You can ask up to {MAX_QUESTIONS} questions.</p>
          ) : (
            <>
              <div className="button-group">
                <button type="button" onClick={() => add(newQuestion())} className="add-button">+ Add Another Question</button>
              </div>
              {suggestions.length > 0 && (
                <div className="question-suggestions">
                  <p>Popular questions</p>
                  {suggestions.map((question) => (
                    <button type="button" key={question.text} className="question-type" onClick={() => add(question)}>
                      + {question.text}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          <div className="form-actions">
            <button type="button" onClick={() => setModal(false)} className="cancel-button">Cancel</button>
            <button type="button" onClick={save} className="submit-button">Save Questions</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Qmodal;
