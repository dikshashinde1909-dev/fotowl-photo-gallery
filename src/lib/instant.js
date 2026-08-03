import { init, id } from '@instantdb/react';

// Create a free app at https://www.instantdb.com/dash and paste the App ID
// into .env as VITE_INSTANT_APP_ID (see .env.example).
const APP_ID = import.meta.env.VITE_INSTANT_APP_ID || 'REPLACE_WITH_YOUR_INSTANTDB_APP_ID';

// Schema (declared here for reference — InstantDB is schemaless on the client,
// actual schema/permissions are managed in the InstantDB dashboard):
//
// reactions: { id, imageId, imageUrl, emoji, userId, userName, userColor, createdAt }
// comments:  { id, imageId, imageUrl, text,  userId, userName, userColor, createdAt }

export const db = init({ appId: APP_ID });
export const newId = id;

/** Add an emoji reaction to an image. Fire-and-forget, optimistic by nature (InstantDB local-first). */
export function addReaction({ imageId, imageUrl, emoji, user }) {
  return db.transact(
    db.tx.reactions[newId()].update({
      imageId,
      imageUrl,
      emoji,
      userId: user.id,
      userName: user.name,
      userColor: user.color,
      createdAt: Date.now(),
    })
  );
}

/** Remove a reaction the current user created. */
export function removeReaction(reactionId) {
  return db.transact(db.tx.reactions[reactionId].delete());
}

/** Add a comment to an image. */
export function addComment({ imageId, imageUrl, text, user }) {
  return db.transact(
    db.tx.comments[newId()].update({
      imageId,
      imageUrl,
      text,
      userId: user.id,
      userName: user.name,
      userColor: user.color,
      createdAt: Date.now(),
    })
  );
}

/** Remove a comment the current user created. */
export function removeComment(commentId) {
  return db.transact(db.tx.comments[commentId].delete());
}
