import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { userSelector } from "../../store/selectors/userSelector";
import fetchApi from "../../helpers/fetchApi";
import { useIntl } from "react-intl";
import { setToastAction } from "../../store/actions/appActions";

// Fonction utilitaire pour générer un ID unique pour les messages
const generateMessageId = (message) => {
  if (message.id) return message.id;
  return `gen_${message.sender_id}_${message.receiver_id}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export default function Messagerie() {
  const user = useSelector(userSelector);
  const intl = useIntl();
  const dispatch = useDispatch();

  // États initiaux - suppression du localStorage
  const [contacts, setContacts] = useState([]);
  const [conversations, setConversations] = useState({});
  const [activeChat, setActiveChat] = useState(null);
  const [messageInput, setMessageInput] = useState("");
  const [loading, setLoading] = useState({
    contacts: true,
    messages: false,
    sending: false,
  });

  // Références optimisées
  const chatEndRef = useRef();
  const chatBoxRef = useRef();
  const pollingIntervalRef = useRef();
  const isNearBottomRef = useRef(true);
  const lastFetchTimeRef = useRef({});
  const fetchingConversationsRef = useRef(new Set());

  // Configuration pour la récupération des contacts (optimisée)
  const lazyState = useMemo(() => ({
    first: 0,
    rows: 100, // Augmenté pour réduire les requêtes
    page: 1,
    sortField: null,
    sortOrder: null,
    search: "",
    user: user?.PROFIL_ID,
    filters: {
      name: { value: "", matchMode: "contains" },
      "country.name": { value: "", matchMode: "contains" },
      company: { value: "", matchMode: "contains" },
      "representative.name": { value: "", matchMode: "contains" },
    },
  }), [user?.PROFIL_ID]);

  // Fonctions utilitaires optimisées
  const getDisplayName = useCallback((contact) => {
    if (!contact) return "Utilisateur";
    if (contact.proprietaire) {
      const nom = contact.proprietaire.NOM_PROPRIETAIRE || "";
      const prenom = contact.proprietaire.PRENOM_PROPRIETAIRE || "";
      return `${nom} ${prenom}`.trim() || contact.USER_NAME || "Utilisateur";
    }
    return contact.USER_NAME || "Utilisateur";
  }, []);

  const getInitials = useCallback((name) => {
    if (!name) return "?";
    const names = name.trim().split(" ");
    if (names.length >= 2) {
      return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
    }
    return name.charAt(0).toUpperCase();
  }, []);

  // Clé de conversation (tri numérique)
  const getConversationKey = useCallback((userId1, userId2) => {
    const num1 = Number(userId1);
    const num2 = Number(userId2);
    return [Math.min(num1, num2), Math.max(num1, num2)].join('_');
  }, []);

  // Récupération des contacts optimisée
  const fetchContacts = useCallback(async () => {
    if (!user?.USER_ID) return;

    try {
      setLoading(prev => ({ ...prev, contacts: true }));
      
      let url = `/admin/utilisateur/?`;
      Object.entries(lazyState).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== "") {
          const paramValue = typeof value === "object" ? JSON.stringify(value) : value;
          url += `${key}=${encodeURIComponent(paramValue)}&`;
        }
      });

      const res = await fetchApi(url);
      
      if (res?.result?.data) {
        const filteredContacts = res.result.data.filter(
          contact => String(contact.USER_ID) !== String(user.USER_ID)
        );
        setContacts(filteredContacts);
        
        // Active le premier contact s'il n'y a pas de chat actif
        if (filteredContacts.length > 0 && !activeChat) {
          setActiveChat(String(filteredContacts[0].USER_ID));
        }
      }
    } catch (error) {
      console.error("Erreur de chargement des contacts:", error);
      dispatch(
        setToastAction({
          severity: "error",
          summary: intl.formatMessage({ id: "toast.erreursyteme" }),
          detail: intl.formatMessage({ id: "toast.erreursytemeRessayer" }),
          life: 3000,
        })
      );
    } finally {
      setLoading(prev => ({ ...prev, contacts: false }));
    }
  }, [user?.USER_ID, lazyState, activeChat, dispatch, intl]);

  // Récupération des messages depuis la base de données uniquement
  const fetchMessages = useCallback(
    async (contactId, isPolling = false) => {
      if (!contactId || !user?.USER_ID) return;

      const conversationKey = getConversationKey(user.USER_ID, contactId);
      
      // Empêche les requêtes parallèles pour la même conversation
      if (fetchingConversationsRef.current.has(conversationKey)) return;
      
      // Limite le polling pour éviter la surcharge
      const now = Date.now();
      const lastFetch = lastFetchTimeRef.current[conversationKey] || 0;
      if (isPolling && (now - lastFetch) < 2000) return; // Minimum 2 secondes entre les requêtes

      fetchingConversationsRef.current.add(conversationKey);
      lastFetchTimeRef.current[conversationKey] = now;

      try {
        if (!isPolling) {
          setLoading(prev => ({ ...prev, messages: true }));
        }

        const formData = new FormData();
        formData.append("sender_id", user.USER_ID);
        formData.append("receiver_id", contactId);
        formData.append("limit", "50"); // Limite les messages récents

        const res = await fetchApi("/admin/messagerie/get", {
          method: "POST",
          body: formData,
        });

        // Gestion multi-format des réponses API
        let fetchedMessages = [];
        if (Array.isArray(res)) {
          fetchedMessages = res;
        } else if (res?.messages) {
          fetchedMessages = res.messages;
        } else if (res?.data?.messages) {
          fetchedMessages = res.data.messages;
        }

        // Ajouter des IDs aux messages s'ils n'en ont pas
        fetchedMessages = fetchedMessages.map(msg => ({
          ...msg,
          id: generateMessageId(msg)
        }));

        // Remplace complètement les messages existants (pas de fusion)
        setConversations(prevConversations => ({
          ...prevConversations,
          [conversationKey]: fetchedMessages.sort((a, b) => 
            new Date(a.created_at) - new Date(b.created_at)
          ),
        }));

      } catch (error) {
        if (!isPolling) {
          console.error("Erreur de chargement des messages:", error);
          dispatch(
            setToastAction({
              severity: "error",
              summary: "Erreur de chargement",
              detail: "Impossible de charger l'historique des messages",
              life: 3000,
            })
          );
        }
      } finally {
        fetchingConversationsRef.current.delete(conversationKey);
        if (!isPolling) {
          setLoading(prev => ({ ...prev, messages: false }));
        }
      }
    },
    [user?.USER_ID, dispatch, getConversationKey]
  );

  // Envoi de message optimisé sans localStorage
  const sendMessage = useCallback(async () => {
    if (!messageInput.trim() || !activeChat || !user?.USER_ID || loading.sending) return;

    const messageContent = messageInput.trim();
    setMessageInput("");
    setLoading(prev => ({ ...prev, sending: true }));

    const conversationKey = getConversationKey(user.USER_ID, activeChat);
    const tempMessageId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Message optimiste temporaire
    const newMessage = {
      id: tempMessageId,
      sender_id: Number(user.USER_ID),
      receiver_id: Number(activeChat),
      content: messageContent,
      created_at: new Date().toISOString(),
      is_read: 0,
      status: "sending",
    };

    // Ajout immédiat à l'état local pour l'affichage optimiste
    setConversations(prev => ({
      ...prev,
      [conversationKey]: [...(prev[conversationKey] || []), newMessage],
    }));

    try {
      const formData = new FormData();
      formData.append("sender_id", user.USER_ID);
      formData.append("receiver_id", activeChat);
      formData.append("content", messageContent);
      formData.append("is_read", "0");

      const response = await fetchApi("/admin/messagerie/send", {
        method: "POST",
        body: formData,
      });

      // Une fois envoyé, recharge immédiatement les messages depuis la DB
      if (response?.message || response?.success) {
        // Supprime le message temporaire et recharge depuis la DB
        setConversations(prev => ({
          ...prev,
          [conversationKey]: prev[conversationKey].filter(msg => msg.id !== tempMessageId),
        }));
        
        // Recharge les messages depuis la base
        await fetchMessages(activeChat, false);
      }
      
    } catch (error) {
      console.error("Erreur d'envoi du message:", error);
      dispatch(
        setToastAction({
          severity: "error",
          summary: "Échec d'envoi",
          detail: "Le message n'a pas pu être envoyé. Réessayez.",
          life: 3000,
        })
      );
      
      // Marquer le message comme échoué
      setConversations(prev => ({
        ...prev,
        [conversationKey]: prev[conversationKey].map(msg => 
          msg.id === tempMessageId ? { ...msg, status: "failed" } : msg
        ),
      }));
      
      setMessageInput(messageContent);
    } finally {
      setLoading(prev => ({ ...prev, sending: false }));
    }
  }, [messageInput, activeChat, user?.USER_ID, loading.sending, dispatch, getConversationKey, fetchMessages]);

  // Polling optimisé - réduit la fréquence
  const startPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }

    pollingIntervalRef.current = setInterval(() => {
      if (activeChat) {
        fetchMessages(activeChat, true);
      }
    }, 5000); // Réduit à 5 secondes pour éviter la surcharge
  }, [activeChat, fetchMessages]);

  const stopPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
  }, []);

  // Autres fonctions utilitaires
  const handleInputChange = useCallback((e) => {
    setMessageInput(e.target.value);
  }, []);

  const formatTime = useCallback((dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleTimeString([], { 
        hour: "2-digit", 
        minute: "2-digit" 
      });
    } catch (error) {
      console.error("Erreur de formatage de date:", error);
      return "";
    }
  }, []);

  const calculateUnreadCount = useCallback((contactId) => {
    const conversationKey = getConversationKey(user.USER_ID, contactId);
    if (!conversations[conversationKey]) return 0;
    
    return conversations[conversationKey].filter(msg =>
      Number(msg.receiver_id) === Number(user.USER_ID) &&
      (msg.is_read === 0 || msg.is_read === false) &&
      !msg.id.toString().startsWith('temp_')
    ).length;
  }, [conversations, user?.USER_ID, getConversationKey]);

  const markMessagesAsRead = useCallback(async (contactId) => {
    try {
      const formData = new FormData();
      formData.append("reader_id", user.USER_ID);
      formData.append("sender_id", contactId);

      await fetchApi("/admin/messagerie/mark_read", {
        method: "POST",
        body: formData,
      });

      // Recharge les messages pour refléter le statut de lecture
      await fetchMessages(contactId, false);
    } catch (error) {
      console.error("Échec de la mise à jour des messages:", error);
    }
  }, [user?.USER_ID, fetchMessages]);

  // Scroll optimisé
  const scrollToBottom = useCallback((behavior = "smooth") => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior });
    }
  }, []);

  const checkIfNearBottom = useCallback(() => {
    if (!chatBoxRef.current) return true;
    
    const { scrollTop, scrollHeight, clientHeight } = chatBoxRef.current;
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
    return distanceFromBottom <= 100;
  }, []);

  // Données actuelles memoizées
  const currentContact = useMemo(() => {
    return contacts.find(c => String(c.USER_ID) === activeChat);
  }, [contacts, activeChat]);

  const currentMessages = useMemo(() => {
    if (!activeChat || !user?.USER_ID) return [];
    const conversationKey = getConversationKey(user.USER_ID, activeChat);
    return conversations[conversationKey] || [];
  }, [conversations, activeChat, user?.USER_ID, getConversationKey]);

  // Effets principaux
  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  useEffect(() => {
    if (activeChat) {
      fetchMessages(activeChat, false);
      markMessagesAsRead(activeChat);
    }
  }, [activeChat]);

  useEffect(() => {
    startPolling();
    return stopPolling;
  }, [startPolling, stopPolling]);

  // Gestion du scroll optimisée
  useEffect(() => {
    if (isNearBottomRef.current && currentMessages.length > 0) {
      setTimeout(() => scrollToBottom("auto"), 100);
    }
  }, [currentMessages.length, scrollToBottom]);

  useEffect(() => {
    const handleScroll = () => {
      isNearBottomRef.current = checkIfNearBottom();
    };

    const chatBox = chatBoxRef.current;
    if (chatBox) {
      chatBox.addEventListener("scroll", handleScroll, { passive: true });
      return () => chatBox.removeEventListener("scroll", handleScroll);
    }
  }, [checkIfNearBottom]);

  useEffect(() => {
    return () => stopPolling();
  }, [stopPolling]);

  // Styles optimisés
  const styles = {
    container: {
      display: "flex",
      height: "calc(100vh - 60px)",
      backgroundColor: "#f8f9fa",
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    },
    sidebar: {
      width: "320px",
      backgroundColor: "#fff",
      borderRight: "1px solid #e0e0e0",
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
    },
    sidebarHeader: {
      padding: "16px 20px",
      fontSize: "1.2rem",
      fontWeight: "600",
      color: "#202124",
      borderBottom: "1px solid #e0e0e0",
      backgroundColor: "#f8f9fa",
    },
    loadingContainer: {
      padding: "20px",
      textAlign: "center",
      color: "#5f6368",
    },
    noContacts: {
      padding: "20px",
      textAlign: "center",
      color: "#5f6368",
      fontStyle: "italic",
    },
    contactsContainer: {
      flex: 1,
      overflowY: "auto",
    },
    contactItem: {
      display: "flex",
      alignItems: "center",
      padding: "12px 16px",
      cursor: "pointer",
      borderBottom: "1px solid #f0f0f0",
      transition: "background-color 0.15s ease",
      position: "relative",
    },
    contactItemHover: {
      backgroundColor: "#f5f5f5",
    },
    activeContact: {
      backgroundColor: "#e8f0fe",
      borderLeft: "3px solid #1a73e8",
    },
    avatar: {
      width: "40px",
      height: "40px",
      borderRadius: "50%",
      backgroundColor: "#1a73e8",
      color: "white",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontWeight: "600",
      fontSize: "0.9rem",
      marginRight: "12px",
      flexShrink: 0,
    },
    contactInfo: {
      flex: 1,
      minWidth: 0,
    },
    contactName: {
      fontWeight: "500",
      fontSize: "0.95rem",
      color: "#202124",
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis",
    },
    contactRole: {
      fontSize: "0.8rem",
      color: "#5f6368",
      marginTop: "2px",
    },
    unreadBadge: {
      backgroundColor: "#1a73e8",
      color: "white",
      borderRadius: "50%",
      minWidth: "20px",
      height: "20px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "0.7rem",
      fontWeight: "600",
      flexShrink: 0,
      padding: "0 4px",
    },
    chatContainer: {
      flex: 1,
      display: "flex",
      flexDirection: "column",
      backgroundColor: "#fff",
    },
    chatHeader: {
      padding: "14px 20px",
      borderBottom: "1px solid #e0e0e0",
      display: "flex",
      alignItems: "center",
      backgroundColor: "#f8f9fa",
    },
    chatHeaderAvatar: {
      width: "40px",
      height: "40px",
      borderRadius: "50%",
      backgroundColor: "#34a853",
      color: "white",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontWeight: "600",
      fontSize: "0.9rem",
      marginRight: "12px",
    },
    chatBox: {
      flex: 1,
      padding: "20px",
      overflowY: "auto",
      display: "flex",
      flexDirection: "column",
      backgroundColor: "#f5f5f5",
      scrollBehavior: "smooth",
    },
    chatPlaceholder: {
      flex: 1,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "#5f6368",
      fontSize: "1.1rem",
      textAlign: "center",
      padding: "20px",
    },
    message: {
      maxWidth: "70%",
      padding: "10px 14px",
      borderRadius: "18px",
      marginBottom: "12px",
      position: "relative",
      fontSize: "0.95rem",
      lineHeight: "1.4",
      wordWrap: "break-word",
    },
    userMessage: {
      backgroundColor: "#d2e3fc",
      alignSelf: "flex-end",
      borderBottomRightRadius: "4px",
      color: "#202124",
    },
    contactMessage: {
      backgroundColor: "#ffffff",
      alignSelf: "flex-start",
      borderBottomLeftRadius: "4px",
      boxShadow: "0 1px 2px rgba(0,0,0,0.1)",
      color: "#202124",
    },
    messageTime: {
      fontSize: "0.7rem",
      color: "#5f6368",
      textAlign: "right",
      marginTop: "4px",
      display: "flex",
      alignItems: "center",
      justifyContent: "flex-end",
    },
    messageTimeContact: {
      fontSize: "0.7rem",
      color: "#5f6368",
      textAlign: "left",
      marginTop: "4px",
    },
    inputArea: {
      display: "flex",
      padding: "16px",
      borderTop: "1px solid #e0e0e0",
      backgroundColor: "#fff",
    },
    input: {
      flex: 1,
      padding: "12px 16px",
      borderRadius: "24px",
      border: "1px solid #dadce0",
      fontSize: "0.95rem",
      outline: "none",
      transition: "border-color 0.15s ease",
    },
    inputFocus: {
      borderColor: "#1a73e8",
      boxShadow: "0 0 0 2px rgba(26,115,232,0.2)",
    },
    sendButton: {
      backgroundColor: "#1a73e8",
      color: "white",
      border: "none",
      borderRadius: "24px",
      padding: "10px 20px",
      marginLeft: "10px",
      cursor: "pointer",
      fontWeight: "600",
      fontSize: "0.9rem",
      transition: "background-color 0.15s ease",
    },
    sendButtonHover: {
      backgroundColor: "#1765cc",
    },
    sendButtonDisabled: {
      backgroundColor: "#dadce0",
      cursor: "not-allowed",
    },
    readIndicator: {
      marginLeft: "5px",
      fontSize: "0.9em",
      display: "inline-flex",
    },
    sendingIndicator: {
      marginLeft: "5px",
      fontSize: "0.8em",
      opacity: 0.7,
      fontStyle: "italic",
    },
    failedMessage: {
      opacity: 0.7,
      border: "1px solid #ff6b6b",
    },
  };

  return (
    <div style={styles.container}>
      {/* Sidebar des contacts */}
      <div style={styles.sidebar}>
        <div style={styles.sidebarHeader}>
          {intl.formatMessage({ id: "messagerie.contacts" }) || "Contacts"}
        </div>

        {loading.contacts ? (
          <div style={styles.loadingContainer}>
            {intl.formatMessage({ id: "messagerie.chargementContacts" }) || "Chargement des contacts..."}
          </div>
        ) : contacts.length === 0 ? (
          <div style={styles.noContacts}>
            {intl.formatMessage({ id: "messagerie.aucunContact" }) || "Aucun contact disponible"}
          </div>
        ) : (
          <div style={styles.contactsContainer}>
            {contacts.map((contact) => {
              const userId = String(contact.USER_ID);
              const unreadCount = calculateUnreadCount(userId);
              const displayName = getDisplayName(contact);
              const initials = getInitials(displayName);
              const isActive = activeChat === userId;

              return (
                <div
                  key={userId}
                  style={{
                    ...styles.contactItem,
                    ...(isActive ? styles.activeContact : {}),
                  }}
                  onClick={() => {
                    if (activeChat !== userId) {
                      setActiveChat(userId);
                    }
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.target.style.backgroundColor = styles.contactItemHover.backgroundColor;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.target.style.backgroundColor = "transparent";
                    }
                  }}
                >
                  <div style={styles.avatar}>{initials}</div>
                  <div style={styles.contactInfo}>
                    <div style={styles.contactName}>{displayName}</div>
                    {contact.proprietaire?.TYPE_PROPRIETAIRE && (
                      <div style={styles.contactRole}>{contact.proprietaire.TYPE_PROPRIETAIRE}</div>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <div style={styles.unreadBadge}>{unreadCount > 99 ? "99+" : unreadCount}</div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Conteneur de chat principal */}
      <div style={styles.chatContainer}>
        {activeChat && currentContact ? (
          <>
            <div style={styles.chatHeader}>
              <div style={styles.chatHeaderAvatar}>{getInitials(getDisplayName(currentContact))}</div>
              <div>
                <div style={{ fontWeight: "600", fontSize: "1.1rem", color: "#202124" }}>
                  {getDisplayName(currentContact)}
                </div>
              </div>
            </div>

            <div 
              ref={chatBoxRef}
              style={styles.chatBox}
            >
              {loading.messages ? (
                <div style={styles.loadingContainer}>
                  {intl.formatMessage({ id: "messagerie.chargementMessages" }) || "Chargement des messages..."}
                </div>
              ) : currentMessages.length === 0 ? (
                <div style={styles.chatPlaceholder}>
                  {intl.formatMessage({ id: "messagerie.debuterConversation" }) || "Envoyez votre premier message !"}
                </div>
              ) : (
                currentMessages.map((message) => {
                  const isUserMessage = Number(message.sender_id) === Number(user.USER_ID);
                  const isRead = message?.is_read === 1 || message?.is_read === true;
                  const isFailed = message?.status === "failed";
                  const isTemporary = message?.id?.toString().startsWith('temp_');
                  
                  return (
                    <div
                      key={message.id}
                      style={{
                        ...styles.message,
                        ...(isUserMessage ? styles.userMessage : styles.contactMessage),
                        ...(isFailed ? styles.failedMessage : {}),
                        ...(isTemporary ? { opacity: 0.7 } : {}),
                      }}
                    >
                      {message.content}
                      <div
                        style={
                          isUserMessage ? styles.messageTime : styles.messageTimeContact
                        }
                      >
                        {formatTime(message.created_at)}
                        
                        {/* Indicateurs pour les messages de l'utilisateur */}
                        {isUserMessage && (
                          <span style={styles.readIndicator}>
                            {message.status === "sending" ? (
                              <span style={styles.sendingIndicator}>●●●</span>
                            ) : message.status === "failed" ? (
                              <span title="Échec d'envoi" style={{ color: "#ff6b6b" }}>✗</span>
                            ) : isRead ? (
                              <span title="Message lu" style={{ color: "#4285f4" }}>✓✓</span>
                            ) : (
                              <span title="Message envoyé" style={{ color: "#36b334ff" }}>✓</span>
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatEndRef} />
            </div>

            <div style={styles.inputArea}>
              <input
                type="text"
                style={styles.input}
                placeholder={intl.formatMessage({ id: "messagerie.ecrireMessage" }) || "Écrivez votre message..."}
                value={messageInput}
                onChange={handleInputChange}
                onKeyPress={(e) => {
                  if (e.key === "Enter" && !loading.sending && messageInput.trim()) {
                    sendMessage();
                  }
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = styles.inputFocus.borderColor;
                  e.target.style.boxShadow = styles.inputFocus.boxShadow;
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#dadce0";
                  e.target.style.boxShadow = "none";
                }}
                disabled={loading.sending}
              />
              <button
                style={{
                  ...styles.sendButton,
                  ...(messageInput.trim() === "" || loading.sending ? styles.sendButtonDisabled : {}),
                }}
                onClick={sendMessage}
                disabled={messageInput.trim() === "" || loading.sending}
                onMouseEnter={(e) => {
                  if (!e.target.disabled) {
                    e.target.style.backgroundColor = styles.sendButtonHover.backgroundColor;
                  }
                }}
                onMouseLeave={(e) => {
                  if (!e.target.disabled) {
                    e.target.style.backgroundColor = styles.sendButton.backgroundColor;
                  }
                }}
              >
                {loading.sending 
                  ? (intl.formatMessage({ id: "messagerie.envoi" }) || "Envoi...") 
                  : (intl.formatMessage({ id: "messagerie.envoyer" }) || "Envoyer")}
              </button>
            </div>
          </>
        ) : (
          <div style={styles.chatPlaceholder}>
            {intl.formatMessage({ id: "messagerie.selectionnerContact" }) || "Sélectionnez un contact pour commencer à discuter"}
          </div>
        )}
      </div>
    </div>
  );
}