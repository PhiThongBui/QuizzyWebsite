import StudySet from '../models/StudySet.js';
import Term from '../models/Term.js';
import FaqArticle from '../models/FaqArticle.js';
import { BaseResponse } from '../libs/utils/BaseRespone.js';
import { Account, Folder } from '../models/index.js';
import { messages } from '../constant/messages.js';
import { Parser as Json2csvParser } from 'json2csv';
import ExcelJS from 'exceljs';
import { Document, Packer, Paragraph, Table, TableCell, TableRow } from 'docx';
import PDFDocument from 'pdfkit';
import bcrypt from 'bcrypt';
import { decryptData } from '../libs/helpers/jwt.js';

// Tạo mới StudySet
export const createStudySet = async (req, res) => {
  try {
    const { title, description, isPublic, password, tags, flashcards } = req.body;
    const userId = req.account?.id; // Assuming user ID is available in req.user

    const passwordHash = password ? await bcrypt.hash(password, 10) : null;

    // Create the StudySet
    const studySet = await StudySet.create({
      ownerId: userId,
      title,
      description,
      accessType: isPublic ? 'public' : 'private',
      passwordHash,
      tags,
    });

    const createdFlashcards = await Term.insertMany(
      flashcards.map((fc) => ({
        setId: studySet._id,
        term: fc.term,
        definition: fc.definition,
      })),
      { ordered: true },
    );

    res.status(201).json(
      new BaseResponse({
        code: 201,
        message: 'StudySet created successfully',
        result: {
          studySet,
          flashcards: createdFlashcards,
        },
      }),
    );
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

// Lấy tất cả StudySet (có thể filter theo ownerId)
export const getAllStudySets = async (req, res) => {
  try {
    const { ownerId } = req.query;
    const filter = ownerId ? { ownerId } : {};
    const studySets = await StudySet.find(filter).sort({ createdAt: -1 });
    res.json(new BaseResponse({ code: 200, message: messages.success, result: studySets }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

// Lấy 1 StudySet theo id
export const getStudySetById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.account?.id;
    const studySet = await StudySet.findById(id).lean();

    if (!studySet) {
      return res.status(404).json(new BaseResponse({ code: 404, message: 'StudySet not found' }));
    }

    const owner = await Account.findById(studySet.ownerId).lean();

    const flashcards = await Term.find({ setId: id }).lean();

    const result = {
      id: studySet._id.toString(),
      _id: studySet._id.toString(),
      title: studySet.title,
      description: studySet.description,
      userName: owner?.username || '',
      createdBy: studySet.ownerId?.toString() || '',
      createdAt: studySet.createdAt?.toISOString(),
      updatedAt: studySet.updatedAt?.toISOString(),
      isPublic: studySet.accessType === 'public',
      accessType: studySet.accessType || 'public',
      tags: studySet.tags || [],
      flashcards: flashcards.map((card) => ({
        id: card._id.toString(),
        term: card.term,
        definition: card.definition,
        createdAt: card.createdAt?.toISOString?.() || '',
        updatedAt: card.updatedAt?.toISOString?.() || '',
      })),
      coverImage: studySet.coverImage || '',
      starredBy: studySet.starredBy || [],
      password: studySet.passwordHash ? '***' : null,
    };

    // Access control logic
    if (studySet.ownerId.toString() === userId || (studySet.accessType === 'public' && !studySet.passwordHash)) {
      return res.json(new BaseResponse({ code: 200, message: messages.success, result }));
    } else {
      return res.status(403).json(new BaseResponse({ code: 403, message: 'Access denied' }));
    }
  } catch (error) {
    return res.status(500).json(new BaseResponse({ code: 500, message: 'Internal server error', error: error.message }));
  }
};

// Cập nhật StudySet
export const updateStudySet = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, isPublic, password, tags, flashcards } = req.body;
    const userId = req.account?.id;

    const studySet = await StudySet.findOne({ _id: id, ownerId: userId });
    if (!studySet) {
      return res.status(404).json(new BaseResponse({ code: 404, message: 'StudySet not found' }));
    }

    const passwordHash = password ? await bcrypt.hash(password, 10) : null;

    // Update StudySet details
    studySet.title = title;
    studySet.description = description;
    studySet.accessType = isPublic ? 'public' : 'private';
    studySet.passwordHash = passwordHash;
    studySet.tags = tags;
    await studySet.save();

    // Update flashcards
    await Term.deleteMany({ setId: id });
    const updatedFlashcards = await Promise.all(
      flashcards.map(async (card) => {
        return await Term.create({
          setId: id,
          term: card.term,
          definition: card.definition,
        });
      }),
    );

    res.status(200).json(
      new BaseResponse({
        code: 200,
        message: 'StudySet updated successfully',
        result: {
          studySet,
          flashcards: updatedFlashcards,
        },
      }),
    );
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

// Xóa StudySet
export const deleteStudySet = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.account?.id;

    const studySet = await StudySet.findById(id);
    if (!studySet) {
      return res.status(404).json(new BaseResponse({ code: 404, message: messages.notFound }));
    }

    // Check ownership
    if (studySet.ownerId.toString() !== userId) {
      return res
        .status(403)
        .json(new BaseResponse({ code: 403, message: 'You do not have permission to delete this study set.' }));
    }

    // Delete the study set and its terms
    await studySet.deleteOne();
    await Term.deleteMany({ setId: id });

    res.json(new BaseResponse({ code: 200, message: messages.deleted, result: studySet }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

// API lấy 1 StudySet đúng format yêu cầu
export const getStudySetDetail = async (req, res) => {
  try {
    const { id } = req.params;
    // Lấy study set
    const studySet = await StudySet.findById(id).lean();
    if (!studySet) return res.status(404).json(new BaseResponse({ code: 404, message: messages.notFound }));
    // Lấy flashcards (term)
    const flashcards = await Term.find({ setId: id }).lean();
    // Lấy thông tin người dùng tạo ra flashcard
    const getUserInfo = await Account.findById({ _id: studySet.ownerId });
    // Format đúng yêu cầu FE
    const result = {
      id: studySet._id.toString(),
      userName: getUserInfo.username,
      title: studySet.title,
      description: studySet.description,
      createdBy: studySet.ownerId?.toString() || '',
      createdAt: studySet.createdAt?.toISOString(),
      updatedAt: studySet.updatedAt?.toISOString(),
      isPublic: studySet.accessType === 'public',
      tags: studySet.tags || [],
      flashcards: flashcards.map((card) => ({
        id: card._id.toString(),
        term: card.term,
        definition: card.definition,
        createdAt: card.createdAt?.toISOString?.() || '',
        updatedAt: card.updatedAt?.toISOString?.() || '',
      })),
      coverImage: studySet.coverImage || '',
      starredBy: studySet.starredBy,
    };
    return res.json(new BaseResponse({ code: 200, message: messages.success, result: result }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

// Lấy các study set gần đây (dựa trên lịch sử user)
// controllers/studySet.controller.js
export const getRecentStudySets = async (req, res) => {
  try {
    const userId = req.account?.id;
    if (!userId) return res.status(401).json(new BaseResponse({ code: 401, message: messages.notLoggedIn }));

    const { search = '', page = 1, limit = 9 } = req.query;
    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    // Lịch sử ID (mới nhất ở đầu)
    const history = (await Account.findById(userId).lean())?.recentStudySets || [];
    const recentIds = [...history].reverse(); // sao chép + đảo chiều

    // Lấy tất cả StudySet còn tồn tại & khớp search
    const studySets = await StudySet.find({
      _id: { $in: recentIds },
      title: { $regex: search, $options: 'i' },
    }).lean();

    // Giữ nguyên thứ tự lịch sử
    const map = studySets.reduce((obj, s) => ({ ...obj, [s._id]: s }), {});
    const ordered = recentIds.map((id) => map[id.toString()]).filter(Boolean); // đã lọc mất set không còn

    const total = ordered.length;
    const slice = ordered.slice(skip, skip + limitNum); // phân trang

    // Chỉ truy vấn flashcards cho các set cần trả về
    const results = await Promise.all(
      slice.map(async (set) => {
        const flashcards = await Term.find({ setId: set._id }).lean();
        return {
          id: set._id.toString(),
          title: set.title,
          description: set.description,
          createdBy: set.ownerId?.toString() || '',
          createdAt: set.createdAt?.toISOString(),
          updatedAt: set.updatedAt?.toISOString(),
          isPublic: set.accessType === 'public',
          tags: set.tags || [],
          flashcards: flashcards.map((c) => ({
            id: c._id.toString(),
            term: c.term,
            definition: c.definition,
            createdAt: c.createdAt?.toISOString() || '',
            updatedAt: c.updatedAt?.toISOString() || '',
          })),
          coverImage: set.coverImage || '',
        };
      }),
    );

    return res.json(
      new BaseResponse({
        code: 200,
        message: messages.success,
        result: { data: results, total, page: pageNum, limit: limitNum },
      }),
    );
  } catch (error) {
    return res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

// Lấy các study set do user tạo
export const getCreatedStudySets = async (req, res) => {
  try {
    const ownerId = req.account?.id;
    if (!ownerId) return res.status(400).json(new BaseResponse({ code: 400, message: 'Missing ownerId' }));

    const { search = '', page = 1, limit = 9 } = req.query;
    const skip = (page - 1) * limit;

    const total = await StudySet.countDocuments({
      ownerId,
      title: { $regex: search, $options: 'i' },
    });

    const studySets = await StudySet.find({
      ownerId,
      title: { $regex: search, $options: 'i' },
    })
      .sort({ updatedAt: -1 })
      .skip(Number(skip))
      .limit(Number(limit))
      .lean();

    const results = await Promise.all(
      studySets.map(async (set) => {
        const flashcards = await Term.find({ setId: set._id }).lean();
        return {
          id: set._id.toString(),
          title: set.title,
          description: set.description,
          createdBy: set.ownerId?.toString() || '',
          createdAt: set.createdAt?.toISOString(),
          updatedAt: set.updatedAt?.toISOString(),
          isPublic: set.accessType === 'public',
          tags: set.tags || [],
          flashcards: flashcards.map((card) => ({
            id: card._id.toString(),
            term: card.term,
            definition: card.definition,
            createdAt: card.createdAt?.toISOString?.() || '',
            updatedAt: card.updatedAt?.toISOString?.() || '',
          })),
          coverImage: set.coverImage || '',
        };
      }),
    );

    res.json(
      new BaseResponse({
        code: 200,
        message: messages.success,
        result: { data: results, total, page: Number(page), limit: Number(limit) },
      }),
    );
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

// API: Duplicate StudySet
export const duplicateStudySet = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, isPublic, password } = req.body;
    const userId = req.account?.id;
    if (!userId) return res.status(401).json(new BaseResponse({ code: 401, message: messages.notLoggedIn }));
    // Lấy study set gốc
    const original = await StudySet.findById(id).lean();
    if (!original) return res.status(404).json(new BaseResponse({ code: 404, message: messages.notFound }));
    const passwordHash = password ? await bcrypt.hash(password, 10) : null;

    // Create a new study set
    const newSet = await StudySet.create({
      ownerId: userId,
      title: title || original.title + ' (Copy)',
      description: description || original.description,
      accessType: isPublic ? 'public' : 'private',
      passwordHash,
      tags: original.tags,
      coverImage: original.coverImage,
    });
    // Lấy các term của set gốc
    const terms = await Term.find({ setId: id }).lean();
    // Tạo các term mới cho set mới
    const newTerms = await Promise.all(
      terms.map(async (term) => {
        const t = await Term.create({
          setId: newSet._id,
          term: term.term,
          definition: term.definition,
          langTerm: term.langTerm,
          langDef: term.langDef,
          imageId: term.imageId,
          audioId: term.audioId,
        });
        return t;
      }),
    );
    // Format trả về FE
    const result = {
      id: newSet._id.toString(),
      title: newSet.title,
      description: newSet.description,
      createdBy: newSet.ownerId?.toString() || '',
      createdAt: newSet.createdAt?.toISOString(),
      updatedAt: newSet.updatedAt?.toISOString(),
      isPublic: newSet.accessType === 'public',
      tags: newSet.tags || [],
      flashcards: newTerms.map((card) => ({
        id: card._id.toString(),
        term: card.term,
        definition: card.definition,
        createdAt: card.createdAt?.toISOString?.() || '',
        updatedAt: card.updatedAt?.toISOString?.() || '',
      })),
      coverImage: newSet.coverImage || '',
    };
    res.status(201).json(new BaseResponse({ code: 201, message: messages.created, result }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

// API: Star StudySet
export const starStudySet = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.account?.id;
    if (!userId) return res.status(401).json(new BaseResponse({ code: 401, message: messages.notLoggedIn }));
    const studySet = await StudySet.findById(id);
    if (!studySet) return res.status(404).json(new BaseResponse({ code: 404, message: messages.notFound }));
    if (!studySet.starredBy) studySet.starredBy = [];
    if (!studySet.starredBy.includes(userId)) {
      studySet.starredBy.push(userId);
      await studySet.save();
    }

    // Get the complete details to return to frontend
    const flashcards = await Term.find({ setId: id }).lean();
    let owner = null;
    if (studySet.ownerId) {
      owner = await Account.findById(studySet.ownerId).lean();
    }

    const result = {
      id: studySet._id.toString(),
      _id: studySet._id.toString(),
      title: studySet.title,
      description: studySet.description,
      ownerId: studySet.ownerId?.toString() || '',
      ownerName: owner?.username || 'Unknown User',
      ownerAvatar: owner?.avatar?.url || null,
      createdAt: studySet.createdAt?.toISOString(),
      updatedAt: studySet.updatedAt?.toISOString(),
      accessType: studySet.accessType || 'public',
      isPublic: studySet.accessType === 'public',
      isProtected: studySet.accessType === 'protected',
      tags: studySet.tags || [],
      terms: flashcards.map((c) => ({
        id: c._id.toString(),
        term: c.term,
        definition: c.definition,
        createdAt: c.createdAt?.toISOString() || '',
        updatedAt: c.updatedAt?.toISOString() || '',
      })),
      isStarred: true,
      starredCount: studySet.starredBy?.length || 0,
    };

    res.json(new BaseResponse({ code: 200, message: 'Starred', result }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

// API: Unstar StudySet
export const unstarStudySet = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.account?.id;
    if (!userId) return res.status(401).json(new BaseResponse({ code: 401, message: messages.notLoggedIn }));
    const studySet = await StudySet.findById(id);
    if (!studySet) return res.status(404).json(new BaseResponse({ code: 404, message: messages.notFound }));
    if (!studySet.starredBy) studySet.starredBy = [];
    studySet.starredBy = studySet.starredBy.filter((uid) => uid.toString() !== userId.toString());
    await studySet.save();

    // Return the ID for the frontend to handle removing from starred list
    res.json(new BaseResponse({ code: 200, message: 'Unstarred', result: { id: studySet._id.toString() } }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

// API export study set
export const exportStudySet = async (req, res) => {
  try {
    const { id } = req.params;
    const { type } = req.query; // csv, excel, doc, pdf
    const studySet = await StudySet.findById(id).lean();
    if (!studySet) return res.status(404).json(new BaseResponse({ code: 404, message: messages.notFound }));
    const flashcards = await Term.find({ setId: id }).lean();
    if (type === 'csv') {
      const fields = ['term', 'definition'];
      const parser = new Json2csvParser({ fields });
      const csv = parser.parse(flashcards);
      res.header('Content-Type', 'text/csv');
      res.header('Cache-Control', 'no-store');
      res.attachment(`${studySet.title || 'studyset'}.csv`);
      return res.send(csv);
    } else if (type === 'excel') {
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet('Flashcards');
      sheet.columns = [
        { header: 'Term', key: 'term', width: 30 },
        { header: 'Definition', key: 'definition', width: 50 },
      ];
      flashcards.forEach((card) => sheet.addRow({ term: card.term, definition: card.definition }));
      res.header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.header('Cache-Control', 'no-store');
      res.attachment(`${studySet.title || 'studyset'}.xlsx`);
      await workbook.xlsx.write(res);
      res.end();
    } else if (type === 'doc') {
      const rows = [
        new TableRow({
          children: [
            new TableCell({ children: [new Paragraph('Term')] }),
            new TableCell({ children: [new Paragraph('Definition')] }),
          ],
        }),
        ...flashcards.map(
          (card) =>
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph(card.term)] }),
                new TableCell({ children: [new Paragraph(card.definition)] }),
              ],
            }),
        ),
      ];
      const doc = new Document({
        sections: [
          {
            children: [new Paragraph({ text: studySet.title, heading: 'Heading1' }), new Table({ rows })],
          },
        ],
      });
      const buffer = await Packer.toBuffer(doc);
      res.header('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      res.header('Cache-Control', 'no-store');
      res.attachment(`${studySet.title || 'studyset'}.docx`);
      return res.send(buffer);
    } else if (type === 'pdf') {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${studySet.title || 'studyset'}.pdf"`);
      res.setHeader('Cache-Control', 'no-store');
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      doc.pipe(res);
      doc.font('Helvetica'); // Use Helvetica to avoid font issues
      doc.fontSize(18).text(studySet.title, { align: 'center' });
      doc.moveDown();
      doc.fontSize(12);
      flashcards.forEach((card, idx) => {
        doc.text(`${idx + 1}. ${card.term}`, { continued: false, underline: true });
        doc.moveDown(0.2);
        doc.text(card.definition, { indent: 20 });
        doc.moveDown(0.8);
      });
      doc.end();
      return;
    } else {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'Invalid export type' }));
    }
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

// API 1: Get access info
export const getAccessInfo = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.account?.id;
    const studySet = await StudySet.findById(id);

    if (!studySet) {
      return res.status(404).json({ message: 'StudySet not found' });
    }

    const isOwner = studySet.ownerId.toString() === userId;

    if (studySet.accessType === 'private' && !isOwner) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const needPassword = studySet.accessType === 'public' && !!studySet.passwordHash;

    res.json({
      isOwner,
      isPrivate: studySet.accessType === 'private',
      needPassword,
    });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error', error });
  }
};

// API 2: Verify password
export const verifyPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { password } = req.body;

    const decryptedPassword = decryptData(password);

    const studySet = await StudySet.findById(id);

    if (!studySet) {
      return res.status(404).json(new BaseResponse({ code: 404, message: 'StudySet not found' }));
    }

    if (!studySet.passwordHash) {
      return res.status(400).json(new BaseResponse({ code: 400, message: 'This study set is not password protected' }));
    }

    const isPasswordValid = await bcrypt.compare(decryptedPassword, studySet.passwordHash);

    if (isPasswordValid) {
      return res.json(new BaseResponse({ code: 200, message: 'Password correct', result: { success: true } }));
    } else {
      return res.json(new BaseResponse({ code: 401, message: 'Incorrect password', result: { success: false } }));
    }
  } catch (error) {
    return res.status(500).json(new BaseResponse({ code: 500, message: 'Internal server error', error }));
  }
};

export const getStars = async (req, res) => {
  try {
    // Lấy userId từ request (đã được xác thực qua middleware)
    const userId = req.account?.id;
    if (!userId) return res.status(401).json(new BaseResponse({ code: 401, message: messages.notLoggedIn }));

    // Lấy các tham số truy vấn cho phân trang và tìm kiếm
    const { search = '', page = 1, limit = 9 } = req.query;
    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    // Đếm tổng số study sets được đánh dấu sao bởi người dùng và khớp với điều kiện tìm kiếm
    const total = await StudySet.countDocuments({
      starredBy: userId,
      title: { $regex: search, $options: 'i' },
    });

    // Lấy danh sách các study set được đánh dấu sao bởi người dùng
    const starredSets = await StudySet.find({
      starredBy: userId,
      title: { $regex: search, $options: 'i' },
    })
      .skip(skip)
      .limit(limitNum)
      .sort({ createdAt: -1 }) // Mới nhất trước
      .lean();

    // Lấy thông tin flashcards cho từng study set
    const results = await Promise.all(
      starredSets.map(async (set) => {
        const flashcards = await Term.find({ setId: set._id }).lean();

        // Lấy thông tin owner nếu cần
        let owner = null;
        if (set.ownerId) {
          owner = await Account.findById(set.ownerId).lean();
        }

        return {
          id: set._id.toString(),
          title: set.title,
          description: set.description,
          createdBy: set.ownerId?.toString() || '',
          ownerName: owner?.username || 'Unknown User',
          ownerAvatar: owner?.avatar?.url || null,
          createdAt: set.createdAt?.toISOString(),
          updatedAt: set.updatedAt?.toISOString(),
          accessType: set.accessType || 'public',
          isPublic: set.accessType === 'public',
          isProtected: set.accessType === 'protected',
          tags: set.tags || [],
          flashcards: flashcards.map((c) => ({
            id: c._id.toString(),
            term: c.term,
            definition: c.definition,
            createdAt: c.createdAt?.toISOString() || '',
            updatedAt: c.updatedAt?.toISOString() || '',
          })),
          terms: flashcards.map((c) => ({
            id: c._id.toString(),
            term: c.term,
            definition: c.definition,
            createdAt: c.createdAt?.toISOString() || '',
            updatedAt: c.updatedAt?.toISOString() || '',
          })),
          coverImage: set.coverImage || '',
          isStarred: true, // Vì đây là API danh sách đã đánh dấu sao
          starredCount: set.starredBy?.length || 0,
        };
      }),
    );

    // Trả về kết quả với thông tin phân trang
    return res.json(
      new BaseResponse({
        code: 200,
        message: messages.success,
        result: {
          data: results,
          total,
          page: pageNum,
          limit: limitNum,
        },
      }),
    );
  } catch (error) {
    // Xử lý lỗi
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

// Fetch StudySet details for editing
export const getStudySetForEdit = async (req, res) => {
  try {
    const { id } = req.params;
    // Lấy study set
    const studySet = await StudySet.findById(id).lean();
    if (!studySet) return res.status(404).json(new BaseResponse({ code: 404, message: messages.notFound }));
    // Lấy flashcards (term)
    const flashcards = await Term.find({ setId: id }).lean();
    // Lấy thông tin người dùng tạo ra flashcard
    const getUserInfo = await Account.findById({ _id: studySet.ownerId });
    // Format đúng yêu cầu FE
    const result = {
      id: studySet._id.toString(),
      userName: getUserInfo.username,
      title: studySet.title,
      description: studySet.description,
      createdBy: studySet.ownerId?.toString() || '',
      createdAt: studySet.createdAt?.toISOString(),
      updatedAt: studySet.updatedAt?.toISOString(),
      isPublic: studySet.accessType === 'public',
      tags: studySet.tags || [],
      flashcards: flashcards.map((card) => ({
        id: card._id.toString(),
        term: card.term,
        definition: card.definition,
        createdAt: card.createdAt?.toISOString?.() || '',
        updatedAt: card.updatedAt?.toISOString?.() || '',
      })),
      coverImage: studySet.coverImage || '',
      starredBy: studySet.starredBy,
      passwordHash: studySet.passwordHash,
    };
    return res.json(new BaseResponse({ code: 200, message: messages.success, result: result }));
  } catch (error) {
    res.status(500).json(new BaseResponse({ code: 500, message: error.message }));
  }
};

export const searchAll = async (req, res) => {
  try {
    const { q, page = 1, limit = 9 } = req.query;
    const skip = (page - 1) * limit;

    // Tìm kiếm study sets với phân trang
    const [studySets, studySetsCount] = await Promise.all([
      StudySet.find({
        $or: [
          { title: { $regex: q.trim(), $options: 'i' } },
          { description: { $regex: q.trim(), $options: 'i' } },
          { tags: { $regex: q.trim(), $options: 'i' } },
        ],
        accessType: 'public',
      })
        .populate('ownerId')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      StudySet.countDocuments({
        $or: [
          { title: { $regex: q.trim(), $options: 'i' } },
          { description: { $regex: q.trim(), $options: 'i' } },
          { tags: { $regex: q.trim(), $options: 'i' } },
        ],
        accessType: 'public',
      }),
    ]);

    // Tìm kiếm users với phân trang
    const [users, usersCount] = await Promise.all([
      Account.find({
        $or: [{ username: { $regex: q.trim(), $options: 'i' } }],
        active: true,
        isEmailVerified: true,
      })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Account.countDocuments({
        $or: [{ username: { $regex: q.trim(), $options: 'i' } }],
        active: true,
        isEmailVerified: true,
      }),
    ]);

    // Tìm kiếm articles với phân trang
    const [popularArticles, articlesCount] = await Promise.all([
      FaqArticle.find({
        $or: [{ title: { $regex: q.trim(), $options: 'i' } }, { content: { $regex: q.trim(), $options: 'i' } }],
        isDeleted: false,
      })
        .populate('categoryId')
        .populate('createdBy')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      FaqArticle.countDocuments({
        $or: [{ title: { $regex: q.trim(), $options: 'i' } }, { content: { $regex: q.trim(), $options: 'i' } }],
        isDeleted: false,
      }),
    ]);

    const result = {
      studySets: {
        data: await Promise.all(
          studySets.map(async (studySet) => {
            const getCountTerms = await Term.find({ setId: studySet._id });
            return {
              id: studySet._id,
              title: studySet.title || '',
              description: studySet.description || '',
              tags: studySet.tags || [],
              flashcards: getCountTerms.length || 0,
              creator: {
                username: studySet.ownerId.username || '',
                avatar: studySet.ownerId.avatar.url || '',
              },
              createdAt: studySet.createdAt || '',
            };
          }),
        ),
        pagination: {
          total: studySetsCount,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(studySetsCount / limit),
        },
      },
      users: {
        data: await Promise.all(
          users.map(async (user) => {
            const getCountStudySet = await StudySet.find({ ownerId: user._id });
            const getCountFolders = await Folder.find({ createdBy: user._id });
            return {
              id: user._id,
              username: user.username || '',
              avatar: user.avatar || '',
              studySetsCount: getCountStudySet.length || 0,
              foldersCount: getCountFolders.length || 0,
            };
          }),
        ),
        pagination: {
          total: usersCount,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(usersCount / limit),
        },
      },
      popularArticles: {
        data: await Promise.all(
          popularArticles.map(async (article) => {
            return {
              id: article._id,
              title: article.title,
              category: article.categoryId.name,
              content: article.content,
              author: article.createdBy.username,
              views: article.views,
            };
          }),
        ),
        pagination: {
          total: articlesCount,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(articlesCount / limit),
        },
      },
    };

    return res.json(
      new BaseResponse({
        code: 200,
        message: messages.success,
        result,
      }),
    );
  } catch (error) {
    res.status(500).json(
      new BaseResponse({
        code: 500,
        message: error.message,
      }),
    );
  }
};
