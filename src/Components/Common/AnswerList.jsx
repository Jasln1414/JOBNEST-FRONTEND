import React from 'react';
import { Check } from 'lucide-react';

// The questions and answers of one application. Shows all options, with the chosen ones marked.
function AnswerList({ answers = [], empty = 'No answers provided' }) {
  if (!answers.length) return <div className="cv-no-answers">{empty}</div>;

  return (
    <ol className="answer-list">
      {answers.map(({ id, question_text, options, answer_text }) => {
        const chosen = (answer_text || '').split('\n');
        return (
          <li key={id} className="cv-qa-item">
            <strong className="cv-question">{question_text}</strong>
            {options?.length > 0 ? (
              <ul className="answer-options">
                {options.map((option) => (
                  <li key={option} className={chosen.includes(option) ? 'is-active' : ''}>
                    {chosen.includes(option) && <Check size={14} aria-label="Chosen" />} {option}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="cv-answer">{answer_text}</p>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export default AnswerList;
