import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

export default function QuizResultScreen({ route, navigation }) {
  const { result, autoSubmit } = route.params;

  const getScoreColor = (score) => {
    if (score >= 80) return '#34C759';
    if (score >= 60) return '#FF9500';
    return '#FF3B30';
  };

  const getPerformanceMessage = (score) => {
    if (score >= 90) return 'Excellent! 🎉';
    if (score >= 80) return 'Great Job! 👏';
    if (score >= 70) return 'Good Work! 👍';
    if (score >= 60) return 'Not Bad! 💪';
    return 'Keep Practicing! 📚';
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const accuracy = Math.round((result.correctAnswers / result.totalQuestions) * 100);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {autoSubmit && (
          <View style={styles.autoSubmitBanner}>
            <Text style={styles.autoSubmitText}>⏰ Time's up! Quiz auto-submitted</Text>
          </View>
        )}

        {/* Score Circle */}
        <View style={styles.scoreContainer}>
          <View
            style={[
              styles.scoreCircle,
              { borderColor: getScoreColor(result.score) },
            ]}
          >
            <Text style={[styles.scoreText, { color: getScoreColor(result.score) }]}>
              {result.score}%
            </Text>
          </View>
          <Text style={styles.performanceText}>
            {getPerformanceMessage(result.score)}
          </Text>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{result.correctAnswers}</Text>
            <Text style={styles.statLabel}>Correct</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#FF3B30' }]}>
              {result.wrongAnswers}
            </Text>
            <Text style={styles.statLabel}>Wrong</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statValue}>{result.totalQuestions}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
        </View>

        {/* Details */}
        <View style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Accuracy</Text>
            <Text style={styles.detailValue}>{accuracy}%</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Time Taken</Text>
            <Text style={styles.detailValue}>{formatTime(result.timeTaken)}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Completed At</Text>
            <Text style={styles.detailValue}>
              {new Date(result.completedAt).toLocaleString()}
            </Text>
          </View>
        </View>

        {/* Performance Analysis */}
        <View style={styles.analysisCard}>
          <Text style={styles.analysisTitle}>Performance Analysis</Text>

          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${accuracy}%`,
                  backgroundColor: getScoreColor(result.score),
                },
              ]}
            />
          </View>

          <Text style={styles.analysisText}>
            You got {result.correctAnswers} out of {result.totalQuestions} questions
            correct. {accuracy >= 70 ? 'Keep up the good work!' : 'Practice more to improve!'}
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => navigation.navigate('Analytics')}
          >
            <Text style={styles.primaryButtonText}>View Analytics</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => navigation.navigate('QuizList')}
          >
            <Text style={styles.secondaryButtonText}>Back to Quizzes</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  content: {
    padding: 20,
  },
  autoSubmitBanner: {
    backgroundColor: '#FF9500',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  autoSubmitText: {
    color: 'white',
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
  },
  scoreContainer: {
    alignItems: 'center',
    marginVertical: 30,
  },
  scoreCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  scoreText: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  performanceText: {
    fontSize: 24,
    fontWeight: '600',
    marginTop: 20,
    color: '#333',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#34C759',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailsCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailLabel: {
    fontSize: 16,
    color: '#666',
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  analysisCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  analysisTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    marginBottom: 15,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  analysisText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  buttonContainer: {
    gap: 12,
    marginTop: 10,
  },
  primaryButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#f0f0f0',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
});
