import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// ✅ Upload Book (Admin Only)
export const uploadBook = mutation({
  args: {
    title: v.string(),
    author: v.string(),
    category: v.string(),
    fileId: v.id("_storage"),
    coverId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) throw new Error("Not authenticated");
    if (identity.email !== "nccareofficial@gmail.com")
      throw new Error("Unauthorized: Admin access only");

    const bookId = await ctx.db.insert("books", {
      ...args,
      uploadedBy: identity.subject,
      createdAt: Date.now(),
    });

    console.log("Book inserted:", bookId);
    return bookId;
  },
});

// ✅ Get All Books (Public)
export const getBooks = query({
  handler: async (ctx) => {
    const books = await ctx.db.query("books").order("desc").collect();

    return Promise.all(
      books.map(async (book) => ({
        ...book,
        fileUrl:  book.fileId  ? await ctx.storage.getUrl(book.fileId)  : null,
        coverUrl: book.coverId ? await ctx.storage.getUrl(book.coverId) : null,
      }))
    );
  },
});

// ✅ Get All Books (Admin)
export const getAllBooksAdmin = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity || identity.email !== "nccareofficial@gmail.com")
      throw new Error("Unauthorized");

    const books = await ctx.db.query("books").order("desc").collect();

    return Promise.all(
      books.map(async (book) => ({
        ...book,
        fileUrl:  book.fileId  ? await ctx.storage.getUrl(book.fileId)  : null,
        coverUrl: book.coverId ? await ctx.storage.getUrl(book.coverId) : null,
      }))
    );
  },
});

// ✅ Delete Book (Admin Only)
export const deleteBook = mutation({
  args: { bookId: v.id("books") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity || identity.email !== "nccareofficial@gmail.com")
      throw new Error("Unauthorized");

    const book = await ctx.db.get(args.bookId);
    if (!book) throw new Error("Book not found");

    if (book.fileId)  await ctx.storage.delete(book.fileId);
    if (book.coverId) await ctx.storage.delete(book.coverId);

    await ctx.db.delete(args.bookId);
    return { success: true };
  },
});

// ✅ Generate Upload URL (reused for both PDF and cover image)
export const generateBookUploadUrl = mutation({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    return await ctx.storage.generateUploadUrl();
  },
});

// ✅ Get Download URL for a book
export const getBookFileUrl = mutation({
  args: { fileId: v.id("_storage") },
  handler: async (ctx, args) => {
    return await ctx.storage.getUrl(args.fileId);
  },
});