import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LineChart } from 'react-native-chart-kit';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { ENDPOINTS } from '../config/api';

const screenWidth = Dimensions.get('window').width;

export default function AnalyticsScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchAnalytics();
    }, [])
  );

  const fetchAnalytics = async () => {
    try {
      const response = await api.get(ENDPOINTS.ANALYTICS);
      setAnalytics(response.data);
    } catch (error) {
      console.error('Fetch analytics error:', error);
      Alert.alert('Error', 'Failed to load analytics');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchAnalytics();
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (!analytics || analytics.overview.totalAttempts === 0) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.emptyContainer}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Analytics</Text>
          <TouchableOpacity onPress={handleLogout}>
            <Text style={styles.logoutButton}>Logout</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No Quiz Attempts Yet</Text>
          <Text style={styles.emptySubtext}>
            Take a quiz to start tracking your performance
          </Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => navigation.navigate('QuizTab')}
          >
            <Text style={styles.emptyButtonText}>Browse Quizzes</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  const { overview, recentAttempts, quizStats } = analytics;

  // Prepare chart data
  const chartData = {
    labels: recentAttempts.slice(-6).map((_, index) => `#${index + 1}`),
    datasets: [
      {
        data: recentAttempts.slice(-6).map((attempt) => attempt.score),
      },
    ],
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Analytics</Text>
          <Text style={styles.headerSubtitle}>Welcome, {user?.name}!</Text>
        </View>
        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.logoutButton}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Overview Stats */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: '#007AFF' }]}>
          <Text style={styles.statValue}>{overview.totalAttempts}</Text>
          <Text style={styles.statLabel}>Total Tests</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: '#34C759' }]}>
          <Text style={styles.statValue}>{overview.averageScore}%</Text>
          <Text style={styles.statLabel}>Avg Score</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: '#FF9500' }]}>
          <Text style={styles.statValue}>{overview.accuracy}%</Text>
          <Text style={styles.statLabel}>Accuracy</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: '#5856D6' }]}>
          <Text style={styles.statValue}>{overview.totalCorrect}</Text>
          <Text style={styles.statLabel}>Correct</Text>
        </View>
      </View>

      {/* Performance Graph */}
      {recentAttempts.length > 0 && (
        <View style={styles.chartCard}>
          <Text style={styles.sectionTitle}>Performance Trend</Text>
          <Text style={styles.sectionSubtitle}>Last {Math.min(6, recentAttempts.length)} attempts</Text>
          <LineChart
            data={chartData}
            width={screenWidth - 60}
            height={220}
            yAxisSuffix="%"
            chartConfig={{
              backgroundColor: '#fff',
              backgroundGradientFrom: '#fff',
              backgroundGradientTo: '#fff',
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              style: {
                borderRadius: 16,
              },
              propsForDots: {
                r: '6',
                strokeWidth: '2',
                stroke: '#007AFF',
              },
            }}
            bezier
            style={styles.chart}
          />
        </View>
      )}

      {/* Quiz-wise Performance */}
      {quizStats.length > 0 && (
        <View style={styles.quizStatsCard}>
          <Text style={styles.sectionTitle}>Quiz Performance</Text>
          {quizStats.map((stat, index) => (
            <View key={index} style={styles.quizStatItem}>
              <View style={styles.quizStatHeader}>
                <Text style={styles.quizStatTitle} numberOfLines={1}>
                  {stat.quizTitle}
                </Text>
                <Text style={styles.quizStatScore}>{stat.averageScore}%</Text>
              </View>
              <View style={styles.quizStatDetails}>
                <Text style={styles.quizStatDetail}>
                  Attempts: {stat.attempts}
                </Text>
                <Text style={styles.quizStatDetail}>
                  Best: {stat.bestScore}%
                </Text>
              </View>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${stat.averageScore}%`,
                      backgroundColor:
                        stat.averageScore >= 70 ? '#34C759' : '#FF9500',
                    },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Recent Attempts */}
      {recentAttempts.length > 0 && (
        <View style={styles.recentCard}>
          <Text style={styles.sectionTitle}>Recent Attempts</Text>
          {recentAttempts.slice(0, 5).map((attempt, index) => (
            <View key={index} style={styles.attemptItem}>
              <View style={styles.attemptLeft}>
                <Text style={styles.attemptTitle} numberOfLines={1}>
                  {attempt.quizTitle}
                </Text>
                <Text style={styles.attemptDate}>
                  {new Date(attempt.completedAt).toLocaleDateString()}
                </Text>
              </View>
              <View
                style={[
                  styles.attemptScore,
                  {
                    backgroundColor:
                      attempt.score >= 70
                        ? '#34C75920'
                        : attempt.score >= 50
                        ? '#FF950020'
                        : '#FF3B3020',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.attemptScoreText,
                    {
                      color:
                        attempt.score >= 70
                          ? '#34C759'
                          : attempt.score >= 50
                          ? '#FF9500'
                          : '#FF3B30',
                    },
                  ]}
                >
                  {attempt.score}%
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  logoutButton: {
    color: '#FF3B30',
    fontSize: 16,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 15,
    gap: 10,
  },
  statCard: {
    width: (screenWidth - 50) / 2,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 14,
    color: 'white',
    opacity: 0.9,
  },
  chartCard: {
    backgroundColor: 'white',
    margin: 15,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  quizStatsCard: {
    backgroundColor: 'white',
    margin: 15,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  quizStatItem: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  quizStatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  quizStatTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  quizStatScore: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  quizStatDetails: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 8,
  },
  quizStatDetail: {
    fontSize: 13,
    color: '#666',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  recentCard: {
    backgroundColor: 'white',
    margin: 15,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 30,
  },
  attemptItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  attemptLeft: {
    flex: 1,
  },
  attemptTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  attemptDate: {
    fontSize: 13,
    color: '#999',
  },
  attemptScore: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  attemptScoreText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyContainer: {
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  emptyButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
