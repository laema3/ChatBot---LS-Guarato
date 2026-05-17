import { db } from '../lib/firebase';
import { collection, addDoc, query, where, onSnapshot, serverTimestamp, doc, updateDoc } from 'firebase/firestore';

export const createConversation = async (clientName: string, sector: string) => {
  const convRef = await addDoc(collection(db, 'conversations'), {
    clientName,
    sector,
    status: 'QUEUE',
    assignedTo: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return convRef.id;
};

export const sendMessage = async (conversationId: string, senderId: string, text: string) => {
  await addDoc(collection(db, `conversations/${conversationId}/messages`), {
    conversationId,
    senderId,
    text,
    createdAt: serverTimestamp(),
  });
  await updateDoc(doc(db, 'conversations', conversationId), {
    updatedAt: serverTimestamp(),
  });
};

export const subscribeToMessages = (conversationId: string, callback: (messages: any[]) => void) => {
  const q = query(collection(db, `conversations/${conversationId}/messages`));
  return onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(messages.sort((a, b) => a.createdAt?.toMillis() - b.createdAt?.toMillis()));
  });
};
