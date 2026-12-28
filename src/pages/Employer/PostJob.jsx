import { API_URL } from '../../Api/config';
import React, { useState } from 'react';
import axios from '../../Api/apiClient';
import { useNavigate } from 'react-router-dom';
import { LocateFixed } from 'lucide-react';
import getPosition from '../../utils/getPosition';
import Qmodal from '../../Components/Employer/utilities/Qmodal';
import Drawer from 'react-modern-drawer';
import Swal from 'sweetalert2';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { PostJobValidationSchema, initialValue, salaryRange, tidyTitle } from '../../validation/PostJobValidation';
import CityList from '../../Components/Employer/CityList';
import FocusFirstError from '../../Components/Common/FocusFirstError';
import { questionData, typeLabel } from '../../utils/questionTypes';

function PostJob() {
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [questions, setQuestions] = useState([]);
  const baseURL = `${API_URL}/`;
  const token = localStorage.getItem('access');
  const navigate = useNavigate();
  const [position, setPosition] = useState(null);
  const [positionError, setPositionError] = useState('');
  const [questionMissing, setQuestionMissing] = useState(false);

  const togglePosition = async () => {
    setPositionError('');
    if (position) {
      setPosition(null);
      return;
    }
    try {
      setPosition(await getPosition());
    } catch (error) {
      setPositionError(error.message);
    }
  };


  const handleSubmit = async (values) => {
    const formattedQuestions = questions.map(questionData);

    if (formattedQuestions.length === 0) {
      setQuestionMissing(true);
      setShowQuestionModal(true);
      return;
    }

    const formData = {
      ...values,
      title: tidyTitle(values.title),
      lpa: salaryRange(values),
      questions: formattedQuestions,
      ...(position && { latitude: position.lat, longitude: position.lng }),
    };

    try {
      const response = await axios.post(`${baseURL}api/empjob/postjob/`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.status === 201) {
        Swal.fire({
          title: 'Success!',
          text: 'Job posted successfully',
          icon: 'success',
        }).then(() => {
          navigate('/employer/Emphome');
        });
      }
    } catch (error) {
      console.error("Error posting job:", error.response?.data || error.message);
      const data = error.response?.data || {};
      const planProblem = [402, 403].includes(error.response?.status);
      // A refused field arrives as { title: ["..."] }
      const [field, problem] = Object.entries(data)[0] || [];
      const text = data.message || data.error
        || (Array.isArray(problem) ? `${field}: ${problem[0]}` : 'Failed to post job');

      const result = await Swal.fire({
        title: planProblem ? data.error || 'Plan needed' : 'Error!',
        text,
        icon: planProblem ? 'warning' : 'error',
        showCancelButton: planProblem,
        confirmButtonText: planProblem ? 'View Plans' : 'OK',
      });
      if (planProblem && result.isConfirmed) navigate('/employer/subscriptions');
    }
  };

  return (
    <div className="post-job-container">

      <div className="post-job-content">
        {showQuestionModal && (
          <Qmodal setModal={setShowQuestionModal} questions={questions} setQuestions={setQuestions} />
        )}

        <div className="post-job-form-wrapper">
          <h1 className="wn-page-title">Post a Job</h1>

          <Formik
            initialValues={initialValue}
            validationSchema={PostJobValidationSchema}
            onSubmit={handleSubmit}
          >
            {({ isSubmitting }) => (
              <Form className= "post-job-form">
                <FocusFirstError />
                <div className="form-grid">
                  <div className="input-group">
                    <Field name="title" placeholder=" " />
                    <label>Job Title</label>
                    <ErrorMessage name="title" component="div" className="error-message" />
                  </div>

                  <div className="input-group">
                    <Field name="location" placeholder=" " list="cities" autoComplete="off" />
                    <CityList id="cities" />
                    <label>Location</label>
                    <ErrorMessage name="location" component="div" className="error-message" />
                    <button type="button" className="near-me__button" onClick={togglePosition} aria-pressed={Boolean(position)}>
                      <LocateFixed size={17} aria-hidden="true" /> {position ? 'Map position added' : 'The job is where I am now'}
                    </button>
                    <p className="wn-muted near-me__note">{positionError || 'Write the city and state, such as Tampa, FL. Candidates nearby then find the job. The button is only for a more exact place.'}</p>
                  </div>

                  <div className="input-group">
                    <Field name="saleryfrom" type="text" placeholder="$20/hour or ₹4 LPA" />
                    <label>Salary From</label>
                    <ErrorMessage name="saleryfrom" component="div" className="error-message" />
                  </div>

                  <div className="input-group">
                    <Field name="saleryto" type="text" placeholder="$30/hour or ₹6 LPA" />
                    <label>Salary To</label>
                    <ErrorMessage name="saleryto" component="div" className="error-message" />
                  </div>

                  <div className="input-group">
                    <Field as="select" name="jobtype">
                      <option value="">Select Job Type</option>
                      <option value="Full Time">Full Time</option>
                      <option value="Part Time">Part Time</option>
                    </Field>
                    <label>Job Type</label>
                    <ErrorMessage name="jobtype" component="div" className="error-message" />
                  </div>

                  <div className="input-group">
                    <Field as="select" name="jobmode">
                      <option value="">Select Job Mode</option>
                      <option value="Remote">Remote</option>
                      <option value="On Site">On Site</option>
                      <option value="Hybrid">Hybrid</option>
                    </Field>
                    <label>Job Mode</label>
                    <ErrorMessage name="jobmode" component="div" className="error-message" />
                  </div>

                  <div className="input-group">
                    <Field as="select" name="experience">
                      <option value="">Select Experience</option>
                      <option value="Internship">Internship</option>
                      <option value="Entry Level">Entry Level</option>
                      <option value="Associate">Associate</option>
                      <option value="Mid Level">Mid Level</option>
                      <option value="Senior Level">Senior Level</option>
                    </Field>
                    <label>Experience</label>
                    <ErrorMessage name="experience" component="div" className="error-message" />
                  </div>

                  <div className="input-group">
                    <Field type="date" name="applyBefore" />
                    <label>Apply Before</label>
                    <ErrorMessage name="applyBefore" component="div" className="error-message" />
                  </div>
                </div>

                <div className="text-area-group">
                  <div className="input-group">
                    <Field as="textarea" name="about" rows="4" placeholder=" " />
                    <label>About the Job</label>
                    <ErrorMessage name="about" component="div" className="error-message" />
                  </div>

                  <div className="input-group">
                    <Field as="textarea" name="responsibility" rows="4" placeholder=" " />
                    <label>Responsibilities</label>
                    <ErrorMessage name="responsibility" component="div" className="error-message" />
                  </div>
                </div>

                <div className="questions-section">
                  <button
                    type="button"
                    onClick={() => setShowQuestionModal(true)}
                    className="add-questions-button"
                  >
                    {questions.length ? 'Edit Screening Questions' : 'Add Screening Questions'}
                  </button>
                  {questions.length === 0 && (
                    <p className={questionMissing ? 'error-message' : 'wn-muted'} role={questionMissing ? 'alert' : undefined}>
                      Add at least one question to post the job.
                    </p>
                  )}
                  {questions.length > 0 && (
                    <>
                      <p className="questions-count">{questions.length} question(s) added</p>
                      <ol className="question-summary">
                        {questions.map(({ text, question_type }) => (
                          <li key={text}>{text} <span className="wn-muted">({typeLabel(question_type)})</span></li>
                        ))}
                      </ol>
                    </>
                  )}
                </div>

                <button type="submit" disabled={isSubmitting} className="submit-button">
                  {isSubmitting ? 'Posting...' : 'Post Job'}
                </button>
              </Form>
            )}
          </Formik>
        </div>
      </div>
    </div>
  );
}

export default PostJob;