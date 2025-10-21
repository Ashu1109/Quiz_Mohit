import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import api from '../services/api';
import { ENDPOINTS } from '../config/api';

export default function QuizScreen({ route, navigation }) {
  const { quizId } = route.params;
  const [quiz, setQuiz] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const startTimeRef = useRef(new Date());
  const timerRef = useRef(null);

  useEffect(() => {
    fetchQuiz();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (quiz) {
      setTimeLeft(quiz.timeLimit);
      startTimer();
    }
  }, [quiz]);

  const fetchQuiz = async () => {
    try {
      const response = await api.get(ENDPOINTS.QUIZ_START(quizId));
      setQuiz(response.data.quiz);
      setLoading(false);
    } catch (error) {
      console.error('Fetch quiz error:', error);
      Alert.alert('Error', 'Failed to load quiz', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    }
  };

  const startTimer = () => {
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleSubmit(true); // Auto-submit when time runs out
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleAnswer = (option) => {
    const currentQuestion = quiz.questions[currentQuestionIndex];
    setAnswers({
      ...answers,
      [currentQuestion.id]: option,
    });
  };

  const handleNext = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      confirmSubmit();
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const confirmSubmit = () => {
    const answered = Object.keys(answers).length;
    const total = quiz.questions.length;

    if (answered < total) {
      Alert.alert(
        'Incomplete Quiz',
        `You have answered ${answered} out of ${total} questions. Submit anyway?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Submit', onPress: () => handleSubmit() },
        ]
      );
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = async (autoSubmit = false) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setSubmitting(true);

    try {
      const endTime = new Date();
      const timeTaken = Math.floor((endTime - startTimeRef.current) / 1000);

      const formattedAnswers = quiz.questions.map((q) => ({
        questionId: q.id,
        selectedAnswer: answers[q.id] || '',
      }));

      const response = await api.post(ENDPOINTS.QUIZ_SUBMIT, {
        quizId: quiz.id,
        answers: formattedAnswers,
        timeTaken,
        startedAt: startTimeRef.current.toISOString(),
      });

      navigation.replace('QuizResult', {
        attemptId: response.data.attempt.id,
        result: response.data.attempt,
        autoSubmit,
      });
    } catch (error) {
      console.error('Submit quiz error:', error);
      Alert.alert('Error', 'Failed to submit quiz');
      setSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (submitting) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.submittingText}>Submitting your quiz...</Text>
      </View>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const currentAnswer = answers[currentQuestion.id];
  const isWarning = timeLeft < 30;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.timerContainer, isWarning && styles.timerWarning]}>
          <Text style={[styles.timer, isWarning && styles.timerWarningText]}>
            ⏱ {formatTime(timeLeft)}
          </Text>
        </View>
        <Text style={styles.progress}>
          {currentQuestionIndex + 1} / {quiz.questions.length}
        </Text>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBarContainer}>
        <View
          style={[
            styles.progressBar,
            {
              width: `${
                ((currentQuestionIndex + 1) / quiz.questions.length) * 100
              }%`,
            },
          ]}
        />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Question */}
        <View style={styles.questionContainer}>
          <Text style={styles.questionNumber}>Question {currentQuestionIndex + 1}</Text>
          <Text style={styles.question}>{currentQuestion.question}</Text>
        </View>

        {/* Options */}
        <View style={styles.optionsContainer}>
          {['A', 'B', 'C', 'D'].map((option) => (
            <TouchableOpacity
              key={option}
              style={[
                styles.option,
                currentAnswer === option && styles.selectedOption,
              ]}
              onPress={() => handleAnswer(option)}
            >
              <View style={styles.optionContent}>
                <View
                  style={[
                    styles.optionCircle,
                    currentAnswer === option && styles.selectedCircle,
                  ]}
                >
                  <Text
                    style={[
                      styles.optionLetter,
                      currentAnswer === option && styles.selectedOptionLetter,
                    ]}
                  >
                    {option}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.optionText,
                    currentAnswer === option && styles.selectedOptionText,
                  ]}
                >
                  {currentQuestion[`option${option}`]}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Navigation Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.navButton, currentQuestionIndex === 0 && styles.navButtonDisabled]}
          onPress={handlePrevious}
          disabled={currentQuestionIndex === 0}
        >
          <Text style={styles.navButtonText}>← Previous</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.nextButton, !currentAnswer && styles.nextButtonDisabled]}
          onPress={handleNext}
          disabled={!currentAnswer}
        >
          <Text style={styles.nextButtonText}>
            {currentQuestionIndex === quiz.questions.length - 1 ? 'Submit' : 'Next →'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submittingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  timerContainer: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  timerWarning: {
    backgroundColor: '#FF3B30',
  },
  timer: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  timerWarningText: {
    color: 'white',
  },
  progress: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  progressBarContainer: {
    height: 4,
    backgroundColor: '#f0f0f0',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#007AFF',
  },
  content: {
    flexGrow: 1,
    padding: 20,
  },
  questionContainer: {
    marginBottom: 30,
  },
  questionNumber: {
    fontSize: 14,
    color: '#999',
    marginBottom: 8,
  },
  question: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    lineHeight: 28,
  },
  optionsContainer: {
    gap: 12,
  },
  option: {
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#fff',
  },
  selectedOption: {
    borderColor: '#007AFF',
    backgroundColor: '#F0F8FF',
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  selectedCircle: {
    backgroundColor: '#007AFF',
  },
  optionLetter: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
  },
  selectedOptionLetter: {
    color: 'white',
  },
  optionText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  selectedOptionText: {
    fontWeight: '600',
    color: '#007AFF',
  },
  buttonContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  navButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
  },
  navButtonDisabled: {
    opacity: 0.5,
  },
  navButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  nextButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#007AFF',
    alignItems: 'center',
  },
  nextButtonDisabled: {
    backgroundColor: '#ccc',
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
});
