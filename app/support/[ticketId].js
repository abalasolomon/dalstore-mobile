import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { getSupportTicketDetails, replySupportTicket } from '../../redux/actions/supportActions';
import Icon from 'react-native-vector-icons/MaterialIcons';

function SupportChat({ navigation, route }) {
  const { ticketId } = route.params;
  const dispatch = useDispatch();
  const [message, setMessage] = useState('');
  const flatListRef = useRef(null);

  const { loading, error, ticket } = useSelector((state) => state.supportDetails);
  const { loading: replyLoading } = useSelector((state) => state.supportReply);

  useEffect(() => {
    dispatch(getSupportTicketDetails(ticketId));
  }, [dispatch, ticketId]);

  const submitHandler = () => {
    if (!message.trim()) return;

    dispatch(replySupportTicket(ticketId, message));
    setMessage('');
  };

  useEffect(() => {
    if (!replyLoading && message === '') {
      // Refresh messages after reply
      dispatch(getSupportTicketDetails(ticketId));
    }
  }, [replyLoading, message, dispatch, ticketId]);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'open': return '#007AFF';
      case 'pending': return '#FF9500';
      case 'resolved': return '#34C759';
      case 'closed': return '#8E8E93';
      default: return '#C7C7CC';
    }
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
    return formatDateTime(dateString);
  };

  const renderMessage = ({ item }) => (
    <View style={[
      styles.messageContainer,
      item.is_admin ? styles.adminMessage : styles.userMessage
    ]}>
      <View style={[
        styles.messageBubble,
        item.is_admin ? styles.adminBubble : styles.userBubble
      ]}>
        <View style={styles.messageHeader}>
          <Icon
            name={item.is_admin ? 'support-agent' : 'person'}
            size={16}
            color={item.is_admin ? '#8E8E93' : 'rgba(255,255,255,0.7)'}
          />
          <Text style={[
            styles.senderName,
            item.is_admin ? styles.adminSender : styles.userSender
          ]}>
            {item.is_admin ? 'Support Agent' : 'You'}
          </Text>
          <Text style={[
            styles.timeText,
            item.is_admin ? styles.adminTime : styles.userTime
          ]}>
            {formatRelativeTime(item.created_at)}
          </Text>
        </View>
        
        <Text style={[
          styles.messageText,
          item.is_admin ? styles.adminText : styles.userText
        ]}>
          {item.message}
        </Text>
        
        <Text style={[
          styles.fullTimeText,
          item.is_admin ? styles.adminTime : styles.userTime
        ]}>
          {formatDateTime(item.created_at)}
        </Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading ticket details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Icon name="error-outline" size={48} color="#FF3B30" />
          <Text style={styles.errorTitle}>Unable to load ticket</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => dispatch(getSupportTicketDetails(ticketId))}
          >
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!ticket) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Icon name="confirmation-number" size={48} color="#8E8E93" />
          <Text style={styles.errorTitle}>Ticket not found</Text>
          <Text style={styles.errorText}>The requested support ticket could not be found.</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.retryButtonText}>Back to Tickets</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        
        <View style={styles.headerContent}>
          <Text style={styles.ticketId}>Ticket #{ticketId}</Text>
          <Text style={styles.ticketSubject} numberOfLines={1}>
            {ticket.subject}
          </Text>
        </View>
        
        <View style={styles.statusContainer}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(ticket.status) }]}>
            <Text style={styles.statusText}>{ticket.status}</Text>
          </View>
          {ticket.priority && (
            <View style={styles.priorityBadge}>
              <Text style={styles.priorityText}>{ticket.priority}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Ticket Info */}
      {ticket.description && (
        <View style={styles.ticketInfo}>
          <Text style={styles.descriptionText}>{ticket.description}</Text>
          <Text style={styles.createdText}>
            Created {formatDateTime(ticket.createdAt)}
          </Text>
        </View>
      )}

      {/* Messages */}
      <View style={styles.messagesContainer}>
        {ticket.messages?.length === 0 ? (
          <View style={styles.emptyMessages}>
            <Icon name="chat" size={64} color="#C7C7CC" />
            <Text style={styles.emptyMessagesTitle}>No messages yet</Text>
            <Text style={styles.emptyMessagesText}>
              Start the conversation with our support team
            </Text>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={ticket.messages}
            renderItem={renderMessage}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.messagesList}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => 
              flatListRef.current?.scrollToEnd({ animated: true })
            }
          />
        )}
      </View>

      {/* Input Area */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.inputContainer}
      >
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.textInput}
            placeholder="Type your message..."
            value={message}
            onChangeText={setMessage}
            multiline
            maxLength={1000}
            editable={!replyLoading}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              (!message.trim() || replyLoading) && styles.sendButtonDisabled
            ]}
            onPress={submitHandler}
            disabled={!message.trim() || replyLoading}
          >
            {replyLoading ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Icon name="send" size={20} color="white" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#8E8E93',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1C1C1E',
    marginTop: 16,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  backButton: {
    padding: 4,
    marginRight: 12,
  },
  headerContent: {
    flex: 1,
  },
  ticketId: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 2,
  },
  ticketSubject: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 4,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  priorityBadge: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  priorityText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  ticketInfo: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 16,
    color: '#1C1C1E',
    lineHeight: 22,
    marginBottom: 8,
  },
  createdText: {
    fontSize: 14,
    color: '#8E8E93',
  },
  messagesContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
  emptyMessages: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyMessagesTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyMessagesText: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 22,
  },
  messagesList: {
    padding: 16,
  },
  messageContainer: {
    marginBottom: 16,
  },
  adminMessage: {
    alignItems: 'flex-start',
  },
  userMessage: {
    alignItems: 'flex-end',
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 16,
  },
  adminBubble: {
    backgroundColor: '#F2F2F7',
    borderBottomLeftRadius: 4,
  },
  userBubble: {
    backgroundColor: '#007AFF',
    borderBottomRightRadius: 4,
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  senderName: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
    marginRight: 8,
  },
  adminSender: {
    color: '#8E8E93',
  },
  userSender: {
    color: 'rgba(255,255,255,0.7)',
  },
  timeText: {
    fontSize: 11,
  },
  adminTime: {
    color: '#8E8E93',
  },
  userTime: {
    color: 'rgba(255,255,255,0.7)',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  adminText: {
    color: '#1C1C1E',
  },
  userText: {
    color: 'white',
  },
  fullTimeText: {
    fontSize: 10,
    marginTop: 4,
    textAlign: 'right',
  },
  inputContainer: {
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
    padding: 16,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxHeight: 100,
    fontSize: 16,
    marginRight: 12,
  },
  sendButton: {
    backgroundColor: '#007AFF',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#C7C7CC',
  },
});

export default SupportChat;